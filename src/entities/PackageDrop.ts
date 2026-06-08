import Phaser from "phaser";
import { VisualColors } from "../game/theme/VisualTheme";

export class PackageDrop extends Phaser.GameObjects.Container {

  public constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    scene.add.existing(this);

    // Sombra del paquete
    const shadow = scene.add.ellipse(0, 16, 28, 8, VisualColors.shadow, 0.25);
    
    // Caras del paquete (ilusión 3D)
    // Frontal (Naranja normal)
    const frontFace = scene.add.rectangle(0, 2, 24, 20, VisualColors.orange, 1);
    
    // Superior (Naranja claro)
    const topFace = scene.add.polygon(
      0, -12,
      [-12, 4, 12, 4, 16, -4, -8, -4],
      0xfdba74, 1
    );

    // Lateral derecho (Naranja oscuro)
    const sideFace = scene.add.polygon(
      14, 2,
      [-2, 10, -2, -10, 2, -18, 2, 2],
      0xc2410c, 1
    );

    // Cintas
    const tapeV = scene.add.rectangle(0, 2, 4, 20, 0xfef3c7, 0.9);
    const tapeHTop = scene.add.polygon(
      0, -12,
      [-2, 4, 2, 4, 6, -4, 2, -4],
      0xfef3c7, 0.95
    );

    const tapeH = scene.add.rectangle(0, 2, 24, 4, 0xfef3c7, 0.9);

    this.add([shadow, topFace, sideFace, frontFace, tapeV, tapeHTop, tapeH]);
    this.setDepth(12).setVisible(false);
  }

  public release(x: number, y: number): void {
    this.setPosition(x, y).setRotation(0).setVisible(true).setAlpha(1);
  }

  public updateFlight(vx: number, vy: number, time: number): void {
    this.setRotation(Phaser.Math.Clamp(Math.atan2(vy, vx) * 0.18 + time * 0.9, -0.9, 1.2));
  }

  public land(): void {
    this.scene.tweens.add({
      targets: this,
      scaleY: 0.82,
      yoyo: true,
      duration: 110,
    });
  }
}
