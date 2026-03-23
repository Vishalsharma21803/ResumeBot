import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

type SkeletonVariant = 'text' | 'card' | 'circle' | 'button' | 'badge' | 'list-item';

@Component({
  selector: 'app-skeleton-loader',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngFor="let item of getCount()" [ngClass]="'skeleton skeleton-' + variant()">
      <div class="skeleton-content"></div>
    </div>
  `,
  styles: [`
    .skeleton {
      background: linear-gradient(
        90deg,
        var(--bg-surface) 25%,
        var(--bg-elevated) 50%,
        var(--bg-surface) 75%
      );
      background-size: 200% 100%;
      animation: shimmer 1.5s ease-in-out infinite;
      border-radius: var(--radius-md);
    }

    @keyframes shimmer {
      0% { background-position: -200% 0; }
      100% { background-position: 200% 0; }
    }

    .skeleton-text {
      height: 1rem;
      width: 100%;
      margin-bottom: 0.5rem;
    }

    .skeleton-card {
      height: 200px;
      width: 100%;
      border-radius: var(--radius-lg);
    }

    .skeleton-circle {
      height: 48px;
      width: 48px;
      border-radius: 50%;
    }

    .skeleton-button {
      height: 40px;
      width: 100px;
    }

    .skeleton-badge {
      height: 24px;
      width: 60px;
      border-radius: var(--radius-full);
      display: inline-block;
      margin-right: 8px;
    }

    .skeleton-list-item {
      height: 60px;
      width: 100%;
      margin-bottom: 8px;
    }

    .skeleton-content {
      width: 100%;
      height: 100%;
    }
  `]
})
export class SkeletonLoaderComponent {
  readonly variant = input<SkeletonVariant>('text');
  readonly count = input<number>(1);

  getCount(): number[] {
    return Array(this.count()).fill(0);
  }
}
