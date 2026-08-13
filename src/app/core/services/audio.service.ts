import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AudioService {
  readonly soundEnabled = signal<boolean>(true);
  private audioContext: AudioContext | null = null;
  private initialized = false;

  constructor() {
    const saved = localStorage.getItem('damaris_sound');
    if (saved !== null) {
      this.soundEnabled.set(saved === 'true');
    }
  }

  private async init(): Promise<void> {
    if (this.initialized) return;
    try {
      this.audioContext = new AudioContext();
      this.initialized = true;
    } catch {}
  }

  async play(name: string): Promise<void> {
    if (!this.soundEnabled()) return;
    await this.init();
    if (!this.audioContext) return;
    
    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }

    this.playPattern(name);
  }

  private playPattern(name: string): void {
    const patterns: Record<string, number[]> = {
      click: [620],
      correct: [660, 880, 1175],
      wrong: [220, 165],
      countdown: [440],
      unlock: [523, 659, 784, 1046],
      'world-complete': [587, 740, 880, 1175],
      boss: [196, 247, 196, 330],
      victory: [523, 659, 784, 1046, 1318],
    };

    const notes = patterns[name] || patterns['click'];
    notes.forEach((frequency, index) => {
      this.tone(frequency, 0.12, index * 0.09, name === 'boss' ? 'sawtooth' : 'sine');
    });
  }

  private tone(frequency: number, duration: number, delay: number, type: OscillatorType): void {
    if (!this.audioContext) return;

    const start = this.audioContext.currentTime + delay;
    const oscillator = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.16, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    oscillator.connect(gain);
    gain.connect(this.audioContext.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }

  toggle(): void {
    const newState = !this.soundEnabled();
    this.soundEnabled.set(newState);
    localStorage.setItem('damaris_sound', String(newState));
    if (newState) this.init();
  }
}
