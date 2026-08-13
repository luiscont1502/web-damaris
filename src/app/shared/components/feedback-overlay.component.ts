import { Component, input } from '@angular/core';

@Component({
  selector: 'app-feedback-overlay',
  standalone: true,
  template: `
    @if (visible()) {
      <div class="fixed inset-0 z-[80] flex items-center justify-center pointer-events-none"
           [class.bg-green-500]="type() === 'correct'"
           [class.bg-red-500]="type() === 'incorrect'"
           style="background: {{ type() === 'correct' ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)' }};">
        <div class="text-center animate-scale-in">
          <div class="text-6xl mb-2">{{ type() === 'correct' ? '✓' : '✗' }}</div>
          <div class="text-white font-bold text-lg">{{ message() }}</div>
        </div>
      </div>
    }
  `,
})
export class FeedbackOverlayComponent {
  visible = input<boolean>(false);
  type = input<'correct' | 'incorrect'>('correct');
  message = input<string>('');
}
