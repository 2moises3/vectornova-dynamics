import type { DifficultyId } from "../types/Difficulty";

export class ChallengeGenerator {
  private currentSeed: number = Date.now();

  public constructor(seed?: number) {
    if (seed !== undefined) {
      this.currentSeed = seed;
    }
  }

  /**
   * Modifica un valor base aplicando un porcentaje de variación
   * controlado por la dificultad (Fácil, Normal, Experto).
   */
  public randomizeValue(baseValue: number, difficultyId: DifficultyId, maxExpertVariance: number = 0.2): number {
    let variancePercent = 0;
    switch(difficultyId) {
      case "easy":
        variancePercent = 0; // Fácil: siempre es fijo para poder aprender
        break;
      case "normal":
        variancePercent = maxExpertVariance / 2; // Normal: variación moderada
        break;
      case "expert":
        variancePercent = maxExpertVariance; // Experto: variación máxima permitida
        break;
    }
    
    if (variancePercent === 0) return baseValue;

    const random = this.nextRandom();
    const variation = baseValue * variancePercent;
    
    // Variación aleatoria entre -variation y +variation
    const finalValue = baseValue - variation + (random * variation * 2);
    
    return Number(finalValue.toFixed(2));
  }

  /**
   * Generador de números pseudo-aleatorios con semilla para que 
   * el reto se pueda repetir exactamente si es necesario.
   */
  private nextRandom(): number {
    const x = Math.sin(this.currentSeed++) * 10000;
    return x - Math.floor(x);
  }

  public getSeed(): number {
    return this.currentSeed;
  }
}
