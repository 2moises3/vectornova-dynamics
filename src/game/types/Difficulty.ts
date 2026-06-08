import type { SimulationMode } from "../ui/ToggleSwitch";

export type DifficultyId = "easy" | "normal" | "expert";

export interface DifficultyConfig {
  id: DifficultyId;
  name: string;
  description: string;
  /** Attempts if the level does not override per-difficulty */
  defaultMaxAttempts: number;
  /** Meters: maximum error that still counts as level completion */
  toleranceMeters: number;
  mode: SimulationMode;
  /** If false, the mode toggle is locked during the level */
  allowModeChange: boolean;
  color: number;
  colorHex: string;
  stars: number;
}

export const DIFFICULTY_CONFIGS: DifficultyConfig[] = [
  {
    id: "easy",
    name: "Fácil",
    description:
      "Trayectoria completa visible, punto de caída y más intentos. Ideal para aprender.",
    defaultMaxAttempts: 5,
    toleranceMeters: 3,
    mode: "help",
    allowModeChange: true,
    color: 0x22c55e,
    colorHex: "#22C55E",
    stars: 1,
  },
  {
    id: "normal",
    name: "Normal",
    description:
      "Ayuda visual parcial, tolerancia media. Objetivo puede moverse. Reto equilibrado.",
    defaultMaxAttempts: 4,
    toleranceMeters: 2,
    mode: "help",
    allowModeChange: true,
    color: 0x2563eb,
    colorHex: "#2563EB",
    stars: 2,
  },
  {
    id: "expert",
    name: "Experto",
    description:
      "Sin trayectoria predictiva, objetivo móvil y menos intentos. Cálculo real.",
    defaultMaxAttempts: 3,
    toleranceMeters: 1,
    mode: "challenge",
    allowModeChange: false,
    color: 0xf97316,
    colorHex: "#F97316",
    stars: 3,
  },
];
