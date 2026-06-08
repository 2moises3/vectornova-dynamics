import Phaser from "phaser";
import { VisualColors, VisualFonts, VisualHex } from "../theme/VisualTheme";

export interface DataPoint {
  screenX: number;
  screenY: number;
  time: number;
  distance: number;
  height: number;
}

export class MeasurementTool extends Phaser.GameObjects.Container {
  private readonly crosshair: Phaser.GameObjects.Graphics;
  private readonly panel: Phaser.GameObjects.Graphics;
  private readonly timeText: Phaser.GameObjects.Text;
  private readonly distText: Phaser.GameObjects.Text;
  private readonly heightText: Phaser.GameObjects.Text;
  
  public constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    private readonly getClosestPoint: (pointerX: number, pointerY: number) => DataPoint | null,
  ) {
    super(scene, x, y);
    scene.add.existing(this);
    this.setDepth(100); // Always on top

    this.crosshair = scene.add.graphics();
    this.drawCrosshair(VisualColors.muted);

    this.panel = scene.add.graphics();
    this.drawPanel();

    this.timeText = scene.add.text(25, -25, "Time: 0.0s", {
      color: VisualHex.white,
      fontFamily: VisualFonts.body,
      fontSize: "12px",
    });
    this.distText = scene.add.text(25, -10, "Dist: 0.0m", {
      color: VisualHex.cyan,
      fontFamily: VisualFonts.body,
      fontSize: "12px",
    });
    this.heightText = scene.add.text(25, 5, "Height: 0.0m", {
      color: VisualHex.orange,
      fontFamily: VisualFonts.body,
      fontSize: "12px",
    });

    this.add([this.crosshair, this.panel, this.timeText, this.distText, this.heightText]);

    // Hit area for dragging (center of crosshair)
    const hitArea = new Phaser.Geom.Circle(0, 0, 20);
    this.setInteractive(hitArea, Phaser.Geom.Circle.Contains);
    scene.input.setDraggable(this);

    this.on("dragstart", () => {
      this.drawCrosshair(VisualColors.orange);
      scene.tweens.add({ targets: this.panel, alpha: 0.9, duration: 150 });
    });

    this.on("drag", (_pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
      // Find closest point
      const closest = this.getClosestPoint(dragX, dragY);
      
      if (closest && Phaser.Math.Distance.Between(dragX, dragY, closest.screenX, closest.screenY) < 40) {
        // Snap to point
        this.setPosition(closest.screenX, closest.screenY);
        this.timeText.setText(`Time: ${closest.time.toFixed(1)}s`);
        this.distText.setText(`Dist: ${closest.distance.toFixed(1)}m`);
        this.heightText.setText(`Height: ${closest.height.toFixed(1)}m`);
        this.drawCrosshair(VisualColors.green);
      } else {
        // Free drag
        this.setPosition(dragX, dragY);
        this.timeText.setText("Time: --");
        this.distText.setText("Dist: --");
        this.heightText.setText("Height: --");
        this.drawCrosshair(VisualColors.orange);
      }
    });

    this.on("dragend", () => {
      this.drawCrosshair(VisualColors.muted);
      scene.tweens.add({ targets: this.panel, alpha: 0.6, duration: 150 });
    });
  }

  private drawCrosshair(color: number): void {
    this.crosshair.clear();
    this.crosshair.lineStyle(2, color, 1);
    this.crosshair.strokeCircle(0, 0, 15);
    this.crosshair.beginPath();
    this.crosshair.moveTo(-25, 0).lineTo(25, 0);
    this.crosshair.moveTo(0, -25).lineTo(0, 25);
    this.crosshair.strokePath();
    
    // Central dot
    this.crosshair.fillStyle(color, 1);
    this.crosshair.fillCircle(0, 0, 3);
  }

  private drawPanel(): void {
    this.panel.clear();
    this.panel.fillStyle(VisualColors.deepBlue, 0.8);
    this.panel.fillRoundedRect(15, -35, 110, 60, 8);
    this.panel.lineStyle(1, VisualColors.panelLight, 0.5);
    this.panel.strokeRoundedRect(15, -35, 110, 60, 8);
  }
}
