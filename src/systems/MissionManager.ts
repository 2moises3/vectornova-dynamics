import Phaser from "phaser";
import type { MissionConfig } from "../data/missionConfigs";
import { LoadingTransition } from "../game/effects/LoadingTransition";

export class MissionManager {
  public constructor(private readonly scene: Phaser.Scene) {}

  public startMission(mission: MissionConfig): void {
    LoadingTransition.to(this.scene, mission.sceneKey);
  }

  public returnToSelection(): void {
    LoadingTransition.to(this.scene, "MissionSelectScene", 280);
  }
}
