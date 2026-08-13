import { Component, input, output, signal, OnInit, OnDestroy } from '@angular/core';
import { Challenge } from '../../../../core/models';

@Component({
  selector: 'app-chaos-challenge',
  standalone: true,
  template: `
    <div class="flex flex-col items-center justify-center min-h-[70vh] px-4 overflow-hidden">
      <div class="max-w-md w-full text-center relative z-10">
        <h2 class="text-xl font-bold text-white mb-2">{{ challenge().title }}</h2>
        <p class="text-gray-400 text-sm mb-6">{{ challenge().description }}</p>

        @if (type() === 'jaaaa' && !jaaaShown()) {
          <button
            class="w-32 h-32 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 glow-mixed text-white text-lg font-bold active:scale-90 transition-all animate-pulse-glow"
            (click)="triggerJaaa()"
          >
            ???
          </button>
        }

        @if (type() === 'jaaaa' && jaaaShown()) {
          <div class="text-purple-400 text-sm font-mono mb-2 animate-fade-in">ANALYZING RESPONSE...</div>
          <div class="text-2xl text-pink-400 font-bold mb-6 animate-scale-in">JAAAA DETECTED 😂</div>
          <p class="text-gray-400 text-sm">+{{ challenge().points }} points</p>
        }

        @if (type() === 'child-mode' && !childChosen()) {
          <div class="text-gray-300 text-sm mb-8">Choose your mode:</div>
          <div class="space-y-4">
            <button class="w-full glass rounded-xl p-4 text-white hover:bg-purple-900/20 active:scale-[0.98] transition-all"
              (click)="chooseChild('adult1')">
              SERIOUS ADULT
            </button>
            <button class="w-full glass rounded-xl p-4 text-white hover:bg-purple-900/20 active:scale-[0.98] transition-all"
              (click)="chooseChild('adult2')">
              RESPONSIBLE ADULT
            </button>
            <button class="w-full rounded-xl p-4 text-white font-bold active:scale-95 transition-all animate-pulse-glow"
              style="background: linear-gradient(135deg, #a855f7 0%, #ec4899 50%, #fbbf24 100%); box-shadow: 0 0 30px rgba(236,72,153,0.6), 0 0 60px rgba(168,85,247,0.4);"
              (click)="chooseChild('shiny')">
              PRESS THE SHINY BUTTON ✨
            </button>
          </div>
        }

        @if (type() === 'child-mode' && childChosen()) {
          @if (childChoice() === 'shiny') {
            <div class="text-2xl text-pink-400 font-bold mb-4">CHILD MODE CONFIRMED.</div>
            <div class="text-gray-400 text-sm">Couldn't resist the shiny button. Classic.</div>
          } @else {
            <div class="text-lg text-purple-400 mb-4">Very mature of you.</div>
            <div class="text-gray-400 text-sm">But we know the truth. +{{ challenge().points }} points</div>
          }
        }
      </div>

      @if (jaaaShown()) {
        @for (text of jaaaTexts; track $index) {
          <div class="absolute pointer-events-none text-pink-400 font-bold animate-fade-in"
               [style.left.%]="jaaaPositions[$index].x"
               [style.top.%]="jaaaPositions[$index].y"
               [style.fontSize.px]="jaaaPositions[$index].size"
               [style.animation-delay.ms]="$index * 100"
               style="animation: fadeIn 0.3s ease-out forwards; opacity: 0;">
            {{ text }}
          </div>
        }
      }
    </div>
  `,
})
export class ChaosChallengeComponent implements OnInit, OnDestroy {
  challenge = input.required<Challenge>();
  answered = output<{ correct: boolean; answer: string }>();

  type = signal<string>('');
  jaaaShown = signal(false);
  jaaaTexts: string[] = [];
  jaaaPositions: { x: number; y: number; size: number }[] = [];
  childChosen = signal(false);
  childChoice = signal('');
  private jaaaTimer: ReturnType<typeof setInterval> | null = null;

  ngOnInit(): void {
    this.type.set((this.challenge().config?.['type'] as string) || 'jaaaa');
  }

  triggerJaaa(): void {
    this.jaaaShown.set(true);
    this.jaaaTexts = Array.from({ length: 12 }, () => 'JAAAA');
    this.jaaaPositions = Array.from({ length: 12 }, () => ({
      x: Math.random() * 80 + 5,
      y: Math.random() * 80 + 5,
      size: 16 + Math.random() * 24,
    }));
    this.jaaaTimer = setInterval(() => {
      this.jaaaPositions = Array.from({ length: 12 }, () => ({
        x: Math.random() * 80 + 5,
        y: Math.random() * 80 + 5,
        size: 16 + Math.random() * 24,
      }));
    }, 400);
    
    setTimeout(() => {
      if (this.jaaaTimer) clearInterval(this.jaaaTimer);
      this.answered.emit({ correct: true, answer: 'JAAAA' });
    }, 2500);
  }

  chooseChild(choice: string): void {
    this.childChosen.set(true);
    this.childChoice.set(choice);
    setTimeout(() => {
      this.answered.emit({ correct: true, answer: choice });
    }, 2000);
  }

  ngOnDestroy(): void {
    if (this.jaaaTimer) clearInterval(this.jaaaTimer);
  }
}
