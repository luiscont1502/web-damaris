export type ChallengeType = 'quiz' | 'memory' | 'speed' | 'interaction' | 'luck' | 'boss';

export interface Challenge {
  id: number;
  world: number;
  type: ChallengeType;
  title: string;
  description?: string;
  question?: string;
  options?: string[];
  correctAnswer?: string | number;
  correctAnswers?: string[];
  secondQuestion?: string;
  secondOptions?: string[];
  secondCorrectAnswer?: string | number;
  timeLimit?: number;
  points: number;
  media?: {
    image?: string;
    items?: string[];
    displayTime?: number;
  };
  config?: Record<string, unknown>;
  component?: string;
}
