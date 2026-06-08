import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { PreloadScene } from '../scenes/PreloadScene';
import { NavalBattleScene } from '../scenes/NavalBattleScene';
import { InterceptionScene } from '../scenes/InterceptionScene';
import { AirdropScene } from '../scenes/AirdropScene';
import { ResultScene } from '../scenes/ResultScene';
import { VisualColors } from '../game/theme/VisualTheme';

// Other scenes would be imported here

interface Props {
  missionId: string;
  onReturn: () => void;
}

export function GameWrapper({ missionId, onReturn }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Determine the main scene class based on missionId
    const scenes = [PreloadScene, NavalBattleScene, InterceptionScene, AirdropScene, ResultScene];

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: containerRef.current,
      width: 1280,
      height: 720,
      backgroundColor: VisualColors.background,
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      dom: {
        createContainer: true
      },
      scene: scenes,
    };

    const game = new Phaser.Game(config);
    
    // Set the target mission BEFORE PreloadScene creates
    game.registry.set('targetMission', missionId);
    
    gameRef.current = game;

    // After the game boots, we can listen for custom events like "RETURN_TO_MENU"
    gameRef.current.events.once('ready', () => {
      // Phaser automatically starts the first scene in the array (PreloadScene)
    });

    // We can also attach a global event listener to the game instance to handle return
    const handleReturn = () => {
      onReturn();
    };
    
    // Assuming you dispatch this event from inside Phaser when user clicks a return button
    gameRef.current.events.on('RETURN_TO_MENU', handleReturn);

    return () => {
      if (gameRef.current) {
        gameRef.current.events.off('RETURN_TO_MENU', handleReturn);
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, [missionId, onReturn]);

  return (
    <div className="w-full h-full bg-slate-900 relative">
      <div 
        ref={containerRef} 
        className="w-full h-full"
        id="phaser-game-container"
      />
      
      {/* Fallback back button in case Phaser UI isn't ready yet */}
      <button 
        onClick={onReturn}
        className="absolute top-4 left-4 z-50 bg-slate-800 text-white px-4 py-2 rounded-full font-bold opacity-50 hover:opacity-100 transition-opacity"
      >
        ← Volver al Centro
      </button>
    </div>
  );
}
