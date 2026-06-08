import Phaser from 'phaser';
import { VisualColors, VisualFonts, VisualHex } from '../theme/VisualTheme';

export interface TacticalButtonConfig {
  x: number;
  y: number;
  width: number;
  height: number;
  text?: string;
  icon?: 'back' | 'play' | 'help' | 'sound' | 'fullscreen' | 'target';
  primary?: boolean;
  onClick?: () => void;
  fontSize?: number | string;
  accent?: number;
  secondary?: boolean;
}

export class TacticalButton extends Phaser.GameObjects.Container {
  private bg!: Phaser.GameObjects.Graphics;
  private labelText?: Phaser.GameObjects.Text;
  private isHovered = false;
  private _config: TacticalButtonConfig;
  private textStr: string;
  private primary: boolean;
  private accent: number;
  private btnWidth: number;
  private btnHeight: number;
  private onClickHandler?: () => void;

  constructor(scene: Phaser.Scene, x: number, y: number, text: string, onClick?: () => void, config?: Partial<TacticalButtonConfig>) {
    super(scene, x, y);
    this._config = { ...config, x, y, width: config?.width || 140, height: config?.height || 40 };
    this.textStr = text;
    this.onClickHandler = onClick;
    this.btnWidth = this._config.width;
    this.btnHeight = this._config.height;
    this.primary = !this._config.secondary;
    this.accent = this._config.accent || VisualColors.deepBlue;
    scene.add.existing(this);

    this.bg = scene.add.graphics();
    this.drawBg();
    this.add(this.bg);

    if (this.textStr) {
      this.labelText = scene.add.text(0, 0, this.textStr, {
        fontFamily: VisualFonts.body,
        fontSize: this._config.fontSize ? `${this._config.fontSize}px` : '14px',
        color: this.primary ? '#ffffff' : VisualHex.deepBlue,
        fontStyle: 'bold',
      }).setOrigin(0.5);
      this.add(this.labelText);
    }

    this.setSize(this.btnWidth, this.btnHeight);
    const hitArea = new Phaser.Geom.Rectangle(-this.btnWidth/2, -this.btnHeight/2, this.btnWidth, this.btnHeight);
    this.setInteractive(hitArea, Phaser.Geom.Rectangle.Contains);

    this.on('pointerover', () => {
      this.isHovered = true;
      this.scene.input.setDefaultCursor('pointer');
      this.drawBg();
    });

    this.on('pointerout', () => {
      this.isHovered = false;
      this.scene.input.setDefaultCursor('default');
      this.drawBg();
      this.setScale(1);
    });

    this.on('pointerdown', () => {
      this.setScale(0.95);
    });

    this.on('pointerup', () => {
      this.setScale(1);
      if (this.onClickHandler) this.onClickHandler();
    });
  }

  public setEnabled(enabled: boolean): this {
    this.setAlpha(enabled ? 1 : 0.5);
    this.input!.enabled = enabled;
    return this;
  }

  public setLabel(text: string): this {
    if (this.labelText) {
      this.labelText.setText(text);
    }
    return this;
  }

  private drawBg() {
    this.bg.clear();
    const radius = this.btnHeight / 2; // Pill shape
    
    if (this.primary) {
      this.bg.fillStyle(this.isHovered ? 0x3b82f6 : this.accent, 1);
      this.bg.fillRoundedRect(-this.btnWidth/2, -this.btnHeight/2, this.btnWidth, this.btnHeight, radius);
    } else {
      this.bg.fillStyle(this.isHovered ? 0xf1f5f9 : 0xffffff, 1);
      this.bg.fillRoundedRect(-this.btnWidth/2, -this.btnHeight/2, this.btnWidth, this.btnHeight, radius);
      this.bg.lineStyle(2, this.accent, 1);
      this.bg.strokeRoundedRect(-this.btnWidth/2, -this.btnHeight/2, this.btnWidth, this.btnHeight, radius);
    }
  }


}
