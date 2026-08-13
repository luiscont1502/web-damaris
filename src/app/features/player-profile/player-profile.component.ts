import { Component, inject, signal, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { GameService } from '../../core/services/game.service';
import { GameButtonComponent } from '../../shared/components/game-button.component';

interface ProfileStat {
  label: string;
  value: string;
  bar?: number;
}

@Component({
  selector: 'app-player-profile',
  standalone: true,
  imports: [GameButtonComponent],
  templateUrl: './player-profile.component.html',
  styleUrls: ['./player-profile.component.css'],
})
export class PlayerProfileComponent implements OnInit {
  private router = inject(Router);
  gameService = inject(GameService);
  visible = signal(false);

  stats: ProfileStat[] = [
    { label: 'NOMBRE', value: 'DAMARIS' },
    { label: 'PROFESIÓN', value: 'PARAMÉDICA' },
    { label: 'HABILIDAD', value: 'MODO COMPETITIVO' },
    { label: 'PACIENCIA', value: '20%', bar: 20 },
    { label: 'HUMOR', value: '██████████ 100%', bar: 100 },
    { label: 'RESISTENCIA A CUCARACHAS', value: '0%', bar: 0 },
    { label: 'CAFÉ', value: '95%', bar: 95 },
    { label: 'NIVEL ACTUAL', value: '27' },
    { label: 'META', value: '28' },
  ];

  ngOnInit(): void { setTimeout(() => this.visible.set(true), 300); }

  go(): void { this.router.navigate(['/worlds']); }
}
