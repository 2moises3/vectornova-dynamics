export interface NavalScoreSnapshot {
  attempts: number;
  bestError: number | null;
  precision: number;
  bestPrecision: number;
  stars: number;
  status:
    | "Preparado"
    | "Proyectil en vuelo"
    | "Impacto confirmado"
    | "Casi aciertas"
    | "Disparo fallido";
}

export type NavalResult = "hit" | "near" | "miss";

export class NavalScoreSystem {
  private attempts = 0;
  private bestError: number | null = null;
  private precision = 0;
  private bestPrecision = 0;
  private stars = 0;
  private status: NavalScoreSnapshot["status"] = "Preparado";

  public startAttempt(): void {
    this.attempts += 1;
    this.status = "Proyectil en vuelo";
  }

  public registerResult(
    error: number,
    targetDistance: number,
    result: NavalResult,
  ): void {
    const absoluteError = Math.abs(error);
    this.precision = Math.max(
      0,
      Math.min(100, 100 - absoluteError / Math.max(1, targetDistance) * 100),
    );
    this.bestPrecision = Math.max(this.bestPrecision, this.precision);
    this.bestError = this.bestError === null
      ? absoluteError
      : Math.min(this.bestError, absoluteError);
    this.stars = absoluteError <= 1 ? 3 : absoluteError <= 5 ? 2 : absoluteError <= 12 ? 1 : 0;
    this.status = result === "hit"
      ? "Impacto confirmado"
      : result === "near"
        ? "Casi aciertas"
        : "Disparo fallido";
  }

  public prepare(): void {
    this.status = "Preparado";
  }

  public get snapshot(): Readonly<NavalScoreSnapshot> {
    return {
      attempts: this.attempts,
      bestError: this.bestError,
      precision: this.precision,
      bestPrecision: this.bestPrecision,
      stars: this.stars,
      status: this.status,
    };
  }
}
