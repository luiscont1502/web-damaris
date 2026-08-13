import { Component, input, OnInit } from '@angular/core';

@Component({
  selector: 'app-confetti',
  standalone: true,
  template: `
    @if (show()) {
      <div class="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
        @for (p of particles; track $index) {
          <div
            class="absolute w-2 h-2 rounded-sm"
            [style.background]="p.color"
            [style.left.%]="p.x"
            [style.animation-delay.ms]="p.delay"
            style="animation: confetti-fall 3s ease-in forwards"
          ></div>
        }
      </div>
    }
  `,
})
export class ConfettiComponent implements OnInit {
  show = input<boolean>(false);
  particles: { x: number; color: string; delay: number }[] = [];

  ngOnInit(): void {
    const colors = ['#ff8ec7', '#ffd6e8', '#f9d98a', '#c084fc', '#f472b6', '#ffffff', '#fb7185'];
    for (let i = 0; i < 90; i++) {
      this.particles.push({
        x: Math.random() * 100,
        color: colors[Math.floor(Math.random() * colors.length)],
        delay: Math.random() * 2000,
      });
    }
  }
}
