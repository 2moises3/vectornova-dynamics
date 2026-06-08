import type { ProjectileConfig, ProjectileState } from "../../physics/ProjectilePhysics";
import { ProjectilePhysics } from "../../physics/ProjectilePhysics";
import { TrajectoryPredictor } from "../../physics/TrajectoryPredictor";

export interface PredictionSnapshot {
  points: ProjectileState[];
  v0x: number;
  v0y: number;
  flightTime: number;
  maximumHeight: number;
  range: number;
  impactX: number;
  targetError: number;
}

export class PredictionSystem {
  public calculate(config: ProjectileConfig, targetX: number): PredictionSnapshot {
    const physics = new ProjectilePhysics(config);
    const { v0x, v0y } = physics.getInitialVelocity();
    const flightTime = physics.getFlightTime();
    const range = v0x * flightTime;
    const impactX = config.x0 + range;

    return {
      points: TrajectoryPredictor.predict(physics, 0.06, 40),
      v0x,
      v0y,
      flightTime,
      maximumHeight: physics.getMaximumHeight(),
      range,
      impactX,
      targetError: impactX - targetX,
    };
  }

  public getSuggestion(snapshot: PredictionSnapshot): string {
    if (Math.abs(snapshot.targetError) <= 3) {
      return "La solución está cerca del objetivo.";
    }
    return snapshot.targetError < 0
      ? "Prueba aumentando la velocidad o el ángulo."
      : "Prueba reduciendo la velocidad o el ángulo.";
  }
}
