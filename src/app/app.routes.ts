import { Routes } from '@angular/router';
import { GameStartedGuard, ResultsGuard } from './core/guards/game.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/intro/intro.component').then(m => m.IntroComponent),
  },
  {
    path: 'profile',
    loadComponent: () => import('./features/player-profile/player-profile.component').then(m => m.PlayerProfileComponent),
  },
  {
    path: 'worlds',
    loadComponent: () => import('./features/world-map/world-map.component').then(m => m.WorldMapComponent),
    canActivate: [GameStartedGuard],
  },
  {
    path: 'game/:worldId',
    loadComponent: () => import('./features/game/game.component').then(m => m.GameComponent),
    canActivate: [GameStartedGuard],
  },
  {
    path: 'world-complete/:worldId',
    loadComponent: () => import('./features/world-complete/world-complete.component').then(m => m.WorldCompleteComponent),
    canActivate: [GameStartedGuard],
  },
  {
    path: 'results',
    loadComponent: () => import('./features/results/results.component').then(m => m.ResultsComponent),
    canActivate: [ResultsGuard],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
