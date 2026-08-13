import { Component, input, output, signal, OnInit, OnDestroy } from '@angular/core';
import { Challenge } from '../../../../core/models';

@Component({
  selector: 'app-tap-target',
  standalone: true,
  template: `
    <div class="relative min-h-[70vh]" (click)="$event.stopPropagation()">
      <div class="text-center pt-8">
        <h2 class="text-xl font-bold text-white mb-2">{{ challenge().title }}</h2>
        <p class="text-gray-400 text-sm mb-4">{{ challenge().description }}</p>
        
        @if (!started()) {
          <div class="text-3xl font-bold text-purple-400 mb-4">{{ countdown() }}</div>
        }

        @if (started() && !finished()) {
          <div class="text-sm text-gray-400 mb-2">
            Taps: {{ taps() }} / {{ targetCount() }}
          </div>
          <div class="text-lg text-purple-400 font-bold mb-2">{{ elapsed() }}s</div>
          @if (systemRecord()) {
            <div class="text-sm text-gray-500 mb-2">SYSTEM RECORD: {{ systemRecord() }}s</div>
          }
        }

        @if (finished()) {
          <div class="text-3xl text-white font-bold mb-2">
            @if (beatRecord()) {
              RECORD DESTROYED 🔥
            } @else {
              {{ elapsed() }}s
            }
          </div>
          <div class="text-lg text-purple-400">REACTION TIME: {{ elapsed() }}s</div>
        }
      </div>

      @if (started() && !finished()) {
        <button
          class="absolute w-16 h-16 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 glow-mixed active:scale-90 transition-transform cursor-pointer"
          [style.left.px]="targetX()"
          [style.top.px]="targetY()"
          (click)="tapTarget($event)"
        ></button>
      }
    </div>
  `,
})
export class TapTargetComponent implements OnInit, OnDestroy {
  challenge = input.required<Challenge>();
  answered = output<{ correct: boolean; answer: string; speed: number }>();

  started = signal(false);
  finished = signal(false);
  countdown = signal(3);
  taps = signal(0);
  targetX = signal(100);
  targetY = signal(100);
  elapsed = signal(0);
  targetCount = signal(5);
  systemRecord = signal<number | null>(null);
  beatRecord = signal(false);
  private startTime = 0;
  private timerInterval: ReturnType<typeof setInterval> | null = null;
  private countdownInterval: ReturnType<typeof setInterval> | null = null;

  ngOnInit(): void {
    this.targetCount.set((this.challenge().config?.['targetCount'] as number) || 5);
    const record = this.challenge().config?.['systemRecord'] as number;
    if (record) this.systemRecord.set(record);

    this.countdownInterval = setInterval(() => {
      this.countdown.update(c => c - 1);
      if (this.countdown() <= 0) {
        if (this.countdownInterval) clearInterval(this.countdownInterval);
        this.startGame();
      }
    }, 800);
  }

  startGame(): void {
    this.started.set(true);
    this.startTime = Date.now();
    this.moveTarget();
    
    this.timerInterval = setInterval(() => {
      this.elapsed.set(parseFloat(((Date.now() - this.startTime) / 1000).toFixed(1)));
    }, 100);
  }

  moveTarget(): void {
    const area = document.querySelector('.min-h-\\[70vh\\]');
    const w = (area?.clientWidth || 360) - 64;
    const h = (area?.clientHeight || 500) - 64;
    this.targetX.set(Math.max(10, Math.random() * w - 32));
    this.targetY.set(Math.max(80, Math.random() * h + 20));
  }

  tapTarget(event: MouseEvent): void {
    event.stopPropagation();
    if (this.finished()) return;
    this.taps.update(t => t + 1);
    if (this.taps() >= this.targetCount()) {
      this.finish();
    } else {
      this.moveTarget();
    }
  }

  finish(): void {
    this.finished.set(true);
    if (this.timerInterval) clearInterval(this.timerInterval);
    const time = parseFloat(((Date.now() - this.startTime) / 1000).toFixed(1));
    const record = this.systemRecord();
    this.beatRecord.set(record !== null && time < record);
    this.answered.emit({
      correct: record !== null ? time < record : true,
      answer: `${time}s`,
      speed: time,
    });
  }

  ngOnDestroy(): void {
    if (this.countdownInterval) clearInterval(this.countdownInterval);
    if (this.timerInterval) clearInterval(this.timerInterval);
  }
}
