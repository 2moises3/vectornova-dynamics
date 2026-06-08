import Phaser from "phaser";

export class InterceptionEffectSystem {
  public constructor(
    private readonly scene: Phaser.Scene,
    private readonly worldRoot: Phaser.GameObjects.Container,
  ) {}

  public explosion(x: number, y: number): void {
    const flash = this.scene.add.circle(x, y, 12, 0xffffff, 1).setDepth(20);
    const ring = this.scene.add.circle(x, y, 10, 0xf97316, 0.25)
      .setStrokeStyle(5, 0xf97316, 1)
      .setDepth(19);
    this.worldRoot.add([flash, ring]);

    for (let i = 0; i < 18; i += 1) {
      const angle = (Math.PI * 2 * i) / 18;
      const spark = this.scene.add.circle(x, y, i % 3 === 0 ? 4 : 2.5, i % 2 ? 0xf97316 : 0xf59e0b, 1)
        .setDepth(18);
      this.worldRoot.add(spark);
      this.scene.tweens.add({
        targets: spark,
        x: x + Math.cos(angle) * Phaser.Math.Between(45, 90),
        y: y + Math.sin(angle) * Phaser.Math.Between(35, 75),
        alpha: 0,
        scale: 0.2,
        duration: Phaser.Math.Between(430, 720),
        onComplete: () => spark.destroy(),
      });
    }

    for (let i = 0; i < 5; i += 1) {
      const smoke = this.scene.add.circle(x, y, 7 + i * 2, 0x64748b, 0.35).setDepth(17);
      this.worldRoot.add(smoke);
      this.scene.tweens.add({
        targets: smoke,
        x: x + Phaser.Math.Between(-25, 25),
        y: y - 35 - i * 9,
        alpha: 0,
        scale: 1.8,
        duration: 900 + i * 90,
        onComplete: () => smoke.destroy(),
      });
    }

    this.scene.tweens.add({
      targets: flash,
      scale: 3.2,
      alpha: 0,
      duration: 260,
      onComplete: () => flash.destroy(),
    });
    this.scene.tweens.add({
      targets: ring,
      scale: 5,
      alpha: 0,
      duration: 620,
      onComplete: () => ring.destroy(),
    });
    this.shakeWorld();
  }

  public groundImpact(x: number, y: number): void {
    const flash = this.scene.add.circle(x, y, 14, 0xef4444, 0.8).setDepth(20);
    this.worldRoot.add(flash);
    for (let i = 0; i < 12; i += 1) {
      const particle = this.scene.add.circle(x, y, 3, i % 2 ? 0xef4444 : 0xf97316, 0.9)
        .setDepth(19);
      this.worldRoot.add(particle);
      this.scene.tweens.add({
        targets: particle,
        x: x + Phaser.Math.Between(-65, 65),
        y: y - Phaser.Math.Between(20, 75),
        alpha: 0,
        duration: Phaser.Math.Between(450, 780),
        ease: "Quad.out",
        onComplete: () => particle.destroy(),
      });
    }
    this.scene.tweens.add({
      targets: flash,
      scale: 2.8,
      alpha: 0,
      duration: 450,
      onComplete: () => flash.destroy(),
    });
    this.shakeWorld();
  }

  public markClosestApproach(
    enemyX: number,
    enemyY: number,
    defenderX: number,
    defenderY: number,
  ): void {
    const line = this.scene.add.graphics().setDepth(15);
    line.lineStyle(2, 0xf97316, 0.9);
    line.lineBetween(enemyX, enemyY, defenderX, defenderY);
    line.fillStyle(0xf97316, 0.18);
    line.fillCircle((enemyX + defenderX) / 2, (enemyY + defenderY) / 2, 14);
    this.worldRoot.add(line);
    this.scene.tweens.add({
      targets: line,
      alpha: 0,
      duration: 1300,
      delay: 500,
      onComplete: () => line.destroy(),
    });
  }

  private shakeWorld(): void {
    const originX = this.worldRoot.x;
    this.scene.tweens.add({
      targets: this.worldRoot,
      x: { from: originX - 4, to: originX + 4 },
      duration: 45,
      yoyo: true,
      repeat: 4,
      onComplete: () => this.worldRoot.setX(originX),
    });
  }
}
