export interface InterceptionGravity {
  id: string;
  name: string;
  value: number;
}

export interface InterceptionLevel {
  id: number;
  name: string;
  description: string;
  objectiveText: string;

  // Enemy missile initial conditions (world metres, angle in standard math degrees)
  enemyStartX: number;
  enemyStartY: number;
  enemyVelocity: number;
  enemyAngleDeg: number;
  enemyGravity: InterceptionGravity;

  // Defender base (world metres)
  defenderBaseX: number;

  // Suggested defender launch params
  suggestedVelocity: number;
  suggestedAngle: number;

  // Defender uses same gravity as enemy unless overridden
  defenderGravity?: InterceptionGravity;

  // Collision parameters
  collisionRadius: number;   // metres

  // Max attempts per difficulty
  maxAttempts: { easy: number; normal: number; expert: number };

  // Protected zone X range (world metres)
  protectedZoneX: number;
  protectedZoneWidth: number;

  // Delay before enemy auto-launches after level starts (seconds)
  enemyLaunchDelay: number;

  educationalHint: string;
}
