import Phaser from "phaser";
import {
  VisualColors,
  VisualFonts,
  VisualHex,
} from "../game/theme/VisualTheme";
import { TacticalButton } from "../game/ui/TacticalButton";

export class TutorialSystem {
  public static show(scene: Phaser.Scene, title: string, body: string): void {
    const overlay = scene.add.rectangle(
      640,
      360,
      1280,
      720,
      VisualColors.shadow,
      0.28,
    ).setDepth(950).setInteractive();
    const modal = scene.add.container(640, 360).setDepth(951);
    const panel = scene.add.graphics();
    panel.fillStyle(VisualColors.shadow, 0.12);
    panel.fillRoundedRect(-325, -161, 650, 330, 22);
    panel.fillStyle(VisualColors.white, 1);
    panel.lineStyle(1, VisualColors.panelLight, 1);
    panel.fillRoundedRect(-325, -165, 650, 330, 22);
    panel.strokeRoundedRect(-325, -165, 650, 330, 22);
    panel.fillStyle(VisualColors.deepBlue, 1);
    panel.fillRoundedRect(-275, -124, 38, 4, 2);
    const heading = scene.add.text(-275, -105, title, {
      color: VisualHex.white,
      fontFamily: VisualFonts.display,
      fontSize: "25px",
      fontStyle: "bold",
      wordWrap: { width: 550 },
    });
    const copy = scene.add.text(-275, -45, body, {
      color: VisualHex.muted,
      fontFamily: VisualFonts.body,
      fontSize: "17px",
      wordWrap: { width: 550 },
      lineSpacing: 7,
    });
    const close = new TacticalButton(
      scene,
      0,
      116,
      "Cerrar",
      () => {
        overlay.destroy();
        modal.destroy(true);
      },
      { width: 180, height: 44, accent: VisualColors.deepBlue, fontSize: 13 },
    );
    modal.add([panel, heading, copy, close]);
  }
}
