import Phaser from "phaser";
import { VisualColors } from "../theme/VisualTheme";

export class StarRating extends Phaser.GameObjects.Container {
  public constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    stars: number,
    size = 17,
  ) {
    super(scene, x, y);
    scene.add.existing(this);
    const clampedStars = Phaser.Math.Clamp(stars, 0, 3);
    for (let index = 0; index < 3; index += 1) {
      const star = scene.add.graphics();
      this.drawStar(
        star,
        (index - 1) * size * 2.45,
        0,
        size,
        index < clampedStars ? VisualColors.yellow : VisualColors.panelLight,
      );
      star.setScale(0.35).setAlpha(0);
      this.add(star);
      scene.tweens.add({
        targets: star,
        scale: 1,
        alpha: 1,
        duration: 260,
        delay: 100 + index * 110,
        ease: "Back.Out",
      });
    }
  }

  private drawStar(
    graphics: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    radius: number,
    color: number,
  ): void {
    const points: Phaser.Types.Math.Vector2Like[] = [];
    for (let index = 0; index < 10; index += 1) {
      const angle = -Math.PI / 2 + index * Math.PI / 5;
      const pointRadius = index % 2 === 0 ? radius : radius * 0.46;
      points.push({
        x: x + Math.cos(angle) * pointRadius,
        y: y + Math.sin(angle) * pointRadius,
      });
    }
    graphics.fillStyle(color, 1);
    graphics.lineStyle(1, indexColor(color), 0.35);
    graphics.fillPoints(points, true);
    graphics.strokePoints(points, true);
  }
}

function indexColor(color: number): number {
  return color === VisualColors.panelLight ? VisualColors.muted : VisualColors.orange;
}
