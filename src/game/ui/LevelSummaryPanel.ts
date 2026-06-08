import Phaser from "phaser";
import type { MissionSnapshot } from "../systems/NavalMissionSystem";
import type { NavalLevel } from "../types/NavalLevel";
import { VisualColors, VisualFonts, VisualHex } from "../theme/VisualTheme";
import { TacticalButton } from "./TacticalButton";
import { StarRating } from "./StarRating";

interface LevelSummaryCallbacks {
  onNextLevel: () => void;
  onRetry: () => void;
  onBackToLevels: () => void;
}

type BtnOpts = {
  width?: number;
  height?: number;
  accent?: number;
  danger?: boolean;
  fontSize?: number;
  secondary?: boolean;
};

export class LevelSummaryPanel extends Phaser.GameObjects.Container {
  private static readonly DEPTH = 220;
  private ownedButtons: TacticalButton[] = [];

  public constructor(scene: Phaser.Scene, private readonly callbacks: LevelSummaryCallbacks) {
    super(scene, 0, 0);
    scene.add.existing(this);
    this.setDepth(LevelSummaryPanel.DEPTH).setVisible(false);
  }

  public show(snapshot: MissionSnapshot, level: NavalLevel, hasNextLevel: boolean): void {
    this.rebuild(snapshot, level, hasNextLevel);
    this.setVisible(true).setAlpha(0);
    this.ownedButtons.forEach((b) => b.setVisible(true));
    this.scene.tweens.add({ targets: this, alpha: 1, duration: 240, ease: "Power2" });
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

  private rebuild(snapshot: MissionSnapshot, level: NavalLevel, hasNextLevel: boolean): void {
    this.ownedButtons.forEach((b) => b.destroy());
    this.ownedButtons = [];
    this.removeAll(true);

    const cx = 640;
    const cy = 360;
    const cardW = 620;
    const cardH = 430;
    const isVictory = snapshot.outcome === "victory";
    const accentColor = isVictory ? VisualColors.green : VisualColors.danger;
    const accentHex = isVictory ? VisualHex.green : VisualHex.danger;

    // Backdrop
    this.add(this.scene.add.rectangle(cx, cy, 1280, 720, 0x0f172a, 0.5));

    // White card
    const card = this.scene.add.graphics();
    card.fillStyle(VisualColors.white, 1);
    card.lineStyle(2, accentColor, 1);
    card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
    card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
    card.fillStyle(accentColor, 1);
    card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, 7, {
      tl: 18,
      tr: 18,
      bl: 0,
      br: 0,
    });
    this.add(card);

    // Icon badge
    const iconY = cy - cardH / 2 + 52;
    this.add(this.scene.add.circle(cx, iconY, 28, accentColor, 1));
    this.add(
      this.scene.add
        .text(cx, iconY, isVictory ? "✓" : "✕", {
          color: "#FFFFFF",
          fontFamily: VisualFonts.display,
          fontSize: "22px",
          fontStyle: "bold",
        })
        .setOrigin(0.5),
    );

    // Result title
    this.add(
      this.scene.add
        .text(
          cx,
          cy - cardH / 2 + 93,
          isVictory ? "Misión completada" : "Misión fallida",
          {
            color: accentHex,
            fontFamily: VisualFonts.display,
            fontSize: "22px",
            fontStyle: "bold",
          },
        )
        .setOrigin(0.5),
    );

    // Level · difficulty
    this.add(
      this.scene.add
        .text(
          cx,
          cy - cardH / 2 + 120,
          `${snapshot.levelName}  ·  ${snapshot.difficultyName}`,
          { color: VisualHex.muted, fontFamily: VisualFonts.body, fontSize: "13px" },
        )
        .setOrigin(0.5),
    );

    // Divider 1
    this.addDivider(cx, cy - cardH / 2 + 140);

    // Stars
    this.add(new StarRating(this.scene, cx, cy - cardH / 2 + 166, snapshot.stars, 18));

    // Stats
    const statsY = cy - cardH / 2 + 218;
    const errorStr =
      snapshot.bestError !== null ? `${snapshot.bestError.toFixed(2)} m` : "—";
    [
      `Error: ${errorStr}`,
      `Precisión: ${snapshot.bestPrecision.toFixed(1)}%`,
      `Intentos: ${snapshot.attemptsUsed} / ${snapshot.maxAttempts}`,
    ].forEach((txt, index) => {
      this.add(
        this.scene.add
          .text(cx - 200 + index * 200, statsY, txt, {
            color: VisualHex.white,
            fontFamily: VisualFonts.data,
            fontSize: "13px",
            fontStyle: "bold",
          })
          .setOrigin(0.5),
      );
    });

    // Divider 2
    this.addDivider(cx, statsY + 22);

    // Educational hint
    this.add(
      this.scene.add
        .text(cx, statsY + 38, level.educationalHint, {
          color: VisualHex.muted,
          fontFamily: VisualFonts.body,
          fontSize: "12px",
          align: "center",
          wordWrap: { width: cardW - 80 },
        })
        .setOrigin(0.5, 0),
    );

    // Buttons
    const btnY = cy + cardH / 2 - 40;
    const showNext = hasNextLevel && isVictory;

    if (showNext) {
      this.mkButton(
        cx - 200,
        btnY,
        "Siguiente nivel →",
        () => { this.hide(() => { this.callbacks.onNextLevel(); }); },
        { width: 180, height: 42, accent: VisualColors.green, fontSize: 13 },
      );
    }

    this.mkButton(
      showNext ? cx : cx - 90,
      btnY,
      "Reintentar",
      () => { this.hide(() => { this.callbacks.onRetry(); }); },
      { width: 150, height: 42, accent: VisualColors.deepBlue, secondary: !isVictory, fontSize: 13 },
    );

    this.mkButton(
      cx + 180,
      btnY,
      "Volver a niveles",
      () => { this.hide(() => { this.callbacks.onBackToLevels(); }); },
      { width: 170, height: 42, accent: VisualColors.muted, secondary: true, fontSize: 12 },
    );
  }

  private addDivider(cx: number, y: number): void {
    const g = this.scene.add.graphics();
    g.lineStyle(1, VisualColors.panelLight, 1);
    g.lineBetween(cx - 250, y, cx + 250, y);
    this.add(g);
  }

  private mkButton(
    x: number,
    y: number,
    label: string,
    onClick: () => void,
    opts: BtnOpts = {},
  ): TacticalButton {
    const btn = new TacticalButton(this.scene, x, y, label, onClick, opts);
    btn.setDepth(LevelSummaryPanel.DEPTH + 1).setVisible(false);
    this.ownedButtons.push(btn);
    return btn;
  }
}
