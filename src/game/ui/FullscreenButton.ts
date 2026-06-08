import Phaser from 'phaser';
import { TacticalButton } from './TacticalButton';

export class FullscreenButton extends TacticalButton {
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, "Pantalla Completa", () => {
      if (scene.scale.isFullscreen) {
        scene.scale.stopFullscreen();
      } else {
        scene.scale.startFullscreen();
      }
    }, { width: 160, height: 32 });
  }
}
