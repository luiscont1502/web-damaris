import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { GameService } from '../../core/services/game.service';
import { WORLDS } from '../../data/worlds.data';
import { GameButtonComponent } from '../../shared/components/game-button.component';

@Component({
  selector: 'app-world-complete',
  standalone: true,
  imports: [GameButtonComponent],
  template: `
    <div class="world-complete-screen birthday-screen">
      <div class="level-sparkles" aria-hidden="true">
        <span></span><span></span><span></span><span></span><span></span><span></span>
      </div>
      <div class="complete-card party-card animate-scale-in">
        <div class="complete-emoji">{{ worldEmoji() }}</div>
        <div class="complete-status">MUNDO {{ worldId() }} COMPLETADO ✓</div>
        <h1>{{ worldName() }}</h1>
        <p>{{ worldCategory() }}</p>

        <div class="complete-stats glass">
          <div><span>PUNTOS</span><strong>{{ gameService.score() }}</strong></div>
          <div><span>VIDAS</span><strong>{{ '❤'.repeat(gameService.lives()) }}</strong></div>
          <div><span>SIGUIENTE</span><strong>{{ nextWorldName() || 'NIVEL 28 DESBLOQUEADO' }}</strong></div>
        </div>

        <app-game-button [label]="nextWorldName() ? 'CONTINUAR A ' + nextWorldName() : 'VER RESULTADOS FINALES'" variant="mixed" [glow]="true" (clicked)="continue()"></app-game-button>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }

    .world-complete-screen {
      min-height: 100dvh;
      display: grid;
      place-items: center;
      padding: 1.25rem;
    }

    .complete-card {
      position: relative;
      width: min(520px, 100%);
      padding: clamp(1.35rem, 5vw, 2.4rem);
      border-radius: 2rem;
      text-align: center;
    }

    .level-sparkles {
      position: absolute;
      inset: 0;
      z-index: 1;
      pointer-events: none;
      overflow: hidden;
    }

    .level-sparkles span {
      position: absolute;
      width: 8px;
      height: 8px;
      border-radius: 999px;
      background: #fff7a8;
      box-shadow: 0 0 10px #fff7a8, 0 0 22px #ffcf4a;
      animation: levelSparkle 1.7s ease-in-out infinite;
    }

    .level-sparkles span:nth-child(1) { left: 14%; top: 18%; animation-delay: 0s; }
    .level-sparkles span:nth-child(2) { left: 28%; top: 74%; animation-delay: 0.3s; }
    .level-sparkles span:nth-child(3) { left: 46%; top: 12%; animation-delay: 0.6s; }
    .level-sparkles span:nth-child(4) { left: 68%; top: 78%; animation-delay: 0.9s; }
    .level-sparkles span:nth-child(5) { left: 82%; top: 20%; animation-delay: 1.2s; }
    .level-sparkles span:nth-child(6) { left: 58%; top: 42%; animation-delay: 0.45s; }

    .complete-emoji {
      width: 92px;
      height: 92px;
      display: grid;
      place-items: center;
      margin: 0 auto 1rem;
      border-radius: 28px;
      background: linear-gradient(135deg, #7c3cff, #f15bdd, #ffcf4a);
      color: #fff;
      font-size: 3.4rem;
      box-shadow: 0 10px 0 rgba(78, 39, 177, 0.2);
    }

    .complete-status {
      color: #17a66a;
      font-size: clamp(1rem, 4vw, 1.25rem);
      font-weight: 950;
      letter-spacing: 0.03em;
    }

    h1 {
      margin: 0.45rem 0 0;
      color: #35186f;
      font-size: clamp(2.2rem, 9vw, 4rem);
      font-weight: 950;
      line-height: 0.95;
      letter-spacing: -0.05em;
      text-shadow: 0 4px 0 rgba(124, 60, 255, 0.13);
    }

    p {
      margin: 0.7rem 0 1.2rem;
      color: rgba(53, 24, 111, 0.62);
      font-weight: 950;
      letter-spacing: 0.16em;
    }

    .complete-stats {
      display: grid;
      gap: 0.7rem;
      margin-bottom: 1.35rem;
      padding: 1.1rem;
      border-radius: 1.35rem;
      text-align: left;
    }

    .complete-stats div {
      display: flex;
      justify-content: space-between;
      gap: 1rem;
      align-items: center;
    }

    .complete-stats span {
      color: rgba(53, 24, 111, 0.58);
      font-weight: 900;
    }

    .complete-stats strong {
      color: #35186f;
      font-weight: 950;
      text-align: right;
    }

    .complete-stats div:last-child strong {
      color: #ff8a00;
    }

    @media (max-width: 480px) {
      .world-complete-screen {
        align-items: start;
        padding: 0.75rem;
      }

      .complete-card {
        border-radius: 1.4rem;
        padding: 1rem;
      }

      .complete-emoji {
        width: 68px;
        height: 68px;
        border-radius: 20px;
        font-size: 2.4rem;
      }

      .complete-status {
        font-size: 0.9rem;
      }

      h1 {
        font-size: clamp(1.8rem, 10vw, 2.7rem);
      }

      p {
        margin-bottom: 0.9rem;
      }

      .complete-stats {
        border-radius: 1rem;
        padding: 0.85rem;
      }
    }

    @keyframes levelSparkle {
      0%, 100% { opacity: 0.2; transform: scale(0.55); }
      50% { opacity: 1; transform: scale(1.45); }
    }
  `],
})
export class WorldCompleteComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  gameService = inject(GameService);
  worldId = signal(1);
  worldEmoji = signal('');
  worldName = signal('');
  worldCategory = signal('');
  nextWorldName = signal('');

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const id = Number(params['worldId']);
      const world = WORLDS.find(w => w.id === id);
      const next = WORLDS.find(w => w.id === id + 1);
      this.worldId.set(id);
      this.worldEmoji.set(world?.emoji || '🎂');
      this.worldName.set(world?.gameTitle || 'MUNDO COMPLETADO');
      this.worldCategory.set(world?.category || '');
      this.nextWorldName.set(next?.gameTitle || '');
    });
  }

  continue(): void {
    const next = this.worldId() + 1;
    if (next <= 7) this.router.navigate(['/game', next]);
    else this.router.navigate(['/results']);
  }
}
