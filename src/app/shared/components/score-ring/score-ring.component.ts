import { Component, input, computed, effect, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

type SizeType = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-score-ring',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="score-ring-container">
      <svg [attr.width]="getSizePixels()" [attr.height]="getSizePixels()" class="score-svg">
        <!-- Background circle -->
        <circle [attr.cx]="radius()" [attr.cy]="radius()" [attr.r]="radius() - strokeWidth()"
                fill="none" [attr.stroke]="'var(--border-subtle)'" [attr.stroke-width]="strokeWidth()" />
        
        <!-- Progress circle -->
        <circle [attr.cx]="radius()" [attr.cy]="radius()" [attr.r]="radius() - strokeWidth()"
                fill="none" [attr.stroke]="getScoreColor()" [attr.stroke-width]="strokeWidth()"
                [attr.stroke-dasharray]="dashArray()" [attr.stroke-dashoffset]="dashOffset()"
                [attr.stroke-linecap]="'round'"
                class="progress-circle" />
      </svg>
      <div class="score-content">
        <div class="score-number">{{ score() }}</div>
        <div class="score-label">{{ label() }}</div>
      </div>
    </div>
  `,
  styles: [`
    .score-ring-container {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .score-svg {
      transform: rotate(-90deg);
    }

    .progress-circle {
      transition: stroke-dashoffset 0.8s ease-out;
      filter: drop-shadow(0 0 8px rgba(99, 102, 241, 0.3));
    }

    .score-content {
      position: absolute;
      text-align: center;
    }

    .score-number {
      font-size: 2rem;
      font-weight: 700;
      color: var(--text-primary);
    }

    .score-label {
      font-size: 0.75rem;
      color: var(--text-secondary);
      margin-top: 4px;
    }
  `]
})
export class ScoreRingComponent {
  readonly score = input<number>(0);
  readonly size = input<SizeType>('md');
  readonly label = input<string>('Score');

  // Computed values
  readonly sizeMap = computed(() => {
    const map: Record<SizeType, number> = { sm: 60, md: 100, lg: 140 };
    return map[this.size() as SizeType];
  });

  readonly radius = computed(() => this.sizeMap() / 2);
  readonly strokeWidth = computed(() => this.sizeMap() * 0.08);
  readonly circumference = computed(() => 2 * Math.PI * (this.radius() - this.strokeWidth()));
  readonly displayScore = signal(0);
  readonly dashArray = computed(() => this.circumference());
  readonly dashOffset = computed(() => {
    const offset = this.circumference() - (this.displayScore() / 100) * this.circumference();
    return Math.max(0, Math.min(offset, this.circumference()));
  });

  constructor() {
    effect(() => {
      // Animate score from 0 to actual value
      const target = this.score();
      let current = 0;
      const step = target / 20;
      const timer = setInterval(() => {
        current += step;
        if (current >= target) {
          this.displayScore.set(target);
          clearInterval(timer);
        } else {
          this.displayScore.set(Math.round(current));
        }
      }, 40);
    });
  }

  getSizePixels(): number {
    return this.sizeMap();
  }

  getScoreColor(): string {
    const score = this.score();
    if (score >= 90) return 'var(--color-success)';
    if (score >= 75) return 'var(--color-success)';
    if (score >= 60) return 'var(--color-warning)';
    if (score >= 40) return '#f97316'; // orange
    return 'var(--color-error)';
  }
}
