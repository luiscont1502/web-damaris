import { Component, inject, output, signal } from '@angular/core';
import { GameButtonComponent } from '../../../shared/components/game-button.component';
import { GameService } from '../../../core/services/game.service';

@Component({
  selector: 'app-beat-the-clock',
  standalone: true,
  imports: [GameButtonComponent],
  template: `
    <section class="game-screen speed-screen">
      <div class="game-layout">
        <aside class="game-side-card">
          <div>
            <div class="game-pill">MUNDO 4 / 7 · OBJETIVO {{ hits() + 1 }} / 10</div>
            <div class="game-kicker">PRUEBA DE REFLEJOS</div>
            <h1 class="game-title">CONTRA EL <span>RELOJ</span></h1>
            <p class="game-copy">Toca el objetivo cuando aparezca. Cada toque cuenta.</p>
          </div>
          <div class="round-dots speed-dots">@for (i of targets; track $index) { <div [class.dot-done]="$index < hits()"></div> }</div>
        </aside>
        <main class="game-main-card">
          @if (!started()) {
            <div class="instruction-box">Instrucción: inicia la prueba y toca el punto cada vez que aparezca.</div>
            <div class="question-board">OBJETIVO: GANARLE AL SISTEMA</div>
            <app-game-button label="INICIAR PRUEBA" variant="mixed" [glow]="true" (clicked)="start()"></app-game-button>
          } @else if (!done()) {
            <div class="instruction-box">Instrucción: toca el punto morado lo más rápido posible.</div>
            <div class="tap-arena" (click)="miss()">
              <button class="tap-target"
                [style.left.%]="x()" [style.top.%]="y()" (click)="hit($event)">●</button>
              <div class="arena-message">{{ message() }}</div>
            </div>
          } @else {
            <div class="complete-box animate-scale-in">
              <strong>PRUEBA COMPLETA ✓</strong>
              <div class="result-grid">
                <article><span>PROMEDIO</span><b>{{ avg() }}s</b></article>
                <article><span>MEJOR</span><b>{{ best() }}s</b></article>
              </div>
              <app-game-button label="CONTINUAR" variant="mixed" [glow]="true" (clicked)="finish()"></app-game-button>
            </div>
          }
        </main>
      </div>
    </section>
  `,
})
export class BeatTheClockComponent {
  private game = inject(GameService);
  completed = output<void>();
  started = signal(false); done = signal(false); hits = signal(0); x = signal(40); y = signal(40); message = signal('¡MÁS RÁPIDO!'); avg = signal('0.000'); best = signal('0.000');
  targets = Array.from({ length: 10 });
  times: number[] = []; misses = 0; shownAt = 0;
  start(): void { this.started.set(true); this.place(); }
  place(): void { this.x.set(8 + Math.random() * 72); this.y.set(8 + Math.random() * 72); this.shownAt = performance.now(); this.message.set(['¡MÁS RÁPIDO!', '¡VAMOS DAMARIS!', 'MUY LENTO 😏', 'AICA YA LO HABRÍA ATRAPADO.'][this.hits() % 4]); }
  hit(event: Event): void { event.stopPropagation(); this.times.push((performance.now() - this.shownAt) / 1000); this.hits.update(v => v + 1); if (this.hits() >= 10) this.finishRound(); else this.place(); }
  miss(): void { this.misses++; }
  finishRound(): void { const avg = this.times.reduce((a,b)=>a+b,0) / this.times.length; const best = Math.min(...this.times); this.avg.set(avg.toFixed(3)); this.best.set(best.toFixed(3)); this.done.set(true); }
  finish(): void { this.game.completeWorld(4, { averageReactionTime: Number(this.avg()), bestReactionTime: Number(this.best()), reactionMisses: this.misses }); this.completed.emit(); }
}
