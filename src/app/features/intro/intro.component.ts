import { Component, signal, inject, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { GameService } from '../../core/services/game.service';
import { GameButtonComponent } from '../../shared/components/game-button.component';

@Component({
  selector: 'app-intro',
  standalone: true,
  imports: [GameButtonComponent],
  templateUrl: './intro.component.html',
  styleUrls: ['./intro.component.css'],
})
export class IntroComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  gameService = inject(GameService);

  phase = signal<number>(0);
  glitchActive = signal<boolean>(false);
  showButton = signal<boolean>(false);
  showContinue = signal<boolean>(false);
  private timers: ReturnType<typeof setTimeout>[] = [];

  ngOnInit(): void {
    if (this.gameService.hasSavedGame()) {
      this.showContinue.set(true);
    }
    this.startSequence();
  }

  startSequence(): void {
    const seq = [1500, 2200, 3000, 3500, 4200, 5000, 5500, 6000, 6500, 7500];
    seq.forEach((delay, i) => {
      const t = setTimeout(() => {
        this.phase.set(i + 1);
        if (i + 1 >= 10) {
          this.glitchActive.set(true);
          setTimeout(() => this.glitchActive.set(false), 400);
          setTimeout(() => this.showButton.set(true), 600);
        }
      }, delay);
      this.timers.push(t);
    });
  }

  acceptChallenge(): void {
    this.gameService.startNewGame();
    this.router.navigate(['/profile']);
  }

  continueGame(): void {
    this.gameService.continueGame();
    this.router.navigate(['/worlds']);
  }

  ngOnDestroy(): void { this.timers.forEach(t => clearTimeout(t)); }

  phases = [
    'INICIANDO...',
    'BUSCANDO JUGADORA...',
    'IDENTIDAD ENCONTRADA.',
    '',
    'JUGADORA: DAMARIS',
    '',
    'NIVEL ACTUAL: 27',
    '',
    '7 JUEGOS DETECTADOS',
    '',
    'NIVEL 28',
  ];
}
