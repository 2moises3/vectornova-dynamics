import Phaser from "phaser";
import type { NavalScoreSnapshot } from "../systems/NavalScoreSystem";
import {
  VisualColors,
  VisualFonts,
  VisualHex,
  visualColorToHex,
} from "../theme/VisualTheme";

export class NavalScorePanel extends Phaser.GameObjects.Container {
  private readonly attempts: Phaser.GameObjects.Text;
  private readonly precision: Phaser.GameObjects.Text;
  private readonly stars: Phaser.GameObjects.Text;
  private readonly status: Phaser.GameObjects.Text;
  private readonly statusDot: Phaser.GameObjects.Arc;

  public constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    scene.add.existing(this);
    const panel = scene.add.rectangle(0, 0, 220, 116, VisualColors.white, 1)
      .setStrokeStyle(1, VisualColors.panelLight, 1);
    const title = scene.add.text(-90, -45, "Progreso de misión", {
      color: VisualHex.white,
      fontFamily: VisualFonts.display,
      fontSize: "12px",
      fontStyle: "bold",
    });
    this.attempts = scene.add.text(-90, -20, "", {
      color: VisualHex.muted,
      fontFamily: VisualFonts.body,
      fontSize: "10px",
    });
    this.precision = scene.add.text(-90, 0, "", {
      color: VisualHex.deepBlue,
      fontFamily: VisualFonts.data,
      fontSize: "10px",
    });
    this.stars = scene.add.text(90, -19, "☆ ☆ ☆", {
      color: VisualHex.orange,
      fontFamily: VisualFonts.display,
      fontSize: "17px",
    }).setOrigin(1, 0);
    this.statusDot = scene.add.circle(-85, 36, 4, VisualColors.deepBlue, 1);
    this.status = scene.add.text(-74, 36, "Preparado", {
      color: VisualHex.deepBlue,
      fontFamily: VisualFonts.body,
      fontSize: "10px",
      fontStyle: "bold",
    }).setOrigin(0, 0.5);
    this.add([
      panel,
      title,
      this.attempts,
      this.precision,
      this.stars,
      this.statusDot,
      this.status,
    ]);
  }

  public update(snapshot: NavalScoreSnapshot): void {
    this.attempts.setText(`Intentos: ${snapshot.attempts}`);
    this.precision.setText(
      snapshot.bestError === null
        ? "Mejor error: -- · precisión: 0.0%"
        : `Mejor: ${snapshot.bestError.toFixed(1)} m · ${snapshot.bestPrecision.toFixed(1)}%`,
    );
    this.stars.setText(
      `${"★ ".repeat(snapshot.stars)}${"☆ ".repeat(3 - snapshot.stars)}`.trim(),
    );
    const color = snapshot.status === "Impacto confirmado"
      ? VisualColors.green
      : snapshot.status === "Disparo fallido"
        ? VisualColors.danger
        : snapshot.status === "Casi aciertas"
          ? VisualColors.orange
          : snapshot.status === "Proyectil en vuelo"
          ? VisualColors.orange
          : VisualColors.deepBlue;
    this.status.setText(snapshot.status).setColor(visualColorToHex(color));
    this.statusDot.setFillStyle(color, 1);
  }
}
