export interface GameState {
  playerName: string;
  currentWorld: number;
  currentChallenge: number;
  score: number;
  lives: number;
  maxLives: number;
  streak: number;
  bestStreak: number;
  correctAnswers: number;
  wrongAnswers: number;
  completedChallenges: number[];
  unlockedWorlds: number[];
  emergencyMode: boolean;
  soundEnabled: boolean;
  startTime: number;
  elapsedTime: number;
  gameCompleted: boolean;
  gameStarted: boolean;
  completedWorlds: number[];
  brainScore: number;
  memoryScore: number;
  cultureScore: number;
  averageReactionTime: number;
  bestReactionTime: number;
  reactionMisses: number;
  impatienceDetected: boolean;
  roulettePoints: number;
  bossCompleted: boolean;
  bossProgress: {
    memoryBossPassed: boolean;
    speedBossPassed: boolean;
    damarisBossPassed: boolean;
    finalBossPassed: boolean;
  };
}

export type RankName = 
  | 'SURVIVED_SOMEHOW'
  | 'CHAOS_SPECIALIST'
  | 'CERTIFIED_GENIUS'
  | 'PARAMEDIC_POWERHOUSE'
  | 'LEVEL_28_LEGEND';
