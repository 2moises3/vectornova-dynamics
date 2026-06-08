import Phaser from "phaser";
import type { AirdropLevel } from "../types/AirdropLevel";
import { VisualColors, VisualFonts, VisualHex } from "../theme/VisualTheme";
import { NumericControl } from "./NumericControl";
import { TacticalButton } from "./TacticalButton";
import { ToggleSwitch, type SimulationMode } from "./ToggleSwitch";

export interface AirdropControlValues {
  droneSpeed: number;
  height: number;
  gravity: number;
  targetX: number;
  mode: SimulationMode;
  trailEnabled: boolean;
}

interface Callbacks {
  onChange: (values: AirdropControlValues) => void;
  onDrop: () => void;
  onReset: () => void;
}

export class AirdropControlPanel extends Phaser.GameObjects.Container {
  private readonly speed: NumericControl;
  private readonly heightControl: NumericControl;
  private readonly gravity: NumericControl;
  private readonly target: NumericControl;
  private readonly mode: ToggleSwitch;
  private readonly trailButton: TacticalButton;
  private readonly actionButton: TacticalButton;
  private trailEnabled = true;
  private resultReady = false;
  private shuttingDown = false;
  private freeControls = false;

  public constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    private readonly callbacks: Callbacks,
  ) {
    super(scene, x, y);
    scene.add.existing(this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => { this.shuttingDown = true; });

    const panel = scene.add.graphics();
    panel.fillStyle(VisualColors.shadow, 0.07);
    panel.fillRoundedRect(-119, -302, 238, 610, 17);
    panel.fillStyle(VisualColors.white, 1);
    panel.lineStyle(1, VisualColors.panelLight, 1);
    panel.fillRoundedRect(-119, -306, 238, 610, 17);
    panel.strokeRoundedRect(-119, -306, 238, 610, 17);
    panel.fillStyle(VisualColors.cyan, 1);
    panel.fillRoundedRect(-100, -275, 30, 4, 2);
    this.add(panel);
    this.add(scene.add.text(-100, -291, "Control de entrega", {
      color: VisualHex.white,
      fontFamily: VisualFonts.display,
      fontSize: "17px",
      fontStyle: "bold",
    }));
    this.add(scene.add.text(-100, -258, "Decide cuando soltar el paquete", {
      color: VisualHex.muted,
      fontFamily: VisualFonts.body,
      fontSize: "10px",
    }));

    this.speed = this.makeControl(-198, {
      id: "airdrop-speed",
      label: "Velocidad del dron",
      unit: "m/s",
      value: 17,
      min: 5,
      max: 45,
      step: 0.5,
      fallback: 17,
      buttonStep: 1,
    });
    this.heightControl = this.makeControl(-125, {
      id: "airdrop-height",
      label: "Altura",
      unit: "m",
      value: 62,
      min: 20,
      max: 120,
      step: 1,
      fallback: 62,
      buttonStep: 2,
    });
    this.gravity = this.makeControl(-52, {
      id: "airdrop-gravity",
      label: "Gravedad",
      unit: "m/s2",
      value: 9.81,
      min: 0.5,
      max: 25,
      step: 0.01,
      fallback: 9.81,
      buttonStep: 0.1,
    });
    this.target = this.makeControl(21, {
      id: "airdrop-target",
      label: "Posicion objetivo",
      unit: "m",
      value: 128,
      min: 60,
      max: 180,
      step: 1,
      fallback: 128,
      buttonStep: 2,
    });

    const assistance = scene.add.text(-100, 67, "Asistencia visual", {
      color: VisualHex.muted,
      fontFamily: VisualFonts.body,
      fontSize: "10px",
      fontStyle: "bold",
    });
    this.mode = new ToggleSwitch(scene, 0, 99, () => this.emitValues());
    this.mode.setScale(0.88, 1);
    this.add([assistance, this.mode]);

    this.trailButton = new TacticalButton(
      scene,
      0,
      153,
      "Rastro del paquete: ON",
      () => {
        this.trailEnabled = !this.trailEnabled;
        this.trailButton.setLabel(`Rastro del paquete: ${this.trailEnabled ? "ON" : "OFF"}`);
        this.emitValues();
      },
      { width: 200, height: 32, accent: VisualColors.orange, secondary: true, fontSize: 10 },
    );
    this.actionButton = new TacticalButton(
      scene,
      0,
      217,
      "Soltar paquete",
      () => this.resultReady ? this.callbacks.onReset() : this.callbacks.onDrop(),
      { width: 200, height: 44, accent: VisualColors.cyan, fontSize: 13 },
    );
    this.add([this.trailButton, this.actionButton]);
  }

  public get values(): AirdropControlValues {
    return {
      droneSpeed: this.speed.value,
      height: this.heightControl.value,
      gravity: this.gravity.value,
      targetX: this.target.value,
      mode: this.mode.value,
      trailEnabled: this.trailEnabled,
    };
  }

  public applyLevel(level: AirdropLevel, speed: number, height: number): void {
    this.speed.setValue(speed, false);
    this.heightControl.setValue(height, false);
    this.gravity.setValue(level.gravity.value, false);
    this.target.setValue(level.targetX, false);
  }

  public setFreeMode(free: boolean): void {
    this.freeControls = free;
    this.speed.setEnabled(free);
    this.heightControl.setEnabled(free);
    this.gravity.setEnabled(free);
    this.target.setEnabled(free);
    this.mode.setEnabled(true);
  }

  public applyDifficulty(mode: SimulationMode, locked: boolean): void {
    this.mode.setMode(mode, false);
    this.mode.setEnabled(!locked);
  }

  public setDroneFlying(): void {
    this.setVariableControlsEnabled(this.freeControls);
    this.resultReady = false;
    this.actionButton.setLabel("Soltar paquete").setEnabled(true);
  }

  public setPackageFalling(): void {
    this.setVariableControlsEnabled(false);
    this.resultReady = false;
    this.actionButton.setLabel("Paquete en caida...").setEnabled(false);
  }

  public setResultReady(): void {
    this.resultReady = true;
    this.actionButton.setLabel("Nuevo intento").setEnabled(true);
  }

  public setDomVisible(visible: boolean): void {
    [this.speed.element, this.heightControl.element, this.gravity.element, this.target.element]
      .forEach((element) => {
        element.setVisible(visible).setActive(visible);
        if (element.node) {
          (element.node as HTMLElement).style.pointerEvents = visible ? "auto" : "none";
        }
      });
    this.setVisible(visible).setActive(visible);
  }

  private makeControl(
    y: number,
    options: Omit<ConstructorParameters<typeof NumericControl>[3], "onChange">,
  ): NumericControl {
    const control = new NumericControl(this.scene, 0, y, {
      ...options,
      onChange: () => this.emitValues(),
    });
    this.add(control.element);
    return control;
  }

  private setVariableControlsEnabled(enabled: boolean): void {
    this.speed.setEnabled(enabled);
    this.heightControl.setEnabled(enabled);
    this.gravity.setEnabled(enabled);
    this.target.setEnabled(enabled);
  }

  private emitValues(): void {
    if (this.shuttingDown || !this.scene?.sys?.isActive()) return;
    this.callbacks.onChange(this.values);
  }
}
