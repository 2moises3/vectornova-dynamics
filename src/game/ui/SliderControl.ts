export class SliderControl {
  private readonly handleInput = (): void => {
    this.onChange(Number(this.input.value));
  };

  public constructor(
    private readonly input: HTMLInputElement,
    private readonly onChange: (value: number) => void,
  ) {
    this.input.addEventListener("input", this.handleInput);
  }

  public setValue(value: number): void {
    this.input.value = String(value);
  }

  public destroy(): void {
    this.input.removeEventListener("input", this.handleInput);
  }
}
