import Phaser from "phaser";
import {
  TacticalColors,
  TacticalFonts,
  TacticalHex,
} from "../theme/TacticalTheme";

interface TacticalPanelOptions {
  width: number;
  height: number;
  title?: string;
  accent?: number;
  fill?: number;
  alpha?: number;
}

export class TacticalPanel extends Phaser.GameObjects.Container {
  public readonly surface: Phaser.GameObjects.Graphics;

  public constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    options: TacticalPanelOptions,
  ) {
    super(scene, x, y);
    scene.add.existing(this);

    const accent = options.accent ?? TacticalColors.radar;
    const fill = options.fill ?? TacticalColors.carbonSoft;
    const alpha = options.alpha ?? 0.94;
    const halfWidth = options.width / 2;
    const halfHeight = options.height / 2;
    const cut = 14;

    this.surface = scene.add.graphics();
    this.surface.fillStyle(fill, alpha);
    this.surface.lineStyle(1, accent, 0.52);
    this.surface.beginPath();
    this.surface.moveTo(-halfWidth + cut, -halfHeight);
    this.surface.lineTo(halfWidth, -halfHeight);
    this.surface.lineTo(halfWidth, halfHeight - cut);
    this.surface.lineTo(halfWidth - cut, halfHeight);
    this.surface.lineTo(-halfWidth, halfHeight);
    this.surface.lineTo(-halfWidth, -halfHeight + cut);
    this.surface.closePath();
    this.surface.fillPath();
    this.surface.strokePath();

    this.surface.lineStyle(3, accent, 0.9);
    this.surface.lineBetween(-halfWidth + cut, -halfHeight, -halfWidth + 64, -halfHeight);
    this.surface.lineBetween(halfWidth - 70, halfHeight, halfWidth - cut, halfHeight);
    this.add(this.surface);

    if (options.title) {
      const label = scene.add.text(
        -halfWidth + 22,
        -halfHeight + 18,
        options.title.toUpperCase(),
        {
          color: TacticalHex.radar,
          fontFamily: TacticalFonts.mono,
          fontSize: "12px",
          fontStyle: "bold",
          letterSpacing: 1,
        },
      );
      const indicator = scene.add.rectangle(
        halfWidth - 28,
        -halfHeight + 25,
        8,
        8,
        accent,
        0.9,
      );
      this.add([label, indicator]);
      scene.tweens.add({
        targets: indicator,
        alpha: { from: 0.25, to: 1 },
        duration: 820,
        yoyo: true,
        repeat: -1,
      });
    }
  }
}
