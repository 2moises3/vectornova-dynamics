import { Maximize, Volume2, Gamepad2, Target, MoveDown, Navigation, Beaker } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useState, useRef, useEffect } from 'react';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Props {
  onStart: (missionId: string) => void;
  isSoundOn?: boolean;
  isOpening?: boolean;
}

export function MissionSelectScreen({ onStart, isSoundOn = true, isOpening = true }: Props) {
  const missions = [
    {
      id: "naval",
      title: "Combate Naval",
      subtitle: "Tiro parabólico relativo",
      description: "Ajusta velocidad y ángulo para alcanzar el objetivo en movimiento.",
      difficultyText: "Balística",
      difficultyLevel: 4,
      objective: "Objetivo: Impactar blanco móvil",
      reward: "+6 estrellas",
      image: "Card1",
      completed: 4,
      icon: Target,
      pillBg: "bg-[#1e3a8a]/60",
      iconBg: "bg-[#2563eb]",
      tagBg: "bg-[#eff6ff]",
      tagText: "text-[#2563eb]"
    },
    {
      id: "interception",
      title: "Intercepción de Misiles",
      subtitle: "Cruce de trayectorias",
      description: "Encuentra el punto donde dos trayectorias se cruzan en el tiempo.",
      difficultyText: "Intercepción",
      difficultyLevel: 5,
      objective: "Objetivo: Calcular punto de cruce",
      reward: "+8 estrellas",
      image: "Card2",
      completed: 9,
      icon: Target,
      pillBg: "bg-[#115e59]/60",
      iconBg: "bg-[#0d9488]",
      tagBg: "bg-[#f0fdfa]",
      tagText: "text-[#0d9488]"
    },
    {
      id: "airdrop",
      title: "Airdrop con Dron",
      subtitle: "Movimiento semiparabólico",
      description: "Suelta la carga en el instante exacto para aterrizar en la zona objetivo.",
      difficultyText: "Caída libre",
      difficultyLevel: 4,
      objective: "Objetivo: Soltar carga en zona segura",
      reward: "+5 estrellas",
      image: "Card3",
      completed: 5,
      icon: MoveDown,
      pillBg: "bg-[#9a3412]/60",
      iconBg: "bg-[#ea580c]",
      tagBg: "bg-[#fff7ed]",
      tagText: "text-[#ea580c]"
    }
  ];

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Create background audio instance only once when the screen mounts
    const audio = new Audio('/assets/The_Geometry_of_Rest.mp3');
    audio.loop = true;
    audio.volume = 0.35; // Comfortable background level
    audioRef.current = audio;

    return () => {
      // Cleanup on unmount
      audio.pause();
      audio.src = '';
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      if (isSoundOn) {
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          playPromise.catch(e => {
            console.log('Autoplay prevented. Waiting for user interaction...');
            // If autoplay is blocked, wait for the first click anywhere to start the music
            const startAudio = () => {
              if (isSoundOn && audioRef.current) {
                audioRef.current.play().catch(console.error);
              }
              document.removeEventListener('click', startAudio);
              document.removeEventListener('keydown', startAudio);
            };
            document.addEventListener('click', startAudio);
            document.addEventListener('keydown', startAudio);
          });
        }
      } else {
        audioRef.current.pause();
      }
    }
  }, [isSoundOn]);

  const totalStars = missions.reduce((acc, m) => acc + m.completed, 0);

  return (
    <div
      className="w-full h-full flex flex-col relative overflow-hidden font-body bg-cover bg-bottom bg-no-repeat"
      style={{ backgroundImage: "url('/assets/brackground.png')" }}
    >
      {/* Main Content Area */}
      <main className="flex-1 relative overflow-hidden flex flex-col z-10 min-h-0">
        <div className="w-full max-w-[1600px] mx-auto px-8 lg:px-12 2xl:px-16 flex-1 flex flex-col py-8 min-h-0">

          {/* Top Section: Title and Progress */}
          <div className="pb-8 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6 shrink-0">
            <div className={cn("flex-1 max-w-xl opacity-0", isOpening && "animate-stopmotion-left")}>
              <div className="inline-flex items-center px-3 py-1 rounded-full border-2 border-slate-900 bg-[#fffdf0] text-slate-800 text-[11px] font-black uppercase mb-3  tracking-wider shadow-[3px_3px_0_#0f172a]">
                <span className="text-yellow-500 mr-2 text-sm ">★</span> Misiones interactivas
              </div>
              <h1 className="text-slate-900 text-4xl lg:text-5xl   font-black font-display mb-3  tracking-tight [text-shadow:4px_4px_0_#cbd5e1] ">
                Elige una simulación
              </h1>
              <p className="text-slate-600 text-[15px]  max-w-md leading-relaxed font-semibold">
                Cada reto transforma una fórmula física en una misión interactiva.
              </p>
            </div>

            {/* Progress Panel */}
            <div className={cn(
              "bg-white rounded-[24px] border-2 border-slate-900 shadow-[6px_6px_0_#0f172a] px-6 py-4 flex flex-col xl:flex-row items-center shrink-0 opacity-0",
              isOpening && "animate-stopmotion-right"
            )}>

              {/* Left Side: Progress Bar */}
              <div className="flex flex-col w-full xl:w-[420px] xl:pr-6 xl:border-r-2 border-slate-100 xl:mr-6 mb-4 xl:mb-0">
                <div className="flex justify-between items-center mb-3 gap-4">
                  <div className="flex items-center text-slate-800 font-display font-black text-[15px] uppercase tracking-wide">
                    <div className="w-7 h-7 bg-yellow-100 rounded-md border-2 border-yellow-500 flex items-center justify-center mr-3 shadow-[2px_2px_0_rgba(234,179,8,0.4)]">
                      <span className="text-yellow-600 text-[10px]">XP</span>
                    </div>
                    Progreso general
                  </div>
                  <div className="flex items-center bg-slate-900 text-yellow-400 px-3 py-1 rounded-full border-2 border-slate-900 shadow-[2px_2px_0_#cbd5e1] text-[13px] font-black whitespace-nowrap">
                    ★ {totalStars} estrellas
                  </div>
                </div>

                <div className="w-full h-4 bg-slate-100 rounded-full border-2 border-slate-900 relative overflow-hidden shadow-[inset_0_2px_4px_rgba(0,0,0,0.1)]">
                  <div className="absolute top-0 left-0 h-full bg-yellow-400 border-r-2 border-slate-900" style={{ width: `${Math.min((totalStars / 60) * 100, 100)}%` }} />
                  <div className="absolute top-0 left-0 w-full h-1/2 bg-white/30 pointer-events-none" />
                  <div className="absolute top-0 w-full h-full flex justify-between px-10 pointer-events-none">
                    <div className="w-0.5 h-full bg-slate-900 opacity-20" />
                    <div className="w-0.5 h-full bg-slate-900 opacity-20" />
                  </div>
                </div>
              </div>

              {/* Right Side: Stats */}
              <div className="flex items-center space-x-6 w-full xl:w-auto justify-between xl:justify-start">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full border-2 border-slate-900 flex items-center justify-center bg-blue-50 text-blue-600 shadow-[2px_2px_0_#0f172a]">
                    <Navigation className="w-5 h-5 fill-current" />
                  </div>
                  <div>
                    <div className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-0.5">Naval</div>
                    <div className="text-slate-800 font-black text-xl leading-none">4</div>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full border-2 border-slate-900 flex items-center justify-center bg-teal-50 text-teal-500 shadow-[2px_2px_0_#0f172a]">
                    <Target className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-0.5">Intercepción</div>
                    <div className="text-slate-800 font-black text-xl leading-none">9</div>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full border-2 border-slate-900 flex items-center justify-center bg-orange-50 text-orange-500 shadow-[2px_2px_0_#0f172a]">
                    <MoveDown className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-0.5">Airdrop</div>
                    <div className="text-slate-800 font-black text-xl leading-none">5</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Cards Section */}
          <div className="flex flex-col md:flex-row justify-center lg:justify-between items-stretch gap-6 pb-0 w-full flex-1 min-h-0">
            {missions.map((m, index) => (
              <div
                key={m.id}
                onClick={() => onStart(m.id)}
                className={cn(
                  "flex-1 w-full min-w-[280px] max-w-[620px] mx-auto bg-white rounded-[24px] border-2 border-slate-900 shadow-[8px_8px_0_#0f172a] flex flex-col relative h-full max-h-full overflow-hidden cursor-pointer hover:-translate-y-2 hover:-translate-x-1 hover:shadow-[12px_12px_0_#0f172a] active:translate-y-1 active:translate-x-1 active:shadow-[4px_4px_0_#0f172a] transition-all duration-200 group opacity-0",
                  isOpening && (index === 0 ? "animate-stopmotion-left" : index === 1 ? "animate-stopmotion-bottom" : "animate-stopmotion-right")
                )}
              >
                {/* Card Image area */}
                <div className="w-full h-[38%] min-h-[160px] max-h-[300px] relative shrink-0 z-20 border-b-2 border-slate-900 bg-slate-100 rounded-t-[22px]">
                  <img src={`/assets/${m.image}.png`} alt={m.title} className="w-full h-full object-cover rounded-t-[22px]" />

                  {/* Simulation Pill */}
                  <div className={cn("absolute top-4 left-4   text-white text-[12px]  font-semibold px-3 py-1 rounded-full backdrop-blur-md shadow-[2px_2px_0_#0f172a] border-2 border-slate-900", m.pillBg)}>
                    Simulación 0{index + 1}
                  </div>

                  {/* Floating Icon perfectly aligned */}
                  <div className="absolute -bottom-7 left-6   w-14 h-14   bg-white rounded-full flex items-center justify-center p-1 shadow-[2px_2px_0_#0f172a] border-2 border-slate-900 z-30">
                    <div className={cn("w-full h-full rounded-full flex items-center justify-center", m.iconBg)}>
                      <m.icon className="w-5 h-5   text-white stroke-[2.5px]" />
                    </div>
                  </div>
                </div>

                {/* Card Content */}
                <div className="px-6 pt-8 pb-5 flex-1 flex flex-col relative z-10 bg-white rounded-b-[22px] overflow-y-auto">
                  <h2 className="text-[22px]  font-black text-slate-900 mb-2  font-display leading-tight tracking-tight uppercase [text-shadow:2px_2px_0_#cbd5e1] ">{m.title}</h2>

                  <div className="flex items-center justify-between mb-4 ">
                    <div className={cn("inline-flex text-[11px]  font-black uppercase tracking-wider px-3 py-1.5   border-2 border-slate-900 shadow-[3px_3px_0_#0f172a] ", m.tagBg, m.tagText)}>
                      {m.subtitle}
                    </div>
                  </div>

                  {/* Difficulty Section */}
                  <div className="flex flex-col gap-1.5 mb-3  bg-slate-50 p-2.5  rounded-xl border-2 border-slate-100">
                    <div className="flex items-center justify-between w-full">
                      <span className="text-[10px]  font-bold text-slate-500 uppercase tracking-wider">Dificultad</span>
                      <span className="text-[11px]  font-bold text-slate-700">{m.difficultyText}</span>
                    </div>
                    <div className="flex gap-1 w-full h-2 ">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <div
                          key={i}
                          className={cn(
                            "flex-1 h-full rounded-sm border border-slate-900/10",
                            i <= m.difficultyLevel ? "bg-yellow-400 shadow-[inset_0_-1px_0_rgba(0,0,0,0.1)]" : "bg-slate-200"
                          )}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="text-slate-500 text-[12px]  leading-relaxed flex-1 mb-5  font-medium">
                    {m.description}
                  </p>

                  {/* Objective / Reward */}
                  <div className="flex flex-col gap-1.5 mb-5  p-3  rounded-xl border-2 border-slate-900 bg-[#fffdf0] shadow-[2px_2px_0_#0f172a]">
                    <div className="flex items-start text-[12px]  font-bold text-slate-800 leading-tight">
                      <Target className="w-3.5 h-3.5   mr-1.5 shrink-0 mt-0.5 text-blue-600" />
                      <span>{m.objective}</span>
                    </div>
                    <div className="flex items-center text-[11px]  font-black text-yellow-600 ml-5 uppercase tracking-wider">
                      ★ {m.reward}
                    </div>
                  </div>

                  {/* Action Buttons Row */}
                  <div className="flex gap-3 w-full mt-auto">
                    {/* Premium 3D Retro Arcade Button - Jugar */}
                    <button
                      onClick={() => onStart(m.id)}
                      className="flex-[3] relative overflow-hidden bg-blue-600 hover:bg-blue-500 text-white rounded-xl h-[48px]  font-bold flex items-center justify-center transition-all border-2 border-slate-900 active:translate-y-[2px] active:translate-x-[2px] active:shadow-none shadow-[4px_4px_0_#0f172a]  group/btn"
                    >
                      {/* Gloss Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-white/5 to-transparent pointer-events-none" />

                      <div className="flex items-center justify-center z-10">
                        <Gamepad2 className="w-5 h-5   mr-2.5 " />
                        <span className="text-[16px]  tracking-wide">Jugar</span>
                      </div>
                    </button>

                    {/* Laboratorio Button */}
                    <button
                      onClick={() => onStart(`${m.id}_lab`)}
                      className="flex-[2] relative overflow-hidden bg-white text-slate-800 hover:bg-slate-50 rounded-xl h-[48px]  font-bold flex items-center justify-center transition-all border-2 border-slate-900 active:translate-y-[2px] active:translate-x-[2px] active:shadow-none shadow-[4px_4px_0_#0f172a]  group/lab"
                    >
                      <div className="flex items-center justify-center z-10">
                        <Beaker className="w-4 h-4   mr-2  text-slate-600" />
                        <span className="text-[14px]  tracking-wide">Lab</span>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Footer */}


        </div>
      </main>

      <style>{`
        @keyframes sweep {
          0% { transform: translateX(0); }
          100% { transform: translateX(calc(100vw - 25%)); }
        }
      `}</style>
    </div>
  );
}
