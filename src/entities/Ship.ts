import Phaser from "phaser";
import { VisualColors } from "../game/theme/VisualTheme";

const CANNON_PIVOT_X = 50; // Posicionado más adelante en el destructor
const CANNON_PIVOT_Y = -12;
const CANNON_LENGTH = 35;

export class Ship extends Phaser.GameObjects.Container {
  private cannon!: Phaser.GameObjects.Rectangle;
  private cannonAngle = 0;
  private isEnemy: boolean;
  private dragArc: Phaser.GameObjects.Graphics | null = null;

  public constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    color: number = VisualColors.deepBlue,
    enemy = false,
    private readonly onCannonDrag?: (angleDeg: number) => void
  ) {
    super(scene, x, y);
    scene.add.existing(this);
    this.isEnemy = enemy;

    const hullColor = enemy ? VisualColors.danger : 0x475569; // Slate-600 para destructor
    const hullDark = enemy ? 0xb91c1c : 0x334155; // Slate-700
    const glassColor = 0xbae6fd; // Cyan claro
    const flagColor = color;

    const shipGraphics = scene.add.graphics();

    // Sombra en el agua (se mantienen como objetos para los tweens)
    const shadow = scene.add.ellipse(0, 8, 190, 15, VisualColors.shadow, 0.25);
    const bowWave = scene.add.ellipse(85, 4, 50, 10, VisualColors.white, 0.4);
    const sternWave = scene.add.ellipse(-85, 4, 40, 8, VisualColors.white, 0.3);

    // Casco del destructor (Sleek Modern Hull)
    const hullPolygon = enemy 
      ? [-75, -20, 75, -20, 85, 0, -85, 0] // Barco enemigo más achatado
      : [-85, -22, 70, -22, 95, -5, 80, 0, -80, 0]; // Proa afilada
      
    shipGraphics.fillStyle(hullColor, 1);
    shipGraphics.lineStyle(1, 0xffffff, 0.4);
    shipGraphics.beginPath();
    shipGraphics.moveTo(hullPolygon[0], hullPolygon[1]);
    for (let i = 2; i < hullPolygon.length; i += 2) {
      shipGraphics.lineTo(hullPolygon[i], hullPolygon[i + 1]);
    }
    shipGraphics.closePath();
    shipGraphics.fillPath();
    shipGraphics.strokePath();
    
    // Waterline
    shipGraphics.fillStyle(hullDark, 0.8);
    shipGraphics.fillRect(-85, -1, 170, 2);

    // Superestructura
    if (enemy) {
      // Diseño enemigo
      shipGraphics.fillStyle(hullDark, 1);
      shipGraphics.lineStyle(1, 0x000000, 0.3);
      shipGraphics.beginPath();
      // x: 0, y: -35, points: [-30, 0, 20, 0, 30, 15, -40, 15]
      const ep1 = [-30, -35, 20, -35, 30, -20, -40, -20];
      shipGraphics.moveTo(ep1[0], ep1[1]);
      for (let i = 2; i < ep1.length; i += 2) shipGraphics.lineTo(ep1[i], ep1[i+1]);
      shipGraphics.closePath();
      shipGraphics.fillPath();
      shipGraphics.strokePath();

      shipGraphics.fillStyle(0x1e293b, 1);
      shipGraphics.fillRect(-10, -50, 20, 10); // x:0, y:-45, w:20, h:10 (center is 0,-45) so -10, -50

      shipGraphics.fillStyle(VisualColors.danger, 1);
      shipGraphics.fillCircle(0, -50, 8);
    } else {
      // Destructor moderno
      // Bloque central (x:-10, y:-40), points: [-40, 0, 10, 0, 30, 18, -45, 18]
      shipGraphics.fillStyle(hullDark, 1);
      shipGraphics.lineStyle(1, 0xffffff, 0.3);
      shipGraphics.beginPath();
      const p1 = [-50, -40, 0, -40, 20, -22, -55, -22];
      shipGraphics.moveTo(p1[0], p1[1]);
      for (let i = 2; i < p1.length; i += 2) shipGraphics.lineTo(p1[i], p1[i+1]);
      shipGraphics.closePath();
      shipGraphics.fillPath();
      shipGraphics.strokePath();

      // Puente de mando (x:5, y:-48), points: [-15, 0, 5, 0, 12, 8, -18, 8]
      shipGraphics.fillStyle(0x1e293b, 1);
      shipGraphics.beginPath();
      const p2 = [-10, -48, 10, -48, 17, -40, -13, -40];
      shipGraphics.moveTo(p2[0], p2[1]);
      for (let i = 2; i < p2.length; i += 2) shipGraphics.lineTo(p2[i], p2[i+1]);
      shipGraphics.closePath();
      shipGraphics.fillPath();

      // Cristales del puente (x:5, y:-46), points: [-13, 0, 3, 0, 8, 4, -14, 4]
      shipGraphics.fillStyle(glassColor, 0.9);
      shipGraphics.beginPath();
      const p3 = [-8, -46, 8, -46, 13, -42, -9, -42];
      shipGraphics.moveTo(p3[0], p3[1]);
      for (let i = 2; i < p3.length; i += 2) shipGraphics.lineTo(p3[i], p3[i+1]);
      shipGraphics.closePath();
      shipGraphics.fillPath();

      // Mástil y radar (x:-15, y:-60), points: [-5, 0, 5, 0, 2, 20, -2, 20]
      shipGraphics.fillStyle(0x64748b, 1);
      shipGraphics.beginPath();
      const p4 = [-20, -60, -10, -60, -13, -40, -17, -40];
      shipGraphics.moveTo(p4[0], p4[1]);
      for (let i = 2; i < p4.length; i += 2) shipGraphics.lineTo(p4[i], p4[i+1]);
      shipGraphics.closePath();
      shipGraphics.fillPath();

      // Radar plano (x:-15, y:-62, w:12, h:4 -> centered at -15, -62 means -21, -64)
      shipGraphics.fillStyle(0xffffff, 0.8);
      shipGraphics.fillRect(-21, -64, 12, 4);

      // Antenas
      shipGraphics.fillStyle(0x94a3b8, 1);
      shipGraphics.fillRect(-15.5, -80, 1, 15); // x:-15, y:-75, h:15 centered
      shipGraphics.fillRect(-18.5, -73, 1, 10); // x:-18, y:-68, h:10 centered

      // Bandera (x:-10, y:-70), points: [0, 0, 0, 8, 12, 4]
      shipGraphics.fillStyle(flagColor, 1);
      shipGraphics.fillTriangle(-10, -70, -10, -62, 2, -66);

      // Lanzamisiles trasero (x:-50, y:-28), points: [-15, 0, 0, 0, 2, 6, -17, 6]
      shipGraphics.fillStyle(0x475569, 1);
      shipGraphics.lineStyle(1, 0xffffff, 0.3);
      shipGraphics.beginPath();
      const p5 = [-65, -28, -50, -28, -48, -22, -67, -22];
      shipGraphics.moveTo(p5[0], p5[1]);
      for (let i = 2; i < p5.length; i += 2) shipGraphics.lineTo(p5[i], p5[i+1]);
      shipGraphics.closePath();
      shipGraphics.fillPath();
      shipGraphics.strokePath();

      // Detalle inclinado (x:-55, y:-31, 8x4)
      shipGraphics.fillStyle(0x94a3b8, 1);
      shipGraphics.fillTriangle(-55, -33, -47, -31, -57, -29);
    }

    // Cañón
    const cannonX = enemy ? 0 : CANNON_PIVOT_X;
    const cannonY = enemy ? -20 : CANNON_PIVOT_Y;
    const tLength = enemy ? 25 : CANNON_LENGTH;
    
    this.cannon = scene.add.rectangle(
      cannonX,
      cannonY,
      tLength,
      enemy ? 12 : 7,
      0x1e293b,
      1
    ).setOrigin(0, 0.5).setStrokeStyle(1, 0x000000, 0.5);

    // Turret (under cannon)
    shipGraphics.fillStyle(hullDark, 1);
    shipGraphics.lineStyle(1, 0xffffff, 0.5);
    shipGraphics.beginPath();
    const tPoly = [-8, -6, 8, -6, 12, 6, -10, 6];
    shipGraphics.moveTo(cannonX + tPoly[0], cannonY + tPoly[1]);
    for (let i = 2; i < tPoly.length; i += 2) {
      shipGraphics.lineTo(cannonX + tPoly[i], cannonY + tPoly[i + 1]);
    }
    shipGraphics.closePath();
    shipGraphics.fillPath();
    shipGraphics.strokePath();

    const visual = scene.add.container(0, 0, [
      shadow,
      bowWave,
      sternWave,
      shipGraphics,
      this.cannon
    ]);

    if (!enemy && this.onCannonDrag) {
      // Hit area para arrastrar el cañón
      const hitArea = scene.add.circle(CANNON_PIVOT_X, CANNON_PIVOT_Y, 50, 0x000000, 0)
        .setInteractive({ cursor: 'pointer', draggable: true });
      visual.add(hitArea);

      scene.input.setDraggable(hitArea);

      hitArea.on('dragstart', () => {
        if (!this.dragArc) {
          this.dragArc = scene.add.graphics().setDepth(20);
        }
      });
      
      hitArea.on('drag', (pointer: Phaser.Input.Pointer) => {
        // En Phaser, Y crece hacia abajo. En la física, Y crece hacia arriba.
        // Así que invertimos Y para que atan2 nos dé un ángulo positivo hacia "arriba" en la pantalla.
        const dx = pointer.x - (this.x + CANNON_PIVOT_X);
        const dy = (this.y + CANNON_PIVOT_Y) - pointer.y;
        let angleRad = Math.atan2(dy, dx); 
        let angleDeg = Phaser.Math.RadToDeg(angleRad);
        
        // Clampeamos a [0, 90] para tiro parabólico lógico
        angleDeg = Phaser.Math.Clamp(angleDeg, 0, 90);
        this.setCannonAngle(angleDeg);
        this.onCannonDrag!(angleDeg);

        if (this.dragArc) {
           this.dragArc.clear();
           this.dragArc.lineStyle(2, VisualColors.orange, 0.6);
           this.dragArc.beginPath();
           // Arc en coordenadas relativas al barco, pero dragArc está en escena, así que dibujamos en (this.x, this.y)
           // Draw an arc showing the angle
           const px = this.x + CANNON_PIVOT_X;
           const py = this.y + CANNON_PIVOT_Y;
           this.dragArc.arc(px, py, 60, 0, -Phaser.Math.DegToRad(angleDeg), true);
           this.dragArc.strokePath();
           
           // Dotted line to mouse pointer
           this.dragArc.lineStyle(1, VisualColors.white, 0.5);
           this.dragArc.lineBetween(px, py, px + dx, py - dy);
        }
      });

      hitArea.on('dragend', () => {
        if (this.dragArc) {
          this.dragArc.destroy();
          this.dragArc = null;
        }
      });
    }
    if (enemy) visual.setScale(-1, 1);
    this.add(visual);
    this.setDepth(8);

    // Animación de flotación del barco (Microinteracción constante)
    scene.tweens.add({
      targets: visual,
      y: "-= 2",
      angle: enemy ? -0.5 : 0.5,
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
      delay: enemy ? 400 : 0, // Desfase para que no floten igual
    });

    // Animación de oleaje (ondas variando)
    scene.tweens.add({
      targets: [bowWave, sternWave],
      scaleX: 1.2,
      scaleY: 0.8,
      alpha: 0.3,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });


  }

  public setCannonAngle(angleDeg: number): void {
    this.cannonAngle = angleDeg;
    // In Phaser, negative angle rotates counter-clockwise (upwards)
    this.cannon.setAngle(this.isEnemy ? 180 + angleDeg : -angleDeg);
  }

  public getCannonMuzzlePosition(): { x: number; y: number } {
    const angleRad = Phaser.Math.DegToRad(this.isEnemy ? 180 + this.cannonAngle : -this.cannonAngle);
    const length = this.isEnemy ? 25 : CANNON_LENGTH;
    const px = this.isEnemy ? 0 : CANNON_PIVOT_X;
    const py = this.isEnemy ? -20 : CANNON_PIVOT_Y;
    return {
      x: this.x + px + Math.cos(angleRad) * length * this.scaleX,
      y: this.y + py + Math.sin(angleRad) * length * this.scaleY,
    };
  }

  public fire(): void {
    const angle = Phaser.Math.DegToRad(this.cannonAngle);
    const recoil = 6;
    this.scene.tweens.killTweensOf(this.cannon);
    this.scene.tweens.add({
      targets: this.cannon,
      x: CANNON_PIVOT_X - Math.cos(angle) * recoil,
      y: CANNON_PIVOT_Y + Math.sin(angle) * recoil,
      duration: 70,
      yoyo: true,
      ease: "Quad.Out",
      onComplete: () => this.cannon.setPosition(CANNON_PIVOT_X, CANNON_PIVOT_Y),
    });
  }
}
