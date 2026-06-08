import Phaser from "phaser";
import { VisualColors, VisualFonts, VisualHex } from "../game/theme/VisualTheme";

export class DeliveryZone extends Phaser.GameObjects.Container {
  private readonly outer: Phaser.GameObjects.Ellipse;
  private readonly inner: Phaser.GameObjects.Ellipse;

  public constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    scene.add.existing(this);
    this.outer = scene.add.ellipse(0, 0, 100, 30, 0xffffff, 0.72)
      .setStrokeStyle(3, VisualColors.cyan, 0.95);
    this.inner = scene.add.ellipse(0, 0, 58, 17, VisualColors.cyan, 0.12)
      .setStrokeStyle(2, VisualColors.deepBlue, 0.9);
    const center = scene.add.circle(0, 0, 4, VisualColors.orange, 0.9);
    const label = scene.add.text(0, 25, "Zona de entrega", {
      color: VisualHex.deepBlue,
      fontFamily: VisualFonts.body,
      fontSize: "10px",
      fontStyle: "bold",
    }).setOrigin(0.5);
    this.add([this.outer, this.inner, center, label]);
    this.setDepth(5);
    scene.tweens.add({
      targets: this.inner,
      scale: { from: 0.88, to: 1.08 },
      alpha: { from: 0.65, to: 1 },
      duration: 850,
      yoyo: true,
      repeat: -1,
    });
  }

  public setRadiusPixels(radius: number): void {
    this.outer.setDisplaySize(radius * 2, Math.max(20, radius * 0.55));
    this.inner.setDisplaySize(radius * 1.12, Math.max(12, radius * 0.32));
  }

  public celebrate(): void {
    this.scene.tweens.add({
      targets: this,
      scale: 1.18,
      duration: 180,
      yoyo: true,
      repeat: 2,
    });
  }
}
