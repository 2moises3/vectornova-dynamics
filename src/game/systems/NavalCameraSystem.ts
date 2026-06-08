import Phaser from "phaser";

export interface SimulationViewport {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
}

const ZOOM_BASE = 1.35;
const ZOOM_MAX = 1.9;
const FOLLOW_LERP = 0.12;
const SCALE_LERP = 0.09;

/**
 * Real dynamic camera for Combate Naval.
 *
 * Instead of drawing a reticle on top of the projectile, this system zooms and
 * pans the whole simulation layer (a single `worldRoot` container) so the view
 * physically tracks the projectile while it flies, then eases back to the wide
 * overview when the shot resolves. A geometry mask keeps the zoomed world
 * clipped to the play area so it never spills over the side panels.
 */
export class NavalCameraSystem {
  private active = false;
  private scale = 1;
  private centerX: number;
  private centerY: number;
  private maskShape: Phaser.GameObjects.Graphics;

  public constructor(
    private readonly scene: Phaser.Scene,
    private readonly worldRoot: Phaser.GameObjects.Container,
    private viewport: SimulationViewport,
  ) {
    this.centerX = viewport.x + viewport.width / 2;
    this.centerY = viewport.y + viewport.height / 2;

    this.maskShape = scene.make.graphics({}, false);
    this.worldRoot.setMask(this.maskShape.createGeometryMask());
    this.updateMask();
  }

  public resize(viewport: SimulationViewport): void {
    this.viewport = viewport;
    this.centerX = viewport.x + viewport.width / 2;
    this.centerY = viewport.y + viewport.height / 2;
    this.updateMask();
  }

  private updateMask(): void {
    this.maskShape.clear();
    this.maskShape.fillStyle(0xffffff, 1);
    this.maskShape.fillRoundedRect(
      this.viewport.x,
      this.viewport.y,
      this.viewport.width,
      this.viewport.height,
      this.viewport.radius,
    );
  }

  /** Begin tracking when the projectile is launched. */
  public start(focusX: number, focusY: number): void {
    this.active = true;
    this.scale = ZOOM_BASE;
    this.apply(focusX, focusY, this.scale, 1);
  }

  /**
   * Called every flight frame. `approach` (0..1) grows as the projectile nears
   * the target, pushing the zoom in a little for impact emphasis.
   */
  public follow(focusX: number, focusY: number, approach: number): void {
    if (!this.active) return;
    const targetScale = ZOOM_BASE
      + Phaser.Math.Clamp(approach, 0, 1) * (ZOOM_MAX - ZOOM_BASE);
    this.scale = Phaser.Math.Linear(this.scale, targetScale, SCALE_LERP);
    this.apply(focusX, focusY, this.scale, FOLLOW_LERP);
  }

  /** Resolve the shot: punch a shake/flash and ease back to the overview. */
  public finish(success: boolean): void {
    this.active = false;
    if (success) this.scene.cameras.main.flash(160, 249, 115, 22, false);
    this.scene.cameras.main.shake(success ? 260 : 200, success ? 0.006 : 0.0035);

    this.scene.tweens.killTweensOf(this.worldRoot);
    this.scene.tweens.add({
      targets: this.worldRoot,
      scaleX: 1,
      scaleY: 1,
      x: 0,
      y: 0,
      duration: 620,
      ease: "Cubic.InOut",
    });
  }

  /** Snap straight back to the overview without animation (used on reset). */
  public reset(): void {
    this.active = false;
    this.scene.tweens.killTweensOf(this.worldRoot);
    this.scale = 1;
    this.worldRoot.setScale(1).setPosition(0, 0);
  }

  private apply(focusX: number, focusY: number, scale: number, lerp: number): void {
    if (!Number.isFinite(focusX) || !Number.isFinite(focusY)) return;
    const desiredX = this.centerX - focusX * scale;
    const desiredY = this.centerY - focusY * scale;
    const offsetX = this.clampOffset(desiredX, this.viewport.x, this.viewport.width, scale);
    const offsetY = this.clampOffset(desiredY, this.viewport.y, this.viewport.height, scale);

    this.worldRoot.setScale(scale);
    if (lerp >= 1) {
      this.worldRoot.setPosition(offsetX, offsetY);
    } else {
      this.worldRoot.x = Phaser.Math.Linear(this.worldRoot.x, offsetX, lerp);
      this.worldRoot.y = Phaser.Math.Linear(this.worldRoot.y, offsetY, lerp);
    }
  }

  /**
   * Keep the zoomed content covering the viewport so we never reveal empty space
   * beyond the play area. Content spans [min, min+size] in scene coordinates.
   */
  private clampOffset(
    desired: number,
    min: number,
    size: number,
    scale: number,
  ): number {
    const lower = (min + size) * (1 - scale);
    const upper = min * (1 - scale);
    return Phaser.Math.Clamp(desired, lower, upper);
  }
}
