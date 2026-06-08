import Phaser from "phaser";
import { TacticalColors } from "../theme/TacticalTheme";

export class ParticleField extends Phaser.GameObjects.Container {
  public constructor(
    scene: Phaser.Scene,
    count = 24,
    width = 1280,
    height = 720,
  ) {
    super(scene, 0, 0);
    scene.add.existing(this);

    for (let index = 0; index < count; index += 1) {
      const particle = scene.add.circle(
        Phaser.Math.Between(0, width),
        Phaser.Math.Between(0, height),
        Phaser.Math.FloatBetween(0.8, 2.1),
        index % 4 === 0 ? TacticalColors.cyan : TacticalColors.radar,
        Phaser.Math.FloatBetween(0.08, 0.3),
      );
      this.add(particle);
      scene.tweens.add({
        targets: particle,
        x: `+=${Phaser.Math.Between(30, 100)}`,
        y: `-=${Phaser.Math.Between(20, 80)}`,
        alpha: { from: particle.alpha, to: 0.02 },
        duration: Phaser.Math.Between(3000, 7600),
        yoyo: true,
        repeat: -1,
        delay: Phaser.Math.Between(0, 1200),
      });
    }
    this.setDepth(-50);
  }
}
