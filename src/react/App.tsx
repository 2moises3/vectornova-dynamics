import { useState } from 'react';
import { IntroScreen } from './IntroScreen';
import { MissionSelectScreen } from './MissionSelectScreen';
import { GameWrapper } from './GameWrapper';
import { Header } from './Header';

export type AppState = 'intro' | 'menu' | 'game';

export function App() {
  const [appState, setAppState] = useState<AppState>('intro');
  const [selectedMission, setSelectedMission] = useState<string | null>(null);
  const [isSoundOn, setIsSoundOn] = useState(true);
  const [isOpening, setIsOpening] = useState(false);

  const handleIntroComplete = () => {
    setAppState('menu');
    setIsOpening(false);
  };

  const handleStartMission = (missionId: string) => {
    setSelectedMission(missionId);
    setAppState('game');
  };

  const handleReturnToMenu = () => {
    setSelectedMission(null);
    setAppState('menu');
  };

  return (
    <div className="w-full h-screen bg-background overflow-hidden relative flex flex-col">

      <Header isSoundOn={isSoundOn} onToggleSound={() => setIsSoundOn(!isSoundOn)} />
      
      <div className="flex-1 relative overflow-hidden flex flex-col">
        {/* Ghost loading: render menu underneath intro */}
        {(appState === 'intro' || appState === 'menu') && (
          <MissionSelectScreen 
            onStart={handleStartMission} 
            isSoundOn={appState === 'menu' ? isSoundOn : false} 
            isOpening={isOpening || appState === 'menu'}
          />
        )}
        
        {appState === 'intro' && <IntroScreen onComplete={handleIntroComplete} onOpening={() => setIsOpening(true)} />}
        {appState === 'game' && selectedMission && (
          <GameWrapper missionId={selectedMission} onReturn={handleReturnToMenu} />
        )}
      </div>
    </div>
  );
}
