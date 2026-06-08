import Phaser from "phaser";
import {
  VisualColors,
  VisualFonts,
  VisualHex,
} from "../game/theme/VisualTheme";

export class TelemetryPanel extends Phaser.GameObjects.Container {
  private readonly values = new Map<string, Phaser.GameObjects.Text>();

  public constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    scene.add.existing(this);

    const panel = scene.add.graphics();
    panel.fillStyle(VisualColors.shadow, 0.06);
    panel.fillRoundedRect(-110, -221, 220, 450, 18);
    panel.fillStyle(VisualColors.white, 1);
    panel.lineStyle(1, VisualColors.panelLight, 1);
    panel.fillRoundedRect(-110, -225, 220, 450, 18);
    panel.strokeRoundedRect(-110, -225, 220, 450, 18);
    panel.fillStyle(VisualColors.cyan, 1);
    panel.fillRoundedRect(-88, -192, 30, 4, 2);
    const title = scene.add.text(-88, -211, "Datos físicos", {
      color: VisualHex.white,
      fontFamily: VisualFonts.display,
      fontSize: "16px",
      fontStyle: "bold",
    });
    this.add([panel, title]);
  }

  public defineRows(labels: readonly string[]): void {
    labels.forEach((label, index) => {
      const y = -163 + index * 29;
      const separator = this.scene.add.rectangle(
        0,
        y + 23,
        176,
        1,
        VisualColors.panelLight,
        0.8,
      );
      const labelText = this.scene.add.text(-87, y, label, {
        color: VisualHex.muted,
        fontFamily: VisualFonts.body,
        fontSize: "9px",
        fontStyle: "bold",
      });
      const valueText = this.scene.add.text(87, y + 11, "--", {
        color: VisualHex.deepBlue,
        fontFamily: VisualFonts.data,
        fontSize: "11px",
        fontStyle: "bold",
      }).setOrigin(1, 0);
      this.values.set(label, valueText);
      this.add([separator, labelText, valueText]);
    });
  }

  public setValue(label: string, value: string): void {
    this.values.get(label)?.setText(value);
  }
}
