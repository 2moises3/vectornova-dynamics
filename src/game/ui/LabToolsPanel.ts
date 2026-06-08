import Phaser from "phaser";
import { VisualColors, VisualFonts, VisualHex } from "../theme/VisualTheme";
import { TacticalButton } from "./TacticalButton";

export interface LabToolsConfig {
  onToggleVectors: (enabled: boolean) => void;
  onToggleMeasurement: (enabled: boolean) => void;
  onToggleSlowMotion: (enabled: boolean) => void;
  onTogglePause: (paused: boolean) => void;
  onClearTrails: () => void;
}

export class LabToolsPanel extends Phaser.GameObjects.Container {
  private vectorsEnabled = false;
  private measurementEnabled = false;
  private slowMotionEnabled = false;
  private isPaused = false;

  public constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    private readonly config: LabToolsConfig,
  ) {
    super(scene, x, y);
    scene.add.existing(this);
    this.setDepth(80);

    const bg = scene.add.graphics();
    bg.fillStyle(VisualColors.shadow, 0.08);
    bg.fillRoundedRect(0, 0, 160, 180, 12);
    bg.fillStyle(VisualColors.white, 0.95);
    bg.lineStyle(1, VisualColors.panelLight, 1);
    bg.fillRoundedRect(0, 0, 160, 180, 12);
    bg.strokeRoundedRect(0, 0, 160, 180, 12);

    const title = scene.add.text(80, 15, "Lab Tools", {
      color: VisualHex.deepBlue,
      fontFamily: VisualFonts.display,
      fontSize: "14px",
      fontStyle: "bold",
    }).setOrigin(0.5);

    const vectorBtn = new TacticalButton(scene, 80, 45, "Vectores: OFF", () => {
      this.vectorsEnabled = !this.vectorsEnabled;
      vectorBtn.setLabel("Vectores: " + (this.vectorsEnabled ? "ON" : "OFF"));
      this.config.onToggleVectors(this.vectorsEnabled);
    }, { width: 140, height: 26, accent: VisualColors.cyan, fontSize: 11, secondary: true });

    const measureBtn = new TacticalButton(scene, 80, 75, "Medicion: OFF", () => {
      this.measurementEnabled = !this.measurementEnabled;
      measureBtn.setLabel("Medicion: " + (this.measurementEnabled ? "ON" : "OFF"));
      this.config.onToggleMeasurement(this.measurementEnabled);
    }, { width: 140, height: 26, accent: VisualColors.orange, fontSize: 11, secondary: true });

    const slowBtn = new TacticalButton(scene, 80, 105, "Modo Lento: OFF", () => {
      this.slowMotionEnabled = !this.slowMotionEnabled;
      slowBtn.setLabel("Modo Lento: " + (this.slowMotionEnabled ? "ON" : "OFF"));
      this.config.onToggleSlowMotion(this.slowMotionEnabled);
    }, { width: 140, height: 26, accent: VisualColors.deepBlue, fontSize: 11, secondary: true });

    const pauseBtn = new TacticalButton(scene, 80, 135, "Pausa: OFF", () => {
      this.isPaused = !this.isPaused;
      pauseBtn.setLabel("Pausa: " + (this.isPaused ? "ON" : "OFF"));
      this.config.onTogglePause(this.isPaused);
    }, { width: 140, height: 26, accent: VisualColors.orange, fontSize: 11, secondary: true });

    const clearBtn = new TacticalButton(scene, 80, 165, "Limpiar Trazos", () => {
      this.config.onClearTrails();
    }, { width: 140, height: 26, accent: VisualColors.danger, fontSize: 11, secondary: false });

    this.add([bg, title, vectorBtn, measureBtn, slowBtn, pauseBtn, clearBtn]);
  }
}
