import Phaser from "phaser";
import type { ProjectileState } from "../../physics/ProjectilePhysics";

export class MissileTrailSystem {
  private readonly enemyTrail: Phaser.GameObjects.Graphics;
  private readonly defenderTrail: Phaser.GameObjects.Graphics;
  private readonly predictions: Phaser.GameObjects.Graphics;

  public constructor(
    scene: Phaser.Scene,
    private readonly toX: (x: number) => number,
    private readonly toY: (y: number) => number,
    parent: Phaser.GameObjects.Container,
  ) {
    this.predictions = scene.add.graphics().setDepth(2);
    this.enemyTrail = scene.add.graphics().setDepth(4);
    this.defenderTrail = scene.add.graphics().setDepth(4);
    parent.add([this.predictions, this.enemyTrail, this.defenderTrail]);
  }

  public drawPredictions(
    enemyPath: readonly { x: number; y: number }[],
    defenderPath: readonly { x: number; y: number }[],
    showEnemy: boolean,
    showDefender: boolean,
  ): void {
    this.predictions.clear();
    if (showEnemy) this.drawDashed(enemyPath, 0xef4444, 0.45);
    if (showDefender) this.drawDashed(defenderPath, 0x06b6d4, 0.55);
  }

  public drawDirectionStub(path: readonly { x: number; y: number }[]): void {
    this.predictions.clear();
    if (path.length < 2) return;
    const end = path[Math.min(8, path.length - 1)];
    this.predictions.lineStyle(3, 0x2563eb, 0.85);
    this.predictions.lineBetween(
      this.toX(path[0].x),
      this.toY(path[0].y),
      this.toX(end.x),
      this.toY(end.y),
    );
  }

  public drawActual(
    enemy: readonly ProjectileState[],
    defender: readonly ProjectileState[],
    defenderTrailEnabled: boolean,
  ): void {
    this.drawTrail(this.enemyTrail, enemy, 0xef4444, 0xf97316, true);
    if (defenderTrailEnabled) {
      this.drawTrail(this.defenderTrail, defender, 0x06b6d4, 0x2563eb, false);
    } else {
      this.defenderTrail.clear();
    }
  }

  public clearActual(): void {
    this.enemyTrail.clear();
    this.defenderTrail.clear();
  }

  public clearAll(): void {
    this.clearActual();
    this.predictions.clear();
  }

  private drawTrail(
    graphics: Phaser.GameObjects.Graphics,
    points: readonly ProjectileState[],
    color: number,
    core: number,
    smoky: boolean,
  ): void {
    graphics.clear();
    const visible = points.slice(-55);
    for (let i = 1; i < visible.length; i += 1) {
      const progress = i / visible.length;
      graphics.lineStyle(1 + progress * 3.5, color, 0.12 + progress * 0.72);
      graphics.lineBetween(
        this.toX(visible[i - 1].x),
        this.toY(visible[i - 1].y),
        this.toX(visible[i].x),
        this.toY(visible[i].y),
      );
      if (i % 4 === 0) {
        graphics.fillStyle(smoky ? 0x94a3b8 : core, (1 - progress) * 0.22 + 0.08);
        graphics.fillCircle(
          this.toX(visible[i].x),
          this.toY(visible[i].y),
          smoky ? 2.5 + (1 - progress) * 3 : 2.5,
        );
      }
    }

    // Puntos analíticos (10 veces por segundo)
    let lastTimeMark = -1;
    points.forEach((p) => {
      const timeMark = Math.floor(p.time * 10);
      if (timeMark > lastTimeMark) {
        lastTimeMark = timeMark;
        graphics.fillStyle(core, 0.8);
        graphics.fillCircle(this.toX(p.x), this.toY(p.y), 3);
      }
    });
  }

  private drawDashed(
    points: readonly { x: number; y: number }[],
    color: number,
    alpha: number,
  ): void {
    this.predictions.lineStyle(2, color, alpha);
    for (let i = 1; i < points.length; i += 2) {
      this.predictions.lineBetween(
        this.toX(points[i - 1].x),
        this.toY(points[i - 1].y),
        this.toX(points[i].x),
        this.toY(points[i].y),
      );
    }
  }
}
