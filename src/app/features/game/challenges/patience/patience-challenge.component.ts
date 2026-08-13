import { Component, input, output, signal, OnInit, OnDestroy } from '@angular/core';
import { Challenge } from '../../../../core/models';

@Component({
  selector: 'app-patience-challenge',
  standalone: true,
  template: `
    <div class="flex flex-col items-center justify-center min-h-[70vh] px-4">
      <div class="max-w-md w-full text-center">
        <h2 class="text-xl font-bold text-white mb-2">{{ challenge().title }}</h2>
        <p class="text-gray-400 text-sm mb-6">{{ challenge().description }}</p>

        @if (showProgressBar()) {
          <div class="mb-8">
            <div class="text-gray-500 text-sm mb-2">LOADING...</div>
            <div class="w-full bg-gray-800 rounded-full h-4 overflow-hidden">
              <div class="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-300"
                   [style.width.%]="progress()"></div>
            </div>
            <div class="text-purple-400 text-sm font-mono mt-1">{{ progress() }}%</div>
          </div>
        }

        @if (!showProgressBar() && !finished()) {
          <div class="text-5xl font-bold mb-8" [class.text-purple-400]="!rushed()" [class.text-rose-400]="rushed()">
            {{ timer() }}
          </div>
          <div class="text-gray-400 text-sm mb-8">
            DO NOT PRESS THE BUTTON<br>
            UNTIL THE TIMER REACHES {{ waitUntil() }}.
          </div>
          @if (!rushed()) {
            <button
              class="w-full px-6 py-4 rounded-xl font-bold text-white glow-mixed bg-gradient-to-r from-purple-600 to-pink-600 active:scale-95 transition-all"
              (click)="pressButton()"
            >
              PRESS
            </button>
          }
        }

        @if (rushed()) {
          <div class="text-2xl text-rose-400 font-bold mb-4 animate-shake">IMPATIENCE DETECTED 😂</div>
          <p class="text-gray-400 mb-4">{{ rushMessage() }}</p>
          <p class="text-gray-500 text-sm">+{{ challenge().points * 0.5 }} points (penalty applied)</p>
        }

        @if (waited()) {
          <div class="text-2xl text-green-400 font-bold mb-4">IMPOSSIBLE.</div>
          <div class="text-xl text-purple-400 mb-2">DAMARIS WAITED.</div>
          <p class="text-gray-400 text-sm">We're... impressed? +{{ challenge().points }} points</p>
        }

        @if (finished() && !waited() && !rushed()) {
          <div class="text-xl text-purple-400 mb-4">Button pressed.</div>
          <p class="text-gray-400 text-sm">WE KNOW. You hate waiting. +{{ challenge().points * 0.7 }} points</p>
        }
      </div>
    </div>
  `,
})
export class PatienceChallengeComponent implements OnInit, OnDestroy {
  challenge = input.required<Challenge>();
  answered = output<{ correct: boolean; answer: string }>();

  showProgressBar = signal(false);
  timer = signal(0);
  waitUntil = signal(3);
  totalTime = signal(10);
  progress = signal(0);
  rushed = signal(false);
  waited = signal(false);
  finished = signal(false);
  rushMessage = signal('');
  private timerInterval: ReturnType<typeof setInterval> | null = null;
  private progressInterval: ReturnType<typeof setInterval> | null = null;

  ngOnInit(): void {
    this.waitUntil.set((this.challenge().config?.['waitUntil'] as number) || 3);
    this.totalTime.set((this.challenge().config?.['totalTime'] as number) || 10);
    this.showProgressBar.set((this.challenge().config?.['showProgressBar'] as boolean) || false);

    if (this.showProgressBar()) {
      this.progressInterval = setInterval(() => {
        this.progress.update(p => {
          const next = p + 1;
          if (next >= 98) {
            if (this.progressInterval) clearInterval(this.progressInterval);
            return 98;
          }
          return next;
        });
      }, 50);
    } else {
      this.timer.set(this.totalTime());
      this.timerInterval = setInterval(() => {
        this.timer.update(t => t - 1);
      }, 1000);
    }
  }

  pressButton(): void {
    if (this.finished()) return;
    this.finished.set(true);
    if (this.timerInterval) clearInterval(this.timerInterval);
    if (this.progressInterval) clearInterval(this.progressInterval);

    if (this.showProgressBar()) {
      this.progress.set(100);
      setTimeout(() => {
        this.answered.emit({ correct: true, answer: 'finally' });
      }, 1500);
      return;
    }

    if (this.timer() <= this.waitUntil()) {
      this.waited.set(true);
      setTimeout(() => {
        this.answered.emit({ correct: true, answer: 'waited' });
      }, 1500);
    } else {
      this.rushed.set(true);
      this.rushMessage.set('We knew you\'d press it. Too fast, as always.');
      setTimeout(() => {
        this.answered.emit({ correct: false, answer: 'rushed' });
      }, 2000);
    }
  }

  ngOnDestroy(): void {
    if (this.timerInterval) clearInterval(this.timerInterval);
    if (this.progressInterval) clearInterval(this.progressInterval);
  }
}
