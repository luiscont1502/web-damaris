import { Component, input, output, signal } from '@angular/core';
import { Challenge } from '../../../../core/models';

interface MysteryOutcome {
  label: string;
  effect: string;
  value: number;
}

@Component({
  selector: 'app-mystery-box',
  standalone: true,
  template: `
    <div class="flex flex-col items-center justify-center min-h-[70vh] px-4">
      <div class="max-w-md w-full text-center">
        <h2 class="text-xl font-bold text-white mb-2">{{ challenge().title }}</h2>
        <p class="text-gray-400 text-sm mb-8">{{ challenge().description }}</p>

        @if (!opened()) {
          <div class="grid grid-cols-3 gap-4">
            @for (i of [0, 1, 2]; track i) {
              <button
                class="glass rounded-2xl p-6 text-center hover:bg-purple-900/20 active:scale-95 transition-all"
                [class.glow-purple]="hovered() === i"
                (click)="openBox(i)"
              >
                <div class="text-4xl mb-2">📦</div>
                <div class="text-white text-sm font-bold">BOX {{ i + 1 }}</div>
              </button>
            }
          </div>
        }

        @if (opened() && outcome()) {
          <div class="animate-scale-in">
            <div class="text-5xl mb-4">📦</div>
            <div class="text-2xl font-bold mb-2"
                 [class.text-green-400]="outcome()?.effect !== 'nothing'"
                 [class.text-rose-400]="outcome()?.effect === 'nothing'">
              {{ outcome()?.label }}
            </div>
            @if (outcome()?.effect === 'nothing') {
              <p class="text-gray-500 text-sm mt-2">Congratulations! You won... absolutely nothing. 🎉</p>
            }
          </div>
        }
      </div>
    </div>
  `,
})
export class MysteryBoxComponent {
  challenge = input.required<Challenge>();
  answered = output<{ correct: boolean; answer: string; bonus?: string }>();

  opened = signal(false);
  outcome = signal<MysteryOutcome | null>(null);
  hovered = signal<number | null>(null);
  private outcomes: MysteryOutcome[] = [];

  openBox(index: number): void {
    if (this.opened()) return;
    this.opened.set(true);

    this.outcomes = (this.challenge().config?.['outcomes'] as MysteryOutcome[]) || [
      { label: '+200 points', effect: 'points', value: 200 },
      { label: '+1 life', effect: 'life', value: 1 },
      { label: 'Nothing! 🎉', effect: 'nothing', value: 0 },
    ];

    const result = this.outcomes[Math.floor(Math.random() * this.outcomes.length)];
    this.outcome.set(result);
    
    setTimeout(() => {
      this.answered.emit({
        correct: true,
        answer: `Box ${index + 1}: ${result.label}`,
        bonus: JSON.stringify(result),
      });
    }, 1500);
  }
}
