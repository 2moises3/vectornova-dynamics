export type GravityPresetId = "earth" | "moon" | "mars" | "jupiter";

export interface GravityPreset {
  id: GravityPresetId;
  name: string;
  value: number;
  color: number;
}

export const GRAVITY_PRESETS: readonly GravityPreset[] = [
  { id: "earth", name: "Tierra", value: 9.81, color: 0x00ff88 },
  { id: "moon", name: "Luna", value: 1.62, color: 0xe8f1e8 },
  { id: "mars", name: "Marte", value: 3.71, color: 0xff8a00 },
  { id: "jupiter", name: "Júpiter", value: 24.79, color: 0xf5c542 },
] as const;
