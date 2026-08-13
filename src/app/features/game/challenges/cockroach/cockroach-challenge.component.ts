import { Component, input, output, signal, OnInit, OnDestroy } from '@angular/core';
import { Challenge } from '../../../../core/models';

@Component({
  selector: 'app-cockroach-challenge',
  standalone: true,
  template: `
    <div class="relative min-h-[70vh] flex flex-col items-center justify-center px-4">
      <div class="max-w-md w-full text-center relative z-10">
        <h2 class="text-xl font-bold text-white mb-2">{{ challenge().title }}</h2>
        <p class="text-gray-400 text-sm mb-6">{{ challenge().description }}</p>

        @if (!surpriseShown()) {
          <div class="text-gray-300 mb-8">Looks like a normal challenge...</div>
        }

        @if (surpriseShown() && !caught()) {
          <div class="text-rose-400 text-lg font-bold mb-4 animate-shake">UNEXPECTED ENTITY DETECTED</div>
          <div class="text-gray-400 mb-2">🐜?</div>
          <p class="text-gray-500 text-sm">TAP IT!</p>
        }

        @if (caught()) {
          <div class="text-2xl text-purple-400 font-bold mb-2">FEAR LEVEL:</div>
          <div class="text-3xl text-rose-400 mb-4">STILL 100%</div>
          <div class="text-xl text-white mb-2">BUT YOU SURVIVED.</div>
          <p class="text-gray-400 text-sm">+{{ challenge().points }} points (courage bonus)</p>
        }
      </div>

      @if (surpriseShown() && !caught()) {
        <button
          class="absolute w-14 h-10 rounded-lg bg-amber-800 border-2 border-amber-600 cursor-pointer active:scale-90 transition-all z-50"
          [style.left.px]="bugX()"
          [style.top.px]="bugY()"
          (click)="catchBug($event)"
          title="Cockroach"
        >
          <span class="text-xl">🪳</span>
        </button>
      }
    </div>
  `,
})
export class CockroachChallengeComponent implements OnInit, OnDestroy {
  challenge = input.required<Challenge>();
  answered = output<{ correct: boolean; answer: string }>();

  surpriseShown = signal(false);
  caught = signal(false);
  bugX = signal(150);
  bugY = signal(300);
  private moveInterval: ReturnType<typeof setInterval> | null = null;
  private showTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.showTimer = setTimeout(() => {
      this.surpriseShown.set(true);
      this.startMoving();
    }, 2500);
  }

  startMoving(): void {
    this.moveInterval = setInterval(() => {
      this.bugX.set(Math.random() * 280 + 20);
      this.bugY.set(Math.random() * 400 + 80);
    }, 800);
  }

  catchBug(event: MouseEvent): void {
    event.stopPropagation();
    if (this.caught()) return;
    this.caught.set(true);
    if (this.moveInterval) clearInterval(this.moveInterval);
    setTimeout(() => {
      this.answered.emit({ correct: true, answer: 'caught' });
    }, 1500);
  }

  ngOnDestroy(): void {
    if (this.showTimer) clearTimeout(this.showTimer);
    if (this.moveInterval) clearInterval(this.moveInterval);
  }
}
