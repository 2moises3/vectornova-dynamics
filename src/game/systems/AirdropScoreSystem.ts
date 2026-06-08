export interface AirdropScore {
  success: boolean;
  near: boolean;
  precision: number;
  stars: number;
}

export class AirdropScoreSystem {
  public evaluate(absoluteError: number, targetRadius: number): AirdropScore {
    const success = absoluteError <= targetRadius;
    const near = !success && absoluteError <= Math.max(7, targetRadius * 1.8);
    return {
      success,
      near,
      precision: Math.max(0, Math.min(100, 100 * (1 - absoluteError / 25))),
      stars: absoluteError <= 1 ? 3 : absoluteError <= 3 ? 2 : absoluteError <= 7 ? 1 : 0,
    };
  }
}
