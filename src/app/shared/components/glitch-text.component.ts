import { Component, input } from '@angular/core';

@Component({
  selector: 'app-glitch-text',
  standalone: true,
  template: `
    <div class="relative inline-block">
      <span class="relative z-10" [class.animate-glitch]="active()">{{ text() }}</span>
      @if (active()) {
        <span class="absolute top-0 left-0 text-purple-400 opacity-70 animate-glitch" style="clip-path: inset(20% 0 60% 0);" aria-hidden="true">{{ text() }}</span>
      }
    </div>
  `,
})
export class GlitchTextComponent {
  text = input<string>('');
  active = input<boolean>(true);
}
