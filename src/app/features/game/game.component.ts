import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { GameService } from '../../core/services/game.service';
import { GameHudComponent } from '../../shared/components/game-hud.component';
import { Code28Component } from '../games/code-28/code-28.component';
import { FlashMemoryComponent } from '../games/flash-memory/flash-memory.component';
import { DamarisUniverseComponent } from '../games/damaris-universe/damaris-universe.component';
import { BeatTheClockComponent } from '../games/beat-the-clock/beat-the-clock.component';
import { ImpatienceExeComponent } from '../games/impatience-exe/impatience-exe.component';
import { Roulette28Component } from '../games/roulette-28/roulette-28.component';
import { FinalVerificationComponent } from '../games/final-verification/final-verification.component';

@Component({
  selector: 'app-game',
  standalone: true,
  imports: [GameHudComponent, Code28Component, FlashMemoryComponent, DamarisUniverseComponent, BeatTheClockComponent, ImpatienceExeComponent, Roulette28Component, FinalVerificationComponent],
  templateUrl: './game.component.html',
  styleUrls: ['./game.component.css'],
})
export class GameComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  gameService = inject(GameService);
  worldId = signal(1);

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const id = Math.max(1, Math.min(7, Number(params['worldId'] || params['challengeId'] || 1)));
      this.worldId.set(id);
      this.gameService.setWorld(id);
    });
  }

  onWorldCompleted(): void {
    if (this.worldId() >= 7) this.router.navigate(['/results']);
    else this.router.navigate(['/world-complete', this.worldId()]);
  }
}
