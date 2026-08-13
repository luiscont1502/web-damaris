import { Component, input, output, signal, OnInit, OnDestroy } from '@angular/core';
import { Challenge } from '../../../../core/models';

@Component({
  selector: 'app-memory-challenge',
  standalone: true,
  template: `
    <div class="flex flex-col items-center justify-center min-h-[70vh] px-4">
      <div class="max-w-md w-full text-center">
        <h2 class="text-xl font-bold text-white mb-2">{{ challenge().title }}</h2>
        <p class="text-gray-400 text-sm mb-6">{{ challenge().description }}</p>

        @if (phase() === 'show') {
          <div class="text-sm text-purple-400 mb-4 font-mono">MEMORIZE...</div>
          <div class="glass rounded-2xl p-8 mb-4">
            @if (challenge().media?.image) {
              <img [src]="challenge().media?.image" alt="Memory" class="w-full rounded-xl mb-4 max-h-48 object-cover">
            }
            @if (challenge().media?.items) {
              <div class="flex flex-wrap gap-3 justify-center text-3xl">
                @for (item of challenge().media?.items; track $index) {
                  <span>{{ item }}</span>
                }
              </div>
            }
          </div>
        }
        
        @if (phase() === 'question') {
          <p class="text-white text-lg mb-6">{{ challenge().question }}</p>
          <div class="space-y-3">
            @for (opt of challenge().options; track $index) {
              <button
                class="w-full glass rounded-xl p-4 text-white text-left hover:bg-purple-900/30 active:scale-[0.98] transition-all"
                [class.bg-green-600/30]="q1Answered() && opt === challenge().correctAnswer"
                [class.bg-red-600/30]="q1Answered() && opt === selected1() && opt !== challenge().correctAnswer"
                [disabled]="q1Answered()"
                (click)="answer1(opt)"
              >
                {{ opt }}
              </button>
            }
          </div>
        }

        @if (phase() === 'question2' && challenge().secondQuestion) {
          <p class="text-white text-lg mb-6">{{ challenge().secondQuestion }}</p>
          <div class="space-y-3">
            @for (opt of challenge().secondOptions; track $index) {
              <button
                class="w-full glass rounded-xl p-4 text-white text-left hover:bg-purple-900/30 active:scale-[0.98] transition-all"
                [class.bg-green-600/30]="q2Answered() && opt === challenge().secondCorrectAnswer"
                [class.bg-red-600/30]="q2Answered() && opt === selected2() && opt !== challenge().secondCorrectAnswer"
                [disabled]="q2Answered()"
                (click)="answer2(opt)"
              >
                {{ opt }}
              </button>
            }
          </div>
        }
      </div>
    </div>
  `,
})
export class MemoryChallengeComponent implements OnInit, OnDestroy {
  challenge = input.required<Challenge>();
  answerEvent = output<{ correct: boolean; answer: string }>();
  
  phase = signal<'show' | 'question' | 'question2' | 'done'>('show');
  q1Answered = signal(false);
  q2Answered = signal(false);
  selected1 = signal('');
  selected2 = signal('');
  private displayTimer: ReturnType<typeof setTimeout> | null = null;
  private correctCount = 0;
  private totalQuestions = 0;

  ngOnInit(): void {
    const displayTime = this.challenge().media?.displayTime || 4000;
    this.totalQuestions = this.challenge().secondQuestion ? 2 : 1;
    
    this.displayTimer = setTimeout(() => {
      this.phase.set('question');
    }, displayTime);
  }

  answer1(opt: string): void {
    if (this.q1Answered()) return;
    this.q1Answered.set(true);
    this.selected1.set(opt);
    
    if (opt === this.challenge().correctAnswer) {
      this.correctCount++;
    }
    
    if (this.challenge().secondQuestion) {
      setTimeout(() => this.phase.set('question2'), 800);
    } else {
      this.finish();
    }
  }

  answer2(opt: string): void {
    if (this.q2Answered()) return;
    this.q2Answered.set(true);
    this.selected2.set(opt);
    
    if (opt === this.challenge().secondCorrectAnswer) {
      this.correctCount++;
    }
    
    setTimeout(() => this.finish(), 500);
  }

  finish(): void {
    this.phase.set('done');
    this.answerEvent.emit({ correct: this.correctCount === this.totalQuestions, answer: this.selected1() });
  }

  ngOnDestroy(): void {
    if (this.displayTimer) clearTimeout(this.displayTimer);
  }
}
