import type { DifficultyId } from "../types/Difficulty";

export interface InterceptionLevelRecord {
  stars: number;
  bestDistance: number | null;
  bestTime: number | null;
  bestPrecision: number;
  completed: boolean;
  attempts: number;
}

type DifficultyRecords = Record<number, InterceptionLevelRecord>;

interface StoredInterceptionProgress {
  lastDifficulty: DifficultyId;
  levels: Record<DifficultyId, DifficultyRecords>;
}

const STORAGE_KEY = "vectornova_interception_progress";

const defaultRecord = (): InterceptionLevelRecord => ({
  stars: 0,
  bestDistance: null,
  bestTime: null,
  bestPrecision: 0,
  completed: false,
  attempts: 0,
});

export class InterceptionProgressSystem {
  private data: StoredInterceptionProgress;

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

  public getRecord(difficulty: DifficultyId, levelId: number): InterceptionLevelRecord {
    return this.data.levels[difficulty][levelId] ?? defaultRecord();
  }

  public saveResult(
    difficulty: DifficultyId,
    levelId: number,
    stars: number,
    minDistance: number,
    interceptionTime: number,
    precision: number,
    attemptsUsed: number,
    completed: boolean,
  ): void {
    const current = this.getRecord(difficulty, levelId);

    this.data.levels[difficulty][levelId] = {
      stars: Math.max(stars, current.stars),
      bestDistance:
        current.bestDistance === null
          ? minDistance
          : Math.min(current.bestDistance, minDistance),
      bestTime:
        completed && interceptionTime > 0
          ? current.bestTime === null
            ? interceptionTime
            : Math.min(current.bestTime, interceptionTime)
          : current.bestTime,
      bestPrecision: Math.max(current.bestPrecision, precision),
      completed: completed || current.completed,
      attempts: current.attempts + attemptsUsed,
    };
    this.save();
  }

  public isUnlocked(difficulty: DifficultyId, levelId: number): boolean {
    if (levelId <= 1) return true;
    return this.getRecord(difficulty, levelId - 1).completed;
  }

  public resetAll(): void {
    this.data = this.buildDefault();
    this.save();
  }

  private load(): StoredInterceptionProgress {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoredInterceptionProgress>;
        return this.merge(parsed);
      }
    } catch {
      // ignore
    }
    return this.buildDefault();
  }

  private merge(parsed: Partial<StoredInterceptionProgress>): StoredInterceptionProgress {
    const base = this.buildDefault();
    const normalize = (
      records: DifficultyRecords | undefined,
    ): DifficultyRecords => Object.fromEntries(
      Object.entries(records ?? {}).map(([id, record]) => [
        id,
        { ...defaultRecord(), ...record },
      ]),
    );
    return {
      lastDifficulty: parsed.lastDifficulty ?? base.lastDifficulty,
      levels: {
        easy: normalize(parsed.levels?.easy),
        normal: normalize(parsed.levels?.normal),
        expert: normalize(parsed.levels?.expert),
      },
    };
  }

  private buildDefault(): StoredInterceptionProgress {
    return {
      lastDifficulty: "easy",
      levels: { easy: {}, normal: {}, expert: {} },
    };
  }

  private save(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // ignore
    }
  }
}
