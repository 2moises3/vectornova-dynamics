import Phaser from "phaser";
import type { AirdropPackageState } from "./AirdropPhysicsSystem";

export class PackageTrailSystem {
  private readonly prediction: Phaser.GameObjects.Graphics;
  private readonly actual: Phaser.GameObjects.Graphics;
  private readonly impactMarker: Phaser.GameObjects.Container;
  private readonly idealMarker: Phaser.GameObjects.Container;

  public constructor(
    scene: Phaser.Scene,
    private readonly toX: (x: number) => number,
    private readonly toY: (y: number) => number,
    parent: Phaser.GameObjects.Container,
  ) {
    this.prediction = scene.add.graphics().setDepth(3);
    this.actual = scene.add.graphics().setDepth(8);
    this.impactMarker = this.createMarker(scene, 0xf97316, "Caida estimada");
    this.idealMarker = this.createMarker(scene, 0x2563eb, "Soltar aqui");
    parent.add([this.prediction, this.actual, this.impactMarker, this.idealMarker]);
  }

  public drawPrediction(
    points: readonly { x: number; y: number }[],
    impactX: number,
    idealReleaseX: number,
    full: boolean,
  ): void {
    this.prediction.clear();
    this.impactMarker.setVisible(false);
    this.idealMarker.setVisible(false);
    if (!full || points.length < 2) return;

    this.prediction.lineStyle(2, 0x06b6d4, 0.65);
    for (let i = 1; i < points.length; i += 2) {
      this.prediction.lineBetween(
        this.toX(points[i - 1].x),
        this.toY(points[i - 1].y),
        this.toX(points[i].x),
        this.toY(points[i].y),
      );
    }
    this.impactMarker.setPosition(this.toX(impactX), this.toY(0) - 15).setVisible(true);
    this.idealMarker.setPosition(this.toX(idealReleaseX), this.toY(0) - 14).setVisible(true);
  }

  public drawPartial(points: readonly { x: number; y: number }[]): void {
    this.prediction.clear();
    this.impactMarker.setVisible(false);
    this.idealMarker.setVisible(false);
    const visible = points.slice(0, Math.min(14, points.length));
    this.prediction.lineStyle(2.5, 0x06b6d4, 0.62);
    for (let i = 1; i < visible.length; i += 2) {
      this.prediction.lineBetween(
        this.toX(visible[i - 1].x),
        this.toY(visible[i - 1].y),
        this.toX(visible[i].x),
        this.toY(visible[i].y),
      );
    }
  }

  public drawActual(points: readonly AirdropPackageState[], enabled: boolean): void {
    this.actual.clear();
    if (!enabled || points.length < 1) return;
    
    // Cola visual animada
    const visible = points.slice(-55);
    for (let i = 1; i < visible.length; i += 1) {
      const progress = i / visible.length;
      this.actual.lineStyle(1 + progress * 2.5, 0xf97316, 0.15 + progress * 0.65);
      this.actual.lineBetween(
        this.toX(visible[i - 1].x),
        this.toY(visible[i - 1].y),
        this.toX(visible[i].x),
        this.toY(visible[i].y),
      );
    }

    // Puntos analíticos (10 veces por segundo)
    let lastTimeMark = -1;
    points.forEach((p) => {
      const timeMark = Math.floor(p.time * 10);
      if (timeMark > lastTimeMark) {
        lastTimeMark = timeMark;
        this.actual.fillStyle(0xf97316, 0.9);
        this.actual.fillCircle(this.toX(p.x), this.toY(p.y), 3);
      }
    });
  }

  public clearActual(): void {
    this.actual.clear();
  }

  public clearAll(): void {
    this.prediction.clear();
    this.actual.clear();
    this.impactMarker.setVisible(false);
    this.idealMarker.setVisible(false);
  }

  private createMarker(
    scene: Phaser.Scene,
    color: number,
    label: string,
  ): Phaser.GameObjects.Container {
    const line = scene.add.rectangle(0, 0, 3, 28, color, 0.9);
    const ring = scene.add.circle(0, 12, 9, color, 0.08).setStrokeStyle(2, color, 0.9);
    const text = scene.add.text(0, -20, label, {
      color: `#${color.toString(16).padStart(6, "0")}`,
      fontSize: "9px",
      fontStyle: "bold",
      backgroundColor: "#FFFFFFCC",
      padding: { x: 4, y: 2 },
    }).setOrigin(0.5);
    return scene.add.container(0, 0, [line, ring, text]).setVisible(false).setDepth(7);
  }
}
