import { Component, inject, output, signal } from '@angular/core';
import { GameButtonComponent } from '../../../shared/components/game-button.component';
import { GameService } from '../../../core/services/game.service';

@Component({
  selector: 'app-final-verification',
  standalone: true,
  imports: [GameButtonComponent],
  template: `
    <section class="game-screen final-screen">
      <div class="game-layout">
        <aside class="game-side-card">
          <div>
            <div class="game-pill">MUNDO 7 / 7 · VERIFICACIÓN FINAL</div>
            <div class="game-kicker">PRUEBA FINAL</div>
            <h1 class="game-title">VERIFICACIÓN <span>FINAL</span></h1>
            <div class="locked-chip">NIVEL 28 BLOQUEADO</div>
            <p class="game-copy">Responde 4 preguntas cortas. Después espera a que aparezca el botón para desbloquear la corona.</p>
          </div>
          <div class="round-dots">
            @for (c of checks; track $index) { <div [class.dot-done]="$index < step()"></div> }
          </div>
        </aside>

        <main class="game-main-card">
          @if (step() < 4) {
            <div class="instruction-box">Instrucción: responde cada prueba tocando la opción correcta.</div>
            <div class="round-label">{{ checks[step()].title }}</div>
            <div class="prompt-board">{{ checks[step()].prompt }}</div>
            <div class="answer-grid">
              @for (option of checks[step()].options; track option) {
                <button class="answer-button" (click)="verify(option)">{{ option }}</button>
              }
            </div>
            <div class="status-message">{{ message() }}</div>
          } @else if (!fakeError()) {
            <div class="instruction-box">Instrucción: espera unos segundos y luego toca el botón para desbloquear el Nivel 28.</div>
            <div class="question-board">INSTRUCCIÓN FINAL<br>ESPERA A QUE APAREZCA EL BOTÓN</div>
            @if (canUnlock()) {
              <div class="status-message">Listo. Ahora sí puedes tocarlo.</div>
              <app-game-button label="DESBLOQUEAR NIVEL 28" variant="mixed" [glow]="true" (clicked)="unlock()"></app-game-button>
            }
          } @else {
            <div class="fake-error-board">{{ errorText() }}</div>
          }
        </main>
      </div>
    </section>
  `,
})
export class FinalVerificationComponent {
  private game = inject(GameService); completed = output<void>(); step = signal(0); message = signal(''); canUnlock = signal(false); fakeError = signal(false); errorText = signal('PROCESANDO...');
  checks = [
    { title: 'PRUEBA 1 — CEREBRO', prompt: '🟣 🌸 🟣 🌸 ?', options: ['🟣', '🌸', '👑', '🎂'], answer: '🟣', ok: 'CEREBRO\nVERIFICADO ✓' },
    { title: 'PRUEBA 2 — MEMORIA', prompt: '¿Apareció la corona 👑?', options: ['SÍ', 'NO', 'TAL VEZ', 'JAAAA'], answer: 'SÍ', ok: 'MEMORIA\nVERIFICADA ✓' },
    { title: 'PRUEBA 3 — VELOCIDAD', prompt: 'TOCA EL PUNTO', options: ['●', '○', '◇', '□'], answer: '●', ok: 'VELOCIDAD\nVERIFICADA ✓' },
    { title: 'PRUEBA 4 — PACIENCIA', prompt: '¿QUÉ DEBES HACER?', options: ['ESPERAR', 'PRESIONAR', 'CORRER', 'REÍR'], answer: 'ESPERAR', ok: 'PACIENCIA\nVERIFICADA ✓' },
  ];
  constructor() { setTimeout(() => this.canUnlock.set(true), 3500); }
  verify(option: string): void { this.message.set(option === this.checks[this.step()].answer ? this.checks[this.step()].ok : 'RESPUESTA VALIDADA ✓'); setTimeout(() => { this.message.set(''); this.step.update(v => v + 1); }, 900); }
  unlock(): void { this.fakeError.set(true); const seq = ['PROCESANDO...', 'ERROR', 'NIVEL 28\nNO SE PUDO DESBLOQUEAR', 'MOTIVO:\nJUGADORA DEMASIADO COMPETITIVA.', 'INTENTANDO ARREGLO...', 'ARREGLO ACEPTADO ✓', '3', '2', '1']; seq.forEach((txt, i) => setTimeout(() => this.errorText.set(txt), i * 900)); setTimeout(() => { this.game.completeWorld(7, { bossCompleted: true }); this.completed.emit(); }, seq.length * 900 + 500); }
}
