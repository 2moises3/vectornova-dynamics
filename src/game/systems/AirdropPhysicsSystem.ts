export interface AirdropPhysicsConfig {
  x0: number;
  y0: number;
  horizontalVelocity: number;
  gravity: number;
  windAcceleration?: number;
}

export interface AirdropPackageState {
  time: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  speed: number;
}

export interface AirdropPrediction {
  fallTime: number;
  impactX: number;
  horizontalRange: number;
  idealReleaseX: number;
  targetError: number;
}

export class AirdropPhysicsSystem {
  private config!: AirdropPhysicsConfig;
  private elapsed = 0;

  public configure(config: AirdropPhysicsConfig): AirdropPackageState {
    this.config = { ...config, windAcceleration: config.windAcceleration ?? 0 };
    this.elapsed = 0;
    return this.getStateAt(0);
  }

  public step(deltaSeconds: number): AirdropPackageState {
    this.elapsed += Math.max(0, deltaSeconds);
    return this.getStateAt(this.elapsed);
  }

  public getStateAt(time: number): AirdropPackageState {
    const wind = this.config.windAcceleration ?? 0;
    const x =
      this.config.x0
      + this.config.horizontalVelocity * time
      + 0.5 * wind * time * time;
    const y = this.config.y0 - 0.5 * this.config.gravity * time * time;
    const vx = this.config.horizontalVelocity + wind * time;
    const vy = -this.config.gravity * time;
    return { time, x, y, vx, vy, speed: Math.hypot(vx, vy) };
  }

  public predict(targetX: number): AirdropPrediction {
    const fallTime = Math.sqrt((2 * this.config.y0) / this.config.gravity);
    const state = this.getStateAt(fallTime);
    const horizontalRange = state.x - this.config.x0;
    return {
      fallTime,
      impactX: state.x,
      horizontalRange,
      idealReleaseX: targetX - horizontalRange,
      targetError: state.x - targetX,
    };
  }
}
