import type { ProjectileState } from "../../physics/ProjectilePhysics";

export interface NavalTargetZone {
  centerX: number;
  centerY: number;
  radius: number;
  minX: number;
  maxX: number;
  deckHeight: number;
}

export type NavalShotOutcome =
  | { type: "collision"; state: ProjectileState; error: number }
  | { type: "water"; state: ProjectileState; error: number }
  | { type: "out"; state: ProjectileState; error: number };

export class NavalImpactSystem {
  public evaluate(
    previous: ProjectileState,
    current: ProjectileState,
    target: NavalTargetZone,
  ): NavalShotOutcome | null {
    const distance = this.distanceToSegment(
      target.centerX,
      target.centerY,
      previous.x,
      previous.y,
      current.x,
      current.y,
    );
    const crossesDeck = current.y <= target.deckHeight
      && previous.y >= 0
      && current.x >= target.minX
      && current.x <= target.maxX;

    if (distance <= target.radius || crossesDeck) {
      return {
        type: "collision",
        state: current,
        error: current.x - target.centerX,
      };
    }

    if (current.y <= 0 && previous.y > 0) {
      const waterState = this.interpolateAtWater(previous, current);
      return {
        type: "water",
        state: waterState,
        error: waterState.x - target.centerX,
      };
    }

    if (current.x > target.maxX + 80 || current.x < -30) {
      return {
        type: "out",
        state: current,
        error: current.x - target.centerX,
      };
    }

    return null;
  }

  private interpolateAtWater(
    previous: ProjectileState,
    current: ProjectileState,
  ): ProjectileState {
    const difference = previous.y - current.y;
    const ratio = difference === 0 ? 1 : previous.y / difference;
    return {
      ...current,
      time: previous.time + (current.time - previous.time) * ratio,
      x: previous.x + (current.x - previous.x) * ratio,
      y: 0,
      vy: previous.vy + (current.vy - previous.vy) * ratio,
    };
  }

  private distanceToSegment(
    pointX: number,
    pointY: number,
    startX: number,
    startY: number,
    endX: number,
    endY: number,
  ): number {
    const dx = endX - startX;
    const dy = endY - startY;
    const lengthSquared = dx * dx + dy * dy;
    if (lengthSquared === 0) return Math.hypot(pointX - startX, pointY - startY);
    const ratio = Math.max(
      0,
      Math.min(1, ((pointX - startX) * dx + (pointY - startY) * dy) / lengthSquared),
    );
    return Math.hypot(
      pointX - (startX + ratio * dx),
      pointY - (startY + ratio * dy),
    );
  }
}
