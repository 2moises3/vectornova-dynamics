import Phaser from "phaser";
import { VisualColors, VisualFonts, VisualHex } from "../theme/VisualTheme";

const SCENE_LABELS: Record<string, string> = {
  MissionSelectScene: "Volviendo a simulaciones",
  NavalBattleScene: "Preparando Combate Naval",
  InterceptionScene: "Preparando Intercepcion",
  AirdropScene: "Preparando Airdrop",
};

export class LoadingTransition {
  private static readonly activeScenes = new WeakSet<Phaser.Scene>();

  public static to(scene: Phaser.Scene, targetScene: string, duration = 360): void {
    if (LoadingTransition.activeScenes.has(scene)) return;
    LoadingTransition.activeScenes.add(scene);
    scene.input.enabled = false;
    const curtain = scene.add.rectangle(
      640,
      360,
      1280,
      720,
      VisualColors.background,
      0,
    ).setDepth(1000);
    const line = scene.add.rectangle(
      0,
      390,
      0,
      3,
      VisualColors.deepBlue,
      1,
    ).setOrigin(0, 0.5).setDepth(1002);
    const label = scene.add.text(
      640,
      348,
      SCENE_LABELS[targetScene] ?? "Preparando simulacion",
      {
        color: VisualHex.deepBlue,
        fontFamily: VisualFonts.body,
        fontSize: "13px",
        fontStyle: "bold",
      },
    ).setOrigin(0.5).setDepth(1001).setAlpha(0);

    scene.tweens.add({
      targets: line,
      width: 1280,
      duration: duration * 0.78,
      ease: "Power2",
    });
    scene.tweens.add({
      targets: curtain,
      alpha: 1,
      duration,
      ease: "Power1",
    });
    scene.tweens.add({
      targets: label,
      alpha: 1,
      y: 342,
      duration: duration * 0.72,
      ease: "Power2",
      onComplete: () => {
        LoadingTransition.activeScenes.delete(scene);
        scene.input.enabled = true;
        scene.scene.start(targetScene);
      },
    });
  }
}
