import type {
  ProjectileConfig,
  ProjectileState,
} from "../../physics/ProjectilePhysics";
import { ProjectilePhysics } from "../../physics/ProjectilePhysics";

export class ProjectileFlightSystem {
  private physics!: ProjectilePhysics;
  private state!: ProjectileState;
  private flying = false;

  public configure(config: ProjectileConfig): ProjectileState {
    this.physics = new ProjectilePhysics(config);
    this.state = this.physics.getStateAt(0);
    this.flying = false;
    return this.state;
  }

  public launch(): ProjectileState {
    this.state = this.physics.reset();
    this.flying = true;
    return this.state;
  }

  public update(deltaSeconds: number): ProjectileState {
    if (this.flying) {
      this.state = this.physics.step(Math.max(0, deltaSeconds));
    }
    return this.state;
  }

  public stop(): void {
    this.flying = false;
  }

  public get isFlying(): boolean {
    return this.flying;
  }

  public get currentState(): Readonly<ProjectileState> {
    return this.state;
  }

  public get projectilePhysics(): ProjectilePhysics {
    return this.physics;
  }
}
