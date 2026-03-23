import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { AppStateService } from '../../core/services/app-state.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule],
  template: `
    <nav class="navbar">
      <div class="navbar-left">
        <h1>{{ getPageTitle() }}</h1>
      </div>
      <div class="navbar-right">
        <div class="score-badge" *ngIf="appState.hasAnalysis()">
          <span class="score-value">{{ appState.analysisScore() }}</span>/100
        </div>
        <button mat-icon-button (click)="goToAnalyzer()" title="Analyze Resume">
          <mat-icon>upload_file</mat-icon>
        </button>
        <button mat-icon-button (click)="openGitHub()" title="GitHub">
          <mat-icon>code</mat-icon>
        </button>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      height: 64px;
      background: var(--bg-surface);
      border-bottom: 1px solid var(--border-subtle);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 var(--space-lg);
      gap: var(--space-lg);
    }

    .navbar-left h1 {
      font-size: var(--text-xl);
      font-weight: 600;
      color: var(--text-primary);
      margin: 0;
    }

    .navbar-right {
      display: flex;
      align-items: center;
      gap: var(--space-md);
    }

    .score-badge {
      background: rgba(99, 102, 241, 0.15);
      border: 1px solid var(--border-default);
      border-radius: var(--radius-full);
      padding: var(--space-sm) var(--space-md);
      font-weight: 600;
      color: var(--color-primary);
      font-size: var(--text-sm);
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .score-value {
      color: var(--color-primary-light);
      font-weight: 700;
    }

    @media (max-width: 768px) {
      .navbar {
        padding: 0 var(--space-md);
      }

      .navbar-left h1 {
        font-size: var(--text-lg);
      }
    }
  `]
})
export class NavbarComponent {
  readonly appState = inject(AppStateService);
  private readonly router = inject(Router);

  getPageTitle(): string {
    const routeMap: Record<string, string> = {
      '/dashboard': 'Dashboard',
      '/analyzer': 'Resume Analyzer',
      '/jobs': 'Job Matches',
      '/chat': 'AI Assistant',
      '/history': 'History',
    };
    return routeMap[this.router.url] || 'SmartHire AI';
  }

  goToAnalyzer(): void {
    this.router.navigate(['/analyzer']);
  }

  openGitHub(): void {
    window.open('https://github.com', '_blank');
  }
}
