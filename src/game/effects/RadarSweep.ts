import Phaser from "phaser";
import { TacticalColors } from "../theme/TacticalTheme";

export class RadarSweep extends Phaser.GameObjects.Container {
  private readonly sweep: Phaser.GameObjects.Graphics;

  public constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    radius: number,
    alpha = 0.32,
  ) {
    super(scene, x, y);
    scene.add.existing(this);

    const radar = scene.add.graphics();
    radar.lineStyle(1, TacticalColors.radar, alpha * 0.55);
    radar.strokeCircle(0, 0, radius);
    radar.strokeCircle(0, 0, radius * 0.66);
    radar.strokeCircle(0, 0, radius * 0.33);
    radar.lineBetween(-radius, 0, radius, 0);
    radar.lineBetween(0, -radius, 0, radius);

    this.sweep = scene.add.graphics();
    this.sweep.fillStyle(TacticalColors.radar, alpha * 0.22);
    this.sweep.slice(0, 0, radius, -0.12, 0.62, false);
    this.sweep.fillPath();
    this.sweep.lineStyle(2, TacticalColors.radar, alpha);
    this.sweep.lineBetween(0, 0, radius, 0);
    this.add([radar, this.sweep]);

    scene.tweens.add({
      targets: this.sweep,
      angle: 360,
      duration: 4200,
      repeat: -1,
      ease: "Linear",
    });
  }
}
