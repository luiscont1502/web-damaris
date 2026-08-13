import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-game-button',
  standalone: true,
  template: `
    <button
      [class.w-full]="fullWidth()"
      [disabled]="disabled()"
      class="game-button"
      [class.game-button-purple]="variant() === 'purple'"
      [class.game-button-pink]="variant() === 'pink'"
      [class.game-button-mixed]="variant() === 'mixed'"
      [class.game-button-glass]="variant() === 'glass'"
      [class.animate-pulse-glow]="glow()"
      (click)="clicked.emit()"
    >
      {{ label() }}
    </button>
  `,
})
export class GameButtonComponent {
  label = input<string>('BUTTON');
  variant = input<'purple' | 'pink' | 'mixed' | 'glass'>('mixed');
  fullWidth = input<boolean>(true);
  disabled = input<boolean>(false);
  glow = input<boolean>(false);
  clicked = output<void>();
}
