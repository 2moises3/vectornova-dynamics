import Phaser from "phaser";
import { VisualColors } from "../game/theme/VisualTheme";

/**
 * The flying shell. Built as a container so it can be parented into the
 * zoomable simulation layer. It carries its own glow, a hot core and a
 * speed-reactive motion streak; the persistent path behind it is drawn
 * separately by the TrajectoryRenderSystem.
 *
 * FIX (Fase 6): The streak now correctly points BEHIND the projectile
 * (in the -X local direction) so it aligns with the direction of travel.
 */
export class Projectile extends Phaser.GameObjects.Container {
  private readonly streak: Phaser.GameObjects.Triangle;
  private readonly glow: Phaser.GameObjects.Arc;
  private readonly core: Phaser.GameObjects.Shape;

  public constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    scene.add.existing(this);

    // Motion streak: tip at (3, 0) - just ahead of center - base extends
    // backward to (-34, plus or minus 6). Because setRotation aligns +X with velocity,
    // the tail visually trails behind the bullet.
    //
    // IMPORTANT: Phaser Triangle shifts geometry by (0.5 x bboxW, 0.5 x bboxH)
    // before applying the parent transform. setOrigin(0,0) disables that offset so
    // vertices render exactly at the coordinates given above (relative to container).
    this.streak = scene.add.triangle(
      0, 0,
      3, 0,
      -34, -6,
      -34, 6,
      VisualColors.orange,
      0.65,
    ).setOrigin(0, 0);

    // Glow and core are perfectly centered at (0, 0).
    this.glow = scene.add.circle(0, 0, 20, VisualColors.orange, 0.26);
    const halo = scene.add.ellipse(0, 0, 22, 12, VisualColors.yellow, 0.55);
    
    // Forma alargada (obús)
    this.core = scene.add.ellipse(0, 0, 16, 8, VisualColors.white, 1)
      .setStrokeStyle(2, VisualColors.yellow, 1);
    const hotspot = scene.add.ellipse(3, 0, 6, 3, VisualColors.white, 1);

    // Z-order: streak first (behind), then glow, halo, core, hotspot.
    this.add([this.streak, this.glow, halo, this.core, hotspot]);
    this.setVisible(false).setDepth(24);

    scene.tweens.add({
      targets: this.glow,
      scale: { from: 0.75, to: 1.35 },
      alpha: { from: 0.16, to: 0.4 },
      duration: 240,
      yoyo: true,
      repeat: -1,
    });
  }

  public launchAt(x: number, y: number): void {
    this.setPosition(x, y).setScale(0.5).setAlpha(1).setVisible(true);
    this.scene.tweens.add({
      targets: this,
      scale: 1.1,
      duration: 180,
      ease: "Back.Out",
    });
  }

  public setVelocity(vx: number, vy: number): void {
    const speed = Math.hypot(vx, vy);
    if (Number.isFinite(vx) && Number.isFinite(vy) && speed > 0.001) {
      // atan2(-vy, vx) gives the angle in screen space (y-axis is inverted).
      this.setRotation(Math.atan2(-vy, vx));
    }
    // Streak grows and brightens with speed.
    const intensity = Phaser.Math.Clamp(speed / 55, 0.35, 1);
    this.streak.setAlpha(0.35 + intensity * 0.5);
    this.streak.setScale(0.7 + intensity * 0.9, 1);
  }

  public deactivate(): void {
    this.setVisible(false);
  }
}
