import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { AppStateService } from '../../core/services/app-state.service';
import { HistoryService } from '../../core/services/history.service';
import { HistoryEntry } from '../../core/models/history.model';
import { ScoreRingComponent } from '../../shared/components/score-ring/score-ring.component';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    ScoreRingComponent
  ],
  template: `
    <div class="dashboard">
      <!-- Hero Section -->
      <div class="hero-section" *ngIf="!appState.hasAnalysis()">
        <div class="hero-card">
          <h1>Analyze Your Resume with AI</h1>
          <p>Get actionable insights, score your resume, and match with your dream job in seconds.</p>
          <button mat-raised-button color="primary" (click)="goToAnalyzer()">
            <mat-icon>upload_file</mat-icon>
            Analyze My Resume
          </button>
        </div>
      </div>

      <!-- Analysis Summary (when analysis exists) -->
      <div class="analysis-summary" *ngIf="appState.hasAnalysis()">
        <div class="summary-grid">
          <div class="summary-card">
            <app-score-ring 
              [score]="appState.analysisScore()" 
              size="lg" 
              label="Overall Score">
            </app-score-ring>
          </div>
          <div class="summary-stats">
            <div class="stat-item">
              <span class="stat-label">Experience Level</span>
              <span class="stat-value">{{ currentAnalysis()?.experienceLevel }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Suggested Roles</span>
              <div class="roles-list">
                <span *ngFor="let role of (currentAnalysis()?.suggestedRoles ?? []).slice(0, 3)" 
                      class="role-badge">{{ role }}</span>
              </div>
            </div>
          </div>
        </div>
        <button mat-button (click)="goToAnalyzer()">View Full Results</button>
        <button mat-button (click)="matchJobs()">Match with Jobs</button>
      </div>

      <!-- Quick Stats -->
      <div class="stats-section">
        <h2>Quick Stats</h2>
        <div class="stats-grid">
          <div class="stat-card">
            <mat-icon>assessment</mat-icon>
            <div class="stat-content">
              <div class="stat-value">{{ analysisCount }}</div>
              <div class="stat-label">Analyses Run</div>
            </div>
          </div>
          <div class="stat-card">
            <mat-icon>trending_up</mat-icon>
            <div class="stat-content">
              <div class="stat-value">{{ bestScore }}</div>
              <div class="stat-label">Best Score</div>
            </div>
          </div>
          <div class="stat-card">
            <mat-icon>work</mat-icon>
            <div class="stat-content">
              <div class="stat-value">10</div>
              <div class="stat-label">Job Openings</div>
            </div>
          </div>
          <div class="stat-card">
            <mat-icon>stars</mat-icon>
            <div class="stat-content">
              <div class="stat-value">5.0</div>
              <div class="stat-label">Avg Match</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Activity -->
      <div class="activity-section" *ngIf="analysisCount > 0">
        <h2>Recent Activity</h2>
        <div class="activity-list">
          <div class="activity-card" *ngFor="let entry of recentEntries">
            <div class="activity-header">
              <span class="activity-date">{{ entry.analyzedAt | date: 'short' }}</span>
              <span class="score-badge">{{ entry.score }}/100</span>
            </div>
            <p class="activity-preview">{{ entry.resumePreview }}</p>
            <button mat-button size="small" (click)="viewAnalysis(entry)">View</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard {
      display: grid;
      gap: var(--space-2xl);
    }

    .hero-section {
      margin-bottom: var(--space-2xl);
    }

    .hero-card {
      background: linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(6, 182, 212, 0.15));
      border: 1px solid var(--border-default);
      border-radius: var(--radius-lg);
      padding: var(--space-3xl) var(--space-xl);
      text-align: center;
      box-shadow: var(--shadow-card);
    }

    .hero-card h1 {
      font-size: 2.5rem;
      font-weight: 700;
      margin-bottom: var(--space-md);
      background: linear-gradient(135deg, var(--color-primary-light), var(--color-accent));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .hero-card p {
      font-size: 1.125rem;
      color: var(--text-secondary);
      margin-bottom: var(--space-lg);
    }

    .analysis-summary {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      padding: var(--space-lg);
    }

    .summary-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--space-lg);
      align-items: center;
      margin-bottom: var(--space-lg);
    }

    .summary-card {
      display: flex;
      justify-content: center;
    }

    .summary-stats {
      display: flex;
      flex-direction: column;
      gap: var(--space-md);
    }

    .stat-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .stat-label {
      color: var(--text-secondary);
      font-size: var(--text-sm);
    }

    .stat-value {
      font-weight: 600;
      color: var(--text-primary);
      text-transform: capitalize;
    }

    .roles-list {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .role-badge {
      background: rgba(99, 102, 241, 0.15);
      color: var(--color-primary);
      padding: 4px 12px;
      border-radius: var(--radius-full);
      font-size: var(--text-xs);
      font-weight: 600;
    }

    .stats-section {
      margin-top: var(--space-2xl);
    }

    .stats-section h2,
    .activity-section h2 {
      font-size: 1.5rem;
      margin-bottom: var(--space-lg);
      color: var(--text-primary);
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: var(--space-lg);
    }

    .stat-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      padding: var(--space-lg);
      display: flex;
      align-items: center;
      gap: var(--space-md);
      transition: all var(--transition-base);
    }

    .stat-card:hover {
      transform: translateY(-4px);
      box-shadow: var(--shadow-card);
    }

    .stat-card mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
      color: var(--color-primary);
    }

    .stat-content {
      display: flex;
      flex-direction: column;
    }

    .stat-content .stat-value {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--text-primary);
    }

    .stat-content .stat-label {
      font-size: var(--text-sm);
      color: var(--text-secondary);
    }

    .activity-section {
      margin-top: var(--space-2xl);
    }

    .activity-list {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: var(--space-lg);
    }

    .activity-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      padding: var(--space-lg);
    }

    .activity-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--space-md);
    }

    .activity-date {
      font-size: var(--text-sm);
      color: var(--text-secondary);
    }

    .score-badge {
      background: rgba(99, 102, 241, 0.15);
      color: var(--color-primary);
      padding: 4px 8px;
      border-radius: 4px;
      font-weight: 600;
      font-size: var(--text-xs);
    }

    .activity-preview {
      color: var(--text-secondary);
      font-size: var(--text-sm);
      margin-bottom: var(--space-md);
      line-height: 1.5;
    }

    @media (max-width: 768px) {
      .summary-grid {
        grid-template-columns: 1fr;
      }

      .hero-card h1 {
        font-size: 1.875rem;
      }

      .stats-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  readonly appState = inject(AppStateService);
  private readonly historyService = inject(HistoryService);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);

  analysisCount = 0;
  bestScore = 0;
  recentEntries: any[] = [];

  currentAnalysis() {
    return this.appState.currentAnalysis();
  }

  ngOnInit(): void {
    this.loadHistory();
  }

  loadHistory(): void {
    this.historyService.loadHistory().subscribe({
      next: (entries: HistoryEntry[]) => {
        this.analysisCount = entries.length;
        this.bestScore = entries.length > 0 
          ? Math.max(...entries.map((e: HistoryEntry) => e.score))
          : 0;
        this.recentEntries = entries.slice(0, 3);
      },
      error: () => {
        // Silently fail if history service is unavailable
        this.analysisCount = 0;
        this.bestScore = 0;
      }
    });
  }

  goToAnalyzer(): void {
    this.router.navigate(['/analyzer']);
  }

  matchJobs(): void {
    this.router.navigate(['/jobs']);
  }

  viewAnalysis(entry: any): void {
    this.historyService.selectEntry(entry);
    this.appState.setAnalysis(entry.analysis);
    this.router.navigate(['/analyzer']);
  }
}
