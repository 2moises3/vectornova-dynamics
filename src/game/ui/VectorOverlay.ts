import Phaser from "phaser";
import { VisualColors } from "../theme/VisualTheme";

export class VectorOverlay extends Phaser.GameObjects.Graphics {
  private enabled = false;

  public constructor(scene: Phaser.Scene) {
    super(scene);
    scene.add.existing(this);
    this.setDepth(90);
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) this.clear();
  }

  public drawVectors(
    screenX: number,
    screenY: number,
    vx: number,
    vy: number,
    scale: number = 2.0 // Pixeles por unidad de velocidad
  ): void {
    if (!this.enabled) return;
    this.clear();

    const drawArrow = (fromX: number, fromY: number, toX: number, toY: number, color: number) => {
      this.lineStyle(2, color, 1);
      this.beginPath();
      this.moveTo(fromX, fromY);
      this.lineTo(toX, toY);
      this.strokePath();

      // Arrow head
      const angle = Phaser.Math.Angle.Between(fromX, fromY, toX, toY);
      this.fillStyle(color, 1);
      this.beginPath();
      this.moveTo(toX, toY);
      this.lineTo(toX - 8 * Math.cos(angle - 0.5), toY - 8 * Math.sin(angle - 0.5));
      this.lineTo(toX - 8 * Math.cos(angle + 0.5), toY - 8 * Math.sin(angle + 0.5));
      this.fillPath();
    };

    // Componente Vx (Cian)
    if (Math.abs(vx) > 1) {
      drawArrow(screenX, screenY, screenX + vx * scale, screenY, VisualColors.cyan);
    }
    
    // Componente Vy (Naranja)
    // Nota: en la pantalla Y crece hacia abajo, pero vy en física suele ser positivo hacia arriba.
    // Depende de cómo se mapee toScreenY. Asumimos que vy es unidades físicas, por lo que restamos vy*scale.
    if (Math.abs(vy) > 1) {
      drawArrow(screenX, screenY, screenX, screenY - vy * scale, VisualColors.orange);
    }

    // Vector Velocidad Resultante (Verde)
    const resX = screenX + vx * scale;
    const resY = screenY - vy * scale;
    drawArrow(screenX, screenY, resX, resY, VisualColors.green);
  }
}
