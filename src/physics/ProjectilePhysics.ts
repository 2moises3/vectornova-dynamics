export interface ProjectileConfig {
  x0: number;
  y0: number;
  v0: number;
  thetaDeg: number;
  vRel?: number;
  gravity: number;
}

export interface ProjectileState {
  time: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  speed: number;
}

export class ProjectilePhysics {
  private config: ProjectileConfig;
  private time = 0;

  public constructor(config: ProjectileConfig) {
    this.config = { ...config, vRel: config.vRel ?? 0 };
  }

  public reset(config: ProjectileConfig = this.config): ProjectileState {
    this.config = { ...config, vRel: config.vRel ?? 0 };
    this.time = 0;
    return this.getStateAt(0);
  }

  public step(deltaSeconds: number): ProjectileState {
    this.time += Math.max(0, deltaSeconds);
    return this.getStateAt(this.time);
  }

  public getStateAt(time: number): ProjectileState {
    const { x0, y0, gravity } = this.config;
    const { v0x, v0y } = this.getInitialVelocity();
    const x = x0 + v0x * time;
    const y = y0 + v0y * time - 0.5 * gravity * time * time;
    const vy = v0y - gravity * time;

    return {
      time,
      x,
      y,
      vx: v0x,
      vy,
      speed: Math.hypot(v0x, vy),
    };
  }

  public getInitialVelocity(): { v0x: number; v0y: number } {
    const thetaRad = PhaserMath.degToRad(this.config.thetaDeg);
    return {
      v0x: this.config.v0 * Math.cos(thetaRad) + (this.config.vRel ?? 0),
      v0y: this.config.v0 * Math.sin(thetaRad),
    };
  }

  public getMaximumHeight(): number {
    const { v0y } = this.getInitialVelocity();
    return this.config.y0 + (v0y * v0y) / (2 * this.config.gravity);
  }

  public getFlightTime(): number {
    const { v0y } = this.getInitialVelocity();
    const { y0, gravity } = this.config;
    return (v0y + Math.sqrt(v0y * v0y + 2 * gravity * y0)) / gravity;
  }

  public getConfig(): Readonly<ProjectileConfig> {
    return this.config;
  }
}

const PhaserMath = {
  degToRad: (degrees: number): number => degrees * Math.PI / 180,
};
