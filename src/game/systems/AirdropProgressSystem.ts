import type { DifficultyId } from "../types/Difficulty";

export interface AirdropLevelRecord {
  stars: number;
  bestError: number | null;
  bestPrecision: number;
  bestReleaseTime: number | null;
  attempts: number;
  completed: boolean;
}

type DifficultyRecords = Record<number, AirdropLevelRecord>;

interface StoredAirdropProgress {
  lastDifficulty: DifficultyId;
  levels: Record<DifficultyId, DifficultyRecords>;
}

const STORAGE_KEY = "vectornova_progress_airdrop";

const emptyRecord = (): AirdropLevelRecord => ({
  stars: 0,
  bestError: null,
  bestPrecision: 0,
  bestReleaseTime: null,
  attempts: 0,
  completed: false,
});

export class AirdropProgressSystem {
  private data: StoredAirdropProgress = this.load();

  public setLastDifficulty(difficulty: DifficultyId): void {
    this.data.lastDifficulty = difficulty;
    this.save();
  }

  public getRecord(difficulty: DifficultyId, levelId: number): AirdropLevelRecord {
    return this.data.levels[difficulty][levelId] ?? emptyRecord();
  }

  public isUnlocked(difficulty: DifficultyId, levelId: number): boolean {
    return levelId === 1 || this.getRecord(difficulty, levelId - 1).completed;
  }

  public saveResult(
    difficulty: DifficultyId,
    levelId: number,
    result: {
      stars: number;
      error: number;
      precision: number;
      releaseTime: number;
      attempts: number;
      completed: boolean;
    },
  ): void {
    const current = this.getRecord(difficulty, levelId);
    this.data.levels[difficulty][levelId] = {
      stars: Math.max(current.stars, result.stars),
      bestError: current.bestError === null
        ? result.error
        : Math.min(current.bestError, result.error),
      bestPrecision: Math.max(current.bestPrecision, result.precision),
      bestReleaseTime: result.completed
        ? current.bestReleaseTime === null
          ? result.releaseTime
          : Math.min(current.bestReleaseTime, result.releaseTime)
        : current.bestReleaseTime,
      attempts: current.attempts + result.attempts,
      completed: current.completed || result.completed,
    };
    this.save();
  }

  private load(): StoredAirdropProgress {
    const base = this.defaultData();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw) as Partial<StoredAirdropProgress>;
      const normalize = (records?: DifficultyRecords): DifficultyRecords =>
        Object.fromEntries(
          Object.entries(records ?? {}).map(([id, record]) => [
            id,
            { ...emptyRecord(), ...record },
          ]),
        );
      return {
        lastDifficulty: parsed.lastDifficulty ?? "easy",
        levels: {
          easy: normalize(parsed.levels?.easy),
          normal: normalize(parsed.levels?.normal),
          expert: normalize(parsed.levels?.expert),
        },
      };
    } catch {
      return base;
    }
  }

  private defaultData(): StoredAirdropProgress {
    return {
      lastDifficulty: "easy",
      levels: { easy: {}, normal: {}, expert: {} },
    };
  }

  private save(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Storage is optional; gameplay remains functional without persistence.
    }
  }
}
