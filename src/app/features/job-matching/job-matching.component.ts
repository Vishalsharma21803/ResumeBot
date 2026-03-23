import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { AppStateService } from '../../core/services/app-state.service';
import { JobMatchingService } from '../../core/services/job-matching.service';
import { SkeletonLoaderComponent } from '../../shared/components/skeleton-loader/skeleton-loader.component';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-job-matching',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatCardModule, SkeletonLoaderComponent],
  template: `
    <div class="container">
      <div class="header">
        <h1>Job Matches</h1>
        <p *ngIf="!appState.hasAnalysis()" class="warning">Analyze your resume first to see job matches</p>
      </div>

      <div *ngIf="!appState.hasAnalysis()" class="empty-state">
        <mat-icon>work_outline</mat-icon>
        <h2>No analysis yet</h2>
        <p>Analyze your resume to discover job matches tailored to your skills.</p>
      </div>

      <div *ngIf="appState.hasAnalysis()" class="matches-grid">
        <div *ngFor="let job of matches$ | async" class="job-card">
          <div class="card-header">
            <div class="job-title">{{ job.title }}</div>
            <div class="match-score" [class]="'score-' + job.matchCategory">
              {{ job.matchScore }}%
            </div>
          </div>

          <div class="company-info">
            <span class="company">{{ job.company }}</span>
            <span class="location">{{ job.location }}</span>
          </div>

          <div class="job-meta">
            <span class="badge">{{ job.type }}</span>
            <span class="badge">{{ job.level }}</span>
          </div>

          <p class="salary">{{ job.salary }}</p>

          <div class="skills-section">
            <div class="matching-skills">
              <span *ngFor="let skill of job.matchingSkills.slice(0, 4)" class="skill-badge matching">
                {{ skill }}
              </span>
              <span *ngIf="job.matchingSkills.length > 4" class="skill-badge more">
                +{{ job.matchingSkills.length - 4 }} more
              </span>
            </div>
          </div>

          <div class="card-footer">
            <button mat-button>View Details</button>
            <button mat-button>Apply</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .container {
      max-width: 1200px;
      margin: 0 auto;
    }

    .header {
      margin-bottom: var(--space-2xl);
    }

    .header h1 {
      font-size: 2rem;
      margin-bottom: var(--space-sm);
    }

    .warning {
      color: var(--text-secondary);
    }

    .empty-state {
      text-align: center;
      padding: var(--space-3xl) var(--space-xl);
    }

    .empty-state mat-icon {
      font-size: 80px;
      width: 80px;
      height: 80px;
      opacity: 0.3;
      margin-bottom: var(--space-lg);
    }

    .matches-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: var(--space-lg);
    }

    .job-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      padding: var(--space-lg);
      transition: all var(--transition-base);
    }

    .job-card:hover {
      transform: translateY(-4px);
      box-shadow: var(--shadow-card);
      border-color: var(--color-primary);
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: var(--space-md);
      margin-bottom: var(--space-md);
    }

    .job-title {
      font-weight: 700;
      font-size: 1.125rem;
      color: var(--text-primary);
      flex: 1;
    }

    .match-score {
      background: var(--bg-elevated);
      padding: 8px 12px;
      border-radius: var(--radius-full);
      font-weight: 700;
      font-size: 1.25rem;
      flex-shrink: 0;
    }

    .score-excellent { color: var(--color-success); }
    .score-good { color: var(--color-warning); }
    .score-fair { color: #f97316; }
    .score-low { color: var(--color-error); }

    .company-info {
      display: flex;
      gap: var(--space-md);
      margin-bottom: var(--space-md);
      font-size: var(--text-sm);
      color: var(--text-secondary);
    }

    .location::before {
      content: '📍 ';
    }

    .job-meta {
      display: flex;
      gap: 8px;
      margin-bottom: var(--space-md);
    }

    .badge {
      background: rgba(99, 102, 241, 0.1);
      color: var(--color-primary);
      padding: 4px 8px;
      border-radius: 4px;
      font-size: var(--text-xs);
      font-weight: 600;
    }

    .salary {
      font-weight: 600;
      color: var(--color-accent);
      margin-bottom: var(--space-md);
      font-size: var(--text-sm);
    }

    .skills-section {
      margin-bottom: var(--space-lg);
      padding: var(--space-md) 0;
      border-top: 1px solid var(--border-subtle);
      border-bottom: 1px solid var(--border-subtle);
    }

    .matching-skills {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .skill-badge {
      font-size: var(--text-xs);
      padding: 4px 8px;
      border-radius: 4px;
      font-weight: 600;
    }

    .skill-badge.matching {
      background: rgba(16, 185, 129, 0.15);
      color: var(--color-success);
    }

    .skill-badge.more {
      background: var(--border-default);
      color: var(--text-secondary);
    }

    .card-footer {
      display: flex;
      gap: var(--space-md);
      padding-top: var(--space-md);
    }

    .card-footer button {
      flex: 1;
      font-size: var(--text-sm);
    }

    @media (max-width: 768px) {
      .matches-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class JobMatchingComponent implements OnInit {
  readonly appState = inject(AppStateService);
  private readonly jobMatchingService = inject(JobMatchingService);
  private readonly toastService = inject(ToastService);

  matches$ = this.jobMatchingService.matches$;

  ngOnInit(): void {
    if (this.appState.currentAnalysis()?.extractedSkills) {
      this.jobMatchingService.matchJobsForResume(
        this.appState.currentAnalysis()!.extractedSkills
      ).subscribe({
        error: () => {
          this.toastService.warning('Could not load jobs', 'Job server unavailable');
        }
      });
    }
  }
}
