import { Component, Input, input } from '@angular/core';

@Component({
  selector: 'app-game-hud',
  standalone: true,
  template: `
    <div class="game-hud-wrap">
      <div class="game-hud">
        <div class="hud-brand">
          <span>🎂 LEVEL 28</span>
          <small>THE DAMARIS CHALLENGE</small>
        </div>
        <div class="hud-score">
          <span>{{ livesText() }}</span>
          <strong>{{ score() }} pts</strong>
          @if (streak() >= 2) {
            <em>{{ streakText() }}</em>
          }
        </div>
        <div class="hud-progress">
          <span>{{ challengeText() }}</span>
          <small>7 JUEGOS</small>
        </div>
      </div>
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class GameHudComponent {
  score = input<number>(0);
  lives = input<number>(3);
  streak = input<number>(0);
  currentChallenge = input<number>(1);
  timeLeft = input<number>(0);
  totalChallenges = input<number>(7);

  livesText() { return '❤'.repeat(this.lives()); }
  streakText() {
    const s = this.streak();
    if (s >= 5) return '🔥🚑';
    return '🔥'.repeat(s) + 'x' + s;
  }
  challengeText() { return `WORLD ${this.currentChallenge()} / ${this.totalChallenges()}`; }
  timeText() { return this.timeLeft() > 0 ? `00:${String(this.timeLeft()).padStart(2, '0')}` : ''; }
}
