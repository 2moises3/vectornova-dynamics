export type SoundCue =
  | "click"
  | "launch"
  | "flight"
  | "impact"
  | "splash"
  | "success"
  | "failure"
  | "unlock";

const STORAGE_KEY = "vectornova_sound_enabled";

export class SoundSystem {
  public static readonly shared = new SoundSystem();

  private context: AudioContext | null = null;
  private enabledValue = this.loadEnabled();
  
  private droneOsc: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;

  private constructor() {}

  public get enabled(): boolean {
    return this.enabledValue;
  }

  public setEnabled(enabled: boolean): void {
    this.enabledValue = enabled;
    try {
      localStorage.setItem(STORAGE_KEY, enabled ? "1" : "0");
    } catch {
      // Sound preferences are optional.
    }
    if (enabled) {
      this.play("unlock");
    } else {
      this.stopAll();
    }
  }

  public toggle(): boolean {
    this.setEnabled(!this.enabledValue);
    return this.enabledValue;
  }

  public play(cue: SoundCue): void {
    if (!this.enabledValue) return;
    const context = this.getContext();
    if (!context) return;
    if (context.state === "suspended") {
      void context.resume().catch(() => undefined);
    }

    switch (cue) {
      case "click":
        this.tone(420, 0.045, "sine", 0.022);
        break;
      case "launch":
        this.sweep(170, 620, 0.22, "sawtooth", 0.035);
        break;
      case "flight":
        this.sweep(520, 350, 0.16, "triangle", 0.015);
        break;
      case "impact":
        this.tone(92, 0.28, "sawtooth", 0.075);
        this.noise(0.22, 0.05);
        break;
      case "splash":
        this.sweep(680, 160, 0.3, "sine", 0.04);
        this.noise(0.18, 0.025);
        break;
      case "success":
        this.sequence([523, 659, 784], 0.075, 0.034);
        break;
      case "failure":
        this.sequence([330, 247], 0.12, 0.03);
        break;
      case "unlock":
        this.sequence([440, 554, 659], 0.06, 0.026);
        break;
    }
  }

  public startDrone(): void {
    if (!this.enabledValue) return;
    const context = this.getContext();
    if (!context) return;
    if (context.state === "suspended") {
      void context.resume().catch(() => undefined);
    }
    
    if (this.droneOsc) return; // Ya está sonando

    this.droneOsc = context.createOscillator();
    this.droneGain = context.createGain();
    
    this.droneOsc.type = "sawtooth";
    this.droneOsc.frequency.setValueAtTime(65, context.currentTime); // Tono grave
    
    this.droneGain.gain.setValueAtTime(0.0001, context.currentTime);
    this.droneGain.gain.exponentialRampToValueAtTime(0.015, context.currentTime + 0.5); // Volumen muy bajo
    
    // Un filtro pasabajos para quitar las frecuencias chillonas
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 150;
    
    this.droneOsc.connect(filter).connect(this.droneGain).connect(context.destination);
    this.droneOsc.start();
  }

  public stopDrone(): void {
    if (this.droneOsc && this.droneGain) {
      const context = this.getContext();
      if (context) {
        this.droneGain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.3);
        this.droneOsc.stop(context.currentTime + 0.3);
      } else {
        this.droneOsc.stop();
      }
      this.droneOsc = null;
      this.droneGain = null;
    }
  }

  public stopAll(): void {
    this.stopDrone();
  }

  private getContext(): AudioContext | null {
    if (this.context) return this.context;
    try {
      this.context = new AudioContext();
      return this.context;
    } catch {
      return null;
    }
  }

  private tone(
    frequency: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0,
  ): void {
    const context = this.getContext();
    if (!context) return;
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }

  private sweep(
    from: number,
    to: number,
    duration: number,
    type: OscillatorType,
    volume: number,
  ): void {
    const context = this.getContext();
    if (!context) return;
    const start = context.currentTime;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, start);
    oscillator.frequency.exponentialRampToValueAtTime(to, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }

  private sequence(
    frequencies: number[],
    noteDuration: number,
    volume: number,
  ): void {
    frequencies.forEach((frequency, index) => {
      this.tone(
        frequency,
        noteDuration * 1.45,
        "sine",
        volume,
        index * noteDuration,
      );
    });
  }

  private noise(duration: number, volume: number): void {
    const context = this.getContext();
    if (!context) return;
    const frameCount = Math.max(1, Math.floor(context.sampleRate * duration));
    const buffer = context.createBuffer(1, frameCount, context.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let index = 0; index < frameCount; index += 1) {
      channel[index] = Math.random() * 2 - 1;
    }
    const source = context.createBufferSource();
    const gain = context.createGain();
    const filter = context.createBiquadFilter();
    const start = context.currentTime;
    filter.type = "lowpass";
    filter.frequency.value = 900;
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.buffer = buffer;
    source.connect(filter).connect(gain).connect(context.destination);
    source.start(start);
  }

  private loadEnabled(): boolean {
    try {
      return localStorage.getItem(STORAGE_KEY) !== "0";
    } catch {
      return true;
    }
  }
}
