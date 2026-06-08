import Phaser from "phaser";
import { AIRDROP_LEVELS } from "../data/airdropLevels";
import type { AirdropProgressSystem } from "../systems/AirdropProgressSystem";
import { DIFFICULTY_CONFIGS, type DifficultyConfig } from "../types/Difficulty";
import type { AirdropLevel } from "../types/AirdropLevel";
import { VisualColors, VisualFonts, VisualHex } from "../theme/VisualTheme";
import { TacticalButton } from "./TacticalButton";

interface Callbacks {
  onLevel: (level: AirdropLevel, difficulty: DifficultyConfig) => void;
  onFree: () => void;
  onBack: () => void;
}

export class AirdropSetupPanel extends Phaser.GameObjects.Container {
  private buttons: TacticalButton[] = [];

  public constructor(
    scene: Phaser.Scene,
    private readonly progress: AirdropProgressSystem,
    private readonly callbacks: Callbacks,
  ) {
    super(scene, 0, 0);
    scene.add.existing(this);
    this.setDepth(200);
  }

  public showDifficulties(): void {
    this.clearPanel();
    const cx = this.scene.scale.width / 2;
    this.addBase("Airdrop con Dron", "Selecciona dificultad o experimenta en practica libre");
    DIFFICULTY_CONFIGS.forEach((difficulty, index) => {
      // 3 difficulties, center them around cx
      // previous was: 295, 640, 985. (spacing is 345). cx is 640.
      this.addDifficulty(cx + (index - 1) * 345, 330, difficulty);
    });
    this.addButton(
      cx,
      550,
      "Practica libre - ajusta todas las variables",
      () => {
        this.hide();
        this.callbacks.onFree();
      },
      { width: 390, height: 46, accent: VisualColors.cyan, secondary: true },
    );
    this.addButton(
      96,
      48,
      "<- Simulaciones",
      this.callbacks.onBack,
      { width: 170, height: 38, accent: VisualColors.deepBlue, secondary: true },
    );
    this.setVisible(true);
  }

  public showLevels(difficulty: DifficultyConfig): void {
    this.progress.setLastDifficulty(difficulty.id);
    this.clearPanel();
    const cx = this.scene.scale.width / 2;
    this.addBase(
      `Niveles de Airdrop - ${difficulty.name}`,
      "Completa una entrega para desbloquear la siguiente.",
      difficulty.color,
    );
    AIRDROP_LEVELS.forEach((level, index) => {
      // Previous: 150, 395, 640, 885, 1130. (5 levels, spacing 245). Middle is index 2 (640).
      this.addLevel(cx + (index - 2) * 245, 345, level, difficulty);
    });
    this.addButton(
      96,
      48,
      "<- Dificultad",
      () => this.showDifficulties(),
      { width: 170, height: 38, accent: difficulty.color, secondary: true },
    );
    this.setVisible(true);
  }

  public hide(): void {
    this.setVisible(false);
    this.buttons.forEach((button) => button.setVisible(false));
  }

  private addBase(title: string, subtitle: string, accent: number = VisualColors.cyan): void {
    const w = this.scene.scale.width;
    const h = this.scene.scale.height;
    const cx = w / 2;
    this.add(this.scene.add.rectangle(cx, h / 2, w, h, VisualColors.background, 1));
    this.add(this.scene.add.rectangle(cx, 3, w, 6, accent, 1));
    this.add(this.scene.add.text(cx, 72, title, {
      color: VisualHex.white,
      fontFamily: VisualFonts.display,
      fontSize: "32px",
      fontStyle: "bold",
    }).setOrigin(0.5));
    this.add(this.scene.add.text(cx, 116, subtitle, {
      color: VisualHex.muted,
      fontFamily: VisualFonts.body,
      fontSize: "14px",
    }).setOrigin(0.5));
  }

  private addDifficulty(x: number, y: number, difficulty: DifficultyConfig): void {
    const width = 310;
    const panel = this.scene.add.graphics();
    panel.fillStyle(VisualColors.white, 1);
    panel.lineStyle(2, difficulty.color, 1);
    panel.fillRoundedRect(x - width / 2, y - 135, width, 270, 16);
    panel.strokeRoundedRect(x - width / 2, y - 135, width, 270, 16);
    panel.fillStyle(difficulty.color, 1);
    panel.fillRoundedRect(x - width / 2, y - 135, width, 7, { tl: 16, tr: 16, bl: 0, br: 0 });
    this.add(panel);
    this.add(this.scene.add.text(x, y - 90, difficulty.name, {
      color: VisualHex.white,
      fontFamily: VisualFonts.display,
      fontSize: "23px",
      fontStyle: "bold",
    }).setOrigin(0.5));
    const description = difficulty.id === "easy"
      ? "Dron lento, objetivo grande y prediccion completa."
      : difficulty.id === "normal"
        ? "Velocidad media, objetivo mediano y ayuda parcial."
        : "Dron rapido, objetivo pequeno y sin prediccion.";
    this.add(this.scene.add.text(x, y - 42, description, {
      color: VisualHex.muted,
      fontFamily: VisualFonts.body,
      fontSize: "12px",
      align: "center",
      wordWrap: { width: 260 },
    }).setOrigin(0.5, 0));
    this.add(this.scene.add.text(x, y + 47, `${difficulty.defaultMaxAttempts} intentos base`, {
      color: difficulty.colorHex,
      fontFamily: VisualFonts.body,
      fontSize: "12px",
      fontStyle: "bold",
    }).setOrigin(0.5));
    this.addButton(
      x,
      y + 100,
      `Jugar en ${difficulty.name}`,
      () => this.showLevels(difficulty),
      { width: 272, height: 40, accent: difficulty.color },
    );
  }

  private addLevel(
    x: number,
    y: number,
    level: AirdropLevel,
    difficulty: DifficultyConfig,
  ): void {
    const unlocked = this.progress.isUnlocked(difficulty.id, level.id);
    const record = this.progress.getRecord(difficulty.id, level.id);
    const width = 215;
    const panel = this.scene.add.graphics();
    panel.fillStyle(VisualColors.white, unlocked ? 1 : 0.62);
    panel.lineStyle(unlocked ? 2 : 1, unlocked ? difficulty.color : VisualColors.panelLight, 1);
    panel.fillRoundedRect(x - width / 2, y - 170, width, 340, 14);
    panel.strokeRoundedRect(x - width / 2, y - 170, width, 340, 14);
    this.add(panel);
    this.add(this.scene.add.circle(x, y - 132, 20, unlocked ? difficulty.color : VisualColors.panelLight, 1));
    this.add(this.scene.add.text(x, y - 132, unlocked ? String(level.id) : "X", {
      color: unlocked ? "#FFFFFF" : VisualHex.muted,
      fontFamily: VisualFonts.display,
      fontSize: "15px",
      fontStyle: "bold",
    }).setOrigin(0.5));
    this.add(this.scene.add.text(x, y - 90, unlocked ? level.name : "Nivel bloqueado", {
      color: VisualHex.white,
      fontFamily: VisualFonts.display,
      fontSize: "14px",
      fontStyle: "bold",
      align: "center",
      wordWrap: { width: 190 },
    }).setOrigin(0.5));
    this.add(this.scene.add.text(
      x,
      y - 55,
      unlocked ? level.description : "Completa el nivel anterior para acceder.",
      {
        color: VisualHex.muted,
        fontFamily: VisualFonts.body,
        fontSize: "10px",
        align: "center",
        wordWrap: { width: 186 },
      },
    ).setOrigin(0.5, 0));
    if (!unlocked) return;
    this.add(this.scene.add.text(
      x,
      y + 72,
      record.completed
        ? `${"*".repeat(record.stars)}${"-".repeat(3 - record.stars)}  Mejor: ${record.bestError?.toFixed(1) ?? "-"} m`
        : "Sin completar",
      {
        color: record.completed ? VisualHex.orange : VisualHex.muted,
        fontFamily: VisualFonts.body,
        fontSize: "10px",
      },
    ).setOrigin(0.5));
    this.addButton(
      x,
      y + 132,
      "Jugar",
      () => {
        this.hide();
        this.callbacks.onLevel(level, difficulty);
      },
      { width: 185, height: 38, accent: difficulty.color },
    );
  }

  private addButton(
    x: number,
    y: number,
    label: string,
    callback: () => void,
    options: ConstructorParameters<typeof TacticalButton>[5],
  ): void {
    const button = new TacticalButton(this.scene, x, y, label, callback, options);
    button.setDepth(201);
    this.buttons.push(button);
  }

  private clearPanel(): void {
    this.buttons.forEach((button) => button.destroy());
    this.buttons = [];
    this.removeAll(true);
  }
}
