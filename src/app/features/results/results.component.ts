import { Component, inject, signal, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { GameService } from '../../core/services/game.service';
import { AudioService } from '../../core/services/audio.service';
import { GameMessageService } from '../../core/services/game-message.service';
import { ConfettiComponent } from '../../shared/components/confetti.component';
import { GameButtonComponent } from '../../shared/components/game-button.component';

@Component({
  selector: 'app-results',
  standalone: true,
  imports: [ConfettiComponent, GameButtonComponent],
  templateUrl: './results.component.html',
  styleUrls: ['./results.component.css'],
})
export class ResultsComponent implements OnInit {
  private router = inject(Router);
  gameService = inject(GameService);
  private audio = inject(AudioService);
  private messages = inject(GameMessageService);

  phase = signal<'loading' | 'stats' | 'message' | 'final'>('loading');
  accuracy = signal(0);
  avgTime = signal(0);

  ngOnInit(): void {
    this.audio.play('victory');
    this.messages.getMessage('victory');
    
    setTimeout(() => this.phase.set('stats'), 1500);
    setTimeout(() => this.phase.set('message'), 4000);
    setTimeout(() => this.phase.set('final'), 6500);
  }

  formatTime(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  goToWorlds(): void {
    this.router.navigate(['/worlds']);
  }

  playAgain(): void {
    this.gameService.resetGame();
    this.router.navigate(['/profile']);
  }
}
