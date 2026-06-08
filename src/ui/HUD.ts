import Phaser from "phaser";
import type { NavalScoreSnapshot } from "../game/systems/NavalScoreSystem";
import { NavalScorePanel } from "../game/ui/NavalScorePanel";
import { TelemetryPanel } from "./TelemetryPanel";

export interface HUDSnapshot {
  velocity: number;
  angle: number;
  gravityName: string;
  gravity: number;
  time: number;
  v0x: number;
  v0y: number;
  flightTime: number;
  range: number;
  impactError: number;
  maximumHeight: number;
  x: number;
  y: number;
  speed: number;
}

export class HUD {
  private readonly telemetry: TelemetryPanel;
  private readonly score: NavalScorePanel;

  public constructor(scene: Phaser.Scene) {
    this.telemetry = new TelemetryPanel(scene, 1154, 342);
    this.telemetry.defineRows([
      "Velocidad actual",
      "Posición X",
      "Altura",
      "Ángulo",
      "Gravedad",
      "vx",
      "vy",
      "Tiempo actual",
      "Tiempo de vuelo",
      "Alcance",
      "Altura máxima",
      "Error al objetivo",
    ]);
    this.score = new NavalScorePanel(scene, 1154, 641);
  }

  public setPosition(x: number, y: number): void {
    this.telemetry.setPosition(x, y - 65);
    this.score.setPosition(x, y + 234);
  }

  public update(snapshot: HUDSnapshot): void {
    this.telemetry.setValue(
      "Velocidad actual",
      `${snapshot.speed.toFixed(1)} m/s`,
    );
    this.telemetry.setValue("Posición X", `${snapshot.x.toFixed(1)} m`);
    this.telemetry.setValue("Altura", `${Math.max(0, snapshot.y).toFixed(1)} m`);
    this.telemetry.setValue("Ángulo", `${snapshot.angle.toFixed(1)}°`);
    this.telemetry.setValue(
      "Gravedad",
      `${snapshot.gravityName} · ${snapshot.gravity.toFixed(2)}`,
    );
    this.telemetry.setValue("vx", `${snapshot.v0x.toFixed(2)} m/s`);
    this.telemetry.setValue("vy", `${snapshot.v0y.toFixed(2)} m/s`);
    this.telemetry.setValue("Tiempo actual", `${snapshot.time.toFixed(2)} s`);
    this.telemetry.setValue("Tiempo de vuelo", `${snapshot.flightTime.toFixed(2)} s`);
    this.telemetry.setValue("Alcance", `${snapshot.range.toFixed(1)} m`);
    this.telemetry.setValue("Altura máxima", `${snapshot.maximumHeight.toFixed(1)} m`);
    this.telemetry.setValue(
      "Error al objetivo",
      `${snapshot.impactError >= 0 ? "+" : ""}${snapshot.impactError.toFixed(1)} m`,
    );
  }

  public updateScore(snapshot: NavalScoreSnapshot): void {
    this.score.update(snapshot);
  }
}
