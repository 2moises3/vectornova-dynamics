import Phaser from "phaser";
import type { InterceptionAttemptResult } from "../systems/InterceptionSystem";
import type { DifficultyConfig } from "../types/Difficulty";
import type { InterceptionLevel } from "../types/InterceptionLevel";
import { VisualColors, VisualFonts, VisualHex } from "../theme/VisualTheme";
import { TacticalButton } from "./TacticalButton";
import { StarRating } from "./StarRating";

interface Callbacks {
  onRetry: () => void;
  onNext: () => void;
  onLevels: () => void;
}

export class InterceptionSummaryPanel extends Phaser.GameObjects.Container {
  private readonly buttons: TacticalButton[] = [];

  public constructor(scene: Phaser.Scene, private readonly callbacks: Callbacks) {
    super(scene, 0, 0);
    scene.add.existing(this);
    this.setDepth(230).setVisible(false);
  }

  public show(
    result: InterceptionAttemptResult,
    level: InterceptionLevel,
    difficulty: DifficultyConfig,
    attemptsUsed: number,
    hasNext: boolean,
  ): void {
    this.clear();
    const w = this.scene.scale.width;
    const h = this.scene.scale.height;
    const cx = w / 2;
    const cy = h / 2;

    const accent = result.intercepted ? VisualColors.green : VisualColors.danger;
    this.add(this.scene.add.rectangle(cx, cy, w, h, 0x0f172a, 0.45));
    const card = this.scene.add.graphics();
    card.fillStyle(VisualColors.white, 1);
    card.lineStyle(2, accent, 1);
    card.fillRoundedRect(cx - 310, cy - 230, 620, 460, 18);
    card.strokeRoundedRect(cx - 310, cy - 230, 620, 460, 18);
    card.fillStyle(accent, 1);
    card.fillRoundedRect(cx - 310, cy - 230, 620, 7, { tl: 18, tr: 18, bl: 0, br: 0 });
    this.add(card);
    this.add(this.scene.add.text(cx, cy - 170, result.feedbackTitle, {
      color: result.intercepted ? VisualHex.green : VisualHex.danger,
      fontFamily: VisualFonts.display,
      fontSize: "27px",
      fontStyle: "bold",
    }).setOrigin(0.5));
    this.add(this.scene.add.text(cx, cy - 130, `${level.name} - ${difficulty.name}`, {
      color: VisualHex.muted,
      fontFamily: VisualFonts.body,
      fontSize: "13px",
    }).setOrigin(0.5));
    this.add(new StarRating(this.scene, cx, cy - 68, result.stars, 18));
    this.add(this.scene.add.text(
      cx,
      cy - 10,
      `Distancia minima: ${result.minDistance.toFixed(2)} m     Precision: ${result.precision.toFixed(1)}%     Intentos: ${attemptsUsed}`,
      {
        color: VisualHex.deepBlue,
        fontFamily: VisualFonts.data,
        fontSize: "13px",
        fontStyle: "bold",
      },
    ).setOrigin(0.5));
    this.add(this.scene.add.text(cx, cy + 30, result.feedbackExplanation, {
      color: VisualHex.muted,
      fontFamily: VisualFonts.body,
      fontSize: "13px",
      align: "center",
      wordWrap: { width: 520 },
    }).setOrigin(0.5, 0));

    const y = cy + 175;
    if (result.intercepted && hasNext) {
      this.addButton(cx - 170, y, "Siguiente nivel", this.callbacks.onNext, VisualColors.green);
    }
    this.addButton(result.intercepted && hasNext ? cx : cx - 105, y, "Reintentar", this.callbacks.onRetry, VisualColors.deepBlue);
    this.addButton(cx + 170, y, "Volver a niveles", this.callbacks.onLevels, VisualColors.muted, true);
    this.setVisible(true).setAlpha(0);
    this.buttons.forEach((button) => button.setVisible(true));
    this.scene.tweens.add({ targets: this, alpha: 1, duration: 220 });
  }

  public hide(): void {
    this.setVisible(false);
    this.buttons.forEach((button) => button.setVisible(false));
  }

  private addButton(
    x: number,
    y: number,
    label: string,
    callback: () => void,
    accent: number,
    secondary = false,
  ): void {
    const button = new TacticalButton(this.scene, x, y, label, () => {
      this.hide();
      callback();
    }, { width: 155, height: 42, accent, secondary, fontSize: 12 });
    button.setDepth(231);
    this.buttons.push(button);
  }

  private clear(): void {
    this.buttons.forEach((button) => button.destroy());
    this.buttons.length = 0;
    this.removeAll(true);
  }
}
