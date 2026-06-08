import Phaser from "phaser";
import { VisualColors } from "../game/theme/VisualTheme";

export class Drone extends Phaser.GameObjects.Container {
  public constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    scene.add.existing(this);

    // Sombra proyectada
    const shadow = scene.add.ellipse(0, 35, 80, 16, VisualColors.shadow, 0.18);
    
    // Capa de brazos (inferior)
    const arms = scene.add.graphics();
    arms.lineStyle(6, 0x475569, 1); // Gris más oscuro
    arms.lineBetween(-48, -16, 48, 16);
    arms.lineBetween(48, -16, -48, 16);
    
    // Luces de los brazos
    const lights = [
      scene.add.circle(-48, -16, 3, 0xef4444, 0.8), // Rojo delante
      scene.add.circle(48, -16, 3, 0xef4444, 0.8),
      scene.add.circle(-48, 16, 3, 0x3b82f6, 0.8), // Azul detrás
      scene.add.circle(48, 16, 3, 0x3b82f6, 0.8),
    ];

    // Intermitencia de luces
    scene.tweens.add({
      targets: lights,
      alpha: 0.2,
      duration: 600,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut"
    });

    // Motores
    const motors = [
      scene.add.rectangle(-48, -16, 8, 12, 0x334155, 1).setOrigin(0.5, 0.5),
      scene.add.rectangle(48, -16, 8, 12, 0x334155, 1).setOrigin(0.5, 0.5),
      scene.add.rectangle(-48, 16, 8, 12, 0x334155, 1).setOrigin(0.5, 0.5),
      scene.add.rectangle(48, 16, 8, 12, 0x334155, 1).setOrigin(0.5, 0.5),
    ];

    // Cuerpo principal
    const bodyBase = scene.add.polygon(
      0, 0,
      [-28, -12, 22, -12, 34, 0, 22, 12, -28, 12, -38, 0],
      0x1e293b, 1 // Color base oscuro
    ).setStrokeStyle(2, 0x0f172a, 1);
    
    const bodyTop = scene.add.polygon(
      -2, -2,
      [-24, -8, 18, -8, 28, 0, 18, 8, -24, 8, -32, 0],
      VisualColors.cyan, 1 // Color brillante acento
    );

    const cameraBase = scene.add.rectangle(0, 14, 16, 10, 0x475569, 1);
    const sensor = scene.add.circle(0, 18, 5, VisualColors.orange, 1);
    const sensorGlow = scene.add.circle(0, 18, 8, VisualColors.orange, 0.3);

    // Animación de escaneo del sensor
    scene.tweens.add({
      targets: sensorGlow,
      scale: 1.5,
      alpha: 0,
      duration: 1000,
      repeat: -1,
      ease: "Quad.out"
    });

    const rotors = [
      [-48, -22],
      [48, -22],
      [-48, 10],
      [48, 10],
    ].map(([rotorX, rotorY]) => {
      const rotor = scene.add.ellipse(rotorX, rotorY, 36, 6, 0xe2e8f0, 0.6);
      scene.tweens.add({
        targets: rotor,
        scaleX: { from: 0.1, to: 1.1 },
        alpha: { from: 0.2, to: 0.8 },
        duration: 40,
        yoyo: true,
        repeat: -1,
      });
      return rotor;
    });

    const visual = scene.add.container(0, 0, [
      shadow, 
      arms, 
      ...motors, 
      ...lights, 
      ...rotors, 
      bodyBase, 
      bodyTop, 
      cameraBase, 
      sensorGlow,
      sensor
    ]);

    this.add(visual);

    // Animación de flotación general
    scene.tweens.add({
      targets: visual,
      y: "-= 4",
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut"
    });
  }
}
