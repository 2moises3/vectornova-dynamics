export interface MissionProgressSummary {
  completed: number;
  stars: number;
}

export interface GlobalProgressSummary {
  naval: MissionProgressSummary;
  interception: MissionProgressSummary;
  airdrop: MissionProgressSummary;
  completed: number;
  stars: number;
}

interface StoredRecord {
  completed?: boolean;
  stars?: number;
}

interface StoredMissionProgress {
  levels?: Record<string, Record<string, StoredRecord>>;
}

export class GlobalProgressSystem {
  public read(): GlobalProgressSummary {
    const naval = this.readMission("vectornova_naval_progress");
    const interception = this.readMission("vectornova_interception_progress");
    const airdrop = this.readMission("vectornova_progress_airdrop");
    return {
      naval,
      interception,
      airdrop,
      completed: naval.completed + interception.completed + airdrop.completed,
      stars: naval.stars + interception.stars + airdrop.stars,
    };
  }

  private readMission(key: string): MissionProgressSummary {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return { completed: 0, stars: 0 };
      const parsed = JSON.parse(raw) as StoredMissionProgress;
      const records = Object.values(parsed.levels ?? {})
        .flatMap((difficulty) => Object.values(difficulty ?? {}));
      return records.reduce<MissionProgressSummary>(
        (summary, record) => ({
          completed: summary.completed + (record.completed ? 1 : 0),
          stars: summary.stars + Math.max(0, Math.min(3, record.stars ?? 0)),
        }),
        { completed: 0, stars: 0 },
      );
    } catch {
      return { completed: 0, stars: 0 };
    }
  }
}
