import { Component, input, output, signal, OnDestroy } from '@angular/core';
import { Challenge } from '../../../../core/models';

interface RouletteOutcome {
  label: string;
  effect: string;
  value: number;
}

@Component({
  selector: 'app-roulette-challenge',
  standalone: true,
  template: `
    <div class="flex flex-col items-center justify-center min-h-[70vh] px-4">
      <div class="max-w-md w-full text-center">
        <h2 class="text-xl font-bold text-white mb-2">{{ challenge().title }}</h2>
        <p class="text-gray-400 text-sm mb-6">{{ challenge().description }}</p>

        @if (!spinning() && !result()) {
          <div class="relative w-64 h-64 mx-auto mb-6">
            <div class="absolute inset-0 rounded-full border-4 border-purple-500/30 glow-purple"></div>
            @for (opt of options; track $index) {
              <div class="absolute text-sm font-bold text-white"
                   [style.transform]="'rotate(' + ($index * 60) + 'deg) translateY(-100px)'"
                   [style.transform-origin]="'center center'">
                {{ opt }}
              </div>
            }
            <div class="absolute top-0 left-1/2 -translate-x-1/2 text-2xl">▼</div>
          </div>
          
          <button
            class="w-full px-6 py-4 rounded-xl font-bold text-white glow-mixed bg-gradient-to-r from-purple-600 to-pink-600 active:scale-95 transition-all"
            (click)="spin()"
          >
            SPIN!
          </button>
        }

        @if (spinning()) {
          <div class="relative w-64 h-64 mx-auto mb-6">
            <div class="absolute inset-0 rounded-full border-4 border-purple-500 animate-spin-slow"
                 [style.animation-duration]="spinSpeed() + 'ms'"></div>
          </div>
          <p class="text-gray-400 text-sm">Spinning...</p>
        }

        @if (result()) {
          <div class="animate-scale-in">
            <div class="text-5xl mb-4">🎰</div>
            <div class="text-2xl font-bold text-purple-400 mb-2">{{ result()?.label }}</div>
          </div>
        }
      </div>
    </div>
  `,
})
export class RouletteChallengeComponent implements OnDestroy {
  challenge = input.required<Challenge>();
  answered = output<{ correct: boolean; answer: string; bonus?: string }>();

  options: string[] = ['+100', '+200', '+300', 'BONUS LIFE', 'CHAOS', 'JAAAA'];
  outcomes: RouletteOutcome[] = [];
  spinning = signal(false);
  result = signal<RouletteOutcome | null>(null);
  spinSpeed = signal(800);
  private spinTimer: ReturnType<typeof setTimeout> | null = null;

  spin(): void {
    if (this.spinning()) return;
    this.spinning.set(true);
    this.spinSpeed.set(800);

    const interval = setInterval(() => {
      this.spinSpeed.update(s => Math.min(s + 100, 3000));
    }, 300);

    this.options = (this.challenge().config?.['options'] as string[]) || this.options;
    this.outcomes = (this.challenge().config?.['outcomes'] as RouletteOutcome[]) || [
      { label: '+100 points', effect: 'points', value: 100 },
      { label: '+200 points', effect: 'points', value: 200 },
      { label: '+300 points', effect: 'points', value: 300 },
      { label: 'Bonus Life!', effect: 'life', value: 1 },
      { label: 'CHAOS! No points.', effect: 'nothing', value: 0 },
      { label: 'JAAAA!', effect: 'points', value: 50 },
    ];

    this.spinTimer = setTimeout(() => {
      clearInterval(interval);
      this.spinning.set(false);
      const res = this.outcomes[Math.floor(Math.random() * this.outcomes.length)];
      this.result.set(res);
      setTimeout(() => {
        this.answered.emit({
          correct: true,
          answer: res.label,
          bonus: JSON.stringify(res),
        });
      }, 1500);
    }, 3000);
  }

  ngOnDestroy(): void {
    if (this.spinTimer) clearTimeout(this.spinTimer);
  }
}
