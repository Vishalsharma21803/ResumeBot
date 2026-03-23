import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule],
  template: `
    <div class="not-found-container">
      <div class="not-found-content">
        <mat-icon class="not-found-icon">error_outline</mat-icon>
        <h1>Page Not Found</h1>
        <p>The page you're looking for doesn't exist or has been moved.</p>
        <button mat-raised-button color="primary" routerLink="/dashboard">
          <mat-icon>home</mat-icon>
          Back to Dashboard
        </button>
      </div>
    </div>
  `,
  styles: [`
    .not-found-container {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: calc(100vh - 128px);
      padding: var(--space-xl);
    }

    .not-found-content {
      text-align: center;
    }

    .not-found-icon {
      font-size: 80px;
      width: 80px;
      height: 80px;
      color: var(--color-primary);
      margin-bottom: var(--space-lg);
      opacity: 0.8;
    }

    h1 {
      font-size: 2.5rem;
      margin-bottom: var(--space-md);
      color: var(--text-primary);
    }

    p {
      font-size: var(--text-lg);
      color: var(--text-secondary);
      margin-bottom: var(--space-xl);
    }

    button {
      gap: var(--space-sm);
    }
  `]
})
export class NotFoundComponent {}
