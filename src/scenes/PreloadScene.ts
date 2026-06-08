import Phaser from "phaser";

export class PreloadScene extends Phaser.Scene {
  public constructor() {
    super("PreloadScene");
  }

  public preload(): void {
    this.load.image("isotipo", "assets/Isotipo.png");
    this.load.image("logotipo", "assets/Logotipo.png");
    this.load.image("imagotipo", "assets/Imagotipo.png");
    this.load.image("card1", "assets/Card1.png");
    this.load.image("card2", "assets/Card2.png");
    this.load.image("card3", "assets/Card3.png");
  }

  public create(): void {
    this.createParticleTexture();
    const target = this.registry.get('targetMission') || 'naval';
    
    const isLab = target.endsWith('_lab');
    const baseTarget = target.replace('_lab', '');
    
    if (baseTarget === 'interception') {
      this.scene.start("InterceptionScene", { isLab });
    } else if (baseTarget === 'airdrop') {
      this.scene.start("AirdropScene", { isLab });
    } else {
      this.scene.start("NavalBattleScene", { isLab });
    }
  }

  private createParticleTexture(): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    graphics.fillStyle(0x75efff, 1);
    graphics.fillCircle(8, 8, 8);
    graphics.generateTexture("energy-particle", 16, 16);
    graphics.destroy();
  }
}
