import Phaser from "phaser";
import { DIFFICULTY_CONFIGS, type DifficultyConfig } from "../types/Difficulty";
import { VisualColors, VisualFonts, VisualHex } from "../theme/VisualTheme";
import { TacticalButton } from "./TacticalButton";

interface DifficultySelectorCallbacks {
  onDifficulty: (difficulty: DifficultyConfig) => void;
  onFreeMode: () => void;
  onBack: () => void;
}

type BtnOpts = {
  width?: number;
  height?: number;
  accent?: number;
  danger?: boolean;
  fontSize?: number;
  secondary?: boolean;
};

export class DifficultySelector extends Phaser.GameObjects.Container {
  private static readonly DEPTH = 200;
  /** TacticalButtons live in the scene display list (not the Container).
   *  We track them here so show/hide can manage their visibility. */
  private readonly ownedButtons: TacticalButton[] = [];

  public constructor(
    scene: Phaser.Scene,
    private readonly callbacks: DifficultySelectorCallbacks,
  ) {
    super(scene, 0, 0);
    scene.add.existing(this);
    this.setDepth(DifficultySelector.DEPTH).setVisible(false);
    this.build();
  }

  public show(): void {
    this.setVisible(true).setAlpha(0);
    this.ownedButtons.forEach((b) => b.setVisible(true));
    this.scene.tweens.add({ targets: this, alpha: 1, duration: 200 });
  }

  public hide(then?: () => void): void {
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      duration: 150,
      onComplete: () => {
        this.setVisible(false);
        this.ownedButtons.forEach((b) => b.setVisible(false));
        then?.();
      },
    });
  }

  // ─── Build (runs once in constructor) ────────────────────────────────────

  private build(): void {
    const cx = 640;

    this.add(this.scene.add.rectangle(cx, 360, 1280, 720, VisualColors.background, 1));
    this.add(this.scene.add.rectangle(cx, 3, 1280, 6, VisualColors.deepBlue, 1));

    this.add(
      this.scene.add
        .text(cx, 72, "Combate Naval", {
          color: VisualHex.white,
          fontFamily: VisualFonts.display,
          fontSize: "36px",
          fontStyle: "bold",
        })
        .setOrigin(0.5),
    );
    this.add(
      this.scene.add
        .text(cx, 118, "Selecciona la dificultad", {
          color: VisualHex.muted,
          fontFamily: VisualFonts.body,
          fontSize: "16px",
        })
        .setOrigin(0.5),
    );

    // Difficulty cards
    const cardW = 310;
    const cardH = 260;
    const spacing = 34;
    const totalW =
      DIFFICULTY_CONFIGS.length * cardW + (DIFFICULTY_CONFIGS.length - 1) * spacing;
    const startX = cx - totalW / 2;
    DIFFICULTY_CONFIGS.forEach((cfg, index) => {
      this.buildDifficultyCard(
        startX + index * (cardW + spacing) + cardW / 2,
        290,
        cardW,
        cardH,
        cfg,
      );
    });

    // Free mode button — callback wrapped in block to avoid comma-operator ambiguity
    this.mkButton(
      cx,
      510,
      "Práctica libre — sin límites ni niveles",
      () => { this.callbacks.onFreeMode(); },
      { width: 360, height: 46, accent: VisualColors.muted, secondary: true, fontSize: 13 },
    );

    // Back to mission select
    this.mkButton(
      88,
      47,
      "← Simulaciones",
      () => { this.callbacks.onBack(); },
      { width: 160, height: 38, accent: VisualColors.deepBlue, secondary: true, fontSize: 12 },
    );

    this.add(
      this.scene.add
        .text(
          cx,
          582,
          "Puedes cambiar la dificultad entre niveles volviendo a esta pantalla.",
          { color: VisualHex.muted, fontFamily: VisualFonts.body, fontSize: "12px" },
        )
        .setOrigin(0.5),
    );
  }

  private buildDifficultyCard(
    x: number,
    y: number,
    w: number,
    h: number,
    cfg: DifficultyConfig,
  ): void {
    const hw = w / 2;
    const hh = h / 2;

    const panel = this.scene.add.graphics();
    panel.fillStyle(VisualColors.white, 1);
    panel.lineStyle(2, cfg.color, 1);
    panel.fillRoundedRect(x - hw, y - hh, w, h, 14);
    panel.strokeRoundedRect(x - hw, y - hh, w, h, 14);
    panel.fillStyle(cfg.color, 1);
    panel.fillRoundedRect(x - hw, y - hh, w, 6, { tl: 14, tr: 14, bl: 0, br: 0 });
    this.add(panel);

    this.add(
      this.scene.add
        .text(x, y - hh + 30, "★".repeat(cfg.stars) + "☆".repeat(3 - cfg.stars), {
          color: cfg.colorHex,
          fontFamily: VisualFonts.display,
          fontSize: "22px",
        })
        .setOrigin(0.5),
    );
    this.add(
      this.scene.add
        .text(x, y - hh + 64, cfg.name, {
          color: VisualHex.white,
          fontFamily: VisualFonts.display,
          fontSize: "22px",
          fontStyle: "bold",
        })
        .setOrigin(0.5),
    );
    this.add(
      this.scene.add
        .text(x, y - hh + 100, cfg.description, {
          color: VisualHex.muted,
          fontFamily: VisualFonts.body,
          fontSize: "12px",
          align: "center",
          wordWrap: { width: w - 40 },
        })
        .setOrigin(0.5, 0),
    );

    const statsY = y + hh - 80;
    this.add(
      this.scene.add
        .text(x, statsY, `${cfg.defaultMaxAttempts} intentos`, {
          color: cfg.colorHex,
          fontFamily: VisualFonts.display,
          fontSize: "13px",
          fontStyle: "bold",
        })
        .setOrigin(0.5),
    );
    this.add(
      this.scene.add
        .text(x, statsY + 20, `Tolerancia: ${cfg.toleranceMeters} m`, {
          color: VisualHex.muted,
          fontFamily: VisualFonts.body,
          fontSize: "12px",
        })
        .setOrigin(0.5),
    );

    this.mkButton(
      x,
      y + hh - 30,
      `Jugar en ${cfg.name}`,
      () => { this.hide(() => { this.callbacks.onDifficulty(cfg); }); },
      { width: w - 40, height: 38, accent: cfg.color, fontSize: 13 },
    );
  }

  private mkButton(
    x: number,
    y: number,
    label: string,
    onClick: () => void,
    opts: BtnOpts = {},
  ): TacticalButton {
    const btn = new TacticalButton(this.scene, x, y, label, onClick, opts);
    btn.setDepth(DifficultySelector.DEPTH + 1).setVisible(false);
    this.ownedButtons.push(btn);
    return btn;
  }
}
