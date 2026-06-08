import Phaser from "phaser";
import { TacticalColors } from "../theme/TacticalTheme";

export class ScanlineOverlay extends Phaser.GameObjects.Graphics {
  public constructor(
    scene: Phaser.Scene,
    width = 1280,
    height = 720,
    alpha = 0.035,
  ) {
    super(scene);
    scene.add.existing(this);

    this.fillStyle(TacticalColors.technical, alpha);
    for (let y = 0; y < height; y += 5) {
      this.fillRect(0, y, width, 1);
    }
    this.setDepth(900);
    this.setScrollFactor(0);
  }
}
