import { useEffect, useState } from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Props {
  onComplete: () => void;
  onOpening: () => void;
}

export function IntroScreen({ onComplete, onOpening }: Props) {
  const [progress, setProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [waitingForClick, setWaitingForClick] = useState(false);

  useEffect(() => {
    // Simulate loading progress
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 2;
      });
    }, 30);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (progress >= 100) {
      setWaitingForClick(true);
    }
  }, [progress]);

  const handleStart = () => {
    setWaitingForClick(false);
    setIsLoaded(true);
    onOpening();
    setTimeout(() => onComplete(), 1200);
  };

  return (
    <div className="fixed inset-0 z-[100] overflow-hidden pointer-events-none">
      {/* Left Door */}
      <div 
        className={cn(
          "absolute top-0 left-0 w-1/2 h-full bg-slate-900 transition-transform duration-1000 ease-[cubic-bezier(0.76,0,0.24,1)]",
          isLoaded ? "-translate-x-full" : "translate-x-0"
        )}
      />
      
      {/* Right Door */}
      <div 
        className={cn(
          "absolute top-0 right-0 w-1/2 h-full bg-slate-900 transition-transform duration-1000 ease-[cubic-bezier(0.76,0,0.24,1)]",
          isLoaded ? "translate-x-full" : "translate-x-0"
        )}
      />

      {/* Content Container (fades out as doors open) */}
      <div 
        className={cn(
          "absolute inset-0 flex flex-col items-center justify-center transition-opacity duration-300",
          isLoaded ? "opacity-0" : "opacity-100"
        )}
      >
        <img
          src="/assets/Imagotipo.png"
          alt="VectorNova Logo"
          className="w-auto h-24 mb-16 object-contain"
          style={{ filter: "brightness(0) invert(1)" }}
          onError={(e) => {
            // Fallback just in case relative path is needed
            e.currentTarget.src = "./assets/Imagotipo.png";
          }}
        />

        {/* Progress Bar Container */}
        <div className="w-[300px] h-1.5 bg-slate-800 rounded-full overflow-hidden relative">
          <div
            className="h-full bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.8)] transition-all duration-75 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>

        {waitingForClick ? (
          <button 
            onClick={handleStart}
            className="mt-8 px-6 py-2 border-2 border-blue-500 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 font-bold tracking-[0.2em] uppercase rounded-md transition-all animate-pulse shadow-[0_0_15px_rgba(59,130,246,0.5)] pointer-events-auto"
          >
            INGRESAR AL SISTEMA
          </button>
        ) : (
          <div className="mt-8 text-slate-400 text-xs font-bold tracking-[0.2em] uppercase h-[36px] flex items-center justify-center">
            Iniciando motor físico... {progress}%
          </div>
        )}
      </div>
    </div>
  );
}
