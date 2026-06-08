import Phaser from "phaser";

export class AirdropEffectSystem {
  public constructor(
    private readonly scene: Phaser.Scene,
    private readonly parent: Phaser.GameObjects.Container,
  ) {}

  public success(x: number, y: number): void {
    for (let i = 0; i < 18; i += 1) {
      const angle = (Math.PI * 2 * i) / 18;
      const particle = this.scene.add.circle(
        x,
        y,
        i % 2 ? 3 : 5,
        i % 3 ? 0x22c55e : 0xf59e0b,
        0.95,
      ).setDepth(20);
      this.parent.add(particle);
      this.scene.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * Phaser.Math.Between(35, 80),
        y: y + Math.sin(angle) * Phaser.Math.Between(25, 65) - 20,
        alpha: 0,
        scale: 0.2,
        duration: Phaser.Math.Between(500, 850),
        onComplete: () => particle.destroy(),
      });
    }
    const ring = this.scene.add.circle(x, y, 12, 0x22c55e, 0.08)
      .setStrokeStyle(4, 0x22c55e, 0.9)
      .setDepth(19);
    this.parent.add(ring);
    this.scene.tweens.add({
      targets: ring,
      scale: 4,
      alpha: 0,
      duration: 650,
      onComplete: () => ring.destroy(),
    });
  }

  public dust(x: number, y: number, near: boolean): void {
    for (let i = 0; i < 12; i += 1) {
      const dust = this.scene.add.circle(
        x,
        y,
        Phaser.Math.Between(2, 5),
        near ? 0xf59e0b : 0x94a3b8,
        0.55,
      ).setDepth(18);
      this.parent.add(dust);
      this.scene.tweens.add({
        targets: dust,
        x: x + Phaser.Math.Between(-50, 50),
        y: y - Phaser.Math.Between(12, 38),
        alpha: 0,
        scale: 1.7,
        duration: Phaser.Math.Between(450, 750),
        onComplete: () => dust.destroy(),
      });
    }
  }
}
