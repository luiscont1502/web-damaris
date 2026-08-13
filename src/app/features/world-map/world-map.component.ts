import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { GameService } from '../../core/services/game.service';
import { WORLDS } from '../../data/worlds.data';
import { World } from '../../core/models';

@Component({
  selector: 'app-world-map',
  standalone: true,
  templateUrl: './world-map.component.html',
  styleUrls: ['./world-map.component.css'],
})
export class WorldMapComponent {
  private router = inject(Router);
  gameService = inject(GameService);
  worlds = WORLDS;
  easterEggTap = signal(0);
  easterEggMessage = signal('');
  showResetConfirm = signal(false);

  isUnlocked(world: World): boolean {
    return this.gameService.isWorldUnlocked(world.id);
  }

  getStatusLabel(world: World): string {
    if (this.gameService.completedWorlds().includes(world.id)) {
      return '✓ COMPLETED';
    }
    if (this.isUnlocked(world)) return 'AVAILABLE';
    return 'LOCKED';
  }

  selectWorld(world: World): void {
    if (!this.isUnlocked(world)) {
      this.easterEggTap.update(v => v + 1);
      if (this.easterEggTap() >= 3) {
        this.easterEggMessage.set('Competitive mode detected. Still locked, Damaris.');
      }
      return;
    }
    this.gameService.setWorld(world.id);
    this.router.navigate(['/game', world.id]);
  }

  goToResults(): void {
    if (this.gameService.gameCompleted()) {
      this.router.navigate(['/results']);
    }
  }

  resetConfirm(): void {
    if (this.showResetConfirm()) {
      this.gameService.resetGame();
      this.router.navigate(['/']);
    } else {
      this.showResetConfirm.set(true);
      setTimeout(() => this.showResetConfirm.set(false), 3000);
    }
  }
}
