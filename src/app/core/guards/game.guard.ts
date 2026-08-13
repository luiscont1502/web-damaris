import { Injectable, inject } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { GameService } from '../services/game.service';

@Injectable({ providedIn: 'root' })
export class GameGuard implements CanActivate {
  private gameService = inject(GameService);
  private router = inject(Router);

  canActivate(): boolean {
    return true;
  }
}

@Injectable({ providedIn: 'root' })
export class GameStartedGuard implements CanActivate {
  private gameService = inject(GameService);
  private router = inject(Router);

  canActivate(): boolean {
    if (this.gameService.gameStarted()) return true;
    this.router.navigate(['/']);
    return false;
  }
}

@Injectable({ providedIn: 'root' })
export class ResultsGuard implements CanActivate {
  private gameService = inject(GameService);
  private router = inject(Router);

  canActivate(): boolean {
    if (this.gameService.gameCompleted()) return true;
    this.router.navigate(['/worlds']);
    return false;
  }
}
