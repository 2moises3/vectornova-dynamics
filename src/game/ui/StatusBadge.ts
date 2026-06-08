import Phaser from "phaser";
import {
  VisualColors,
  VisualFonts,
  VisualHex,
  visualColorToHex,
} from "../theme/VisualTheme";

export class StatusBadge extends Phaser.GameObjects.Container {
  private readonly dot: Phaser.GameObjects.Arc;
  private readonly label: Phaser.GameObjects.Text;
  private readonly background: Phaser.GameObjects.Rectangle;

  public constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    text = "Disponible",
    color: number = VisualColors.deepBlue,
  ) {
    super(scene, x, y);
    scene.add.existing(this);

    this.background = scene.add.rectangle(0, 0, 150, 30, VisualColors.white, 1)
      .setStrokeStyle(1, VisualColors.panelLight, 1);
    this.dot = scene.add.circle(-58, 0, 4, color, 1);
    this.label = scene.add.text(-46, 0, text, {
      color: VisualHex.white,
      fontFamily: VisualFonts.body,
      fontSize: "10px",
      fontStyle: "bold",
    }).setOrigin(0, 0.5);
    this.add([this.background, this.dot, this.label]);
  }

  public setStatus(text: string, color: number): void {
    this.label.setText(text).setColor(visualColorToHex(color));
    this.dot.setFillStyle(color, 1);
    this.background.setStrokeStyle(1, color, 0.35);
  }
}
