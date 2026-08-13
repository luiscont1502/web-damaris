import { Injectable, signal } from '@angular/core';

type MessageCategory = 'correct' | 'incorrect' | 'timeout' | 'streak' | 'worldComplete' | 'impatient' | 'chaos' | 'boss' | 'victory' | 'idle' | 'cockroach';

@Injectable({ providedIn: 'root' })
export class GameMessageService {
  readonly currentMessage = signal<string>('');
  readonly usedMessages = new Set<string>();

  private readonly messages: Record<MessageCategory, string[]> = {
    correct: [
      'Brain detected. Good job.',
      'PARAMEDIC MODE: ONLINE 🚑',
      'Correct. Obviously.',
      'Nice. Keep going.',
      'The system approves.',
      'Accurate. Almost suspicious.',
      'ANSWER ACCEPTED ✓',
      'Damaris.exe working correctly.',
      'Coffee skills + brain skills confirmed.',
      'Correct. Aica would be proud.',
      'Knowledge: VERIFIED.',
      'That was almost too easy for you.',
    ],
    incorrect: [
      'Interesting... but wrong.',
      'The paramedic needs assistance.',
      'ERROR: Answer not valid.',
      'Even the best fail sometimes.',
      'Incorrect. But we still believe in you.',
      'Wrong answer. The system is shocked.',
      'Nope. Try not to do that again.',
      'Aica would have answered correctly.',
    ],
    timeout: [
      'Too slow. And we both know you hate slow.',
      'TIME EXPIRED. Unacceptable.',
      'The clock wins this round.',
      'Patience level: STILL CRITICAL.',
      'You ran out of time. Again.',
    ],
    streak: [
      'STREAK x2 🔥 NICE!',
      'STREAK x3 🔥🔥 ON FIRE!',
      'STREAK x4 🔥🔥🔥 UNSTOPPABLE!',
      'STREAK x5+ 🚑 PARAMEDIC GOD MODE!',
      'Competition mode: MAXIMUM.',
    ],
    worldComplete: [
      'WORLD COMPLETE ✓',
      'World cleared. Next!',
      'Another world falls.',
      'The system is impressed. Barely.',
      'WORLD UNLOCKED. Onward!',
    ],
    impatient: [
      'IMPATIENCE DETECTED 😂',
      'We knew you\'d press it.',
      'Patience level: CRITICAL.',
      'Couldn\'t wait, could you?',
      'Damaris and patience: an ongoing saga.',
    ],
    chaos: [
      'CHAOS MODE ENGAGED 😂',
      'JAAAA detected.',
      'The system is confused.',
      'What just happened?',
      'UNEXPECTED ENTITY DETECTED.',
      'Chaos levels: OFF THE CHARTS.',
    ],
    boss: [
      'BOSS LEVEL ACTIVE 👑',
      'FINAL CHALLENGES. No pressure.',
      'This is where legends are made.',
      'LEVEL 28 is watching.',
    ],
    victory: [
      'LEVEL 28 UNLOCKED 👑',
      'LEGENDARY STATUS: CONFIRMED.',
      'HAPPY BIRTHDAY, DAMARIS! 🎂',
      '28 years. LEVEL COMPLETE.',
    ],
    idle: [
      'Are you still there? This is unusual. You normally hate waiting.',
      'Aica would have answered faster.',
      'Competitive mode detected. Still locked, Damaris.',
      'System waiting... impatiently.',
    ],
    cockroach: [
      'FEAR LEVEL: STILL 100%',
      'BUT YOU SURVIVED.',
      'Cockroach resistance: needs improvement.',
      'The cockroach wins. Psychologically.',
    ],
  };

  private readonly idleTimers: ReturnType<typeof setInterval>[] = [];

  getMessage(category: MessageCategory): string {
    const pool = this.messages[category];
    if (!pool || pool.length === 0) return '';
    
    const available = pool.filter(m => !this.usedMessages.has(m));
    if (available.length === 0) {
      this.usedMessages.clear();
      return pool[Math.floor(Math.random() * pool.length)];
    }
    
    const message = available[Math.floor(Math.random() * available.length)];
    this.usedMessages.add(message);
    this.currentMessage.set(message);
    return message;
  }

  getStreakMessage(streak: number): string {
    if (streak >= 5) return this.messages.streak[4];
    if (streak >= 4) return this.messages.streak[3];
    if (streak >= 3) return this.messages.streak[2];
    if (streak >= 2) return this.messages.streak[1];
    return '';
  }

  startIdleMessages(): void {
    let counter = 0;
    const timer = setInterval(() => {
      counter++;
      if (counter % 3 === 0) {
        this.getMessage('idle');
      }
    }, 15000);
    this.idleTimers.push(timer);
  }

  stopIdleMessages(): void {
    this.idleTimers.forEach(t => clearInterval(t));
    this.idleTimers.length = 0;
  }
}
