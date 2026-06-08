import { Maximize, Target, Volume2, VolumeX } from 'lucide-react';

export function Header({ isSoundOn = true, onToggleSound }: { isSoundOn?: boolean; onToggleSound?: () => void }) {
  const playClickSound = () => {
    const audio = new Audio('/assets/btn_click.mp3');
    audio.play().catch(e => console.log('Audio play failed', e));
  };

  const toggleFullScreen = () => {
    playClickSound();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.error(`Error attempting to enable full-screen mode: ${err.message}`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  return (
    <header className="h-[90px] bg-[#FCF9F2] border-b-2 border-slate-900 flex items-center px-6 lg:px-12 relative z-50 shrink-0 shadow-[0_4px_0_rgba(15,23,42,0.06)] w-full overflow-hidden">
      
      {/* 1. Left Element: Logo */}
      <div className="flex-none flex justify-start items-center relative z-10">
        <div className="bg-white border-2 border-slate-900 rounded-[14px] shadow-[3px_3px_0_#0f172a] flex items-center justify-center px-4 md:px-5 h-[52px] md:h-[64px] select-none relative group gap-2.5 md:gap-3 cursor-pointer">
          {/* Subtle gloss effect on the brand plate */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent rounded-[12px] pointer-events-none" />
          
          {/* Logo Icon */}
          <img 
            src="/assets/Isotipo.png" 
            alt="VectorNova Icon" 
            className="h-[32px] md:h-[40px] w-auto object-contain drop-shadow-sm relative z-10 transition-transform duration-300 group-hover:scale-[1.05] group-hover:-rotate-2" 
          />
          
          {/* Vertical Separator */}
          <div className="hidden sm:block w-[1.5px] h-[28px] bg-slate-200 relative z-10 mx-1" />

          {/* Logo Text */}
          <span className="hidden sm:block font-display font-bold text-slate-800 text-[22px] md:text-[28px] tracking-tight relative z-10 transition-transform duration-300 group-hover:scale-[1.02] ml-0.5">
            VectorNova
          </span>
        </div>
      </div>

      {/* Gap 1 with Dynamic Image */}
      <div className="flex-1 relative h-full flex items-end justify-center pointer-events-none z-0 hidden sm:flex min-w-[50px]">
        {/* Usamos max-w-none para evitar que Tailwind lo encoja, y ajustamos el translate para compensar la posición asimétrica de la isla en el PNG */}
        <img src="/assets/header 1.png" alt="" className="absolute bottom-0 left-1/2 -translate-x-[35%] h-[140%] max-w-none object-contain" />
      </div>

      {/* 2. Center Element: Badge */}
      <div className="flex-none flex justify-center items-center hidden md:flex relative z-10">
        <div className="bg-[#fffdf0] border-2 border-slate-900 text-slate-800 flex items-center px-4 py-1.5 rounded-lg shadow-[2px_2px_0_#0f172a] select-none">
          <span className="flex items-center justify-center w-[18px] h-[18px] rounded-full bg-yellow-400 border-[1.5px] border-slate-900 mr-2.5 shadow-[inset_0_-1px_0_rgba(0,0,0,0.2)]">
            <span className="w-1.5 h-1.5 bg-slate-900 rounded-full" />
          </span>
          <span className="text-[11px] font-black uppercase tracking-[0.12em] mt-[2px] text-slate-800">Centro de Simulación</span>
          <div className="w-[1.5px] h-3 bg-slate-300 mx-3" />
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-[2px]">Módulo Activo</span>
        </div>
      </div>

      {/* Gap 2 with Dynamic Image */}
      <div className="flex-1 relative h-full flex items-end justify-center pointer-events-none z-0 hidden md:flex min-w-[50px]">
        <img src="/assets/header 2.png" alt="" className="absolute bottom-0 left-1/2 -translate-x-[62%] h-[140%] max-w-none object-contain" />
      </div>

      {/* 3. Right Element: Buttons */}
      <div className="flex-none flex items-center justify-end space-x-3 relative z-10 ml-auto md:ml-0">
        <button 
          onClick={toggleFullScreen}
          className="hidden sm:flex items-center px-4 py-2.5 rounded-[12px] border-2 border-slate-900 bg-blue-50 text-blue-700 font-bold text-[12px] transition-all shadow-[2px_2px_0_#0f172a] hover:bg-blue-100 active:translate-y-[2px] active:translate-x-[2px] active:shadow-none whitespace-nowrap group"
        >
          <Maximize className="w-4 h-4 mr-2 transition-transform group-hover:scale-110" />
          Pantalla Completa
        </button>
        <button 
          onClick={() => {
            playClickSound();
            if (onToggleSound) onToggleSound();
          }}
          className="flex items-center px-4 py-2.5 rounded-[12px] border-2 border-slate-900 bg-white text-slate-700 font-bold text-[12px] transition-all shadow-[2px_2px_0_#0f172a] hover:bg-slate-50 active:translate-y-[2px] active:translate-x-[2px] active:shadow-none whitespace-nowrap"
        >
          {isSoundOn ? (
            <Volume2 className="w-4 h-4 mr-2 text-slate-500" />
          ) : (
            <VolumeX className="w-4 h-4 mr-2 text-slate-400" />
          )}
          Sonido: {isSoundOn ? 'ON' : 'OFF'}
        </button>
      </div>
    </header>
  );
}
