import type { DifficultyId } from "./Difficulty";

export interface AirdropGravity {
  id: string;
  name: string;
  value: number;
}

export interface AirdropLevel {
  id: number;
  name: string;
  description: string;
  objectiveText: string;
  droneStartX: number;
  droneHeight: number;
  droneSpeed: number;
  targetX: number;
  targetRadius: number;
  gravity: AirdropGravity;
  windAcceleration: number;
  maxAttempts: Record<DifficultyId, number>;
  educationalHint: string;
}
