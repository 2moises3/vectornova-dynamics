export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export class CollisionSystem {
  public static pointInBounds(point: { x: number; y: number }, bounds: Bounds): boolean {
    return point.x >= bounds.x
      && point.x <= bounds.x + bounds.width
      && point.y >= bounds.y
      && point.y <= bounds.y + bounds.height;
  }

  public static circlesOverlap(
    first: { x: number; y: number; radius: number },
    second: { x: number; y: number; radius: number },
  ): boolean {
    return Math.hypot(first.x - second.x, first.y - second.y)
      <= first.radius + second.radius;
  }

  public static boundsOverlap(first: Bounds, second: Bounds): boolean {
    return first.x < second.x + second.width
      && first.x + first.width > second.x
      && first.y < second.y + second.height
      && first.y + first.height > second.y;
  }
}
