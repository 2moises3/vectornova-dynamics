import Phaser from "phaser";
import {
  InputValidationSystem,
  type NumericRule,
} from "../systems/InputValidationSystem";
import { SliderControl } from "./SliderControl";

interface NumericControlOptions extends NumericRule {
  id: string;
  label: string;
  unit: string;
  value: number;
  showSlider?: boolean;
  buttonStep?: number;
  onChange: (value: number) => void;
}

export class NumericControl {
  public readonly element: Phaser.GameObjects.DOMElement;
  private readonly input: HTMLInputElement;
  private readonly slider?: SliderControl;
  private readonly range?: HTMLInputElement;
  private valueInternal: number;

  public constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    private readonly options: NumericControlOptions,
  ) {
    this.valueInternal = options.value;
    const sliderHtml = options.showSlider === false
      ? ""
      : `<input class="vn-range" data-role="range" type="range"
          min="${options.min}" max="${options.max}" step="${options.step}"
          value="${options.value}" aria-label="${options.label} slider">`;
    const html = `
      <div class="vn-numeric-control" data-testid="control-${options.id}">
        <label class="vn-control-label" for="input-${options.id}">
          <span>${options.label}</span><span class="vn-control-unit">${options.unit}</span>
        </label>
        <div class="vn-control-row">
          <button class="vn-control-button" data-role="minus" type="button" aria-label="Reducir ${options.label}">−</button>
          <input class="vn-number-input" data-role="number" id="input-${options.id}"
            data-testid="input-${options.id}" type="number"
            min="${options.min}" max="${options.max}" step="${options.step}"
            value="${InputValidationSystem.format(options.value, options.step)}"
            aria-label="${options.label}">
          <button class="vn-control-button" data-role="plus" type="button" aria-label="Aumentar ${options.label}">+</button>
        </div>
        ${sliderHtml}
      </div>`;

    this.element = scene.add.dom(x, y).createFromHTML(html).setOrigin(0.5);
    const node = this.element.node as HTMLElement;
    this.input = node.querySelector<HTMLInputElement>('[data-role="number"]')!;
    this.range = node.querySelector<HTMLInputElement>('[data-role="range"]') ?? undefined;
    const minus = node.querySelector<HTMLButtonElement>('[data-role="minus"]')!;
    const plus = node.querySelector<HTMLButtonElement>('[data-role="plus"]')!;

    if (this.range) {
      this.slider = new SliderControl(this.range, (value) => this.commit(value));
    }

    this.input.addEventListener("input", () => {
      if (this.input.value.trim() === "") return;
      const parsed = Number.parseFloat(this.input.value);
      if (Number.isFinite(parsed)) this.commit(parsed, false);
    });
    this.input.addEventListener("change", () => this.commit(this.input.value));
    this.input.addEventListener("blur", () => this.commit(this.input.value));
    minus.addEventListener("click", () => {
      this.commit(this.valueInternal - (options.buttonStep ?? 1));
    });
    plus.addEventListener("click", () => {
      this.commit(this.valueInternal + (options.buttonStep ?? 1));
    });
  }

  public get value(): number {
    return this.valueInternal;
  }

  public setValue(value: number, emit = false): void {
    const result = InputValidationSystem.validate(value, this.options);
    this.valueInternal = result.value;
    this.input.value = InputValidationSystem.format(result.value, this.options.step);
    this.input.title = result.message ?? "";
    this.slider?.setValue(result.value);
    if (emit) this.options.onChange(result.value);
  }

  public setEnabled(enabled: boolean): void {
    const node = this.element.node as HTMLElement;
    node.querySelectorAll<HTMLInputElement | HTMLButtonElement>("input, button")
      .forEach((control) => {
        control.disabled = !enabled;
      });
    node.style.opacity = enabled ? "1" : "0.58";
    node.style.pointerEvents = enabled ? "auto" : "none";
  }

  public destroy(): void {
    this.slider?.destroy();
    this.element.destroy();
  }

  private commit(rawValue: string | number, normalizeInput = true): void {
    const result = InputValidationSystem.validate(rawValue, {
      min: this.options.min,
      max: this.options.max,
      step: this.options.step,
      fallback: this.valueInternal,
    });
    this.valueInternal = result.value;
    if (normalizeInput || result.corrected) {
      this.input.value = InputValidationSystem.format(result.value, this.options.step);
    }
    this.input.title = result.message ?? "";
    this.slider?.setValue(result.value);
    this.options.onChange(result.value);
  }
}
