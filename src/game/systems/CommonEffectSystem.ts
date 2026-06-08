import Phaser from "phaser";
import { VisualColors } from "../theme/VisualTheme";

export class CommonEffectSystem {
  public constructor(
    private readonly scene: Phaser.Scene,
    private readonly parent?: Phaser.GameObjects.Container,
  ) {}

  public targetPulse(
    x: number,
    y: number,
    color: number = VisualColors.deepBlue,
    radius = 16,
  ): void {
    const ring = this.scene.add.circle(x, y, radius, color, 0.05)
      .setStrokeStyle(2, color, 0.82)
      .setDepth(65);
    this.register(ring);
    this.scene.tweens.add({
      targets: ring,
      scale: 2.4,
      alpha: 0,
      duration: 620,
      ease: "Quad.Out",
      onComplete: () => ring.destroy(),
    });
  }

  public successBurst(x: number, y: number): void {
    this.burst(x, y, [VisualColors.green, VisualColors.cyan, VisualColors.yellow]);
    this.targetPulse(x, y, VisualColors.green, 20);
  }

  public failureBurst(x: number, y: number): void {
    this.burst(x, y, [VisualColors.danger, VisualColors.orange]);
    this.targetPulse(x, y, VisualColors.danger, 18);
  }

  public flash(color: number, alpha = 0.12, duration = 180): void {
    const overlay = this.scene.add.rectangle(640, 360, 1280, 720, color, alpha)
      .setScrollFactor(0)
      .setDepth(980);
    this.scene.tweens.add({
      targets: overlay,
      alpha: 0,
      duration,
      onComplete: () => overlay.destroy(),
    });
  }

  public softShake(intensity = 0.0025, duration = 170): void {
    this.scene.cameras.main.shake(duration, intensity);
  }

  public emphasize(target: Phaser.GameObjects.GameObject): void {
    this.scene.tweens.killTweensOf(target);
    this.scene.tweens.add({
      targets: target,
      scaleX: { from: 0.96, to: 1 },
      scaleY: { from: 0.96, to: 1 },
      alpha: { from: 0.65, to: 1 },
      duration: 240,
      ease: "Back.Out",
    });
  }

  private burst(x: number, y: number, colors: number[]): void {
    for (let index = 0; index < 14; index += 1) {
      const angle = Math.PI * 2 * index / 14;
      const particle = this.scene.add.circle(
        x,
        y,
        index % 3 === 0 ? 4 : 2.5,
        colors[index % colors.length],
        0.92,
      ).setDepth(64);
      this.register(particle);
      this.scene.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * Phaser.Math.Between(32, 68),
        y: y + Math.sin(angle) * Phaser.Math.Between(24, 58),
        alpha: 0,
        scale: 0.2,
        duration: Phaser.Math.Between(420, 700),
        ease: "Quad.Out",
        onComplete: () => particle.destroy(),
      });
    }
  }

  private register(object: Phaser.GameObjects.GameObject): void {
    this.parent?.add(object);
  }
}
