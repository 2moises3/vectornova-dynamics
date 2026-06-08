export interface NavalLevelGravity {
  id: string;
  name: string;
  value: number;
}

export interface NavalLevel {
  id: number;
  name: string;
  description: string;
  objectiveText: string;
  /** Enemy ship X position in world meters */
  targetX: number;
  suggestedVelocity: number;
  suggestedAngle: number;
  suggestedVRel: number;
  gravity: NavalLevelGravity;
  /** Whether the enemy ship oscillates horizontally */
  movingTarget: boolean;
  /** Tolerance override per level (meters). Use difficulty default if -1. */
  toleranceMeters: number;
  maxAttempts: { easy: number; normal: number; expert: number };
  educationalHint: string;
}
