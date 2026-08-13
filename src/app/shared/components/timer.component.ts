import { Component, input, output, OnDestroy } from '@angular/core';

@Component({
  selector: 'app-timer',
  standalone: true,
  template: `
    <div class="flex items-center justify-center gap-2">
      <div class="w-full bg-white/10 rounded-full h-2 overflow-hidden border border-white/10">
        <div
          class="h-full rounded-full transition-all duration-1000 ease-linear"
          [style.width.%]="percentage()"
          [class.bg-pink-300]="percentage() > 50"
          [class.bg-amber-300]="percentage() <= 50 && percentage() > 25"
          [class.bg-rose-400]="percentage() <= 25"
        ></div>
      </div>
      <span class="text-white font-bold text-sm min-w-[50px] text-right"
            [class.text-red-400]="timeLeft <= 5"
            [class.animate-pulse]="timeLeft <= 3">
        {{ display() }}
      </span>
    </div>
  `,
})
export class TimerComponent implements OnDestroy {
  seconds = input<number>(30);
  timeLeft = 30;
  timerComplete = output<void>();
  private interval: ReturnType<typeof setInterval> | null = null;

  percentage(): number {
    return Math.max(0, (this.timeLeft / this.seconds()) * 100);
  }

  display(): string { return `00:${String(this.timeLeft).padStart(2, '0')}`; }

  start(): void {
    this.stop();
    this.timeLeft = this.seconds();
    this.interval = setInterval(() => {
      this.timeLeft--;
      if (this.timeLeft <= 0) {
        this.stop();
        this.timerComplete.emit();
      }
    }, 1000);
  }

  stop(): void {
    if (this.interval) { clearInterval(this.interval); this.interval = null; }
  }

  getRemaining(): number { return this.timeLeft; }

  ngOnDestroy(): void { this.stop(); }
}
