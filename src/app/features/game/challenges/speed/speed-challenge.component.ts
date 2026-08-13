import { Component, input, output, signal, OnInit, OnDestroy } from '@angular/core';
import { Challenge } from '../../../../core/models';

interface SpeedQuestion {
  q: string;
  a: string;
  options: string[];
}

@Component({
  selector: 'app-speed-challenge',
  standalone: true,
  template: `
    <div class="flex flex-col items-center justify-center min-h-[70vh] px-4">
      <div class="max-w-md w-full text-center">
        <h2 class="text-xl font-bold text-white mb-2">{{ challenge().title }}</h2>
        <p class="text-gray-400 text-sm mb-4">{{ challenge().description }}</p>
        
        @if (started() && !finished()) {
          <div class="text-4xl font-bold mb-6" [class.text-red-400]="timeLeft <= 3" [class.text-white]="timeLeft > 3">
            {{ timeLeft }}
          </div>
          
          @if (currentQuestion()) {
            <div class="glass rounded-2xl p-6 mb-4">
              <p class="text-white text-xl mb-4">{{ currentQuestion()?.q }}</p>
              <div class="grid grid-cols-2 gap-3">
                @for (opt of currentQuestion()?.options; track $index) {
                  <button
                    class="glass rounded-xl p-4 text-white text-center hover:bg-purple-900/30 active:scale-95 transition-all"
                    [class.bg-green-600/30]="lastResult === opt && lastCorrect"
                    [class.bg-red-600/30]="lastResult === opt && !lastCorrect"
                    (click)="answer(opt)"
                  >
                    {{ opt }}
                  </button>
                }
              </div>
            </div>
          }

          <div class="text-gray-500 text-sm">
            Question {{ questionIndex() + 1 }} / {{ totalQuestions }}
          </div>
        }

        @if (finished()) {
          <div class="text-2xl text-white font-bold mb-2">SPEED TEST COMPLETE</div>
          <div class="text-lg text-purple-400">{{ correct() }} / {{ totalQuestions }} correct</div>
        }
      </div>
    </div>
  `,
})
export class SpeedChallengeComponent implements OnInit, OnDestroy {
  challenge = input.required<Challenge>();
  answered = output<{ correct: boolean; answer: string; speed: number }>();

  started = signal(false);
  finished = signal(false);
  timeLeft = 3;
  questionIndex = signal(0);
  totalQuestions = 0;
  currentQuestion = signal<SpeedQuestion | null>(null);
  correct = signal(0);
  questions: SpeedQuestion[] = [];
  lastResult: string | null = null;
  lastCorrect = false;
  private responseTimes: number[] = [];
  private questionStartTime = 0;
  private countdownTimer: ReturnType<typeof setInterval> | null = null;
  private qTimer: ReturnType<typeof setInterval> | null = null;

  ngOnInit(): void {
    this.questions = (this.challenge().config?.['questions'] as SpeedQuestion[]) || [
      { q: '5 + 5?', a: '10', options: ['8', '10', '12', '15'] },
      { q: 'Capital of Ecuador?', a: 'Quito', options: ['Guayaquil', 'Quito', 'Cuenca', 'Loja'] },
      { q: 'Days in a week?', a: '7', options: ['5', '6', '7', '8'] },
      { q: 'Orange color?', a: 'Orange', options: ['Red', 'Blue', 'Orange', 'Yellow'] },
      { q: 'Opposite of fast?', a: 'Slow', options: ['Quick', 'Rapid', 'Slow', 'Swift'] },
      { q: 'What year?', a: '2026', options: ['2024', '2025', '2026', '2027'] },
    ];
    this.totalQuestions = this.questions.length;
    this.startCountdown();
  }

  startCountdown(): void {
    this.timeLeft = 3;
    this.countdownTimer = setInterval(() => {
      this.timeLeft--;
      if (this.timeLeft <= 0) {
        if (this.countdownTimer) clearInterval(this.countdownTimer);
        this.started.set(true);
        this.showNextQuestion();
      }
    }, 1000);
  }

  showNextQuestion(): void {
    if (this.questionIndex() >= this.totalQuestions) {
      this.finish();
      return;
    }
    this.currentQuestion.set(this.questions[this.questionIndex()]);
    this.questionStartTime = Date.now();
    this.lastResult = null;
    
    const perQuestionTime = Math.floor((this.challenge().timeLimit || 18) / this.totalQuestions);
    this.qTimer = setInterval(() => {
      this.timeLeft--;
      if (this.timeLeft <= 0) {
        this.questionIndex.update(i => i + 1);
        this.showNextQuestion();
      }
    }, 1000);
  }

  answer(opt: string): void {
    if (this.finished()) return;
    if (this.qTimer) clearInterval(this.qTimer);
    
    const responseTime = (Date.now() - this.questionStartTime) / 1000;
    this.responseTimes.push(responseTime);
    
    const isCorrect = opt === this.currentQuestion()?.a;
    this.lastResult = opt;
    this.lastCorrect = isCorrect;
    if (isCorrect) this.correct.update(c => c + 1);
    
    setTimeout(() => {
      this.questionIndex.update(i => i + 1);
      this.showNextQuestion();
    }, 400);
  }

  finish(): void {
    this.finished.set(true);
    const avgTime = this.responseTimes.reduce((a, b) => a + b, 0) / this.responseTimes.length;
    const allCorrect = this.correct() === this.totalQuestions;
    this.answered.emit({
      correct: allCorrect,
      answer: `${this.correct()}/${this.totalQuestions}`,
      speed: avgTime,
    });
  }

  ngOnDestroy(): void {
    if (this.countdownTimer) clearInterval(this.countdownTimer);
    if (this.qTimer) clearInterval(this.qTimer);
  }
}
