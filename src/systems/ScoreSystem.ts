export class ScoreSystem {
  private score = 0;
  private attempts = 0;

  public registerAttempt(): void {
    this.attempts += 1;
  }

  public registerHit(points = 1000): void {
    this.score += Math.max(0, points);
  }

  public reset(): void {
    this.score = 0;
    this.attempts = 0;
  }

  public get snapshot(): Readonly<{ score: number; attempts: number }> {
    return { score: this.score, attempts: this.attempts };
  }
}
