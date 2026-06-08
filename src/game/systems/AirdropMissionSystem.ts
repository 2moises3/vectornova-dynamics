import type { DifficultyConfig } from "../types/Difficulty";
import type { AirdropLevel } from "../types/AirdropLevel";
import { AirdropFeedbackSystem } from "./AirdropFeedbackSystem";
import { AirdropScoreSystem } from "./AirdropScoreSystem";

export type AirdropState =
  | "idle"
  | "drone_flying"
  | "package_falling"
  | "success"
  | "near"
  | "miss"
  | "drone_escaped";

export interface AirdropResult {
  state: "success" | "near" | "miss" | "drone_escaped";
  success: boolean;
  near: boolean;
  error: number;
  absoluteError: number;
  precision: number;
  stars: number;
  title: string;
  detail: string;
  explanation: string;
}

const DIFFICULTY_TUNING = {
  easy: { speed: 0.86, radius: 1.3, height: 0.95 },
  normal: { speed: 1, radius: 1, height: 1 },
  expert: { speed: 1.14, radius: 0.72, height: 1.1 },
} as const;

export class AirdropMissionSystem {
  private readonly score = new AirdropScoreSystem();
  private readonly feedback = new AirdropFeedbackSystem();
  private level!: AirdropLevel;
  private difficulty!: DifficultyConfig;
  private attemptsUsed = 0;
  private maxAttempts = 0;

  public configure(
    level: AirdropLevel,
    difficulty: DifficultyConfig,
    unlimited = false,
  ): void {
    this.level = level;
    this.difficulty = difficulty;
    this.attemptsUsed = 0;
    this.maxAttempts = unlimited
      ? Number.POSITIVE_INFINITY
      : level.maxAttempts[difficulty.id];
  }

  public registerAttempt(): void {
    this.attemptsUsed += 1;
  }

  public evaluate(impactX: number, targetX: number): AirdropResult {
    const error = impactX - targetX;
    const absoluteError = Math.abs(error);
    const { success, near, precision, stars } =
      this.score.evaluate(absoluteError, this.targetRadius);
    const state = success ? "success" : near ? "near" : "miss";
    return {
      state,
      success,
      near,
      error,
      absoluteError,
      precision,
      stars,
      title: success ? "Entrega exitosa" : near ? "Casi entrega" : "Entrega fallida",
      detail: absoluteError <= 0.05
        ? "El paquete cayo en el centro de la zona."
        : `El paquete cayo a ${absoluteError.toFixed(1)} m ${error < 0 ? "antes" : "despues"} del objetivo.`,
      explanation: this.feedback.explain(error, success, this.level),
    };
  }

  public escapedResult(): AirdropResult {
    return {
      state: "drone_escaped",
      success: false,
      near: false,
      error: 0,
      absoluteError: Infinity,
      precision: 0,
      stars: 0,
      title: "Entrega no realizada",
      detail: "El dron abandono el area sin soltar el paquete.",
      explanation: "Suelta el paquete antes de que el dron salga del espacio de entrega.",
    };
  }

  public get droneSpeed(): number {
    return this.level.droneSpeed * DIFFICULTY_TUNING[this.difficulty.id].speed;
  }

  public get droneHeight(): number {
    return this.level.droneHeight * DIFFICULTY_TUNING[this.difficulty.id].height;
  }

  public get targetRadius(): number {
    return this.level.targetRadius * DIFFICULTY_TUNING[this.difficulty.id].radius;
  }

  public get attempts(): number {
    return this.attemptsUsed;
  }

  public get attemptsLimit(): number {
    return this.maxAttempts;
  }

  public get hasAttemptsLeft(): boolean {
    return this.attemptsUsed < this.maxAttempts;
  }
}
