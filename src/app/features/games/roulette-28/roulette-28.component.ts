import { Component, inject, output, signal } from '@angular/core';
import { GameButtonComponent } from '../../../shared/components/game-button.component';
import { GameService } from '../../../core/services/game.service';

@Component({
  selector: 'app-roulette-28',
  standalone: true,
  imports: [GameButtonComponent],
  template: `
    <section class="game-screen roulette-screen">
      <div class="game-layout">
        <aside class="game-side-card">
          <div>
            <div class="game-pill">MUNDO 6 / 7 · GIRO {{ spins() + 1 }} / 4</div>
            <div class="game-kicker">SUERTE · PREMIOS · DRAMA</div>
            <h1 class="game-title">RULETA <span>28</span></h1>
            <p class="game-copy">Tienes 4 giros. Cada giro suma puntos, vidas o premios sorpresa. Al final se agregan tus puntos extra.</p>
          </div>
          <div class="round-dots">
            @for (i of spinSlots; track $index) { <div [class.dot-done]="$index < spins()"></div> }
          </div>
        </aside>

        <main class="game-main-card">
          <div class="instruction-box">Instrucción: toca GIRAR RULETA. Tienes 4 giros y al final se suman los puntos extra.</div>
          <div class="roulette-wrap">
            <div class="roulette-pointer">▼</div>
            <div class="roulette-wheel" [style.transform]="'rotate(' + rotation() + 'deg)'" [class.roulette-spinning]="spinning()">
              <div>🎰</div>
            </div>
          </div>
          <div class="result-board">{{ result() }}</div>
          @if (spins() < 4) {
            <app-game-button label="GIRAR RULETA" variant="mixed" [disabled]="spinning()" (clicked)="spin()"></app-game-button>
          } @else {
            <app-game-button label="CONTINUAR" variant="mixed" [glow]="true" (clicked)="finish()"></app-game-button>
          }
        </main>
      </div>
    </section>
  `,
})
export class Roulette28Component {
  private game = inject(GameService); completed = output<void>(); spins = signal(0); spinning = signal(false); rotation = signal(0); result = signal('Presiona GIRAR RULETA. Tienes 4 intentos.'); total = 0; spinSlots = Array.from({ length: 4 });
  outcomes = ['+100 PUNTOS', '+200 PUNTOS', '+300 PUNTOS', '+1 VIDA ❤️', 'DUPLICAR PUNTOS', 'JAAAA 😂', 'BONO AICA 🐕', 'PREMIO ENCEBOLLADO 🍜', 'SIN PREMIO 💀'];
  spin(): void { if (this.spinning()) return; this.spinning.set(true); this.rotation.update(v => v + 720 + Math.random()*360); setTimeout(() => { const forced = this.spins() === 1 ? 'PREMIO ENCEBOLLADO 🍜' : this.outcomes[Math.floor(Math.random()*this.outcomes.length)]; this.apply(forced); this.spins.update(v => v + 1); this.spinning.set(false); }, 2200); }
  apply(outcome: string): void { if (outcome.includes('100')) this.total += 100; if (outcome.includes('200')) this.total += 200; if (outcome.includes('300')) this.total += 300; if (outcome.includes('VIDA')) this.game.gainLife(); if (outcome.includes('DUPLICAR')) this.total *= 2; if (outcome.includes('AICA')) this.total += 150; if (outcome.includes('ENCEBOLLADO')) { this.total += 500; this.result.set('🍜🍜🍜\nPREMIO ENCEBOLLADO\n+500 PUNTOS\n🍜🍜🍜'); return; } if (outcome.includes('SIN PREMIO')) { this.result.set('Esta vez no cayó premio...\npero todavía quedan giros 🎉'); return; } this.result.set(outcome); }
  finish(): void { this.game.addScore(this.total); this.game.completeWorld(6, { roulettePoints: this.total }); this.completed.emit(); }
}
