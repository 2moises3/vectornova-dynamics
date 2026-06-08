import Phaser from "phaser";
import { VisualColors } from "../game/theme/VisualTheme";

export class Missile extends Phaser.GameObjects.Container {
  public constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    color: number = VisualColors.danger,
  ) {
    super(scene, x, y);
    scene.add.existing(this);

    // Escape base
    const exhaustGlow = scene.add.circle(-25, 0, 10, VisualColors.orange, 0.4);
    const exhaustCore = scene.add.triangle(
      -35, 0,
      0, 0,
      25, -6,
      25, 6,
      VisualColors.yellow, 1
    );

    // Sombra del cuerpo
    const bodyShadow = scene.add.rectangle(0, 3, 50, 12, 0x000000, 0.2);

    // Cuerpo principal con profundidad (2 tonos)
    const bodyLower = scene.add.rectangle(0, 2, 50, 6, 0x991b1b, 1);
    const bodyUpper = scene.add.rectangle(0, -2, 50, 6, color, 1);
    
    // Punta (Nariz)
    const noseLower = scene.add.triangle(30, 2, 0, -4, 0, 4, 15, -2, 0x94a3b8, 1);
    const noseUpper = scene.add.triangle(30, -2, 0, -4, 0, 4, 15, 2, 0xffffff, 1);

    // Aletas (Fins)
    const finTop = scene.add.triangle(-15, -7, 0, 0, 12, 0, 8, -12, 0x1e293b, 1);
    const finBottom = scene.add.triangle(-15, 7, 0, 0, 12, 0, 8, 12, 0x1e293b, 1);
    const finSide = scene.add.rectangle(-12, 0, 16, 3, 0x475569, 1); // Aleta lateral visible
    
    // Detalles del cuerpo (líneas)
    const stripes = scene.add.container(0, 0, [
      scene.add.rectangle(15, 0, 4, 12, 0xffffff, 0.8),
      scene.add.rectangle(5, 0, 2, 12, 0xffffff, 0.5)
    ]);

    this.add([
      exhaustGlow, 
      exhaustCore, 
      bodyShadow, 
      finTop, 
      finBottom, 
      bodyLower, 
      bodyUpper, 
      noseLower, 
      noseUpper, 
      finSide,
      stripes
    ]);

    // Animación del escape de fuego
    scene.tweens.add({
      targets: [exhaustCore, exhaustGlow],
      scaleX: { from: 0.8, to: 1.2 },
      alpha: { from: 0.6, to: 1 },
      duration: 60,
      yoyo: true,
      repeat: -1,
    });
  }
}
