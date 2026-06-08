import Phaser from "phaser";
import type { GravityPreset, GravityPresetId } from "../data/gravityPresets";
import {
  VisualColors,
  VisualFonts,
  VisualHex,
} from "../game/theme/VisualTheme";
import { InputValidationSystem } from "../game/systems/InputValidationSystem";
import { NumericControl } from "../game/ui/NumericControl";
import { TacticalButton } from "../game/ui/TacticalButton";
import {
  ToggleSwitch,
  type SimulationMode,
} from "../game/ui/ToggleSwitch";

type GravitySelection = GravityPresetId | "custom";

export interface ControlPanelValues {
  velocity: number;
  angle: number;
  vRel: number;
  gravityId: GravitySelection;
  gravityName: string;
  gravity: number;
  mode: SimulationMode;
  targetMoving: boolean;
}

interface ControlPanelCallbacks {
  onChange: (values: ControlPanelValues) => void;
  onLaunch: () => void;
  onReset: () => void;
}

export class ControlPanel extends Phaser.GameObjects.Container {
  private readonly velocityControl: NumericControl;
  private readonly angleControl: NumericControl;
  private readonly relativeVelocityControl: NumericControl;
  private readonly modeToggle: ToggleSwitch;
  private readonly gravityElement: Phaser.GameObjects.DOMElement;
  private readonly gravitySelect: HTMLSelectElement;
  private readonly customGravityInput: HTMLInputElement;
  private readonly targetButton: TacticalButton;
  private readonly launchButton: TacticalButton;
  private gravityId: GravitySelection = "earth";
  private gravityName = "Tierra";
  private gravity = 9.81;
  private targetMoving = false;
  private resultReady = false;
  private shuttingDown = false;
  private gravityLocked = false;

  public constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    private readonly presets: readonly GravityPreset[],
    private readonly callbacks: ControlPanelCallbacks,
  ) {
    super(scene, x, y);
    scene.add.existing(this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.shuttingDown = true;
    });
    scene.events.once(Phaser.Scenes.Events.DESTROY, () => {
      this.shuttingDown = true;
    });

    const background = scene.add.graphics();
    background.fillStyle(VisualColors.shadow, 0.07);
    background.fillRoundedRect(-124, -293, 248, 598, 18);
    background.fillStyle(VisualColors.white, 1);
    background.lineStyle(1, VisualColors.panelLight, 1);
    background.fillRoundedRect(-124, -297, 248, 598, 18);
    background.strokeRoundedRect(-124, -297, 248, 598, 18);
    background.fillStyle(VisualColors.deepBlue, 1);
    background.fillRoundedRect(-106, -263, 32, 4, 2);
    background.lineStyle(1, VisualColors.panelLight, 0.9);
    background.lineBetween(-106, 57, 106, 57);
    background.lineBetween(-106, 133, 106, 133);

    const title = scene.add.text(-106, -281, "Control del lanzamiento", {
      color: VisualHex.white,
      fontFamily: VisualFonts.display,
      fontSize: "17px",
      fontStyle: "bold",
    });
    const hint = scene.add.text(-106, -249, "Ajusta las variables antes de lanzar", {
      color: VisualHex.muted,
      fontFamily: VisualFonts.body,
      fontSize: "10px",
    });
    this.add([background, title, hint]);

    this.velocityControl = this.createNumeric(scene, -183, {
      id: "velocity",
      label: "Velocidad inicial",
      unit: "m/s",
      value: 31,
      min: 1,
      max: 120,
      step: 0.1,
      fallback: 31,
      buttonStep: 1,
    });
    this.angleControl = this.createNumeric(scene, -92, {
      id: "angle",
      label: "Angulo",
      unit: "deg",
      value: 35,
      min: 0,
      max: 90,
      step: 0.1,
      fallback: 35,
      buttonStep: 1,
    });
    this.relativeVelocityControl = this.createNumeric(scene, -1, {
      id: "relative-velocity",
      label: "Velocidad relativa",
      unit: "m/s",
      value: 2.5,
      min: -30,
      max: 30,
      step: 0.1,
      fallback: 2.5,
      buttonStep: 1,
    });

    this.gravityElement = scene.add.dom(0, 94).createFromHTML(
      this.createGravityHtml(presets),
    ).setOrigin(0.5);
    this.add(this.gravityElement);
    const gravityNode = this.gravityElement.node as HTMLElement;
    this.gravitySelect = gravityNode.querySelector<HTMLSelectElement>(
      '[data-testid="gravity-select"]',
    )!;
    this.customGravityInput = gravityNode.querySelector<HTMLInputElement>(
      '[data-testid="custom-gravity"]',
    )!;
    this.gravitySelect.addEventListener("change", () => this.selectGravity());
    this.customGravityInput.addEventListener("input", () => this.updateCustomGravity());
    this.customGravityInput.addEventListener("blur", () => this.updateCustomGravity(true));

    const modeLabel = scene.add.text(-106, 148, "Asistencia visual", {
      color: VisualHex.muted,
      fontFamily: VisualFonts.body,
      fontSize: "10px",
      fontStyle: "bold",
    });
    this.modeToggle = new ToggleSwitch(scene, 0, 181, () => this.emitChange());
    this.modeToggle.setScale(0.9, 1);
    this.add([modeLabel, this.modeToggle]);

    this.targetButton = new TacticalButton(
      scene,
      0,
      223,
      "Objetivo movil: OFF",
      () => {
        this.targetMoving = !this.targetMoving;
        this.targetButton.setLabel(
          "Objetivo movil: " + (this.targetMoving ? "ON" : "OFF"),
        );
        this.emitChange();
      },
      {
        width: 212,
        height: 32,
        accent: VisualColors.cyan,
        fontSize: 11,
        secondary: true,
      },
    );
    this.launchButton = new TacticalButton(
      scene,
      0,
      274,
      "Lanzar",
      () => {
        if (this.resultReady) this.callbacks.onReset();
        else this.callbacks.onLaunch();
      },
      {
        width: 212,
        height: 42,
        accent: VisualColors.orange,
        fontSize: 14,
      },
    );
    this.add([this.targetButton, this.launchButton]);
  }

  // Read

  public get values(): ControlPanelValues {
    return {
      velocity: this.velocityControl.value,
      angle: this.angleControl.value,
      vRel: this.relativeVelocityControl.value,
      gravityId: this.gravityId,
      gravityName: this.gravityName,
      gravity: this.gravity,
      mode: this.modeToggle.value,
      targetMoving: this.targetMoving,
    };
  }

  // Level / difficulty control API (Fase 6)

  public setLevelDefaults(velocity: number, angle: number, vRel: number): void {
    this.velocityControl.setValue(velocity, false);
    this.angleControl.setValue(angle, false);
    this.relativeVelocityControl.setValue(vRel, false);
  }

  public setAngleValue(angle: number): void {
    this.angleControl.setValue(angle, true); // true emitirá el evento onChange automáticamente
  }

  public lockGravityTo(presetId: string, name: string, value: number): void {
    this.gravityLocked = true;
    this.gravityId = presetId as GravitySelection;
    this.gravityName = name;
    this.gravity = value;
    if (this.gravitySelect) {
      this.gravitySelect.value = presetId;
      this.gravitySelect.disabled = true;
    }
    if (this.customGravityInput) {
      this.customGravityInput.hidden = true;
      this.customGravityInput.disabled = true;
    }
  }

  public unlockGravity(): void {
    this.gravityLocked = false;
    if (this.gravitySelect) this.gravitySelect.disabled = false;
    if (this.customGravityInput) this.customGravityInput.disabled = false;
  }

  public applyDifficultyMode(mode: SimulationMode, locked: boolean): void {
    this.modeToggle.setMode(mode, false);
    this.modeToggle.setEnabled(!locked);
  }

  public setTargetMovingVisible(visible: boolean): void {
    this.targetButton.setVisible(visible);
  }

  public forceTargetMoving(moving: boolean): void {
    this.targetMoving = moving;
    this.targetButton.setLabel(
      "Objetivo movil: " + (this.targetMoving ? "ON" : "OFF"),
    );
  }

  public applyFreeMode(): void {
    this.unlockGravity();
    this.modeToggle.setEnabled(true);
    this.modeToggle.setMode("challenge", false);
    this.setTargetMovingVisible(true);
  }

  /**
   * Show or hide all DOM-based inputs (sliders, number fields, gravity select).
   * DOM nodes always render above the Phaser canvas regardless of depth, so call
   * setDomVisible(false) whenever a full-screen overlay covers the control panel.
   */
  public setDomVisible(visible: boolean): void {
    for (const el of [
      this.velocityControl.element,
      this.angleControl.element,
      this.relativeVelocityControl.element,
      this.gravityElement,
    ]) {
      el.setVisible(visible).setActive(visible);
      if (el.node) {
        (el.node as HTMLElement).style.pointerEvents = visible ? "auto" : "none";
      }
    }
    this.setVisible(visible).setActive(visible);
  }

  // Flight state

  public setFlightState(flying: boolean): void {
    this.resultReady = false;
    this.launchButton
      .setLabel(flying ? "Proyectil en vuelo..." : "Lanzar")
      .setEnabled(!flying);
    this.targetButton.setEnabled(!flying);
    if (this.gravitySelect && !this.gravityLocked) {
      this.gravitySelect.disabled = flying;
    }
    if (this.customGravityInput && !this.gravityLocked) {
      this.customGravityInput.disabled = flying;
    }
  }

  public setResultReady(): void {
    this.resultReady = true;
    this.launchButton.setLabel("Nuevo disparo").setEnabled(true);
    this.targetButton.setEnabled(true);
    if (this.gravitySelect) this.gravitySelect.disabled = this.gravityLocked;
    if (this.customGravityInput) {
      this.customGravityInput.disabled = this.gravityLocked;
    }
  }

  public setPrepared(): void {
    this.resultReady = false;
    this.launchButton.setLabel("Lanzar").setEnabled(true);
  }

  // Private helpers

  private createNumeric(
    scene: Phaser.Scene,
    y: number,
    options: Omit<ConstructorParameters<typeof NumericControl>[3], "onChange">,
  ): NumericControl {
    const control = new NumericControl(scene, 0, y, {
      ...options,
      onChange: () => this.emitChange(),
    });
    this.add(control.element);
    return control;
  }

  private createGravityHtml(presets: readonly GravityPreset[]): string {
    const options = presets
      .map(
        (preset) =>
          "<option value=\"" + preset.id + "\">" + preset.name + " " + preset.value.toFixed(2) + " m/s2</option>",
      )
      .join("");
    return (
      "<div class=\"vn-gravity-control\">" +
      "<label class=\"vn-control-label\" for=\"gravity-select\">Gravedad</label>" +
      "<div class=\"vn-gravity-row\">" +
      "<select id=\"gravity-select\" class=\"vn-gravity-select\" data-testid=\"gravity-select\">" +
      options +
      "<option value=\"custom\">Personalizada</option>" +
      "</select>" +
      "<input class=\"vn-custom-gravity\" data-testid=\"custom-gravity\"" +
      " aria-label=\"Gravedad personalizada\" type=\"number\"" +
      " min=\"0.1\" max=\"50\" step=\"0.01\" value=\"9.81\" hidden>" +
      "</div>" +
      "</div>"
    );
  }

  private selectGravity(): void {
    this.gravityId = this.gravitySelect.value as GravitySelection;
    const custom = this.gravityId === "custom";
    this.customGravityInput.hidden = !custom;
    if (custom) {
      this.gravityName = "Personalizada";
      this.updateCustomGravity(true);
      return;
    }
    const preset = this.presets.find((item) => item.id === this.gravityId)!;
    this.gravityName = preset.name;
    this.gravity = preset.value;
    this.emitChange();
  }

  private updateCustomGravity(normalize = false): void {
    const result = InputValidationSystem.validate(this.customGravityInput.value, {
      min: 0.1,
      max: 50,
      step: 0.01,
      fallback: this.gravity,
    });
    this.gravity = result.value;
    if (normalize || result.corrected) {
      this.customGravityInput.value = result.value.toFixed(2);
    }
    this.emitChange();
  }

  private emitChange(): void {
    if (this.shuttingDown || !this.scene?.sys || !this.scene.sys.isActive()) return;
    this.callbacks.onChange(this.values);
  }
}
