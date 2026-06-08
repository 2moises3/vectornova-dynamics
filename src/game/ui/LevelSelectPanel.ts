import Phaser from "phaser";
import type { DifficultyConfig } from "../types/Difficulty";
import type { NavalLevel } from "../types/NavalLevel";
import type { LevelProgress } from "../systems/ProgressSystem";
import { VisualColors, VisualFonts, VisualHex } from "../theme/VisualTheme";
import { TacticalButton } from "./TacticalButton";

interface LevelSelectCallbacks {
  onLevel: (level: NavalLevel, difficulty: DifficultyConfig) => void;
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

export class LevelSelectPanel extends Phaser.GameObjects.Container {
  private static readonly DEPTH = 210;
  private ownedButtons: TacticalButton[] = [];

  public constructor(scene: Phaser.Scene, private readonly callbacks: LevelSelectCallbacks) {
    super(scene, 0, 0);
    scene.add.existing(this);
    this.setDepth(LevelSelectPanel.DEPTH).setVisible(false);
  }

  public show(
    difficulty: DifficultyConfig,
    levels: NavalLevel[],
    progressFn: (levelId: number) => LevelProgress,
    isUnlockedFn: (levelId: number) => boolean,
  ): void {
    this.rebuild(difficulty, levels, progressFn, isUnlockedFn);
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
        this.ownedButtons.forEach((b) => b.destroy());
        this.ownedButtons = [];
        this.removeAll(true);
        then?.();
      },
    });
  }

  // ─── Build ───────────────────────────────────────────────────────────────

  private rebuild(
    difficulty: DifficultyConfig,
    levels: NavalLevel[],
    progressFn: (levelId: number) => LevelProgress,
    isUnlockedFn: (levelId: number) => boolean,
  ): void {
    this.ownedButtons.forEach((b) => b.destroy());
    this.ownedButtons = [];
    this.removeAll(true);

    const cx = 640;

    this.add(this.scene.add.rectangle(cx, 360, 1280, 720, VisualColors.background, 1));
    this.add(this.scene.add.rectangle(cx, 3, 1280, 6, difficulty.color, 1));

    this.add(
      this.scene.add
        .text(cx, 60, `Selecciona un nivel · ${difficulty.name}`, {
          color: VisualHex.white,
          fontFamily: VisualFonts.display,
          fontSize: "28px",
          fontStyle: "bold",
        })
        .setOrigin(0.5),
    );
    this.add(
      this.scene.add
        .text(cx, 100, "Completa un nivel para desbloquear el siguiente.", {
          color: VisualHex.muted,
          fontFamily: VisualFonts.body,
          fontSize: "14px",
        })
        .setOrigin(0.5),
    );

    // Level cards
    const cardW = 200;
    const cardH = 340;
    const spacing = 24;
    const totalW = levels.length * cardW + (levels.length - 1) * spacing;
    const startX = cx - totalW / 2;
    levels.forEach((level, index) => {
      this.buildCard(
        startX + index * (cardW + spacing) + cardW / 2,
        360,
        cardW,
        cardH,
        level,
        difficulty,
        isUnlockedFn(level.id),
        progressFn(level.id),
      );
    });

    // Back button
    this.mkButton(
      88,
      47,
      "← Dificultad",
      () => { this.hide(() => { this.callbacks.onBack(); }); },
      { width: 160, height: 38, accent: VisualColors.deepBlue, secondary: true, fontSize: 12 },
    );

    this.add(
      this.scene.add
        .text(
          cx,
          566,
          "★★★ Error ≤ 1 m   ★★ Error ≤ 5 m   ★ Error ≤ 12 m   🔒 Completa el anterior",
          { color: VisualHex.muted, fontFamily: VisualFonts.body, fontSize: "11px" },
        )
        .setOrigin(0.5),
    );
  }

  private buildCard(
    x: number,
    y: number,
    w: number,
    h: number,
    level: NavalLevel,
    difficulty: DifficultyConfig,
    unlocked: boolean,
    progress: LevelProgress,
  ): void {
    const hw = w / 2;
    const hh = h / 2;

    const panel = this.scene.add.graphics();
    panel.fillStyle(VisualColors.white, unlocked ? 1 : 0.6);
    panel.lineStyle(
      unlocked ? 2 : 1,
      unlocked ? difficulty.color : VisualColors.panelLight,
      1,
    );
    panel.fillRoundedRect(x - hw, y - hh, w, h, 12);
    panel.strokeRoundedRect(x - hw, y - hh, w, h, 12);
    if (unlocked) {
      panel.fillStyle(difficulty.color, 1);
      panel.fillRoundedRect(x - hw, y - hh, w, 5, { tl: 12, tr: 12, bl: 0, br: 0 });
    }
    this.add(panel);

    this.add(
      this.scene.add.circle(
        x,
        y - hh + 34,
        20,
        unlocked ? difficulty.color : VisualColors.panelLight,
        1,
      ),
    );
    this.add(
      this.scene.add
        .text(x, y - hh + 34, `${level.id}`, {
          color: unlocked ? "#FFFFFF" : VisualHex.muted,
          fontFamily: VisualFonts.display,
          fontSize: "16px",
          fontStyle: "bold",
        })
        .setOrigin(0.5),
    );

    if (!unlocked) {
      this.add(
        this.scene.add.text(x, y - hh + 80, "🔒", { fontSize: "28px" }).setOrigin(0.5),
      );
      this.add(
        this.scene.add
          .text(x, y - hh + 122, "Completa el\nnivel anterior", {
            color: VisualHex.muted,
            fontFamily: VisualFonts.body,
            fontSize: "11px",
            align: "center",
          })
          .setOrigin(0.5),
      );
      return;
    }

    this.add(
      this.scene.add
        .text(x, y - hh + 72, level.name, {
          color: VisualHex.white,
          fontFamily: VisualFonts.display,
          fontSize: "13px",
          fontStyle: "bold",
          align: "center",
          wordWrap: { width: w - 20 },
        })
        .setOrigin(0.5),
    );
    this.add(
      this.scene.add
        .text(x, y - hh + 100, level.description, {
          color: VisualHex.muted,
          fontFamily: VisualFonts.body,
          fontSize: "11px",
          align: "center",
          wordWrap: { width: w - 20 },
        })
        .setOrigin(0.5, 0),
    );

    const starsY = y + hh - 120;
    if (progress.completed) {
      this.add(
        this.scene.add
          .text(
            x,
            starsY,
            "★".repeat(progress.stars) + "☆".repeat(3 - progress.stars),
            { color: VisualHex.orange, fontFamily: VisualFonts.display, fontSize: "20px" },
          )
          .setOrigin(0.5),
      );
      this.add(
        this.scene.add
          .text(
            x,
            starsY + 28,
            progress.bestError !== null ? `Mejor: ${progress.bestError.toFixed(1)} m` : "",
            { color: VisualHex.muted, fontFamily: VisualFonts.body, fontSize: "10px" },
          )
          .setOrigin(0.5),
      );
    } else {
      this.add(
        this.scene.add
          .text(x, starsY + 10, "Sin completar", {
            color: VisualHex.muted,
            fontFamily: VisualFonts.body,
            fontSize: "11px",
          })
          .setOrigin(0.5),
      );
    }

    this.mkButton(
      x,
      y + hh - 26,
      "Jugar",
      () => { this.hide(() => { this.callbacks.onLevel(level, difficulty); }); },
      { width: w - 30, height: 36, accent: difficulty.color, fontSize: 13 },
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
    btn.setDepth(LevelSelectPanel.DEPTH + 1).setVisible(false);
    this.ownedButtons.push(btn);
    return btn;
  }
}
