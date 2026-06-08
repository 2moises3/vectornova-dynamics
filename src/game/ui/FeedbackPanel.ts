import Phaser from "phaser";
import {
  VisualColors,
  VisualFonts,
  VisualHex,
} from "../theme/VisualTheme";

export interface ShotFeedback {
  success: boolean;
  near?: boolean;
  title: string;
  detail: string;
  explanation: string;
  precision?: number;
}

export class FeedbackPanel extends Phaser.GameObjects.Container {
  private readonly background: Phaser.GameObjects.Graphics;
  private readonly title: Phaser.GameObjects.Text;
  private readonly detail: Phaser.GameObjects.Text;
  private readonly explanation: Phaser.GameObjects.Text;
  private readonly restingY: number;

  public constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    scene.add.existing(this);
    this.restingY = y;

    this.background = scene.add.graphics();
    this.title = scene.add.text(-230, -37, "", {
      color: VisualHex.white,
      fontFamily: VisualFonts.display,
      fontSize: "18px",
      fontStyle: "bold",
    });
    this.detail = scene.add.text(-230, -8, "", {
      color: VisualHex.deepBlue,
      fontFamily: VisualFonts.data,
      fontSize: "13px",
    });
    this.explanation = scene.add.text(-230, 18, "", {
      color: VisualHex.muted,
      fontFamily: VisualFonts.body,
      fontSize: "13px",
      wordWrap: { width: 460 },
    });
    this.add([this.background, this.title, this.detail, this.explanation]);
    this.setDepth(80).setAlpha(0);
  }

  public show(feedback: ShotFeedback): void {
    const accent = feedback.success
      ? VisualColors.green
      : feedback.near
        ? VisualColors.orange
        : VisualColors.danger;
    this.background.clear();
    this.background.fillStyle(VisualColors.shadow, 0.12);
    this.background.fillRoundedRect(-250, -51, 500, 110, 16);
    this.background.fillStyle(VisualColors.white, 0.99);
    this.background.lineStyle(1, accent, 0.6);
    this.background.fillRoundedRect(-250, -55, 500, 110, 16);
    this.background.strokeRoundedRect(-250, -55, 500, 110, 16);
    this.background.fillStyle(accent, 1);
    this.background.fillRoundedRect(-250, -55, 6, 110, 3);
    this.title.setText(feedback.title).setColor(
      feedback.success
        ? VisualHex.green
        : feedback.near
          ? VisualHex.orange
          : VisualHex.danger,
    );
    this.detail.setText(feedback.detail);
    this.explanation.setText(
      feedback.precision === undefined
        ? feedback.explanation
        : `Precision: ${feedback.precision.toFixed(1)}% | ${feedback.explanation}`,
    );
    this.scene.tweens.killTweensOf(this);
    this.setY(this.restingY - 10);
    this.scene.tweens.add({
      targets: this,
      alpha: 1,
      y: this.restingY,
      duration: 220,
      ease: "Power2",
    });
  }

  public hide(): void {
    if (!this.scene?.tweens || !this.active) return;
    this.scene.tweens.killTweensOf(this);
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      duration: 160,
      onComplete: () => this.setY(this.restingY),
    });
  }
}
