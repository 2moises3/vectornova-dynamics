import Phaser from "phaser";
import {
  VisualColors,
  VisualFonts,
  VisualHex,
} from "../theme/VisualTheme";
import { NumericControl } from "./NumericControl";
import { ToggleSwitch, type SimulationMode } from "./ToggleSwitch";
import { TacticalButton } from "./TacticalButton";
import type { InterceptionLevel } from "../types/InterceptionLevel";

export interface InterceptionControlValues {
  velocity: number;
  angle: number;
  mode: SimulationMode;
  trailEnabled: boolean;
}

interface Callbacks {
  onChange: (values: InterceptionControlValues) => void;
  onLaunch: () => void;
  onReset: () => void;
}

export class InterceptionControlPanel extends Phaser.GameObjects.Container {
  private readonly velocityControl: NumericControl;
  private readonly angleControl: NumericControl;
  private readonly modeToggle: ToggleSwitch;
  private readonly launchButton: TacticalButton;
  private readonly trailButton: TacticalButton;
  private readonly gravityText: Phaser.GameObjects.Text;

  private trailEnabled = true;
  private resultReady = false;
  private shuttingDown = false;

  public constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    private readonly callbacks: Callbacks,
  ) {
    super(scene, x, y);
    scene.add.existing(this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => { this.shuttingDown = true; });
    scene.events.once(Phaser.Scenes.Events.DESTROY, () => { this.shuttingDown = true; });

    // Background panel
    const bg = scene.add.graphics();
    bg.fillStyle(VisualColors.shadow, 0.07);
    bg.fillRoundedRect(-119, -323, 238, 650, 16);
    bg.fillStyle(VisualColors.white, 1);
    bg.lineStyle(1, VisualColors.panelLight, 1);
    bg.fillRoundedRect(-119, -327, 238, 650, 16);
    bg.strokeRoundedRect(-119, -327, 238, 650, 16);
    bg.fillStyle(VisualColors.cyan, 1);
    bg.fillRoundedRect(-100, -295, 28, 4, 2);

    const title = scene.add.text(-100, -313, "Misil Defensor", {
      color: VisualHex.white,
      fontFamily: VisualFonts.display,
      fontSize: "16px",
      fontStyle: "bold",
    });
    const hint = scene.add.text(-100, -280, "Ajusta parametros y lanza", {
      color: VisualHex.muted,
      fontFamily: VisualFonts.body,
      fontSize: "10px",
    });

    // Gravity label (static — uses level gravity)
    this.gravityText = scene.add.text(-100, -42, "Gravedad: Tierra - 9.81 m/s2", {
      color: VisualHex.deepBlue,
      fontFamily: VisualFonts.body,
      fontSize: "11px",
      fontStyle: "bold",
    });
    this.add([bg, title, hint, this.gravityText]);

    this.velocityControl = new NumericControl(scene, 0, -200, {
      id: "int-velocity",
      label: "Velocidad inicial",
      unit: "m/s",
      value: 55,
      min: 5,
      max: 150,
      step: 0.5,
      fallback: 55,
      buttonStep: 1,
      onChange: () => this.emitValues(),
    });

    this.angleControl = new NumericControl(scene, 0, -110, {
      id: "int-angle",
      label: "Angulo de lanzamiento",
      unit: "deg",
      value: 44,
      min: 5,
      max: 85,
      step: 0.5,
      fallback: 44,
      buttonStep: 1,
      onChange: () => this.emitValues(),
    });

    const modeLabel = scene.add.text(-100, 2, "Asistencia visual", {
      color: VisualHex.muted,
      fontFamily: VisualFonts.body,
      fontSize: "10px",
      fontStyle: "bold",
    });
    this.modeToggle = new ToggleSwitch(scene, 0, 35, () => this.emitValues());
    this.modeToggle.setScale(0.9, 1);

    this.add([
      this.velocityControl.element,
      this.angleControl.element,
      modeLabel,
      this.modeToggle,
    ]);

    this.trailButton = new TacticalButton(
      scene, 0, 100, "Rastro: ON",
      () => {
        this.trailEnabled = !this.trailEnabled;
        this.trailButton.setLabel("Rastro: " + (this.trailEnabled ? "ON" : "OFF"));
        this.emitValues();
      },
      { width: 200, height: 30, accent: VisualColors.cyan, fontSize: 11, secondary: true },
    );

    this.launchButton = new TacticalButton(
      scene, 0, 155, "Lanzar defensor",
      () => {
        if (this.resultReady) this.callbacks.onReset();
        else this.callbacks.onLaunch();
      },
      { width: 200, height: 40, accent: VisualColors.cyan, fontSize: 13 },
    );

    this.add([this.trailButton, this.launchButton]);
  }

  public get values(): InterceptionControlValues {
    return {
      velocity: this.velocityControl.value,
      angle: this.angleControl.value,
      mode: this.modeToggle.value,
      trailEnabled: this.trailEnabled,
    };
  }

  public applyLevel(level: InterceptionLevel): void {
    this.velocityControl.setValue(level.suggestedVelocity, false);
    this.angleControl.setValue(level.suggestedAngle, false);
    const gravity = level.defenderGravity ?? level.enemyGravity;
    this.gravityText.setText(
      `Gravedad: ${gravity.name} - ${gravity.value.toFixed(2)} m/s2`,
    );
  }

  public applyDifficultyMode(mode: SimulationMode, locked: boolean): void {
    this.modeToggle.setMode(mode, false);
    this.modeToggle.setEnabled(!locked);
  }

  public setFlightState(flying: boolean): void {
    this.resultReady = false;
    this.launchButton
      .setLabel(flying ? "En vuelo..." : "Lanzar defensor")
      .setEnabled(!flying);
  }

  public setResultReady(intercepted: boolean): void {
    this.resultReady = true;
    const label = intercepted ? "Continuar" : "Reintentar";
    this.launchButton.setLabel(label).setEnabled(true);
  }

  public setPrepared(): void {
    this.resultReady = false;
    this.launchButton.setLabel("Lanzar defensor").setEnabled(true);
  }

  public setWaitingForEnemy(): void {
    this.resultReady = false;
    this.launchButton.setLabel("Esperando amenaza...").setEnabled(false);
  }

  public setDomVisible(visible: boolean): void {
    for (const el of [this.velocityControl.element, this.angleControl.element]) {
      el.setVisible(visible).setActive(visible);
      if (el.node) {
        (el.node as HTMLElement).style.pointerEvents = visible ? "auto" : "none";
      }
    }
    this.setVisible(visible).setActive(visible);
  }

  private emitValues(): void {
    if (this.shuttingDown || !this.scene?.sys?.isActive()) return;
    this.callbacks.onChange(this.values);
  }
}
