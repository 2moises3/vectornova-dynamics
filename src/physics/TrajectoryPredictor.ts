import {
  ProjectilePhysics,
  type ProjectileState,
} from "./ProjectilePhysics";

export class TrajectoryPredictor {
  public static predict(
    physics: ProjectilePhysics,
    stepSeconds = 0.08,
    maximumSeconds = 30,
  ): ProjectileState[] {
    const points: ProjectileState[] = [];
    const limit = Math.min(physics.getFlightTime(), maximumSeconds);

    for (let time = 0; time <= limit; time += stepSeconds) {
      const state = physics.getStateAt(time);
      if (state.y < 0) break;
      points.push(state);
    }

    return points;
  }
}
