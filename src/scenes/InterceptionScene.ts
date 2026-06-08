import Phaser from "phaser";
import { Missile } from "../entities/Missile";
import { INTERCEPTION_LEVELS } from "../game/data/interceptionLevels";
import { InterceptionEffectSystem } from "../game/systems/InterceptionEffectSystem";
import { CommonEffectSystem } from "../game/systems/CommonEffectSystem";
import { InterceptionProgressSystem } from "../game/systems/InterceptionProgressSystem";
import { SoundSystem } from "../game/systems/SoundSystem";
import {
  InterceptionSystem,
  type InterceptionAttemptResult,
  type InterceptionGameState,
} from "../game/systems/InterceptionSystem";
import { MissileTrailSystem } from "../game/systems/MissileTrailSystem";
import { VisualColors, VisualFonts, VisualHex } from "../game/theme/VisualTheme";
import {
  DIFFICULTY_CONFIGS,
  type DifficultyConfig,
} from "../game/types/Difficulty";
import type { InterceptionLevel } from "../game/types/InterceptionLevel";
import {
  InterceptionControlPanel,
  type InterceptionControlValues,
} from "../game/ui/InterceptionControlPanel";
import { InterceptionSetupPanel } from "../game/ui/InterceptionSetupPanel";
import { InterceptionSummaryPanel } from "../game/ui/InterceptionSummaryPanel";
import { InterceptionTelemetryPanel } from "../game/ui/InterceptionTelemetryPanel";
import { FeedbackPanel } from "../game/ui/FeedbackPanel";
import { TacticalButton } from "../game/ui/TacticalButton";
import { SoundToggleButton } from "../game/ui/SoundToggleButton";
import { FullscreenButton } from "../game/ui/FullscreenButton";
import { MissionManager } from "../systems/MissionManager";
import { ChallengeGenerator } from "../game/systems/ChallengeGenerator";

let SIM_X = 286;
let SIM_Y = 112;
let SIM_WIDTH = 724;
let SIM_HEIGHT = 548;
let GROUND_Y = 620;
const WORLD_SCALE = 3.72;

type PlayMode = "selecting" | "level" | "free";

export class InterceptionScene extends Phaser.Scene {
  private readonly interception = new InterceptionSystem();
  private readonly progress = new InterceptionProgressSystem();

  private worldRoot!: Phaser.GameObjects.Container;
  private enemyMissile!: Missile;
  private defenderMissile!: Missile;
  private trails!: MissileTrailSystem;
  private effects!: InterceptionEffectSystem;
  private commonEffects!: CommonEffectSystem;
  private controls!: InterceptionControlPanel;
  private telemetry!: InterceptionTelemetryPanel;
  private feedback!: FeedbackPanel;
  private setup!: InterceptionSetupPanel;
  private summary!: InterceptionSummaryPanel;
  private collisionRing!: Phaser.GameObjects.Arc;
  private crossingMarker!: Phaser.GameObjects.Container;
  private liveDistance!: Phaser.GameObjects.Graphics;
  private protectedZone!: Phaser.GameObjects.Graphics;
  private levelText!: Phaser.GameObjects.Text;
  private stateText!: Phaser.GameObjects.Text;
  private headerBg!: Phaser.GameObjects.Rectangle;
  private headerLine!: Phaser.GameObjects.Rectangle;
  private fullscreenBtn!: FullscreenButton;
  private soundBtn!: SoundToggleButton;

  private simFrameBg!: Phaser.GameObjects.Graphics;
  private sceneryGraphics!: Phaser.GameObjects.Graphics;
  private maskShape!: Phaser.GameObjects.Graphics;
  private defenseBaseGraphics!: Phaser.GameObjects.Graphics;

  private mode: PlayMode = "selecting";
  private level: InterceptionLevel | null = null;
  private difficulty: DifficultyConfig | null = null;
  private enemyTimer?: Phaser.Time.TimerEvent;
  private resolved = false;
  private lastResult: InterceptionAttemptResult | null = null;
  private telemetryAccumulator = 0;

  public constructor() {
    super("InterceptionScene");
  }

  public create(): void {
    this.scale.on(Phaser.Scale.Events.RESIZE, this.handleResize, this);

    this.cameras.main.setBackgroundColor(VisualColors.background);
    this.createHeader();
    this.createSimulation();
    this.createInterface();
    this.createOverlays();

    this.controls.setDomVisible(false);
    this.setup.showDifficulties();
    this.cameras.main.fadeIn(220, 247, 250, 252);
    
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.handleResize, this);
      this.enemyTimer?.remove(false);
      SoundSystem.shared.stopAll();
    });

    this.handleResize(this.scale.gameSize);
  }

  public update(_time: number, deltaMilliseconds: number): void {
    if (this.mode === "selecting" || this.resolved || !this.level) return;
    const deltaSeconds = Math.min(deltaMilliseconds / 1000, 0.033);
    const before = this.interception.currentState;
    const state = this.interception.update(deltaSeconds);
    this.updateMissileVisuals();
    this.trails.drawActual(
      this.interception.enemyHistory,
      this.interception.defenderHistory,
      this.controls.values.trailEnabled,
    );
    this.updateLiveGuidance();
    this.telemetryAccumulator += deltaSeconds;
    if (this.telemetryAccumulator >= 0.05 || this.isTerminal(state)) {
      this.telemetryAccumulator = 0;
      this.telemetry.updateData(this.interception.snapshot, this.statusFor(state));
    }

    if (before === "ready" && state === "ready") return;
    if (this.isTerminal(state)) this.resolveAttempt();
  }

  private createHeader(): void {
    this.headerBg = this.add.rectangle(0, 47, 1280, 94, VisualColors.white, 1).setOrigin(0, 0.5);
    this.headerLine = this.add.rectangle(0, 93, 1280, 1, VisualColors.panelLight, 1).setOrigin(0, 0.5);
    new TacticalButton(
      this,
      108,
      47,
      "<- Simulaciones",
      () => new MissionManager(this).returnToSelection(),
      {
        width: 174,
        height: 42,
        accent: VisualColors.deepBlue,
        fontSize: 12,
        secondary: true,
      },
    );
    this.add.text(286, 19, "Intercepcion de Misiles", {
      color: VisualHex.white,
      fontFamily: VisualFonts.display,
      fontSize: "27px",
      fontStyle: "bold",
    });
    this.add.text(287, 60, "Cruce de trayectorias", {
      color: VisualHex.muted,
      fontFamily: VisualFonts.body,
      fontSize: "13px",
    });
    this.levelText = this.add.text(1075, 47, "Seleccion de mision", {
      color: VisualHex.deepBlue,
      fontFamily: VisualFonts.body,
      fontSize: "12px",
      fontStyle: "bold",
    }).setOrigin(1, 0.5);
    this.soundBtn = new SoundToggleButton(this, 1192, 47);
    this.fullscreenBtn = new FullscreenButton(this, 1052, 47);
  }

  private createSimulation(): void {
    this.simFrameBg = this.add.graphics();
    this.drawSimFrame();

    this.worldRoot = this.add.container(0, 0);
    this.sceneryGraphics = this.add.graphics();
    this.drawScenery();
    this.worldRoot.add(this.sceneryGraphics);

    this.protectedZone = this.add.graphics().setDepth(1);
    this.worldRoot.add(this.protectedZone);
    
    this.defenseBaseGraphics = this.add.graphics().setDepth(3);
    this.worldRoot.add(this.defenseBaseGraphics);
    this.drawDefenseBase();

    this.trails = new MissileTrailSystem(
      this,
      (x) => this.toScreenX(x),
      (y) => this.toScreenY(y),
      this.worldRoot,
    );
    this.liveDistance = this.add.graphics().setDepth(8);
    this.worldRoot.add(this.liveDistance);

    this.enemyMissile = new Missile(this, 0, 0, VisualColors.danger)
      .setScale(0.62)
      .setDepth(10)
      .setVisible(false);
    this.defenderMissile = new Missile(this, 0, 0, VisualColors.cyan)
      .setScale(0.62)
      .setDepth(10)
      .setVisible(false);
    this.worldRoot.add([this.enemyMissile, this.defenderMissile]);

    this.collisionRing = this.add.circle(0, 0, 30, VisualColors.danger, 0.05)
      .setStrokeStyle(2, VisualColors.danger, 0.45)
      .setDepth(7)
      .setVisible(false);
    this.worldRoot.add(this.collisionRing);

    const crossRing = this.add.circle(0, 0, 11, VisualColors.orange, 0.12)
      .setStrokeStyle(2, VisualColors.orange, 0.9);
    const crossH = this.add.rectangle(0, 0, 30, 2, VisualColors.orange, 0.85);
    const crossV = this.add.rectangle(0, 0, 2, 30, VisualColors.orange, 0.85);
    this.crossingMarker = this.add.container(0, 0, [crossRing, crossH, crossV])
      .setDepth(6)
      .setVisible(false);
    this.worldRoot.add(this.crossingMarker);

    this.maskShape = this.make.graphics({ x: 0, y: 0 });
    this.updateMask();
    this.worldRoot.setMask(this.maskShape.createGeometryMask());

    this.stateText = this.add.text(SIM_X + SIM_WIDTH / 2, 126, "Configura una mision para comenzar", {
      color: VisualHex.deepBlue,
      fontFamily: VisualFonts.body,
      fontSize: "12px",
      fontStyle: "bold",
      align: "center",
      backgroundColor: "#FFFFFFCC",
      padding: { x: 12, y: 6 },
    }).setOrigin(0.5, 0).setDepth(30);
    this.effects = new InterceptionEffectSystem(this, this.worldRoot);
    this.commonEffects = new CommonEffectSystem(this, this.worldRoot);
  }

  private drawSimFrame(): void {
    this.simFrameBg.clear();
    this.simFrameBg.fillStyle(VisualColors.shadow, 0.07);
    this.simFrameBg.fillRoundedRect(SIM_X, SIM_Y + 4, SIM_WIDTH, SIM_HEIGHT, 18);
    this.simFrameBg.fillStyle(0xeaf8ff, 1);
    this.simFrameBg.lineStyle(1, VisualColors.panelLight, 1);
    this.simFrameBg.fillRoundedRect(SIM_X, SIM_Y, SIM_WIDTH, SIM_HEIGHT, 18);
    this.simFrameBg.strokeRoundedRect(SIM_X, SIM_Y, SIM_WIDTH, SIM_HEIGHT, 18);
  }

  private drawScenery(): void {
    this.sceneryGraphics.clear();
    this.sceneryGraphics.fillStyle(0xdff4ff, 1);
    this.sceneryGraphics.fillRect(SIM_X + 1, SIM_Y + 1, SIM_WIDTH - 2, SIM_HEIGHT - 2);
    this.sceneryGraphics.fillStyle(0xffffff, 0.82);
    this.sceneryGraphics.fillEllipse(390, 190, 105, 34);
    this.sceneryGraphics.fillEllipse(455, 185, 130, 44);
    this.sceneryGraphics.fillEllipse(520, 195, 90, 30);
    this.sceneryGraphics.fillStyle(0xfef3c7, 0.95);
    this.sceneryGraphics.fillCircle(SIM_X + SIM_WIDTH - 80, 180, 38);
    this.sceneryGraphics.fillStyle(0xdbeafe, 1);
    this.sceneryGraphics.fillRect(SIM_X + 1, GROUND_Y - 52, SIM_WIDTH - 2, 91);
    this.sceneryGraphics.fillStyle(0x94a3b8, 0.45);
    for (let x = SIM_X + 18; x < SIM_X + SIM_WIDTH - 15; x += 42) {
      this.sceneryGraphics.fillRect(x, GROUND_Y - 30, 28, 42);
    }
    this.sceneryGraphics.fillStyle(0x64748b, 0.8);
    this.sceneryGraphics.fillRect(SIM_X + 1, GROUND_Y, SIM_WIDTH - 2, 6);
  }

  private updateMask(): void {
    this.maskShape.clear();
    this.maskShape.fillStyle(0xffffff, 1);
    this.maskShape.fillRoundedRect(SIM_X, SIM_Y, SIM_WIDTH, SIM_HEIGHT, 18);
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    const w = gameSize.width;
    
    this.headerBg.setSize(w, 94);
    this.headerLine.setSize(w, 1);
    this.fullscreenBtn.setPosition(w - 195, 47);
    this.soundBtn.setPosition(w - 65, 47);
    this.levelText.setPosition(w - 290, 47);

    SIM_WIDTH = w - 556;

    this.telemetry.setPosition(w - 140, 390);
    this.feedback.setPosition(SIM_X + SIM_WIDTH / 2, 205);
    this.stateText.setPosition(SIM_X + SIM_WIDTH / 2, 126);

    this.drawSimFrame();
    this.drawScenery();
    this.updateMask();
    this.drawDefenseBase();

    if (this.level) {
      this.drawProtectedZone(this.level);
    }
  }

  private drawDefenseBase(): void {
    this.defenseBaseGraphics.clear();
    const x = this.toScreenX(30);
    this.defenseBaseGraphics.fillStyle(VisualColors.deepBlue, 1);
    this.defenseBaseGraphics.fillRoundedRect(x - 32, GROUND_Y - 17, 64, 17, 4);
    this.defenseBaseGraphics.fillStyle(VisualColors.cyan, 1);
    this.defenseBaseGraphics.fillRect(x - 7, GROUND_Y - 37, 14, 22);
    this.defenseBaseGraphics.fillStyle(VisualColors.deepBlue, 1);
    this.defenseBaseGraphics.fillTriangle(x - 4, GROUND_Y - 35, x + 38, GROUND_Y - 68, x + 8, GROUND_Y - 28);
  }

  private createInterface(): void {
    this.controls = new InterceptionControlPanel(this, 140, 393, {
      onChange: (values) => this.refreshPrediction(values),
      onLaunch: () => this.launchDefender(),
      onReset: () => this.handleResultAction(),
    });
    this.telemetry = new InterceptionTelemetryPanel(this, 1143, 390);
    this.feedback = new FeedbackPanel(this, 648, 205);
  }

  private createOverlays(): void {
    this.setup = new InterceptionSetupPanel(this, this.progress, {
      onLevel: (level, difficulty) => this.startMission(level, difficulty, false),
      onFreeMode: () => {
        const difficulty = this.getDifficulty("easy");
        this.startMission(INTERCEPTION_LEVELS[0], difficulty, true);
      },
      onBack: () => new MissionManager(this).returnToSelection(),
    });
    this.summary = new InterceptionSummaryPanel(this, {
      onRetry: () => {
        if (this.level && this.difficulty) this.startMission(this.level, this.difficulty, false);
      },
      onNext: () => this.startNextLevel(),
      onLevels: () => this.returnToLevels(),
    });
  }

  private startMission(
    level: InterceptionLevel,
    difficulty: DifficultyConfig,
    freeMode: boolean,
  ): void {
    this.mode = freeMode ? "free" : "level";
    
    const generator = new ChallengeGenerator();
    const modifiedLevel = {
      ...level,
      enemyVelocity: generator.randomizeValue(level.enemyVelocity, difficulty.id, 0.15),
      enemyLaunchDelay: generator.randomizeValue(level.enemyLaunchDelay, difficulty.id, 0.20)
    };
    
    this.level = modifiedLevel;
    this.difficulty = difficulty;
    this.interception.configure(modifiedLevel, difficulty, freeMode);
    this.controls.setDomVisible(true);
    this.controls.applyLevel(modifiedLevel);
    this.controls.applyDifficultyMode(difficulty.mode, !difficulty.allowModeChange);
    this.levelText.setText(
      freeMode ? "Practica libre" : `Nivel ${level.id} - ${difficulty.name}`,
    );
    this.drawProtectedZone(level);
    this.prepareAttempt();
  }

  private prepareAttempt(): void {
    if (!this.level) return;
    this.enemyTimer?.remove(false);
    this.interception.resetAttempt();
    this.resolved = false;
    this.lastResult = null;
    this.feedback.hide();
    this.trails.clearActual();
    this.liveDistance.clear();
    this.enemyMissile.setVisible(true);
    this.defenderMissile.setVisible(false);
    this.controls.setWaitingForEnemy();
    this.updateMissileVisuals();
    this.refreshPrediction(this.controls.values);
    this.telemetry.updateData(this.interception.snapshot, "Amenaza en preparacion");
    this.stateText.setText("Alerta: el misil enemigo aparecera en un instante.");

    this.enemyTimer = this.time.delayedCall(
      Math.max(350, this.level.enemyLaunchDelay * 1000),
      () => {
        if (this.mode === "selecting" || this.resolved) return;
        this.interception.launchEnemy();
        this.controls.setPrepared();
        this.stateText.setText("Amenaza en vuelo. Lanza el misil defensor.");
      },
    );
  }

  private launchDefender(): void {
    const values = this.controls.values;
    if (!this.interception.launchDefender(values.velocity, values.angle)) return;
    SoundSystem.shared.play("launch");
    this.defenderMissile.setVisible(true);
    this.controls.setFlightState(true);
    this.stateText.setText("Intercepcion en curso...");
    this.crossingMarker.setVisible(false);
  }

  private refreshPrediction(values: InterceptionControlValues): void {
    if (!this.level || this.mode === "selecting" || this.resolved) return;
    const enemyPath = this.interception.getEnemyPredictedPath();
    const defenderPath = this.interception.getDefenderPredictedPath(
      values.velocity,
      values.angle,
    );
    const challenge = values.mode === "challenge" || this.difficulty?.id === "expert";
    if (challenge) {
      this.trails.drawDirectionStub(defenderPath);
      this.crossingMarker.setVisible(false);
      return;
    }

    const normal = this.difficulty?.id === "normal";
    this.trails.drawPredictions(
      normal ? enemyPath.slice(0, 42) : enemyPath,
      normal ? defenderPath.slice(0, 38) : defenderPath,
      true,
      true,
    );
    const crossing = this.interception.predictCrossing(values.velocity, values.angle);
    if (crossing && this.difficulty?.id === "easy") {
      this.crossingMarker
        .setPosition(this.toScreenX(crossing.x), this.toScreenY(crossing.y))
        .setVisible(true);
    } else {
      this.crossingMarker.setVisible(false);
    }
  }

  private updateMissileVisuals(): void {
    const snapshot = this.interception.snapshot;
    const enemy = snapshot.enemyState;
    this.enemyMissile
      .setPosition(this.toScreenX(enemy.x), this.toScreenY(Math.max(0, enemy.y)))
      .setRotation(Math.atan2(-enemy.vy, enemy.vx));
    if (snapshot.defenderState) {
      const defender = snapshot.defenderState;
      this.defenderMissile
        .setPosition(this.toScreenX(defender.x), this.toScreenY(Math.max(0, defender.y)))
        .setRotation(Math.atan2(-defender.vy, defender.vx));
    }

    const help = this.controls.values.mode === "help" && this.difficulty?.id !== "expert";
    this.collisionRing
      .setPosition(this.toScreenX(enemy.x), this.toScreenY(Math.max(0, enemy.y)))
      .setRadius(snapshot.collisionRadius * WORLD_SCALE)
      .setVisible(help && (
        snapshot.gameState === "enemy_flying" || snapshot.gameState === "both_flying"
      ));
  }

  private updateLiveGuidance(): void {
    this.liveDistance.clear();
    const snapshot = this.interception.snapshot;
    if (
      snapshot.gameState !== "both_flying"
      || !snapshot.defenderState
      || this.controls.values.mode !== "help"
    ) return;
    this.liveDistance.lineStyle(1.5, VisualColors.orange, 0.42);
    this.liveDistance.lineBetween(
      this.toScreenX(snapshot.enemyState.x),
      this.toScreenY(snapshot.enemyState.y),
      this.toScreenX(snapshot.defenderState.x),
      this.toScreenY(snapshot.defenderState.y),
    );
  }

  private resolveAttempt(): void {
    if (this.resolved || !this.level || !this.difficulty) return;
    this.resolved = true;
    this.enemyTimer?.remove(false);
    const result = this.interception.buildAttemptResult();
    this.lastResult = result;
    const snapshot = this.interception.snapshot;
    this.controls.setResultReady(result.intercepted);
    this.collisionRing.setVisible(false);
    this.liveDistance.clear();

    if (result.intercepted) {
      const x = this.toScreenX(
        (result.minDistanceEnemyPos.x + result.minDistanceDefPos.x) / 2,
      );
      const y = this.toScreenY(
        (result.minDistanceEnemyPos.y + result.minDistanceDefPos.y) / 2,
      );
      this.enemyMissile.setVisible(false);
      this.defenderMissile.setVisible(false);
      this.effects.explosion(x, y);
      this.commonEffects.flash(VisualColors.orange, 0.1, 190);
      this.commonEffects.successBurst(x, y);
      SoundSystem.shared.play("impact");
      this.stateText.setText("Intercepcion confirmada.");
    } else if (result.enemyHitGround) {
      this.enemyMissile.setVisible(false);
      this.effects.groundImpact(
        this.toScreenX(snapshot.enemyState.x),
        this.toScreenY(0),
      );
      this.commonEffects.flash(VisualColors.danger, 0.1, 200);
      SoundSystem.shared.play("impact");
      this.stateText.setText("La amenaza alcanzo la zona protegida.");
    } else {
      this.defenderMissile.setVisible(false);
      this.effects.markClosestApproach(
        this.toScreenX(result.minDistanceEnemyPos.x),
        this.toScreenY(result.minDistanceEnemyPos.y),
        this.toScreenX(result.minDistanceDefPos.x),
        this.toScreenY(result.minDistanceDefPos.y),
      );
      this.commonEffects.failureBurst(
        this.toScreenX(result.minDistanceDefPos.x),
        this.toScreenY(result.minDistanceDefPos.y),
      );
      this.stateText.setText(result.nearMiss ? "Casi intercepcion." : "Intercepcion fallida.");
    }

    if (this.mode === "level") {
      this.progress.saveResult(
        this.difficulty.id,
        this.level.id,
        result.stars,
        result.minDistance,
        result.minDistanceTime,
        result.precision,
        1,
        result.intercepted,
      );
    }

    this.time.delayedCall(520, () => {
      if (!this.scene.isActive()) return;
      SoundSystem.shared.play(result.intercepted ? "success" : "failure");
      this.feedback.show({
        success: result.intercepted,
        near: result.nearMiss,
        title: result.feedbackTitle,
        detail: result.feedbackDetail,
        explanation: result.feedbackExplanation,
        precision: result.precision,
      });
      this.telemetry.updateData(snapshot, result.feedbackTitle);
    });

    if (
      this.mode === "level"
      && !result.intercepted
      && !this.interception.hasAttemptsLeft
    ) {
      this.time.delayedCall(1500, () => this.showSummary());
    }
  }

  private handleResultAction(): void {
    if (!this.lastResult) return;
    if (this.mode === "free") {
      this.prepareAttempt();
      return;
    }
    if (this.lastResult.intercepted || !this.interception.hasAttemptsLeft) {
      this.showSummary();
    } else {
      this.prepareAttempt();
    }
  }

  private showSummary(): void {
    if (!this.lastResult || !this.level || !this.difficulty) return;
    this.controls.setDomVisible(false);
    const hasNext = this.level.id < INTERCEPTION_LEVELS.length;
    this.summary.show(
      this.lastResult,
      this.level,
      this.difficulty,
      this.interception.snapshot.attemptsUsed,
      hasNext,
    );
  }

  private startNextLevel(): void {
    if (!this.level || !this.difficulty) return;
    const next = INTERCEPTION_LEVELS.find((item) => item.id === this.level!.id + 1);
    if (next) this.startMission(next, this.difficulty, false);
    else this.returnToLevels();
  }

  private returnToLevels(): void {
    if (!this.difficulty) return;
    this.mode = "selecting";
    this.enemyTimer?.remove(false);
    this.controls.setDomVisible(false);
    this.enemyMissile.setVisible(false);
    this.defenderMissile.setVisible(false);
    this.trails.clearAll();
    this.feedback.hide();
    this.setup.showLevels(this.difficulty);
  }

  private drawProtectedZone(level: InterceptionLevel): void {
    this.protectedZone.clear();
    const x = this.toScreenX(level.protectedZoneX);
    const width = level.protectedZoneWidth * WORLD_SCALE;
    this.protectedZone.fillStyle(0xfef2f2, 0.9);
    this.protectedZone.fillRoundedRect(x, GROUND_Y - 18, width, 18, 5);
    this.protectedZone.lineStyle(2, VisualColors.danger, 0.75);
    this.protectedZone.strokeRoundedRect(x, GROUND_Y - 18, width, 18, 5);
    this.protectedZone.fillStyle(VisualColors.danger, 0.9);
    this.protectedZone.fillTriangle(x + width / 2, GROUND_Y - 48, x + width / 2 - 10, GROUND_Y - 24, x + width / 2 + 10, GROUND_Y - 24);
  }

  private getDifficulty(id: "easy" | "normal" | "expert"): DifficultyConfig {
    return DIFFICULTY_CONFIGS.find((item) => item.id === id) ?? DIFFICULTY_CONFIGS[0];
  }

  private statusFor(state: InterceptionGameState): string {
    switch (state) {
      case "ready": return "Preparado";
      case "enemy_flying": return "Amenaza en vuelo";
      case "both_flying": return "Ambos misiles en vuelo";
      case "intercepted": return "Intercepcion exitosa";
      case "enemy_hit_ground": return "Impacto enemigo";
      case "defender_landed": return "Defensor fuera de trayectoria";
      default: return "Configurando";
    }
  }

  private isTerminal(state: InterceptionGameState): boolean {
    return state === "intercepted"
      || state === "enemy_hit_ground"
      || state === "defender_landed";
  }

  private toScreenX(x: number): number {
    return SIM_X + 9 + x * WORLD_SCALE;
  }

  private toScreenY(y: number): number {
    return GROUND_Y - y * WORLD_SCALE;
  }
}
