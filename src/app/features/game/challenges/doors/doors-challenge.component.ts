import { Component, input, output, signal } from '@angular/core';
import { Challenge } from '../../../../core/models';

interface DoorConfig {
  emoji: string;
  effect: string;
  value: number;
  label: string;
}

@Component({
  selector: 'app-doors-challenge',
  standalone: true,
  template: `
    <div class="flex flex-col items-center justify-center min-h-[70vh] px-4">
      <div class="max-w-md w-full text-center">
        <h2 class="text-xl font-bold text-white mb-2">{{ challenge().title }}</h2>
        <p class="text-gray-400 text-sm mb-8">{{ challenge().description }}</p>

        @if (!opened()) {
          <div class="grid grid-cols-3 gap-4">
            @for (door of doors; track $index) {
              <button
                class="glass rounded-2xl p-6 text-center hover:bg-purple-900/20 active:scale-95 transition-all"
                [class.opacity-30]="opened() && openedDoor() !== $index"
                (click)="openDoor($index)"
              >
                <div class="text-5xl mb-2">🚪</div>
                <div class="text-white text-lg font-bold">{{ door.emoji }}</div>
              </button>
            }
          </div>
        }

        @if (opened() && selectedDoor()) {
          <div class="animate-scale-in">
            <div class="text-5xl mb-4">🚪</div>
            <div class="text-2xl font-bold text-purple-400 mb-2">
              {{ selectedDoor()?.label }}
            </div>
          </div>
        }
      </div>
    </div>
  `,
})
export class DoorsChallengeComponent {
  challenge = input.required<Challenge>();
  answered = output<{ correct: boolean; answer: string; bonus?: string }>();

  doors: DoorConfig[] = [];
  opened = signal(false);
  openedDoor = signal<number | null>(null);
  selectedDoor = signal<DoorConfig | null>(null);

  openDoor(index: number): void {
    if (this.opened()) return;
    this.opened.set(true);
    this.openedDoor.set(index);

    this.doors = (this.challenge().config?.['doors'] as DoorConfig[]) || [
      { emoji: '1', effect: 'points', value: 200, label: '200 points!' },
      { emoji: '2', effect: 'life', value: 1, label: '+1 life!' },
      { emoji: '3', effect: 'points', value: 50, label: 'Mini-challenge... 50 points' },
    ];

    const door = this.doors[index];
    this.selectedDoor.set(door);
    
    setTimeout(() => {
      this.answered.emit({
        correct: true,
        answer: `Door ${door.emoji}: ${door.label}`,
        bonus: JSON.stringify(door),
      });
    }, 1500);
  }
}
