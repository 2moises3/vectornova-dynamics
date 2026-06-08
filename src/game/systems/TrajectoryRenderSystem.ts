import Phaser from "phaser";
import type { ProjectileState } from "../../physics/ProjectilePhysics";
import type { PredictionSnapshot } from "./PredictionSystem";
import type { SimulationMode } from "../ui/ToggleSwitch";
import { VisualColors } from "../theme/VisualTheme";

/**
 * Handles all trajectory/trail rendering:
 *  - Predicted trajectory (help mode: full arc; challenge mode: short stub).
 *  - Persistent real-flight trails for every shot in the current mission.
 *  - Trail visibility can be toggled without discarding recorded paths.
 *
 * The trail is drawn separately from TrajectoryPredictor's prediction line
 * so they are visually distinct: prediction = cyan dashes before firing,
 * trail = dashed orange line built from the projectile's real positions.
 */
export class TrajectoryRenderSystem {
  private readonly predicted: Phaser.GameObjects.Graphics;
  private readonly actual: Phaser.GameObjects.Graphics;
  private readonly marker: Phaser.GameObjects.Container;
  private readonly markerRing: Phaser.GameObjects.Arc;
  private readonly completedTrails: ProjectileState[][] = [];
  private currentTrail: ProjectileState[] = [];

  /** Recording is always active. This flag controls visibility only. */
  private trailEnabled = false;

  public constructor(
    scene: Phaser.Scene,
    private readonly toScreenX: (x: number) => number,
    private readonly toScreenY: (y: number) => number,
    parent?: Phaser.GameObjects.Container,
  ) {
    this.predicted = scene.add.graphics().setDepth(5);
    this.actual = scene.add.graphics().setDepth(6);
    this.markerRing = scene.add.circle(0, 0, 9, VisualColors.orange, 0.18)
      .setStrokeStyle(2, VisualColors.orange, 0.9);
    const markerLine = scene.add.rectangle(0, 0, 2, 25, VisualColors.orange, 0.8);
    this.marker = scene.add.container(0, 0, [this.markerRing, markerLine])
      .setDepth(7)
      .setVisible(false);
    parent?.add([this.predicted, this.actual, this.marker]);
  }

  // Public API

  public setTrailEnabled(enabled: boolean): void {
    this.trailEnabled = enabled;
    this.actual.setVisible(enabled);
    if (enabled) this.redrawTrails();
  }

  public get isTrailEnabled(): boolean {
    return this.trailEnabled;
  }

  public renderPrediction(snapshot: PredictionSnapshot, mode: SimulationMode): void {
    this.predicted.clear();
    this.marker.setVisible(false);

    if (mode === "help") {
      // Full arc in cyan
      this.predicted.lineStyle(2.2, VisualColors.cyan, 0.7);
      this.predicted.beginPath();
      snapshot.points.forEach((point, index) => {
        const x = this.toScreenX(point.x);
        const y = this.toScreenY(point.y);
        if (index === 0) this.predicted.moveTo(x, y);
        else this.predicted.lineTo(x, y);
      });
      this.predicted.strokePath();

      const markerX = this.toScreenX(snapshot.impactX);
      const markerY = this.toScreenY(0);
      this.marker.setPosition(markerX, markerY - 12).setVisible(true);
    } else {
      // Challenge mode: short direction stub only
      const start = snapshot.points[0];
      const direction = snapshot.points[Math.min(8, snapshot.points.length - 1)];
      if (start && direction) {
        this.predicted.lineStyle(3, VisualColors.deepBlue, 0.86);
        this.predicted.lineBetween(
          this.toScreenX(start.x),
          this.toScreenY(start.y),
          this.toScreenX(direction.x),
          this.toScreenY(direction.y),
        );
      }
    }
  }

  /**
   * Records the current flight on every frame. Visibility is independent from
   * recording, so enabling the trail later reveals previous shots.
   */
  public renderActual(points: readonly ProjectileState[]): void {
    this.currentTrail = points.map((point) => ({ ...point }));
    if (this.trailEnabled) this.redrawTrails();
  }

  public completeTrail(points: readonly ProjectileState[]): void {
    if (points.length >= 2) {
      this.completedTrails.push(points.map((point) => ({ ...point })));
    }
    this.currentTrail = [];
    if (this.trailEnabled) this.redrawTrails();
  }

  /** Clears only the in-progress shot while retaining previous attempts. */
  public clearActual(): void {
    this.currentTrail = [];
    if (this.trailEnabled) this.redrawTrails();
    else this.actual.clear();
  }

  /** Starts a fresh mission/session. */
  public clearHistory(): void {
    this.completedTrails.length = 0;
    this.currentTrail = [];
    this.actual.clear();
  }

  public get recordedTrailCount(): number {
    return this.completedTrails.length;
  }

  /**
   * Fade the prediction while the projectile is flying so the real trail
   * stands out. Restore when the shot is over.
   */
  public setFlightEmphasis(flying: boolean): void {
    this.predicted.setAlpha(flying ? 0.16 : 1);
    this.marker.setAlpha(flying ? 0.2 : 1);
  }

  public pulseImpactMarker(): void {
    this.marker.scene.tweens.add({
      targets: this.markerRing,
      scale: { from: 0.8, to: 1.4 },
      alpha: { from: 1, to: 0.3 },
      duration: 700,
      yoyo: true,
      repeat: -1,
    });
  }

  private redrawTrails(): void {
    this.actual.clear();
    if (!this.trailEnabled) return;

    this.completedTrails.forEach((trail, index) => {
      const age = this.completedTrails.length - index - 1;
      this.drawDataPoints(
        trail,
        Math.max(0.32, 0.62 - age * 0.06),
      );
    });
    this.drawDataPoints(this.currentTrail, 0.9);
  }

  private drawDataPoints(
    points: readonly ProjectileState[],
    alpha: number,
  ): void {
    if (points.length < 1) return;
    
    let lastTimeMark = -1;
    let apogeeState: ProjectileState | null = null;
    let maxY = -Infinity;

    for (const p of points) {
      if (p.y > maxY) {
        maxY = p.y;
        apogeeState = p;
      }
      
      const timeMark = Math.floor(p.time * 10); // Un punto cada 0.1 segundos
      if (timeMark > lastTimeMark) {
        lastTimeMark = timeMark;
        this.actual.fillStyle(VisualColors.orange, alpha);
        this.actual.fillCircle(this.toScreenX(p.x), this.toScreenY(p.y), 3);
      }
    }

    // Marcador de Apogeo (solo si ya pasó por el vértice o está cerca)
    if (apogeeState && apogeeState.vy < 0.5 && points.length > 5) {
      this.actual.fillStyle(VisualColors.green, alpha + 0.1);
      this.actual.fillCircle(this.toScreenX(apogeeState.x), this.toScreenY(apogeeState.y), 5);
      this.actual.lineStyle(2, 0xffffff, alpha);
      this.actual.strokeCircle(this.toScreenX(apogeeState.x), this.toScreenY(apogeeState.y), 5);
    }
  }
}
