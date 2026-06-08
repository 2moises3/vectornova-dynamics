import Phaser from "phaser";
import { TacticalColors } from "../game/theme/TacticalTheme";

export class CameraSystem {
  public constructor(private readonly scene: Phaser.Scene) {}

  public impact(intensity = 0.006): void {
    this.scene.cameras.main.shake(220, intensity);
  }

  public flash(color: number = TacticalColors.radar): void {
    this.scene.cameras.main.flash(180, color >> 16, (color >> 8) & 255, color & 255, false);
  }
}
