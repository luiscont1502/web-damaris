import { Component, input, output, signal, OnDestroy } from '@angular/core';
import { Challenge } from '../../../../core/models';

@Component({
  selector: 'app-slot-machine',
  standalone: true,
  template: `
    <div class="flex flex-col items-center justify-center min-h-[70vh] px-4">
      <div class="max-w-md w-full text-center">
        <h2 class="text-xl font-bold text-white mb-2">{{ challenge().title }}</h2>
        <p class="text-gray-400 text-sm mb-6">{{ challenge().description }}</p>

        <div class="glass rounded-2xl p-8 mb-6">
          <div class="flex gap-3 justify-center mb-4">
            @for (col of columns; track $index) {
              <div class="w-20 h-20 glass-strong rounded-xl flex items-center justify-center text-3xl transition-all"
                   [class.glow-purple]="result() && result()?.effect !== 'nothing'"
                   [class.animate-shake]="spinning()">
                {{ col() }}
              </div>
            }
          </div>
          
          @if (!spinning() && !result()) {
            <button
              class="w-full px-6 py-4 rounded-xl font-bold text-white glow-mixed bg-gradient-to-r from-purple-600 to-pink-600 active:scale-95 transition-all"
              (click)="pullLever()"
            >
              SPIN! 🎰
            </button>
          }

          @if (spinning()) {
            <p class="text-gray-400 text-sm animate-pulse">Spinning...</p>
          }

          @if (result()) {
            <div class="animate-scale-in mt-4">
              @if (result()?.effect === 'jackpot') {
                <div class="text-3xl font-bold text-purple-400 mb-2">ENCEBOLLADO JACKPOT 🍜</div>
                <div class="text-lg text-green-400">+{{ challenge().points }} points!</div>
              } @else if (result()?.effect === 'bonus') {
                <div class="text-xl font-bold text-pink-400">+1 LIFE!</div>
              } @else {
                <div class="text-lg text-gray-400">{{ result()?.label }}</div>
              }
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class SlotMachineComponent implements OnDestroy {
  challenge = input.required<Challenge>();
  answered = output<{ correct: boolean; answer: string; bonus?: string }>();

  symbols: string[] = ['🍜', '🐟', '🧅', '🐕', '☕', '🍋'];
  columns = [signal('❓'), signal('❓'), signal('❓')];
  spinning = signal(false);
  result = signal<{ effect: string; label: string } | null>(null);
  private spinInterval: ReturnType<typeof setInterval> | null = null;

  pullLever(): void {
    if (this.spinning()) return;
    this.spinning.set(true);
    this.result.set(null);

    const jackpotSymbol = (this.challenge().config?.['jackpotSymbol'] as string) || '🍜';
    // Pre-determine: 40% chance of bonus, 30% jackpot, 30% nothing
    const roll = Math.random();

    let finalSymbols: string[];
    let effect: string;
    let label: string;

    if (roll < 0.3) {
      // Jackpot - all 3 match the jackpot symbol
      finalSymbols = [jackpotSymbol, jackpotSymbol, jackpotSymbol];
      effect = 'jackpot';
      label = 'ENCEBOLLADO JACKPOT!';
    } else if (roll < 0.6) {
      // Bonus life - two match
      const s = jackpotSymbol;
      const other = this.symbols.filter(sym => sym !== s)[Math.floor(Math.random() * 5)];
      finalSymbols = [s, s, other];
      effect = 'bonus';
      label = '+1 LIFE!';
    } else {
      // Nothing - all random
      finalSymbols = Array.from({ length: 3 }, () => this.symbols[Math.floor(Math.random() * this.symbols.length)]);
      effect = 'nothing';
      label = 'Try again...';
    }

    let spinCount = 0;
    this.spinInterval = setInterval(() => {
      spinCount++;
      this.columns.forEach(col => {
        col.set(this.symbols[Math.floor(Math.random() * this.symbols.length)]);
      });

      if (spinCount >= 10) {
        if (this.spinInterval) clearInterval(this.spinInterval);
        this.spinning.set(false);
        this.columns[0].set(finalSymbols[0]);
        this.columns[1].set(finalSymbols[1]);
        this.columns[2].set(finalSymbols[2]);
        this.result.set({ effect, label });

        setTimeout(() => {
          this.answered.emit({
            correct: true,
            answer: label,
            bonus: JSON.stringify({ effect, finalSymbols }),
          });
        }, 2000);
      }
    }, 200);
  }

  ngOnDestroy(): void {
    if (this.spinInterval) clearInterval(this.spinInterval);
  }
}
