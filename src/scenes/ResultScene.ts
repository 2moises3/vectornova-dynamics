import Phaser from "phaser";
import {
  VisualColors,
  VisualFonts,
  VisualHex,
} from "../game/theme/VisualTheme";
import { TacticalButton } from "../game/ui/TacticalButton";
import { MissionManager } from "../systems/MissionManager";

interface ResultData {
  title?: string;
  message?: string;
  success?: boolean;
}

export class ResultScene extends Phaser.Scene {
  private panelBg!: Phaser.GameObjects.Graphics;
  private iconBg!: Phaser.GameObjects.Graphics;
  private checkmark!: Phaser.GameObjects.Graphics;
  private titleText!: Phaser.GameObjects.Text;
  private messageText!: Phaser.GameObjects.Text;
  private btn!: TacticalButton;
  private success!: boolean;

  public constructor() {
    super("ResultScene");
  }

  public create(data: ResultData): void {
    this.scale.on(Phaser.Scale.Events.RESIZE, this.handleResize, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.handleResize, this);
    });

    this.cameras.main.setBackgroundColor(VisualColors.background);
    this.success = data.success ?? true;
    const manager = new MissionManager(this);

    this.panelBg = this.add.graphics();
    this.iconBg = this.add.graphics();
    this.checkmark = this.add.graphics();

    this.titleText = this.add.text(640, 340, data.title ?? "Resultado", {
      color: VisualHex.white,
      fontFamily: VisualFonts.display,
      fontSize: "36px",
      fontStyle: "bold",
    }).setOrigin(0.5);

    this.messageText = this.add.text(640, 398, data.message ?? "Simulación finalizada.", {
      color: VisualHex.muted,
      fontFamily: VisualFonts.body,
      fontSize: "17px",
      align: "center",
      wordWrap: { width: 520 },
    }).setOrigin(0.5);

    this.btn = new TacticalButton(
      this,
      640,
      478,
      "Volver a simulaciones",
      () => manager.returnToSelection(),
      { width: 250, height: 46, accent: VisualColors.deepBlue, fontSize: 13 },
    );

    this.handleResize(this.scale.gameSize);
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    const cx = gameSize.width / 2;
    const cy = gameSize.height / 2;

    const accent = this.success ? VisualColors.green : VisualColors.danger;

    this.panelBg.clear();
    this.panelBg.fillStyle(VisualColors.shadow, 0.08);
    this.panelBg.fillRoundedRect(cx - 325, cy - 176, 650, 360, 24);
    this.panelBg.fillStyle(VisualColors.white, 1);
    this.panelBg.lineStyle(1, VisualColors.panelLight, 1);
    this.panelBg.fillRoundedRect(cx - 325, cy - 180, 650, 360, 24);
    this.panelBg.strokeRoundedRect(cx - 325, cy - 180, 650, 360, 24);

    this.iconBg.clear();
    this.iconBg.fillStyle(accent, 0.12);
    this.iconBg.fillCircle(cx, cy - 90, 48);

    this.checkmark.clear();
    this.checkmark.lineStyle(4, accent, 1);
    if (this.success) {
      this.checkmark.lineBetween(cx - 23, cy - 90, cx - 6, cy - 73);
      this.checkmark.lineBetween(cx - 6, cy - 73, cx + 27, cy - 110);
    } else {
      this.checkmark.lineBetween(cx - 18, cy - 108, cx + 18, cy - 72);
      this.checkmark.lineBetween(cx + 18, cy - 108, cx - 18, cy - 72);
    }

    this.titleText.setPosition(cx, cy - 20);
    this.messageText.setPosition(cx, cy + 38);
    this.btn.setPosition(cx, cy + 118);
  }
}
