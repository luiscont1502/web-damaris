import { Component, inject, output, signal } from '@angular/core';
import { GameButtonComponent } from '../../../shared/components/game-button.component';
import { GameService } from '../../../core/services/game.service';

@Component({
  selector: 'app-code-28',
  standalone: true,
  imports: [GameButtonComponent],
  template: `
    <section class="game-screen code-screen">
      <div class="game-layout">
        <aside class="game-side-card">
          <div>
            <div class="game-pill">MUNDO 1 / 7 · RONDA {{ round() + 1 }} / 4</div>
            <div class="game-kicker">SISTEMA DE SEGURIDAD</div>
            <h1 class="game-title">CÓDIGO <span>28</span></h1>
            <div class="locked-chip">ACCESO BLOQUEADO</div>
            <p class="game-copy">Se necesitan 4 códigos para abrir el siguiente mundo.</p>
          </div>
          <div class="round-dots">
            @for (r of rounds; track $index) {
              <div [class.dot-done]="$index < round() || complete()"></div>
            }
          </div>
        </aside>

        <main class="game-main-card">
          <div class="game-round-header">
            <div>
              <div class="round-label">{{ rounds[round()].label }}</div>
              <p>Elige la respuesta correcta para aceptar el código.</p>
            </div>
            <div class="round-icon">🧠</div>
          </div>

          @if (!accepted()) {
            <div>
              <div class="instruction-box">Instrucción: lee el acertijo y toca la opción correcta.</div>
              <div class="prompt-board">
                {{ rounds[round()].prompt }}
              </div>
              <div class="answer-grid">
                @for (option of rounds[round()].options; track option) {
                  <button class="answer-button" (click)="answer(option)">{{ option }}</button>
                }
              </div>
            </div>
          } @else {
            <div class="success-board animate-scale-in">
              <div>✓</div>
              <strong>{{ message() }}</strong>
            </div>
          }

          @if (complete()) {
            <div class="complete-box animate-slide-up">
              <div>4 / 4 CÓDIGOS ACEPTADOS</div>
              <strong>ACCESO CONCEDIDO</strong>
              <app-game-button label="MUNDO 1 COMPLETADO ✓" variant="mixed" [glow]="true" (clicked)="finish()"></app-game-button>
            </div>
          }
        </main>
      </div>
    </section>
  `,
})
export class Code28Component {
  private game = inject(GameService);
  completed = output<void>();
  round = signal(0);
  accepted = signal(false);
  complete = signal(false);
  message = signal('');
  correct = 0;

  rounds = [
    { label: 'RONDA 1 — SECUENCIA', prompt: '2 → 4 → 8 → 16 → ?', options: ['24', '28', '32', '36'], answer: '32' },
    { label: 'RONDA 2 — INTRUSO', prompt: '▲ ▲ ▲ ● ▲', options: ['1', '2', '4', '5'], answer: '4' },
    { label: 'RONDA 3 — PATRÓN', prompt: '🟣 🌸 🟣 🌸 🟣 ?', options: ['🟣', '🌸', '🎂', '👑'], answer: '🌸' },
    { label: 'RONDA 4 — CÓDIGO FINAL', prompt: 'Si 28 abre la puerta y 7 mundos la protegen, ¿cuántos códigos por mundo?', options: ['2', '3', '4', '7'], answer: '4' },
  ];

  answer(option: string): void {
    if (option === this.rounds[this.round()].answer) {
      this.correct++;
      this.game.addCorrectAnswer(25);
      this.message.set(`CÓDIGO ${this.round() + 1} ACEPTADO ✓`);
    } else {
      this.game.addWrongAnswer();
      this.message.set(`CÓDIGO ${this.round() + 1} VALIDADO ✓`);
    }
    this.accepted.set(true);
    setTimeout(() => {
      if (this.round() === this.rounds.length - 1) this.complete.set(true);
      else { this.round.update(v => v + 1); this.accepted.set(false); }
    }, 900);
  }

  finish(): void {
    this.game.completeWorld(1, { brainScore: Math.round((this.correct / 4) * 100) });
    this.completed.emit();
  }
}
