import Phaser from "phaser";
import {
  VisualColors,
  VisualFonts,
  VisualHex,
} from "../game/theme/VisualTheme";

export class Target extends Phaser.GameObjects.Container {
  public constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    scene.add.existing(this);

    const halo = scene.add.circle(0, 0, 31, VisualColors.danger, 0.07)
      .setStrokeStyle(2, VisualColors.danger, 0.78);
    const center = scene.add.circle(0, 0, 7, VisualColors.danger, 0.3)
      .setStrokeStyle(2, VisualColors.yellow, 0.9);
    const cross = scene.add.graphics();
    cross.lineStyle(1.5, VisualColors.danger, 0.72);
    cross.lineBetween(-43, 0, -18, 0);
    cross.lineBetween(18, 0, 43, 0);
    cross.lineBetween(0, -43, 0, -18);
    cross.lineBetween(0, 18, 0, 43);
    const label = scene.add.text(0, -54, "Objetivo", {
      color: VisualHex.surface,
      fontFamily: VisualFonts.body,
      fontSize: "10px",
      fontStyle: "bold",
      backgroundColor: VisualHex.danger,
      padding: { x: 8, y: 4 },
    }).setOrigin(0.5);
    this.add([halo, cross, center, label]);
    this.setDepth(10);

    scene.tweens.add({
      targets: halo,
      scale: { from: 0.9, to: 1.12 },
      alpha: { from: 0.55, to: 1 },
      duration: 850,
      yoyo: true,
      repeat: -1,
    });
  }
}
