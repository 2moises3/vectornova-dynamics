import Phaser from "phaser";
import { VisualColors } from "../theme/VisualTheme";

/**
 * All combat VFX (muzzle flash, explosion, water splash) drawn procedurally
 * with Phaser Graphics — no external/copyrighted assets. When a `parent`
 * container is supplied every effect is parented to it so it lives inside the
 * masked, zoomable simulation layer instead of floating over the UI.
 */
export class ParticleEffectSystem {
  public constructor(
    private readonly scene: Phaser.Scene,
    private readonly parent?: Phaser.GameObjects.Container,
  ) {}

  private register(object: Phaser.GameObjects.GameObject): void {
    this.parent?.add(object);
  }

  public muzzleFlash(x: number, y: number, angleDegrees: number): void {
    const flash = this.scene.add.graphics().setPosition(x, y).setDepth(40);
    flash.fillStyle(VisualColors.yellow, 0.95);
    flash.fillTriangle(0, 0, 26, -8, 26, 8);
    flash.fillStyle(VisualColors.orange, 0.85);
    flash.fillCircle(0, 0, 9);
    flash.fillStyle(VisualColors.white, 0.9);
    flash.fillCircle(0, 0, 4);
    flash.setRotation(Phaser.Math.DegToRad(-angleDegrees));
    this.register(flash);
    this.scene.tweens.add({
      targets: flash,
      scale: { from: 0.5, to: 1.55 },
      alpha: 0,
      duration: 180,
      onComplete: () => flash.destroy(),
    });

    // A few sparks kicked out of the muzzle for punch.
    const baseAngle = Phaser.Math.DegToRad(-angleDegrees);
    for (let index = 0; index < 7; index += 1) {
      const spread = baseAngle + Phaser.Math.FloatBetween(-0.4, 0.4);
      const speed = Phaser.Math.Between(26, 60);
      const spark = this.scene.add.circle(
        x,
        y,
        Phaser.Math.Between(1, 3),
        VisualColors.yellow,
        1,
      ).setDepth(41);
      this.register(spark);
      this.scene.tweens.add({
        targets: spark,
        x: x + Math.cos(spread) * speed,
        y: y + Math.sin(spread) * speed,
        alpha: 0,
        duration: Phaser.Math.Between(180, 320),
        onComplete: () => spark.destroy(),
      });
    }
  }

  public impact(x: number, y: number): number {
    const burst = this.scene.add.container(x, y).setDepth(60);
    this.register(burst);
    const flash = this.scene.add.circle(0, 0, 30, VisualColors.yellow, 1);
    const core = this.scene.add.circle(0, 0, 18, VisualColors.orange, 0.95);
    const heart = this.scene.add.circle(0, 0, 9, VisualColors.white, 1);
    const ring = this.scene.add.circle(0, 0, 30, VisualColors.orange, 0.06)
      .setStrokeStyle(5, VisualColors.orange, 1);
    const shockwave = this.scene.add.circle(0, 0, 38, VisualColors.white, 0.02)
      .setStrokeStyle(3, VisualColors.yellow, 0.72);
    burst.add([shockwave, ring, flash, core, heart]);

    // Fire sparks.
    for (let index = 0; index < 20; index += 1) {
      const angle = Math.PI * 2 * index / 20 + Phaser.Math.FloatBetween(-0.12, 0.12);
      const spark = this.scene.add.circle(
        0,
        0,
        Phaser.Math.Between(2, 5),
        index % 2 === 0 ? VisualColors.yellow : VisualColors.orange,
        1,
      );
      burst.add(spark);
      this.scene.tweens.add({
        targets: spark,
        x: Math.cos(angle) * Phaser.Math.Between(50, 98),
        y: Math.sin(angle) * Phaser.Math.Between(38, 80),
        scale: 0.2,
        alpha: 0,
        duration: Phaser.Math.Between(520, 800),
        ease: "Quad.Out",
      });
    }

    // Dark hull debris chunks with gravity arcs.
    for (let index = 0; index < 8; index += 1) {
      const debris = this.scene.add.rectangle(
        0,
        0,
        Phaser.Math.Between(3, 7),
        Phaser.Math.Between(3, 6),
        index % 2 === 0 ? 0x475569 : 0x94a3b8,
        1,
      ).setRotation(Phaser.Math.FloatBetween(0, Math.PI));
      burst.add(debris);
      const driftX = Phaser.Math.Between(-70, 70);
      this.scene.tweens.add({
        targets: debris,
        x: driftX,
        y: Phaser.Math.Between(-60, -20),
        rotation: debris.rotation + Phaser.Math.FloatBetween(-3, 3),
        alpha: 0,
        duration: Phaser.Math.Between(620, 900),
        ease: "Quad.Out",
      });
    }

    this.addSmoke(x, y - 10);
    this.scene.tweens.add({
      targets: [flash, core, heart],
      scale: { from: 0.45, to: 1.9 },
      alpha: 0,
      duration: 580,
    });
    this.scene.tweens.add({ targets: ring, scale: 3.4, alpha: 0, duration: 780 });
    this.scene.tweens.add({
      targets: shockwave,
      scale: 4,
      alpha: 0,
      duration: 920,
      onComplete: () => burst.destroy(),
    });
    return 920;
  }

  public splash(x: number, y: number, nearTarget = false): number {
    const splash = this.scene.add.container(x, y).setDepth(55);
    this.register(splash);
    const column = this.scene.add.graphics();
    column.fillStyle(VisualColors.white, 0.88);
    column.fillTriangle(-22, 2, 0, -92, 22, 2);
    const innerColumn = this.scene.add.graphics();
    innerColumn.fillStyle(VisualColors.cyan, 0.55);
    innerColumn.fillTriangle(-11, 2, 0, -66, 12, 2);
    const plume = this.scene.add.ellipse(0, -36, 38, 92, VisualColors.white, 0.68);
    const plumeCore = this.scene.add.ellipse(0, -30, 18, 68, VisualColors.cyan, 0.5);
    const ringA = this.scene.add.ellipse(0, 0, 26, 8, VisualColors.white, 0.12)
      .setStrokeStyle(3, VisualColors.white, 0.95);
    const ringB = this.scene.add.ellipse(0, 0, 18, 6, VisualColors.cyan, 0.1)
      .setStrokeStyle(3, VisualColors.cyan, 0.82);
    const ringC = this.scene.add.ellipse(0, 0, 10, 4, VisualColors.seaLight, 0.1)
      .setStrokeStyle(2, VisualColors.seaLight, 0.8);
    splash.add([ringA, ringB, ringC, column, innerColumn, plume, plumeCore]);

    const dropCount = nearTarget ? 22 : 16;
    for (let index = 0; index < dropCount; index += 1) {
      const drop = this.scene.add.circle(
        Phaser.Math.Between(-12, 12),
        0,
        Phaser.Math.Between(2, 5),
        index % 3 === 0 ? VisualColors.cyan : VisualColors.white,
        0.95,
      );
      splash.add(drop);
      this.scene.tweens.add({
        targets: drop,
        x: drop.x + Phaser.Math.Between(-56, 56),
        y: Phaser.Math.Between(-92, -30),
        alpha: 0,
        duration: Phaser.Math.Between(620, 940),
        ease: "Quad.Out",
      });
    }

    this.scene.tweens.add({
      targets: [column, innerColumn, plume, plumeCore],
      scaleY: { from: 0.3, to: 1.25 },
      alpha: 0,
      duration: 760,
      ease: "Quad.Out",
    });
    this.scene.tweens.add({ targets: ringA, scaleX: 5, scaleY: 2.5, alpha: 0, duration: 1050 });
    this.scene.tweens.add({ targets: ringB, scaleX: 7, scaleY: 3, alpha: 0, duration: 1250 });
    this.scene.tweens.add({
      targets: ringC,
      scaleX: 9,
      scaleY: 3.5,
      alpha: 0,
      duration: 1450,
      onComplete: () => splash.destroy(),
    });
    return 950;
  }

  private addSmoke(x: number, y: number): void {
    for (let index = 0; index < 11; index += 1) {
      const smoke = this.scene.add.circle(
        x + Phaser.Math.Between(-8, 8),
        y,
        Phaser.Math.Between(9, 18),
        index % 2 === 0 ? 0x64748b : 0x94a3b8,
        0.44,
      ).setDepth(58);
      this.register(smoke);
      this.scene.tweens.add({
        targets: smoke,
        x: smoke.x + Phaser.Math.Between(-20, 20),
        y: smoke.y - Phaser.Math.Between(26, 52),
        scale: 2.2,
        alpha: 0,
        duration: Phaser.Math.Between(950, 1500),
        onComplete: () => smoke.destroy(),
      });
    }
  }
}
