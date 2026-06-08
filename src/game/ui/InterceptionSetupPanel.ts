import Phaser from "phaser";
import { INTERCEPTION_LEVELS } from "../data/interceptionLevels";
import type { InterceptionProgressSystem } from "../systems/InterceptionProgressSystem";
import { DIFFICULTY_CONFIGS, type DifficultyConfig } from "../types/Difficulty";
import type { InterceptionLevel } from "../types/InterceptionLevel";
import { VisualColors, VisualFonts, VisualHex } from "../theme/VisualTheme";
import { TacticalButton } from "./TacticalButton";

interface Callbacks {
  onLevel: (level: InterceptionLevel, difficulty: DifficultyConfig) => void;
  onFreeMode: () => void;
  onBack: () => void;
}

export class InterceptionSetupPanel extends Phaser.GameObjects.Container {
  private readonly buttons: TacticalButton[] = [];
  private readonly depthValue = 200;

  public constructor(
    scene: Phaser.Scene,
    private readonly progress: InterceptionProgressSystem,
    private readonly callbacks: Callbacks,
  ) {
    super(scene, 0, 0);
    scene.add.existing(this);
    this.setDepth(this.depthValue);
  }

  public showDifficulties(): void {
    this.clear();
    const w = this.scene.scale.width;
    const cx = w / 2;
    this.addBase("Intercepcion de Misiles", "Selecciona dificultad o entra a practica libre");
    const cardWidth = 310;
    DIFFICULTY_CONFIGS.forEach((difficulty, index) => {
      const x = cx + (index - 1) * 345;
      this.addDifficultyCard(x, 330, cardWidth, difficulty);
    });
    this.addButton(
      cx,
      550,
      "Practica libre - sin progreso ni limites",
      () => {
        this.hide();
        this.callbacks.onFreeMode();
      },
      { width: 380, height: 46, accent: VisualColors.cyan, secondary: true },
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
    this.clear();
    const cx = this.scene.scale.width / 2;
    this.addBase(
      `Niveles de intercepcion - ${difficulty.name}`,
      "Completa una intercepcion para desbloquear el siguiente nivel.",
      difficulty.color,
    );
    INTERCEPTION_LEVELS.forEach((level, index) => {
      this.addLevelCard(cx + (index - 2) * 245, 345, level, difficulty);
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

  private addBase(
    title: string,
    subtitle: string,
    accent: number = VisualColors.deepBlue,
  ): void {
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

  private addDifficultyCard(
    x: number,
    y: number,
    width: number,
    difficulty: DifficultyConfig,
  ): void {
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
    this.add(this.scene.add.text(x, y - 42, this.difficultyDescription(difficulty), {
      color: VisualHex.muted,
      fontFamily: VisualFonts.body,
      fontSize: "12px",
      align: "center",
      wordWrap: { width: width - 46 },
    }).setOrigin(0.5, 0));
    this.add(this.scene.add.text(
      x,
      y + 47,
      `${difficulty.defaultMaxAttempts} intentos base`,
      {
        color: difficulty.colorHex,
        fontFamily: VisualFonts.body,
        fontSize: "12px",
        fontStyle: "bold",
      },
    ).setOrigin(0.5));
    this.addButton(
      x,
      y + 100,
      `Jugar en ${difficulty.name}`,
      () => this.showLevels(difficulty),
      { width: width - 38, height: 40, accent: difficulty.color },
    );
  }

  private addLevelCard(
    x: number,
    y: number,
    level: InterceptionLevel,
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
    this.add(this.scene.add.circle(
      x,
      y - 132,
      20,
      unlocked ? difficulty.color : VisualColors.panelLight,
      1,
    ));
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
      wordWrap: { width: width - 24 },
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
        wordWrap: { width: width - 28 },
      },
    ).setOrigin(0.5, 0));
    if (!unlocked) return;

    this.add(this.scene.add.text(
      x,
      y + 72,
      record.completed
        ? `${"*".repeat(record.stars)}${"-".repeat(3 - record.stars)}  Mejor: ${record.bestDistance?.toFixed(1) ?? "-"} m`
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
      { width: width - 30, height: 38, accent: difficulty.color },
    );
  }

  private difficultyDescription(difficulty: DifficultyConfig): string {
    if (difficulty.id === "easy") {
      return "Trayectorias completas, radio amplio y enemigo mas lento.";
    }
    if (difficulty.id === "normal") {
      return "Ayuda parcial, radio medio y amenaza a velocidad normal.";
    }
    return "Sin prediccion completa, radio reducido y enemigo mas rapido.";
  }

  private addButton(
    x: number,
    y: number,
    label: string,
    callback: () => void,
    options: ConstructorParameters<typeof TacticalButton>[5],
  ): void {
    const button = new TacticalButton(this.scene, x, y, label, callback, options);
    button.setDepth(this.depthValue + 1);
    this.buttons.push(button);
  }

  private clear(): void {
    this.buttons.forEach((button) => button.destroy());
    this.buttons.length = 0;
    this.removeAll(true);
  }
}
