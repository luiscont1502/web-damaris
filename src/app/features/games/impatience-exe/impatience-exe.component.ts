import { Component, OnDestroy, inject, output, signal } from '@angular/core';
import { GameButtonComponent } from '../../../shared/components/game-button.component';
import { GameService } from '../../../core/services/game.service';

@Component({ selector: 'app-impatience-exe', standalone: true, imports: [GameButtonComponent], template: `
  <section class="game-screen chaos-screen">
    <div class="game-layout">
      <aside class="game-side-card">
        <div>
          <div class="game-pill">MUNDO 5 / 7 · FASE {{ phase() + 1 }} / 4</div>
          <div class="game-kicker">CAOS · PACIENCIA · RISAS</div>
          <h1 class="game-title">IMPACIENCIA<span>.EXE</span></h1>
          <div class="locked-chip">NO CONFÍES EN LA INTERFAZ</div>
          <p class="game-copy">Este juego intenta provocar a Damaris. Todo es parte de la fiesta.</p>
        </div>
        <div class="round-dots">@for (i of phases; track $index) { <div [class.dot-done]="$index < phase()"></div> }</div>
      </aside>

      <main class="game-main-card">
      @if (phase() === 0) {
        <div class="instruction-box">Instrucción: espera hasta que el contador llegue a 3 y recién ahí toca el botón.</div>
        <div class="question-board">NO PRESIONES EL BOTÓN HASTA QUE EL CONTADOR LLEGUE A 3</div>
        <div class="timer-bubble">{{ timer() }}</div>
        <app-game-button label="NO PRESIONAR" variant="glass" (clicked)="pressWait()"></app-game-button>
        <div class="status-message">{{ message() }}</div>
      } @else if (phase() === 1) {
        <div class="instruction-box">Instrucción: toca el botón que se escapa hasta pasar la fase.</div>
        <div class="tap-arena"><button class="escape-button" [style.left.%]="buttonX()" [style.top.%]="buttonY()" (click)="escapeButton()">TÓCAME</button><div class="arena-message">{{ message() }}</div></div>
      } @else if (phase() === 2) {
        <div class="instruction-box">Instrucción: toca la cucaracha para continuar.</div>
        <div class="tap-arena"><button class="roach-button" [style.left.%]="roachX()" [style.top.%]="roachY()" (click)="catchRoach()">🪳</button><div class="arena-message">CUCARACHA DETECTADA</div></div>
      } @else if (phase() === 3) {
        <div class="instruction-box">Instrucción: sobreviviste al caos; toca el botón para terminar.</div>
        <div class="jaaaa-board"><div><p>{{ message() }}</p><strong>JAAAA</strong></div>@for (j of jaaas; track $index) { <span [style.left.%]="j.x" [style.top.%]="j.y">JAAAA</span> }</div>
        <app-game-button label="SOBREVIVÍ ✓" variant="mixed" [glow]="true" (clicked)="finish()"></app-game-button>
      }
      </main>
    </div>
  </section>` })
export class ImpatienceExeComponent implements OnDestroy {
  private game = inject(GameService); completed = output<void>(); phase = signal(0); timer = signal(10); message = signal(''); buttonX = signal(35); buttonY = signal(45); roachX = signal(20); roachY = signal(30); impatient = false; escapes = 0; phases = Array.from({ length: 4 }); jaaas = Array.from({length: 14}, () => ({ x: Math.random()*85, y: Math.random()*85 })); private interval: ReturnType<typeof setInterval>;
  private nextTimer?: ReturnType<typeof setTimeout>;
  private transitioning = false;
  constructor() { this.interval = setInterval(() => { if (this.phase() === 0 && this.timer() > 3) this.timer.update(v => v - 1); if (this.phase() === 0 && this.timer() === 3) this.message.set('Damaris sí esperó... increíble.'); if (this.phase() === 2) { this.roachX.set(Math.random()*78); this.roachY.set(Math.random()*78); } }, 1000); }
  pressWait(): void { if (this.timer() > 3) { this.impatient = true; this.message.set('IMPACIENCIA DETECTADA 😂'); } else this.next('Nivel de paciencia: crítico.'); }
  escapeButton(): void { this.escapes++; if (this.escapes < 4) { this.buttonX.set(Math.random()*65); this.buttonY.set(Math.random()*70); this.message.set('Paciencia bajo ataque.'); } else this.next('Cargando fase cucaracha...'); }
  catchRoach(): void { this.next('Cucaracha derrotada ✓ miedo todavía sospechoso.'); }
  next(msg: string): void { if (this.transitioning || this.phase() >= this.phases.length - 1) return; this.transitioning = true; this.message.set(msg); this.nextTimer = setTimeout(() => { this.phase.update(v => Math.min(v + 1, this.phases.length - 1)); this.transitioning = false; if (this.phase() === 3) this.message.set('Patrón de humor detectado'); }, 900); }
  finish(): void { clearInterval(this.interval); this.game.completeWorld(5, { impatienceDetected: this.impatient }); this.completed.emit(); }
  ngOnDestroy(): void { clearInterval(this.interval); if (this.nextTimer) clearTimeout(this.nextTimer); }
}
