import Phaser from "phaser";
import type { AirdropResult } from "../systems/AirdropMissionSystem";
import type { DifficultyConfig } from "../types/Difficulty";
import type { AirdropLevel } from "../types/AirdropLevel";
import { VisualColors, VisualFonts, VisualHex } from "../theme/VisualTheme";
import { TacticalButton } from "./TacticalButton";
import { StarRating } from "./StarRating";

interface Callbacks {
  onNext: () => void;
  onRetry: () => void;
  onLevels: () => void;
}

export class AirdropSummaryPanel extends Phaser.GameObjects.Container {
  private buttons: TacticalButton[] = [];

  public constructor(scene: Phaser.Scene, private readonly callbacks: Callbacks) {
    super(scene, 0, 0);
    scene.add.existing(this);
    this.setDepth(230).setVisible(false);
  }

  public show(
    result: AirdropResult,
    level: AirdropLevel,
    difficulty: DifficultyConfig,
    attempts: number,
    hasNext: boolean,
  ): void {
    this.clearPanel();
    const w = this.scene.scale.width;
    const h = this.scene.scale.height;
    const cx = w / 2;
    const cy = h / 2;

    const accent = result.success ? VisualColors.green : VisualColors.danger;
    this.add(this.scene.add.rectangle(cx, cy, w, h, 0x0f172a, 0.45));
    const card = this.scene.add.graphics();
    card.fillStyle(VisualColors.white, 1);
    card.lineStyle(2, accent, 1);
    card.fillRoundedRect(cx - 310, cy - 230, 620, 460, 18);
    card.strokeRoundedRect(cx - 310, cy - 230, 620, 460, 18);
    card.fillStyle(accent, 1);
    card.fillRoundedRect(cx - 310, cy - 230, 620, 7, { tl: 18, tr: 18, bl: 0, br: 0 });
    this.add(card);
    this.add(this.scene.add.text(cx, cy - 170, result.title, {
      color: result.success ? VisualHex.green : VisualHex.danger,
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
      `Error: ${Number.isFinite(result.absoluteError) ? result.absoluteError.toFixed(2) : "-"} m     Precision: ${result.precision.toFixed(1)}%     Intentos: ${attempts}`,
      {
        color: VisualHex.deepBlue,
        fontFamily: VisualFonts.data,
        fontSize: "13px",
        fontStyle: "bold",
      },
    ).setOrigin(0.5));
    this.add(this.scene.add.text(cx, cy + 30, result.explanation, {
      color: VisualHex.muted,
      fontFamily: VisualFonts.body,
      fontSize: "13px",
      align: "center",
      wordWrap: { width: 520 },
    }).setOrigin(0.5, 0));

    if (result.success && hasNext) {
      this.addButton(cx - 170, cy + 175, "Siguiente nivel", this.callbacks.onNext, VisualColors.green);
    }
    this.addButton(result.success && hasNext ? cx : cx - 105, cy + 175, "Reintentar", this.callbacks.onRetry, VisualColors.deepBlue);
    this.addButton(cx + 170, cy + 175, "Volver a niveles", this.callbacks.onLevels, VisualColors.muted, true);
    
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

  private clearPanel(): void {
    this.buttons.forEach((button) => button.destroy());
    this.buttons = [];
    this.removeAll(true);
  }
}
