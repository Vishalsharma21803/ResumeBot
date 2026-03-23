import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { HistoryService } from '../../core/services/history.service';
import { AppStateService } from '../../core/services/app-state.service';
import { ToastService } from '../../core/services/toast.service';
import { HistoryEntry } from '../../core/models/history.model';

@Component({
  selector: 'app-history',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule],
  template: `
    <div class="container">
      <div class="header">
        <h1>Analysis History</h1>
        <div class="header-actions">
          <span class="count-badge">{{ (historyService.entries$ | async)?.length || 0 }}</span>
          <button mat-button (click)="clearAll()" *ngIf="(historyService.entries$ | async)?.length">
            <mat-icon>delete_sweep</mat-icon>
            Clear All
          </button>
        </div>
      </div>

      <div *ngIf="(historyService.entries$ | async)?.length === 0" class="empty-state">
        <mat-icon>history</mat-icon>
        <h2>No history yet</h2>
        <p>Your resume analyses will appear here.</p>
      </div>

      <div class="history-grid">
        <div *ngFor="let entry of historyService.entries$ | async" class="history-card">
          <div class="card-header">
            <div class="date">{{ entry.analyzedAt | date: 'MMM d, yyyy' }}</div>
            <div class="score-badge" [class]="'score-' + getScoreCategory(entry.score)">
              {{ entry.score }}/100
            </div>
          </div>

          <p class="preview">{{ entry.resumePreview }}</p>

          <div class="meta">
            <span class="level">{{ entry.experienceLevel }}</span>
            <span class="count">{{ entry.topSkills.length }} skills</span>
          </div>

          <div class="skills">
            <span *ngFor="let skill of entry.topSkills" class="skill">{{ skill }}</span>
          </div>

          <div class="suggested-roles">
            <strong>Suggested:</strong>
            <span *ngFor="let role of entry.suggestedRoles" class="role">{{ role }}</span>
          </div>

          <div class="card-actions">
            <button mat-button (click)="load(entry)">
              <mat-icon>open_in_full</mat-icon>
              View
            </button>
            <button mat-button color="accent" (click)="delete(entry.id)">
              <mat-icon>delete</mat-icon>
              Delete
            </button>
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
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--space-2xl);
    }

    .header h1 {
      margin: 0;
      font-size: 2rem;
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: var(--space-lg);
    }

    .count-badge {
      background: var(--color-primary);
      color: white;
      padding: 6px 12px;
      border-radius: var(--radius-full);
      font-weight: 600;
      font-size: var(--text-sm);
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

    .history-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: var(--space-lg);
    }

    .history-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      padding: var(--space-lg);
      transition: all var(--transition-base);
      display: flex;
      flex-direction: column;
    }

    .history-card:hover {
      transform: translateY(-4px);
      box-shadow: var(--shadow-card);
      border-color: var(--color-primary);
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--space-md);
    }

    .date {
      font-size: var(--text-sm);
      color: var(--text-secondary);
    }

    .score-badge {
      font-weight: 700;
      padding: 6px 12px;
      border-radius: var(--radius-full);
      font-size: 0.875rem;
    }

    .score-excellent { background: rgba(16, 185, 129, 0.15); color: var(--color-success); }
    .score-good { background: rgba(245, 158, 11, 0.15); color: var(--color-warning); }
    .score-fair { background: rgba(249, 115, 22, 0.15); color: #f97316; }
    .score-low { background: rgba(239, 68, 68, 0.15); color: var(--color-error); }

    .preview {
      color: var(--text-secondary);
      font-size: var(--text-sm);
      line-height: 1.5;
      margin: 0 0 var(--space-md) 0;
      flex-grow: 1;
    }

    .meta {
      display: flex;
      gap: var(--space-md);
      margin-bottom: var(--space-md);
      font-size: var(--text-xs);
      color: var(--text-secondary);
    }

    .level {
      background: var(--bg-elevated);
      padding: 4px 8px;
      border-radius: 4px;
      text-transform: capitalize;
    }

    .skills {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: var(--space-md);
    }

    .skill {
      background: rgba(99, 102, 241, 0.1);
      color: var(--color-primary);
      padding: 4px 8px;
      border-radius: 4px;
      font-size: var(--text-xs);
      font-weight: 600;
    }

    .suggested-roles {
      font-size: var(--text-xs);
      margin-bottom: var(--space-lg);
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
    }

    .suggested-roles strong {
      flex-basis: 100%;
    }

    .role {
      background: rgba(6, 182, 212, 0.1);
      color: var(--color-accent);
      padding: 3px 6px;
      border-radius: 3px;
      font-weight: 600;
    }

    .card-actions {
      display: flex;
      gap: var(--space-md);
      padding-top: var(--space-md);
      border-top: 1px solid var(--border-subtle);
    }

    .card-actions button {
      flex: 1;
      font-size: var(--text-sm);
    }

    @media (max-width: 768px) {
      .history-grid {
        grid-template-columns: 1fr;
      }

      .header {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--space-lg);
      }
    }
  `]
})
export class HistoryComponent implements OnInit {
  readonly historyService = inject(HistoryService);
  private readonly appState = inject(AppStateService);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);

  ngOnInit(): void {
    this.historyService.loadHistory().subscribe();
  }

  getScoreCategory(score: number): string {
    if (score >= 75) return 'excellent';
    if (score >= 55) return 'good';
    if (score >= 35) return 'fair';
    return 'low';
  }

  load(entry: HistoryEntry): void {
    this.historyService.selectEntry(entry);
    this.appState.setAnalysis(entry.analysis);
    this.router.navigate(['/analyzer']);
  }

  delete(id: string): void {
    this.historyService.deleteEntry(id).subscribe({
      next: () => {
        this.toastService.success('Deleted', 'Analysis removed from history');
      },
      error: () => {
        this.toastService.error('Could not delete', 'Please try again');
      }
    });
  }

  clearAll(): void {
    if (confirm('Delete all analyses? This cannot be undone.')) {
      this.historyService.clearAllHistory().subscribe({
        next: () => {
          this.toastService.success('Cleared', 'All history has been deleted');
        },
        error: () => {
          this.toastService.error('Could not clear', 'Please try again');
        }
      });
    }
  }
}
