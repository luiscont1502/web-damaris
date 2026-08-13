import { Component, input, output, signal } from '@angular/core';
import { Challenge } from '../../../../core/models';

@Component({
  selector: 'app-quiz-challenge',
  standalone: true,
  template: `
    <div class="flex flex-col items-center justify-center min-h-[70vh] px-4">
      <div class="max-w-md w-full text-center">
        <h2 class="text-xl font-bold text-white mb-2">{{ challenge().title }}</h2>
        <p class="text-gray-400 text-sm mb-6">{{ challenge().description }}</p>
        <p class="text-white text-lg mb-8 whitespace-pre-line leading-relaxed">{{ challenge().question }}</p>
        <div class="space-y-3">
          @for (opt of challenge().options; track $index) {
            <button
              class="w-full glass rounded-xl p-4 text-white text-left hover:bg-purple-900/30 active:scale-[0.98] transition-all"
              [class.border-green-500]="selected() === opt && !isAnswered()"
              [class.bg-green-600/30]="isAnswered() && opt === challenge().correctAnswer"
              [class.bg-red-600/30]="isAnswered() && opt === selected() && opt !== challenge().correctAnswer"
              [class.opacity-50]="isAnswered() && opt !== challenge().correctAnswer && opt !== selected()"
              [disabled]="isAnswered()"
              (click)="select(opt)"
            >
              {{ opt }}
            </button>
          }
        </div>
      </div>
    </div>
  `,
})
export class QuizChallengeComponent {
  challenge = input.required<Challenge>();
  answerEvent = output<{ correct: boolean; answer: string }>();
  selected = signal<string>('');
  isAnswered = signal(false);
  private processingTimer: ReturnType<typeof setTimeout> | null = null;

  select(opt: string): void {
    if (this.isAnswered()) return;
    this.selected.set(opt);
    this.isAnswered.set(true);
    const correct = opt === this.challenge().correctAnswer;
    
    const delay = (this.challenge().config?.['processingDelay'] as number) || 0;
    this.processingTimer = setTimeout(() => {
      this.answerEvent.emit({ correct, answer: opt });
    }, delay);
  }
}
