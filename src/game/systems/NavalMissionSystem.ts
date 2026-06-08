import type { DifficultyConfig } from "../types/Difficulty";
import type { NavalLevel } from "../types/NavalLevel";

export type MissionOutcome = "victory" | "defeat" | "ongoing";

export interface MissionShotResult {
  outcome: MissionOutcome;
  stars: number;
  attemptsUsed: number;
  attemptsRemaining: number;
}

export interface MissionSnapshot {
  levelId: number;
  levelName: string;
  difficultyName: string;
  maxAttempts: number;
  attemptsUsed: number;
  attemptsRemaining: number;
  toleranceMeters: number;
  stars: number;
  bestError: number | null;
  bestPrecision: number;
  outcome: MissionOutcome;
  isFinished: boolean;
}

export class NavalMissionSystem {
  private level!: NavalLevel;
  private difficulty!: DifficultyConfig;
  private maxAttempts = 5;
  private toleranceMeters = 3;
  private attemptsUsed = 0;
  private bestError: number | null = null;
  private bestPrecision = 0;
  private stars = 0;
  private outcome: MissionOutcome = "ongoing";

  public configure(level: NavalLevel, difficulty: DifficultyConfig): void {
    this.level = level;
    this.difficulty = difficulty;
    // Always use the level-specific per-difficulty attempt count
    this.maxAttempts = level.maxAttempts[difficulty.id];
    this.toleranceMeters =
      level.toleranceMeters > 0 ? level.toleranceMeters : difficulty.toleranceMeters;
    this.attemptsUsed = 0;
    this.bestError = null;
    this.bestPrecision = 0;
    this.stars = 0;
    this.outcome = "ongoing";
  }

  public get isFinished(): boolean {
    return this.outcome !== "ongoing";
  }

  public get attemptsRemaining(): number {
    return Math.max(0, this.maxAttempts - this.attemptsUsed);
  }

  public get snapshot(): MissionSnapshot {
    return {
      levelId: this.level?.id ?? 0,
      levelName: this.level?.name ?? "",
      difficultyName: this.difficulty?.name ?? "",
      maxAttempts: this.maxAttempts,
      attemptsUsed: this.attemptsUsed,
      attemptsRemaining: this.attemptsRemaining,
      toleranceMeters: this.toleranceMeters,
      stars: this.stars,
      bestError: this.bestError,
      bestPrecision: this.bestPrecision,
      outcome: this.outcome,
      isFinished: this.isFinished,
    };
  }

  /**
   * Called after each shot lands. Returns the result of this shot and whether
   * the level is now finished.
   */
  public registerShot(
    absoluteError: number,
    isHit: boolean,
    targetDistance: number,
  ): MissionShotResult {
    this.attemptsUsed += 1;

    const precision = Math.max(
      0,
      Math.min(100, 100 - (absoluteError / Math.max(1, targetDistance)) * 100),
    );
    this.bestPrecision = Math.max(this.bestPrecision, precision);
    this.bestError =
      this.bestError === null ? absoluteError : Math.min(this.bestError, absoluteError);

    // Compute stars for THIS shot
    const shotStars = this.computeStars(absoluteError, isHit);
    this.stars = Math.max(this.stars, shotStars);

    // Level completion: hit OR within tolerance
    const levelCompleted = isHit || absoluteError <= this.toleranceMeters;

    if (levelCompleted) {
      this.outcome = "victory";
    } else if (this.attemptsUsed >= this.maxAttempts) {
      this.outcome = "defeat";
      // Still give stars if very close, even without a confirmed hit
      if (this.stars === 0 && absoluteError <= this.toleranceMeters * 2.5) {
        this.stars = 1;
      }
    }

    return {
      outcome: this.outcome,
      stars: this.stars,
      attemptsUsed: this.attemptsUsed,
      attemptsRemaining: this.attemptsRemaining,
    };
  }

  private computeStars(absoluteError: number, isHit: boolean): number {
    if (isHit || absoluteError <= 1) return 3;
    if (absoluteError <= 5) return 2;
    if (absoluteError <= 12) return 1;
    return 0;
  }
}
