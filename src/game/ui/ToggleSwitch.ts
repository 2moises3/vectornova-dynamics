import Phaser from "phaser";
import {
  VisualColors,
  VisualFonts,
  VisualHex,
} from "../theme/VisualTheme";
import { SoundSystem } from "../systems/SoundSystem";

export type SimulationMode = "help" | "challenge";

export class ToggleSwitch extends Phaser.GameObjects.Container {
  private mode: SimulationMode = "challenge";
  private readonly helpBackground: Phaser.GameObjects.Rectangle;
  private readonly challengeBackground: Phaser.GameObjects.Rectangle;
  private readonly helpText: Phaser.GameObjects.Text;
  private readonly challengeText: Phaser.GameObjects.Text;

  public constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    private readonly onChange: (mode: SimulationMode) => void,
  ) {
    super(scene, x, y);
    scene.add.existing(this);

    const base = scene.add.rectangle(0, 0, 238, 38, 0xf1f5f9, 1)
      .setStrokeStyle(1, VisualColors.panelLight, 1);
    this.helpBackground = scene.add.rectangle(-59, 0, 116, 32, VisualColors.deepBlue, 1)
      .setInteractive({ useHandCursor: true });
    this.challengeBackground = scene.add.rectangle(59, 0, 116, 32, 0xf1f5f9, 1)
      .setInteractive({ useHandCursor: true });
    this.helpText = scene.add.text(-59, 0, "Modo Ayuda", {
      color: VisualHex.surface,
      fontFamily: VisualFonts.body,
      fontSize: "12px",
      fontStyle: "bold",
    }).setOrigin(0.5);
    this.challengeText = scene.add.text(59, 0, "Modo Reto", {
      color: VisualHex.muted,
      fontFamily: VisualFonts.body,
      fontSize: "12px",
      fontStyle: "bold",
    }).setOrigin(0.5);

    this.add([
      base,
      this.helpBackground,
      this.challengeBackground,
      this.helpText,
      this.challengeText,
    ]);
    this.helpBackground.on("pointerdown", () => this.setMode("help"));
    this.challengeBackground.on("pointerdown", () => this.setMode("challenge"));
    this.setMode("challenge", false); // Configuración visual inicial
  }

  public get value(): SimulationMode {
    return this.mode;
  }

  public setMode(mode: SimulationMode, emit = true): void {
    if (mode === this.mode && emit) return;
    this.mode = mode;
    const helpSelected = mode === "help";
    this.helpBackground.setFillStyle(
      helpSelected ? VisualColors.deepBlue : 0xf1f5f9,
      1,
    );
    this.challengeBackground.setFillStyle(
      helpSelected ? 0xf1f5f9 : VisualColors.orange,
      1,
    );
    this.helpText.setColor(helpSelected ? VisualHex.surface : VisualHex.muted);
    this.challengeText.setColor(helpSelected ? VisualHex.muted : VisualHex.surface);
    if (emit) {
      SoundSystem.shared.play("click");
      this.scene.tweens.killTweensOf(this);
      this.scene.tweens.add({
        targets: this,
        scaleX: 0.985,
        scaleY: 0.985,
        duration: 60,
        yoyo: true,
        onComplete: () => this.setScale(1),
      });
      this.onChange(mode);
    }
  }

  public setEnabled(enabled: boolean): void {
    if (enabled) {
      this.helpBackground.setInteractive({ useHandCursor: true });
      this.challengeBackground.setInteractive({ useHandCursor: true });
    } else {
      this.helpBackground.disableInteractive();
      this.challengeBackground.disableInteractive();
    }
    this.setAlpha(enabled ? 1 : 0.45);
  }
}
// Appended by Fase 6
