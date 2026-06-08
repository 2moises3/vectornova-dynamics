import Phaser from "phaser";
import {
  TacticalColors,
  TacticalFonts,
  TacticalHex,
} from "../game/theme/TacticalTheme";

export class FeedbackSystem {
  private readonly message: Phaser.GameObjects.Text;

  public constructor(scene: Phaser.Scene) {
    this.message = scene.add.text(640, 112, "", {
      color: TacticalHex.technical,
      fontFamily: TacticalFonts.mono,
      fontSize: "18px",
      fontStyle: "bold",
      backgroundColor: TacticalHex.carbon,
      padding: { x: 22, y: 11 },
    }).setOrigin(0.5).setDepth(80).setAlpha(0);
  }

  public show(text: string, success: boolean): void {
    this.message.setText(`// ${text} //`);
    this.message.setColor(success ? TacticalHex.radar : TacticalHex.danger);
    this.message.setStroke(
      success ? TacticalHex.military : TacticalHex.carbon,
      1,
    );
    this.message.scene.tweens.killTweensOf(this.message);
    this.message.scene.tweens.add({
      targets: this.message,
      alpha: { from: 0, to: 1 },
      y: { from: 96, to: 112 },
      duration: 220,
      yoyo: true,
      hold: 1400,
      onStart: () => {
        this.message.setShadow(
          0,
          0,
          success ? TacticalHex.radar : TacticalHex.danger,
          12,
        );
      },
    });
    if (!success) {
      this.message.setBackgroundColor(`#${TacticalColors.carbon.toString(16).padStart(6, "0")}`);
    }
  }
}
