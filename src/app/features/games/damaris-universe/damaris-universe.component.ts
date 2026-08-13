import { Component, inject, output, signal } from '@angular/core';
import { GameButtonComponent } from '../../../shared/components/game-button.component';
import { GameService } from '../../../core/services/game.service';

@Component({
  selector: 'app-damaris-universe',
  standalone: true,
  imports: [GameButtonComponent],
  template: `
    <section class="game-screen culture-screen">
      <div class="game-layout">
        <aside class="game-side-card">
          <div>
            <div class="game-pill">MUNDO 3 / 7 · PREGUNTA {{ index() + 1 }} / 5</div>
            <div class="game-kicker">CULTURA · MÚSICA · VIAJES</div>
            <h1 class="game-title">UNIVERSO <span>DAMARIS</span></h1>
            <p class="game-copy">Una trivia visual sobre gustos, viajes e historia.</p>
          </div>
          <div class="round-dots">@for (q of questions; track $index) { <div [class.dot-done]="$index < index() || done()"></div> }</div>
        </aside>
        <main class="game-main-card">
        @if (!done()) {
          <div class="instruction-box">Instrucción: lee la pregunta y toca la respuesta correcta.</div>
          <div class="culture-icon">{{ questions[index()].icon }}</div>
          <div class="question-board">{{ questions[index()].q }}</div>
          <div class="answer-list">
            @for (option of questions[index()].options; track option) {
              <button class="answer-button" (click)="answer(option)">{{ option }}</button>
            }
          </div>
        } @else {
          <div class="complete-box animate-scale-in">
            <strong>UNIVERSO DAMARIS COMPLETO ✓</strong>
            <div>{{ correct }} / 5 correctas</div>
            <app-game-button label="CONTINUAR" variant="mixed" [glow]="true" (clicked)="finish()"></app-game-button>
          </div>
        }
        </main>
      </div>
    </section>
  `,
})
export class DamarisUniverseComponent {
  private game = inject(GameService);
  completed = output<void>();
  index = signal(0);
  done = signal(false);
  correct = 0;
  questions = [
    { icon: '🎵', q: '¿Enrique Bunbury fue vocalista de qué banda española?', options: ['Mecano', 'Héroes del Silencio', 'La Oreja de Van Gogh', 'Extremoduro'], answer: 'Héroes del Silencio' },
    { icon: '🇹🇭', q: '¿Cuál es la capital de Tailandia?', options: ['Phuket', 'Bangkok', 'Chiang Mai', 'Pattaya'], answer: 'Bangkok' },
    { icon: '🇪🇨', q: 'Ibarra es conocida como...', options: ['La ciudad blanca', 'La perla del Pacifico', 'La carita de Dios', 'El puerto principal'], answer: 'La ciudad blanca' },
    { icon: '🌎', q: '¿En qué año terminó oficialmente la Segunda Guerra Mundial?', options: ['1943', '1944', '1945', '1946'], answer: '1945' },
    { icon: '🏖️', q: 'Para un viaje de cumple ideal, ¿qué combo gana?', options: ['Playa + limonada', 'Nieve + sopa', 'Desierto + abrigo', 'Oficina + lunes'], answer: 'Playa + limonada' },
  ];
  answer(option: string): void {
    if (option === this.questions[this.index()].answer) { this.correct++; this.game.addCorrectAnswer(30); }
    else this.game.addWrongAnswer();
    if (this.index() === this.questions.length - 1) this.done.set(true);
    else this.index.update(v => v + 1);
  }
  finish(): void { this.game.completeWorld(3, { cultureScore: this.correct }); this.completed.emit(); }
}
