import type { DifficultyId } from "../types/Difficulty";

export interface LevelProgress {
  stars: number;
  bestError: number | null;
  bestPrecision: number;
  completed: boolean;
}

type DifficultyProgress = Record<number, LevelProgress>;

interface StoredProgress {
  lastDifficulty: DifficultyId;
  levels: Record<DifficultyId, DifficultyProgress>;
}

const STORAGE_KEY = "vectornova_naval_progress";

const defaultLevel = (): LevelProgress => ({
  stars: 0,
  bestError: null,
  bestPrecision: 0,
  completed: false,
});

export class ProgressSystem {
  private data: StoredProgress;

  public constructor() {
    this.data = this.load();
  }

  public get lastDifficulty(): DifficultyId {
    return this.data.lastDifficulty;
  }

  public setLastDifficulty(id: DifficultyId): void {
    this.data.lastDifficulty = id;
    this.save();
  }

  public getLevelProgress(difficulty: DifficultyId, levelId: number): LevelProgress {
    return this.data.levels[difficulty][levelId] ?? defaultLevel();
  }

  public saveLevelResult(
    difficulty: DifficultyId,
    levelId: number,
    stars: number,
    error: number,
    precision: number,
  ): void {
    const current = this.getLevelProgress(difficulty, levelId);
    const improved = stars > current.stars
      || (stars === current.stars && (current.bestError === null || error < current.bestError));

    if (improved || !current.completed) {
      this.data.levels[difficulty][levelId] = {
        stars: Math.max(stars, current.stars),
        bestError:
          current.bestError === null ? error : Math.min(current.bestError, error),
        bestPrecision: Math.max(precision, current.bestPrecision),
        completed: stars > 0 || current.completed,
      };
    }
    this.save();
  }

  public isLevelUnlocked(difficulty: DifficultyId, levelId: number): boolean {
    if (levelId <= 1) return true;
    const previous = this.getLevelProgress(difficulty, levelId - 1);
    return previous.completed;
  }

  public resetProgress(): void {
    this.data = this.buildDefault();
    this.save();
  }

  private load(): StoredProgress {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoredProgress>;
        return this.merge(parsed);
      }
    } catch {
      // ignore parse errors
    }
    return this.buildDefault();
  }

  private merge(parsed: Partial<StoredProgress>): StoredProgress {
    const base = this.buildDefault();
    return {
      lastDifficulty: parsed.lastDifficulty ?? base.lastDifficulty,
      levels: {
        easy: { ...base.levels.easy, ...parsed.levels?.easy },
        normal: { ...base.levels.normal, ...parsed.levels?.normal },
        expert: { ...base.levels.expert, ...parsed.levels?.expert },
      },
    };
  }

  private buildDefault(): StoredProgress {
    return {
      lastDifficulty: "easy",
      levels: { easy: {}, normal: {}, expert: {} },
    };
  }

  private save(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // ignore storage errors
    }
  }
}
