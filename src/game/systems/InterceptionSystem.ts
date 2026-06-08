import { ProjectilePhysics, type ProjectileState } from "../../physics/ProjectilePhysics";
import type { DifficultyConfig } from "../types/Difficulty";
import type { InterceptionLevel } from "../types/InterceptionLevel";

export type InterceptionGameState =
  | "idle"
  | "ready"
  | "enemy_flying"
  | "both_flying"
  | "intercepted"
  | "enemy_hit_ground"
  | "defender_landed";

export interface InterceptionAttemptResult {
  intercepted: boolean;
  nearMiss: boolean;
  enemyHitGround: boolean;
  minDistance: number;
  minDistanceTime: number;
  minDistanceEnemyPos: { x: number; y: number };
  minDistanceDefPos: { x: number; y: number };
  stars: number;
  precision: number;
  feedbackTitle: string;
  feedbackDetail: string;
  feedbackExplanation: string;
}

export interface InterceptionSnapshot {
  gameState: InterceptionGameState;
  enemyState: ProjectileState;
  defenderState: ProjectileState | null;
  distance: number | null;
  minDistance: number;
  attemptsUsed: number;
  maxAttempts: number;
  collisionRadius: number;
}

const DIFFICULTY_PHYSICS = {
  easy: { enemySpeed: 0.86, collisionRadius: 1.25 },
  normal: { enemySpeed: 1, collisionRadius: 1 },
  expert: { enemySpeed: 1.14, collisionRadius: 0.72 },
} as const;

export class InterceptionSystem {
  private level!: InterceptionLevel;
  private difficulty!: DifficultyConfig;
  private maxAttempts = 5;
  private attemptsUsed = 0;
  private collisionRadius = 10;

  private enemyPhysics!: ProjectilePhysics;
  private defenderPhysics!: ProjectilePhysics;
  private enemyState!: ProjectileState;
  private defenderState: ProjectileState | null = null;
  private gameState: InterceptionGameState = "idle";

  private minDistance = Infinity;
  private minDistanceTime = 0;
  private minDistanceEnemyPos = { x: 0, y: 0 };
  private minDistanceDefPos = { x: 0, y: 0 };

  public readonly enemyHistory: ProjectileState[] = [];
  public readonly defenderHistory: ProjectileState[] = [];

  public configure(
    level: InterceptionLevel,
    difficulty: DifficultyConfig,
    unlimitedAttempts = false,
  ): void {
    this.level = level;
    this.difficulty = difficulty;
    this.maxAttempts = unlimitedAttempts
      ? Number.POSITIVE_INFINITY
      : level.maxAttempts[difficulty.id];
    this.attemptsUsed = 0;
    const tuning = DIFFICULTY_PHYSICS[difficulty.id];
    this.collisionRadius = level.collisionRadius * tuning.collisionRadius;
    this.resetAttempt();
  }

  public resetAttempt(): void {
    this.resetEnemyPhysics();
    this.gameState = "ready";
    this.defenderState = null;
    this.minDistance = Infinity;
    this.minDistanceTime = 0;
    this.minDistanceEnemyPos = { x: this.enemyState.x, y: this.enemyState.y };
    this.minDistanceDefPos = { x: this.level.defenderBaseX, y: 0 };
    this.enemyHistory.length = 0;
    this.defenderHistory.length = 0;
  }

  private resetEnemyPhysics(): void {
    const tuning = DIFFICULTY_PHYSICS[this.difficulty.id];
    this.enemyPhysics = new ProjectilePhysics({
      x0: this.level.enemyStartX,
      y0: this.level.enemyStartY,
      v0: this.level.enemyVelocity * tuning.enemySpeed,
      thetaDeg: this.level.enemyAngleDeg,
      vRel: 0,
      gravity: this.level.enemyGravity.value,
    });
    this.enemyState = this.enemyPhysics.getStateAt(0);
  }

  public launchEnemy(): boolean {
    if (this.gameState !== "ready") return false;
    this.enemyState = this.enemyPhysics.reset();
    this.enemyHistory.length = 0;
    this.enemyHistory.push({ ...this.enemyState });
    this.gameState = "enemy_flying";
    return true;
  }

  public launchDefender(velocity: number, angleDeg: number): boolean {
    if (this.gameState !== "enemy_flying") return false;
    const gravity = this.level.defenderGravity?.value ?? this.level.enemyGravity.value;
    this.defenderPhysics = new ProjectilePhysics({
      x0: this.level.defenderBaseX,
      y0: 0,
      v0: velocity,
      thetaDeg: angleDeg,
      vRel: 0,
      gravity,
    });
    this.defenderState = this.defenderPhysics.reset();
    this.defenderHistory.length = 0;
    this.defenderHistory.push({ ...this.defenderState });
    this.minDistance = this.distanceBetween(this.enemyState, this.defenderState);
    this.recordMinimum(this.minDistance);
    this.attemptsUsed += 1;
    this.gameState = "both_flying";
    return true;
  }

  public update(deltaSeconds: number): InterceptionGameState {
    const dt = Math.min(Math.max(deltaSeconds, 0), 0.033);

    if (this.gameState === "enemy_flying") {
      this.enemyState = this.enemyPhysics.step(dt);
      this.pushHistory(this.enemyHistory, this.enemyState);
      if (this.enemyState.y <= 0) {
        this.enemyState = { ...this.enemyState, y: 0 };
        this.attemptsUsed += 1;
        this.gameState = "enemy_hit_ground";
      }
      return this.gameState;
    }

    if (this.gameState !== "both_flying" || !this.defenderState) {
      return this.gameState;
    }

    this.enemyState = this.enemyPhysics.step(dt);
    this.defenderState = this.defenderPhysics.step(dt);
    this.pushHistory(this.enemyHistory, this.enemyState);
    this.pushHistory(this.defenderHistory, this.defenderState);

    const distance = this.distanceBetween(this.enemyState, this.defenderState);
    if (distance < this.minDistance) this.recordMinimum(distance);

    if (distance <= this.collisionRadius) {
      this.gameState = "intercepted";
    } else if (this.enemyState.y <= 0) {
      this.enemyState = { ...this.enemyState, y: 0 };
      this.gameState = "enemy_hit_ground";
    } else if (this.defenderState.y <= 0 && this.defenderState.time > 0.12) {
      this.defenderState = { ...this.defenderState, y: 0 };
      this.gameState = "defender_landed";
    }
    return this.gameState;
  }

  public buildAttemptResult(): InterceptionAttemptResult {
    const minDistance = Number.isFinite(this.minDistance)
      ? this.minDistance
      : Math.hypot(
        this.enemyState.x - this.level.defenderBaseX,
        this.enemyState.y,
      );
    const intercepted = this.gameState === "intercepted";
    const nearMiss = !intercepted && minDistance <= this.collisionRadius * 2.5;
    const enemyHitGround = this.gameState === "enemy_hit_ground";
    const precision = Math.max(
      0,
      Math.min(100, 100 * (1 - minDistance / (this.collisionRadius * 2.5))),
    );
    const stars = intercepted
      ? minDistance <= this.collisionRadius * 0.25 ? 3 : 2
      : nearMiss ? 1 : 0;
    const feedback = this.buildFeedback(intercepted, nearMiss, enemyHitGround, minDistance);

    return {
      intercepted,
      nearMiss,
      enemyHitGround,
      minDistance,
      minDistanceTime: this.minDistanceTime,
      minDistanceEnemyPos: this.minDistanceEnemyPos,
      minDistanceDefPos: this.minDistanceDefPos,
      stars,
      precision,
      ...feedback,
    };
  }

  private buildFeedback(
    intercepted: boolean,
    nearMiss: boolean,
    enemyHitGround: boolean,
    minDistance: number,
  ): Pick<
    InterceptionAttemptResult,
    "feedbackTitle" | "feedbackDetail" | "feedbackExplanation"
  > {
    if (intercepted) {
      return {
        feedbackTitle: "Intercepcion exitosa",
        feedbackDetail: `Distancia minima: ${minDistance.toFixed(1)} m`,
        feedbackExplanation:
          "Los dos misiles coincidieron en posicion y tiempo dentro del radio de colision.",
      };
    }

    const defender = this.minDistanceDefPos;
    const enemy = this.minDistanceEnemyPos;
    const verticalDelta = defender.y - enemy.y;
    const horizontalDelta = defender.x - enemy.x;
    let advice = "";
    if (verticalDelta < -2) {
      advice = "El defensor paso por debajo. Aumenta el angulo o la velocidad.";
    } else if (verticalDelta > 2) {
      advice = "El defensor paso por encima. Reduce el angulo o la velocidad vertical.";
    } else if (horizontalDelta < -2) {
      advice = "El defensor llego tarde. Incrementa la velocidad inicial.";
    } else if (horizontalDelta > 2) {
      advice = "El defensor llego temprano. Reduce ligeramente la velocidad.";
    } else {
      advice = "Ajusta levemente velocidad y angulo para sincronizar el cruce.";
    }

    if (nearMiss) {
      return {
        feedbackTitle: "Casi intercepcion",
        feedbackDetail: `Distancia minima: ${minDistance.toFixed(1)} m`,
        feedbackExplanation: advice,
      };
    }

    return {
      feedbackTitle: enemyHitGround ? "Amenaza impacto la zona" : "Intercepcion fallida",
      feedbackDetail: `Distancia minima: ${minDistance.toFixed(1)} m`,
      feedbackExplanation: enemyHitGround
        ? `El enemigo llego al suelo antes de ser interceptado. ${advice}`
        : advice,
    };
  }

  public getEnemyPredictedPath(steps = 90): { x: number; y: number }[] {
    const path: { x: number; y: number }[] = [];
    const startTime = this.gameState === "enemy_flying" ? this.enemyState.time : 0;
    for (let i = 0; i <= steps; i += 1) {
      const state = this.enemyPhysics.getStateAt(startTime + i * 0.08);
      if (state.y < 0) break;
      path.push({ x: state.x, y: state.y });
    }
    return path;
  }

  public getDefenderPredictedPath(
    velocity: number,
    angleDeg: number,
    steps = 90,
  ): { x: number; y: number }[] {
    const physics = this.createDefenderPhysics(velocity, angleDeg);
    const path: { x: number; y: number }[] = [];
    for (let i = 0; i <= steps; i += 1) {
      const state = physics.getStateAt(i * 0.08);
      if (state.y < 0) break;
      path.push({ x: state.x, y: state.y });
    }
    return path;
  }

  public predictCrossing(
    velocity: number,
    angleDeg: number,
  ): { x: number; y: number; distance: number } | null {
    const defender = this.createDefenderPhysics(velocity, angleDeg);
    const enemyStartTime = this.gameState === "enemy_flying" ? this.enemyState.time : 0;
    let best: { x: number; y: number; distance: number } | null = null;

    for (let i = 0; i <= 100; i += 1) {
      const elapsed = i * 0.06;
      const enemy = this.enemyPhysics.getStateAt(enemyStartTime + elapsed);
      const defense = defender.getStateAt(elapsed);
      if (enemy.y < 0 || defense.y < 0) break;
      const distance = this.distanceBetween(enemy, defense);
      if (!best || distance < best.distance) {
        best = {
          x: (enemy.x + defense.x) / 2,
          y: (enemy.y + defense.y) / 2,
          distance,
        };
      }
    }
    return best;
  }

  private createDefenderPhysics(velocity: number, angleDeg: number): ProjectilePhysics {
    return new ProjectilePhysics({
      x0: this.level.defenderBaseX,
      y0: 0,
      v0: velocity,
      thetaDeg: angleDeg,
      vRel: 0,
      gravity: this.level.defenderGravity?.value ?? this.level.enemyGravity.value,
    });
  }

  private distanceBetween(a: ProjectileState, b: ProjectileState): number {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  private recordMinimum(distance: number): void {
    this.minDistance = distance;
    this.minDistanceTime = this.enemyState.time;
    this.minDistanceEnemyPos = { x: this.enemyState.x, y: this.enemyState.y };
    if (this.defenderState) {
      this.minDistanceDefPos = {
        x: this.defenderState.x,
        y: this.defenderState.y,
      };
    }
  }

  private pushHistory(history: ProjectileState[], state: ProjectileState): void {
    history.push({ ...state });
    if (history.length > 150) history.shift();
  }

  public get snapshot(): InterceptionSnapshot {
    const distance = this.defenderState && this.gameState === "both_flying"
      ? this.distanceBetween(this.enemyState, this.defenderState)
      : null;
    return {
      gameState: this.gameState,
      enemyState: this.enemyState,
      defenderState: this.defenderState,
      distance,
      minDistance: Number.isFinite(this.minDistance) ? this.minDistance : 0,
      attemptsUsed: this.attemptsUsed,
      maxAttempts: this.maxAttempts,
      collisionRadius: this.collisionRadius,
    };
  }

  public get currentState(): InterceptionGameState {
    return this.gameState;
  }

  public get attemptsRemaining(): number {
    return Math.max(0, this.maxAttempts - this.attemptsUsed);
  }

  public get hasAttemptsLeft(): boolean {
    return this.attemptsRemaining > 0;
  }

  public get currentLevel(): InterceptionLevel {
    return this.level;
  }

  public get currentDifficulty(): DifficultyConfig {
    return this.difficulty;
  }
}
