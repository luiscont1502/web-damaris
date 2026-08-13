import { Component, inject } from '@angular/core';
import { AudioService } from '../../core/services/audio.service';

@Component({
  selector: 'app-sound-toggle',
  standalone: true,
  template: `
    <button
      class="fixed bottom-4 right-4 z-[200] w-12 h-12 rounded-full glass flex items-center justify-center text-lg hover:scale-110 transition-transform"
      [title]="audioService.soundEnabled() ? 'Mute' : 'Unmute'"
      (click)="audioService.toggle()"
    >
      {{ audioService.soundEnabled() ? '🔊' : '🔇' }}
    </button>
  `,
})
export class SoundToggleComponent {
  audioService = inject(AudioService);
}
