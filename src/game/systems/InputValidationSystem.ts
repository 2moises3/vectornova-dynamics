export interface NumericRule {
  min: number;
  max: number;
  step: number;
  fallback: number;
}

export interface ValidationResult {
  value: number;
  corrected: boolean;
  message?: string;
}

export class InputValidationSystem {
  public static validate(rawValue: string | number, rule: NumericRule): ValidationResult {
    const parsed = typeof rawValue === "number"
      ? rawValue
      : Number.parseFloat(rawValue.replace(",", "."));

    if (!Number.isFinite(parsed)) {
      return {
        value: rule.fallback,
        corrected: true,
        message: "Se restauró el último valor válido.",
      };
    }

    const clamped = Math.min(rule.max, Math.max(rule.min, parsed));
    const decimals = InputValidationSystem.decimalPlaces(rule.step);
    const rounded = Number(clamped.toFixed(decimals));
    const corrected = rounded !== parsed;

    return {
      value: rounded,
      corrected,
      message: corrected
        ? `Valor ajustado al rango ${rule.min} – ${rule.max}.`
        : undefined,
    };
  }

  public static format(value: number, step: number): string {
    return value.toFixed(InputValidationSystem.decimalPlaces(step));
  }

  private static decimalPlaces(step: number): number {
    const text = step.toString();
    return text.includes(".") ? Math.min(2, text.split(".")[1]?.length ?? 0) : 0;
  }
}
