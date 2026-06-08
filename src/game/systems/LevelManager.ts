import { DIFFICULTY_CONFIGS, type DifficultyConfig, type DifficultyId } from "../types/Difficulty";
import { NAVAL_LEVELS } from "../data/navalLevels";
import type { NavalLevel } from "../types/NavalLevel";

export class LevelManager {
  private currentLevel: NavalLevel | null = null;
  private currentDifficulty: DifficultyConfig | null = null;

  public get level(): NavalLevel | null {
    return this.currentLevel;
  }

  public get difficulty(): DifficultyConfig | null {
    return this.currentDifficulty;
  }

  public setLevel(level: NavalLevel, difficulty: DifficultyConfig): void {
    this.currentLevel = level;
    this.currentDifficulty = difficulty;
  }

  public getDifficultyById(id: DifficultyId): DifficultyConfig {
    return DIFFICULTY_CONFIGS.find((d) => d.id === id) ?? DIFFICULTY_CONFIGS[0];
  }

  public getLevelById(id: number): NavalLevel | undefined {
    return NAVAL_LEVELS.find((l) => l.id === id);
  }

  public getNextLevel(): NavalLevel | null {
    if (!this.currentLevel) return null;
    return NAVAL_LEVELS.find((l) => l.id === this.currentLevel!.id + 1) ?? null;
  }

  public getAllLevels(): NavalLevel[] {
    return NAVAL_LEVELS;
  }
}
