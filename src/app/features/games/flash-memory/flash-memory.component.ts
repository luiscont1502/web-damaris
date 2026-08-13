import { Component, inject, signal, output } from '@angular/core';
import { GameButtonComponent } from '../../../shared/components/game-button.component';
import { GameService } from '../../../core/services/game.service';

@Component({
  selector: 'app-flash-memory',
  standalone: true,
  imports: [GameButtonComponent],
  template: `
    <section class="game-screen memory-screen">
      <div class="game-layout">
        <aside class="game-side-card">
          <div>
            <div class="game-pill">MUNDO 2 / 7 · RONDA {{ round() + 1 }} / {{ rounds.length }}</div>
            <div class="game-kicker">PRUEBA DE MEMORIA VISUAL</div>
            <h1 class="game-title">MEMORIA <span>FLASH</span></h1>
            <div class="locked-chip">JUGADORA: DAMARIS</div>
            <p class="game-copy">Observa pocos elementos. Tendrás más tiempo y la pregunta irá directo al detalle importante.</p>
          </div>
          <div class="round-dots">
            @for (r of rounds; track $index) { <div [class.dot-done]="$index < round() || done()"></div> }
          </div>
        </aside>

        <main class="game-main-card">
          <div class="game-round-header">
            <div>
              <div class="round-label">MEMORIZA TODO</div>
              <p>{{ showScene() ? 'Mira con calma. La escena se ocultará después.' : 'Ahora responde sin mirar.' }}</p>
            </div>
            <div class="round-icon">👀</div>
          </div>

        @if (showScene()) {
          <div class="instruction-box">Instrucción: memoriza los íconos antes de que desaparezcan.</div>
          <div class="scene-board">
            @if (round() === 1) {
              <div class="position-grid">
                @for (item of rounds[round()].scene; track item.label) {
                  <div [class.top-right-cell]="item.pos === 'top-right'">{{ item.icon }}</div>
                }
              </div>
            } @else {
              <div class="memory-icons">
                @for (item of rounds[round()].scene; track item.label) { <span>{{ item.icon }}</span> }
              </div>
            }
          </div>
        } @else if (!done()) {
          <div>
            <div class="instruction-box">Instrucción: responde qué viste en la escena anterior.</div>
            <div class="question-board">{{ rounds[round()].question }}</div>
            <div class="answer-grid">
              @for (option of rounds[round()].options; track option) {
                <button class="answer-button" (click)="answer(option)">{{ option }}</button>
              }
            </div>
          </div>
        } @else {
          <div class="complete-box animate-scale-in">
            <strong>PRUEBA DE MEMORIA SUPERADA ✓</strong>
            <app-game-button label="CONTINUAR" variant="mixed" [glow]="true" (clicked)="finish()"></app-game-button>
          </div>
        }
        </main>
      </div>
    </section>
  `,
})
export class FlashMemoryComponent {
  private game = inject(GameService);
  completed = output<void>();
  round = signal(0);
  showScene = signal(true);
  done = signal(false);
  correct = 0;

  rounds = [
    { scene: icons('🐕 ☕ 🌸'), question: '¿Qué animal apareció?', options: ['🐈 Gato', '🐕 Perro', '🐦 Pájaro', '🦋 Mariposa'], answer: '🐕 Perro' },
    { scene: [{ icon: '🎂', label: 'cake' }, { icon: '🍹', label: 'drink', pos: 'top-right' }, { icon: '☕', label: 'coffee' }], question: '¿Qué estaba arriba a la derecha?', options: ['🎂 Pastel', '🍹 Bebida', '☕ Café', '🌸 Flor'], answer: '🍹 Bebida' },
    { scene: icons('🐕 ✈️ 👑'), question: '¿Qué símbolo de viaje apareció?', options: ['🚗 Auto', '✈️ Avión', '🚲 Bicicleta', '🚢 Barco'], answer: '✈️ Avión' },
  ];

  constructor() { this.scheduleHide(); }

  scheduleHide(): void { setTimeout(() => this.showScene.set(false), 6500); }

  answer(option: string): void {
    if (option === this.rounds[this.round()].answer) { this.correct++; this.game.addCorrectAnswer(20); }
    else this.game.addWrongAnswer();
    if (this.round() === this.rounds.length - 1) this.done.set(true);
    else { this.round.update(v => v + 1); this.showScene.set(true); this.scheduleHide(); }
  }

  finish(): void {
    this.game.completeWorld(2, { memoryScore: Math.round((this.correct / this.rounds.length) * 100) });
    this.completed.emit();
  }
}

function icons(value: string): { icon: string; label: string }[] {
  return value.split(' ').map(icon => ({ icon, label: icon }));
}
