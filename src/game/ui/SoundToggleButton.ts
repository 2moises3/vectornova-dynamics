import Phaser from 'phaser';
import { TacticalButton } from './TacticalButton';

export class SoundToggleButton extends TacticalButton {
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, "Sonido: ON", () => {}, { width: 140, height: 32 });
  }
}
