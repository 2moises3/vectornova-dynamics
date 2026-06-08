import Phaser from "phaser";

export class DoorTransition {
  public static close(
    scene: Phaser.Scene,
    onClosed: () => void,
    duration = 560,
  ): void {
    const w = scene.scale.width;
    const h = scene.scale.height;
    const halfW = w / 2;
    const cy = h / 2;

    const leftStart = -halfW / 2;
    const rightStart = w + halfW / 2;
    const leftEnd = halfW / 2;
    const rightEnd = w - halfW / 2;

    const left = DoorTransition.createDoor(scene, leftStart, cy, halfW, h);
    const right = DoorTransition.createDoor(scene, rightStart, cy, halfW, h);
    right.setScale(-1, 1);

    scene.tweens.add({ targets: left, x: leftEnd, duration, ease: "Cubic.inOut" });
    scene.tweens.add({
      targets: right,
      x: rightEnd,
      duration,
      ease: "Cubic.inOut",
      onComplete: onClosed,
    });
  }

  public static reveal(scene: Phaser.Scene, duration = 760): void {
    const w = scene.scale.width;
    const h = scene.scale.height;
    const halfW = w / 2;
    const cy = h / 2;

    const leftStart = halfW / 2;
    const rightStart = w - halfW / 2;
    const leftEnd = -halfW / 2 - 20;
    const rightEnd = w + halfW / 2 + 20;

    const left = DoorTransition.createDoor(scene, leftStart, cy, halfW, h);
    const right = DoorTransition.createDoor(scene, rightStart, cy, halfW, h);
    right.setScale(-1, 1);

    scene.tweens.add({
      targets: left,
      x: leftEnd,
      duration,
      ease: "Cubic.inOut",
      onComplete: () => left.destroy(true),
    });
    scene.tweens.add({
      targets: right,
      x: rightEnd,
      duration,
      ease: "Cubic.inOut",
      onComplete: () => right.destroy(true),
    });
  }

  private static createDoor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    width: number,
    height: number,
  ): Phaser.GameObjects.Container {
    const halfW = width / 2;
    const halfH = height / 2;

    const shadow = scene.add.rectangle(halfW - 10, 0, 30, height, 0x000000, 0.4);
    const surface = scene.add.graphics();
    
    // Simple flat dark panel
    surface.fillStyle(0x1a1a1e, 1);
    surface.fillRect(-halfW, -halfH, width, height);
    
    // Subtle golden edge line where the doors meet
    const edge = scene.add.rectangle(halfW - 2, 0, 4, height, 0xd4af37, 0.8);

    return scene.add.container(x, y, [shadow, surface, edge]).setDepth(1200);
  }
}
