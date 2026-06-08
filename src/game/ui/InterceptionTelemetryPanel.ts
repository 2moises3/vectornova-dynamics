import Phaser from "phaser";
import type { InterceptionSnapshot } from "../systems/InterceptionSystem";
import { VisualColors, VisualFonts, VisualHex } from "../theme/VisualTheme";

export class InterceptionTelemetryPanel extends Phaser.GameObjects.Container {
  private readonly values = new Map<string, Phaser.GameObjects.Text>();
  private readonly statusText: Phaser.GameObjects.Text;

  public constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    scene.add.existing(this);

    const panel = scene.add.graphics();
    panel.fillStyle(VisualColors.shadow, 0.07);
    panel.fillRoundedRect(-119, -263, 238, 536, 16);
    panel.fillStyle(VisualColors.white, 1);
    panel.lineStyle(1, VisualColors.panelLight, 1);
    panel.fillRoundedRect(-119, -267, 238, 536, 16);
    panel.strokeRoundedRect(-119, -267, 238, 536, 16);
    panel.fillStyle(VisualColors.orange, 1);
    panel.fillRoundedRect(-100, -235, 30, 4, 2);
    this.add(panel);

    this.add(scene.add.text(-100, -253, "Telemetria", {
      color: VisualHex.white,
      fontFamily: VisualFonts.display,
      fontSize: "17px",
      fontStyle: "bold",
    }));

    const labels = [
      "Tiempo",
      "Distancia actual",
      "Distancia minima",
      "Velocidad enemigo",
      "Velocidad defensor",
      "Altura enemigo",
      "Altura defensor",
      "Radio de colision",
      "Intentos",
    ];
    labels.forEach((label, index) => {
      const rowY = -195 + index * 40;
      this.add(scene.add.text(-100, rowY, label, {
        color: VisualHex.muted,
        fontFamily: VisualFonts.body,
        fontSize: "10px",
      }));
      const value = scene.add.text(100, rowY + 14, "-", {
        color: VisualHex.deepBlue,
        fontFamily: VisualFonts.data,
        fontSize: "12px",
        fontStyle: "bold",
      }).setOrigin(1, 0);
      this.values.set(label, value);
      this.add(value);
      const divider = scene.add.rectangle(0, rowY + 34, 200, 1, VisualColors.panelLight, 0.75);
      this.add(divider);
    });

    this.statusText = scene.add.text(0, 218, "Preparado", {
      color: VisualHex.deepBlue,
      fontFamily: VisualFonts.body,
      fontSize: "12px",
      fontStyle: "bold",
      align: "center",
      wordWrap: { width: 200 },
    }).setOrigin(0.5);
    this.add(this.statusText);
  }

  public updateData(snapshot: InterceptionSnapshot, status: string): void {
    const enemy = snapshot.enemyState;
    const defender = snapshot.defenderState;
    this.set("Tiempo", `${enemy.time.toFixed(2)} s`);
    this.set("Distancia actual", snapshot.distance === null ? "-" : `${snapshot.distance.toFixed(1)} m`);
    this.set("Distancia minima", snapshot.minDistance > 0 ? `${snapshot.minDistance.toFixed(1)} m` : "-");
    this.set("Velocidad enemigo", `${enemy.speed.toFixed(1)} m/s`);
    this.set("Velocidad defensor", defender ? `${defender.speed.toFixed(1)} m/s` : "-");
    this.set("Altura enemigo", `${Math.max(0, enemy.y).toFixed(1)} m`);
    this.set("Altura defensor", defender ? `${Math.max(0, defender.y).toFixed(1)} m` : "-");
    this.set("Radio de colision", `${snapshot.collisionRadius.toFixed(1)} m`);
    this.set(
      "Intentos",
      Number.isFinite(snapshot.maxAttempts)
        ? `${snapshot.attemptsUsed} / ${snapshot.maxAttempts}`
        : `${snapshot.attemptsUsed} / sin limite`,
    );
    this.statusText.setText(status);
  }

  private set(label: string, value: string): void {
    this.values.get(label)?.setText(value);
  }
}
