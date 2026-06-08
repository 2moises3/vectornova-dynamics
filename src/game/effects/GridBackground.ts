import Phaser from "phaser";
import { TacticalColors } from "../theme/TacticalTheme";

interface GridBackgroundOptions {
  width?: number;
  height?: number;
  spacing?: number;
  mapContours?: boolean;
}

export class GridBackground extends Phaser.GameObjects.Graphics {
  public constructor(scene: Phaser.Scene, options: GridBackgroundOptions = {}) {
    super(scene);
    scene.add.existing(this);

    const width = options.width ?? 1280;
    const height = options.height ?? 720;
    const spacing = options.spacing ?? 48;

    this.fillGradientStyle(
      TacticalColors.carbon,
      TacticalColors.military,
      TacticalColors.carbon,
      TacticalColors.carbonSoft,
      1,
    );
    this.fillRect(0, 0, width, height);
    this.lineStyle(1, TacticalColors.radar, 0.045);
    for (let x = 0; x <= width; x += spacing) this.lineBetween(x, 0, x, height);
    for (let y = 0; y <= height; y += spacing) this.lineBetween(0, y, width, y);

    this.lineStyle(1, TacticalColors.olive, 0.1);
    for (let x = 0; x <= width; x += spacing * 4) this.lineBetween(x, 0, x, height);
    for (let y = 0; y <= height; y += spacing * 4) this.lineBetween(0, y, width, y);

    if (options.mapContours ?? true) {
      this.lineStyle(1, TacticalColors.olive, 0.09);
      this.strokeEllipse(width * 0.76, height * 0.24, 330, 170);
      this.strokeEllipse(width * 0.76, height * 0.24, 250, 120);
      this.strokeEllipse(width * 0.22, height * 0.82, 410, 210);
    }
    this.setDepth(-100);
  }
}
