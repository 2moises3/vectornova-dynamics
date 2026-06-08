import Phaser from "phaser";
import type { AirdropPackageState, AirdropPrediction } from "../systems/AirdropPhysicsSystem";
import { VisualColors, VisualFonts, VisualHex } from "../theme/VisualTheme";

export interface AirdropTelemetry {
  droneX: number;
  droneSpeed: number;
  height: number;
  gravity: number;
  wind: number;
  attempts: number;
  maxAttempts: number;
  status: string;
  packageState?: AirdropPackageState;
  prediction?: AirdropPrediction;
  currentError?: number;
}

export class AirdropTelemetryPanel extends Phaser.GameObjects.Container {
  private readonly values = new Map<string, Phaser.GameObjects.Text>();
  private readonly status: Phaser.GameObjects.Text;

  public constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    scene.add.existing(this);
    const bg = scene.add.graphics();
    bg.fillStyle(VisualColors.shadow, 0.07);
    bg.fillRoundedRect(-119, -267, 238, 544, 16);
    bg.fillStyle(VisualColors.white, 1);
    bg.lineStyle(1, VisualColors.panelLight, 1);
    bg.fillRoundedRect(-119, -271, 238, 544, 16);
    bg.strokeRoundedRect(-119, -271, 238, 544, 16);
    bg.fillStyle(VisualColors.orange, 1);
    bg.fillRoundedRect(-100, -239, 30, 4, 2);
    this.add(bg);
    this.add(scene.add.text(-100, -256, "Datos de vuelo", {
      color: VisualHex.white,
      fontFamily: VisualFonts.display,
      fontSize: "17px",
      fontStyle: "bold",
    }));

    [
      "Posicion dron",
      "Velocidad dron",
      "Altura",
      "Gravedad",
      "Viento",
      "Tiempo de caida",
      "Velocidad vertical",
      "Impacto estimado",
      "Error",
      "Intentos",
    ].forEach((label, index) => {
      const yRow = -202 + index * 38;
      this.add(scene.add.text(-100, yRow, label, {
        color: VisualHex.muted,
        fontFamily: VisualFonts.body,
        fontSize: "9px",
      }));
      const value = scene.add.text(100, yRow + 13, "-", {
        color: VisualHex.deepBlue,
        fontFamily: VisualFonts.data,
        fontSize: "11px",
        fontStyle: "bold",
      }).setOrigin(1, 0);
      this.values.set(label, value);
      this.add(value);
      this.add(scene.add.rectangle(0, yRow + 32, 200, 1, VisualColors.panelLight, 0.7));
    });
    this.status = scene.add.text(0, 228, "Preparado", {
      color: VisualHex.deepBlue,
      fontFamily: VisualFonts.body,
      fontSize: "11px",
      fontStyle: "bold",
      align: "center",
      wordWrap: { width: 200 },
    }).setOrigin(0.5);
    this.add(this.status);
  }

  public updateData(data: AirdropTelemetry): void {
    const packageState = data.packageState;
    this.set("Posicion dron", `${data.droneX.toFixed(1)} m`);
    this.set("Velocidad dron", `${data.droneSpeed.toFixed(1)} m/s`);
    this.set("Altura", `${data.height.toFixed(1)} m`);
    this.set("Gravedad", `${data.gravity.toFixed(2)} m/s2`);
    this.set("Viento", `${data.wind >= 0 ? "+" : ""}${data.wind.toFixed(1)} m/s2`);
    this.set("Tiempo de caida", packageState
      ? `${packageState.time.toFixed(2)} s`
      : data.prediction ? `${data.prediction.fallTime.toFixed(2)} s` : "-");
    this.set("Velocidad vertical", packageState ? `${packageState.vy.toFixed(1)} m/s` : "0.0 m/s");
    this.set("Impacto estimado", data.prediction ? `${data.prediction.impactX.toFixed(1)} m` : "-");
    this.set("Error", data.currentError === undefined
      ? data.prediction ? `${data.prediction.targetError >= 0 ? "+" : ""}${data.prediction.targetError.toFixed(1)} m` : "-"
      : `${data.currentError >= 0 ? "+" : ""}${data.currentError.toFixed(1)} m`);
    this.set("Intentos", Number.isFinite(data.maxAttempts)
      ? `${data.attempts} / ${data.maxAttempts}`
      : `${data.attempts} / sin limite`);
    this.status.setText(data.status);
  }

  private set(label: string, value: string): void {
    this.values.get(label)?.setText(value);
  }
}
