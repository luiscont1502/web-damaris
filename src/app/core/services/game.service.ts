import { Injectable, computed, signal } from '@angular/core';
import { GameState, RankName } from '../models';

const STORAGE_KEY = 'damaris_level28_game';

const DEFAULT_STATE: GameState = {
  playerName: 'DAMARIS',
  currentWorld: 1,
  currentChallenge: 1,
  score: 0,
  lives: 3,
  maxLives: 3,
  streak: 0,
  bestStreak: 0,
  correctAnswers: 0,
  wrongAnswers: 0,
  completedChallenges: [],
  unlockedWorlds: [1],
  emergencyMode: false,
  soundEnabled: true,
  startTime: Date.now(),
  elapsedTime: 0,
  gameCompleted: false,
  gameStarted: false,
  completedWorlds: [],
  brainScore: 0,
  memoryScore: 0,
  cultureScore: 0,
  averageReactionTime: 0,
  bestReactionTime: 0,
  reactionMisses: 0,
  impatienceDetected: false,
  roulettePoints: 0,
  bossCompleted: false,
  bossProgress: {
    memoryBossPassed: false,
    speedBossPassed: false,
    damarisBossPassed: false,
    finalBossPassed: false,
  },
};

@Injectable({ providedIn: 'root' })
export class GameService {
  private state = signal<GameState>(this.loadState());

  readonly playerName = computed(() => this.state().playerName);
  readonly currentWorld = computed(() => this.state().currentWorld);
  readonly currentChallenge = computed(() => this.state().currentChallenge);
  readonly score = computed(() => this.state().score);
  readonly lives = computed(() => this.state().lives);
  readonly maxLives = computed(() => this.state().maxLives);
  readonly streak = computed(() => this.state().streak);
  readonly bestStreak = computed(() => this.state().bestStreak);
  readonly correctAnswers = computed(() => this.state().correctAnswers);
  readonly wrongAnswers = computed(() => this.state().wrongAnswers);
  readonly completedChallenges = computed(() => this.state().completedChallenges);
  readonly unlockedWorlds = computed(() => this.state().unlockedWorlds);
  readonly completedWorlds = computed(() => this.state().completedWorlds);
  readonly emergencyMode = computed(() => this.state().emergencyMode);
  readonly soundEnabled = computed(() => this.state().soundEnabled);
  readonly startTime = computed(() => this.state().startTime);
  readonly elapsedTime = computed(() => this.state().elapsedTime);
  readonly gameCompleted = computed(() => this.state().gameCompleted);
  readonly gameStarted = computed(() => this.state().gameStarted);
  readonly brainScore = computed(() => this.state().brainScore);
  readonly memoryScore = computed(() => this.state().memoryScore);
  readonly cultureScore = computed(() => this.state().cultureScore);
  readonly averageReactionTime = computed(() => this.state().averageReactionTime);
  readonly bestReactionTime = computed(() => this.state().bestReactionTime);
  readonly reactionMisses = computed(() => this.state().reactionMisses);
  readonly impatienceDetected = computed(() => this.state().impatienceDetected);
  readonly roulettePoints = computed(() => this.state().roulettePoints);
  readonly bossCompleted = computed(() => this.state().bossCompleted);
  readonly bossProgress = computed(() => this.state().bossProgress);
  readonly hasSavedGame = computed(() => this.state().gameStarted && !this.state().gameCompleted);
  readonly challengesRemaining = computed(() => 7 - this.state().completedWorlds.length);

  readonly rank = computed((): RankName => {
    const s = this.state().score;
    if (s >= 3500) return 'LEVEL_28_LEGEND';
    if (s >= 2500) return 'PARAMEDIC_POWERHOUSE';
    if (s >= 1800) return 'CERTIFIED_GENIUS';
    if (s >= 1000) return 'CHAOS_SPECIALIST';
    return 'SURVIVED_SOMEHOW';
  });

  readonly rankLabel = computed(() => {
    const labels: Record<RankName, string> = {
      SURVIVED_SOMEHOW: 'SURVIVED SOMEHOW 😂',
      CHAOS_SPECIALIST: 'CHAOS SPECIALIST',
      CERTIFIED_GENIUS: 'CERTIFIED GENIUS',
      PARAMEDIC_POWERHOUSE: 'PARAMEDIC POWERHOUSE 🚑',
      LEVEL_28_LEGEND: 'LEVEL 28 LEGEND 👑',
    };
    return labels[this.rank()];
  });

  private loadState(): GameState {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return { ...DEFAULT_STATE, ...JSON.parse(saved) };
    } catch {}
    return { ...DEFAULT_STATE, startTime: Date.now() };
  }

  private save(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state()));
  }

  private update(partial: Partial<GameState>): void {
    this.state.update(s => ({ ...s, ...partial }));
    this.save();
  }

  startNewGame(): void {
    this.state.set({ ...DEFAULT_STATE, gameStarted: true, startTime: Date.now() });
    this.save();
  }

  continueGame(): void {}

  resetGame(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.state.set({ ...DEFAULT_STATE, startTime: Date.now() });
  }

  isWorldUnlocked(worldId: number): boolean {
    return this.state().unlockedWorlds.includes(worldId);
  }

  setWorld(worldId: number): void {
    this.update({ currentWorld: worldId, currentChallenge: worldId });
  }

  completeWorld(worldId: number, data: Partial<GameState> = {}): void {
    const s = this.state();
    const completedWorlds = s.completedWorlds.includes(worldId) ? s.completedWorlds : [...s.completedWorlds, worldId];
    const unlockedWorlds = s.unlockedWorlds.includes(worldId + 1) || worldId >= 7
      ? s.unlockedWorlds
      : [...s.unlockedWorlds, worldId + 1];
    const gameCompleted = worldId >= 7;

    this.update({
      ...data,
      completedWorlds,
      completedChallenges: completedWorlds,
      unlockedWorlds,
      currentWorld: Math.min(worldId + 1, 7),
      currentChallenge: Math.min(worldId + 1, 7),
      gameCompleted,
      elapsedTime: Math.floor((Date.now() - s.startTime) / 1000),
    });
  }

  addScore(points: number): void {
    this.update({ score: this.state().score + points });
  }

  addCorrectAnswer(bonus = 0): void {
    const s = this.state();
    const streak = s.streak + 1;
    this.update({
      score: s.score + 100 + bonus,
      correctAnswers: s.correctAnswers + 1,
      streak,
      bestStreak: Math.max(s.bestStreak, streak),
    });
  }

  addWrongAnswer(): void {
    const s = this.state();
    this.update({ wrongAnswers: s.wrongAnswers + 1, streak: 0 });
  }

  loseLife(): boolean {
    const lives = Math.max(0, this.state().lives - 1);
    this.update({ lives });
    return lives === 0;
  }

  gainLife(): void {
    this.update({ lives: Math.min(this.state().maxLives, this.state().lives + 1) });
  }

  markBossProgress(key: keyof GameState['bossProgress']): void {
    this.update({ bossProgress: { ...this.state().bossProgress, [key]: true } });
  }

  setChallenge(challengeId: number): void { this.setWorld(challengeId); }
  completeChallenge(challengeId: number): void { this.completeWorld(challengeId); }
  getWorldFromChallenge(challengeId: number): number { return challengeId; }
}
