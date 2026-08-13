import { Component, input, output, signal, OnInit, OnDestroy } from '@angular/core';
import { Challenge } from '../../../../core/models';

@Component({
  selector: 'app-boss-final',
  standalone: true,
  template: `
    <div class="min-h-screen bg-black flex flex-col items-center justify-center px-4">
      <div class="max-w-md w-full text-center">
        @if (phase() === 'init') {
          <div class="animate-fade-in">
            <div class="text-purple-400 text-sm font-mono mb-4">FINAL VERIFICATION</div>
            <div class="text-gray-400 text-lg mb-2">PLAYER:</div>
            <div class="text-2xl font-bold text-white mb-6">DAMARIS</div>
            <div class="text-gray-400 text-lg mb-2">CURRENT LEVEL:</div>
            <div class="text-3xl font-bold text-purple-400 mb-6">27</div>
            <div class="text-gray-400 mb-2">REQUESTING ACCESS TO:</div>
            <div class="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 mb-8">LEVEL 28</div>
          </div>
        }

        @if (phase() === 'checking') {
          <div class="space-y-4 text-left">
            @for (check of checks; track check.label) {
              <div class="flex items-center justify-between glass rounded-xl p-4"
                   [class.opacity-50]="check.status === 'pending'"
                   [class.glow-purple]="check.status === 'passed'">
                <span class="text-white font-bold">{{ check.label }}</span>
                <span class="font-mono text-sm"
                      [class.text-gray-500]="check.status === 'pending'"
                      [class.text-yellow-400]="check.status === 'checking'"
                      [class.text-green-400]="check.status === 'passed'">
                  {{ check.status === 'checking' ? 'CHECKING...' : check.status === 'passed' ? 'PASSED ✓' : '...' }}
                </span>
              </div>
            }
          </div>
        }

        @if (phase() === 'unlock') {
          <button
            class="w-full px-8 py-6 rounded-xl font-black text-2xl text-white glow-mixed bg-gradient-to-r from-purple-600 to-pink-600 active:scale-95 transition-all animate-pulse-glow"
            (click)="unlock()"
          >
            UNLOCK LEVEL 28
          </button>
        }

        @if (phase() === 'error') {
          <div class="animate-glitch">
            <div class="text-rose-400 text-3xl font-bold mb-4">ERROR</div>
            <div class="text-gray-400 mb-6">LEVEL 28 COULD NOT BE UNLOCKED</div>
          </div>
        }

        @if (phase() === 'reason') {
          <div class="animate-fade-in">
            <div class="text-gray-500 text-sm mb-2">Reason:</div>
            <div class="text-purple-400 text-lg mb-6">Player is too competitive.</div>
          </div>
        }

        @if (phase() === 'override') {
          <div class="animate-fade-in">
            <div class="text-rose-400 text-sm font-mono mb-4">Overriding system...</div>
            <div class="text-5xl font-black text-white mb-6 animate-countdown">{{ countdownValue() }}</div>
          </div>
        }

        @if (phase() === 'unlocked') {
          <div class="animate-scale-in">
            <div class="text-6xl mb-4">💥</div>
            <div class="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 mb-2" style="text-shadow: 0 0 40px rgba(168,85,247,0.8);">LEVEL 28</div>
            <div class="text-2xl font-bold text-green-400 mb-6">UNLOCKED</div>
          </div>
        }
      </div>
    </div>
  `,
})
export class BossFinalComponent implements OnDestroy {
  challenge = input.required<Challenge>();
  answered = output<{ correct: boolean; answer: string }>();

  phase = signal<string>('init');
  countdownValue = signal(3);
  checks: { label: string; status: 'pending' | 'checking' | 'passed' }[] = [
    { label: 'BRAIN', status: 'pending' },
    { label: 'MEMORY', status: 'pending' },
    { label: 'SPEED', status: 'pending' },
    { label: 'CHAOS RESISTANCE', status: 'pending' },
  ];
  private timers: ReturnType<typeof setTimeout>[] = [];

  ngOnInit(): void {
    setTimeout(() => this.phase.set('checking'), 2000);
    
    this.checks.forEach((check, i) => {
      const t = setTimeout(() => {
        check.status = 'checking';
        setTimeout(() => {
          check.status = 'passed';
          if (i === this.checks.length - 1) {
            setTimeout(() => this.phase.set('unlock'), 800);
          }
        }, 800);
      }, 3000 + i * 1200);
      this.timers.push(t);
    });
  }

  unlock(): void {
    this.phase.set('error');
    setTimeout(() => this.phase.set('reason'), 1500);
    setTimeout(() => this.phase.set('override'), 3000);
    
    let count = 3;
    const interval = setInterval(() => {
      count--;
      this.countdownValue.set(count);
      if (count <= 0) {
        clearInterval(interval);
        this.phase.set('unlocked');
        setTimeout(() => {
          this.answered.emit({ correct: true, answer: 'LEVEL 28 UNLOCKED' });
        }, 2500);
      }
    }, 800);
  }

  ngOnDestroy(): void { this.timers.forEach(t => clearTimeout(t)); }
}
