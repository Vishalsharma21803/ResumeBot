import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { Router } from '@angular/router';
import { GeminiService } from '../../core/services/gemini.service';
import { JobMatchingService } from '../../core/services/job-matching.service';
import { HistoryService } from '../../core/services/history.service';
import { AppStateService } from '../../core/services/app-state.service';
import { ToastService } from '../../core/services/toast.service';
import { ResumeAnalysis } from '../../core/models/resume.model';
import { SkeletonLoaderComponent } from '../../shared/components/skeleton-loader/skeleton-loader.component';
import { ScoreRingComponent } from '../../shared/components/score-ring/score-ring.component';

@Component({
  selector: 'app-resume-analyzer',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatInputModule,
    MatFormFieldModule,
    SkeletonLoaderComponent,
    ScoreRingComponent
  ],
  template: `
    <div class="analyzer-container">
      <div class="analyzer-grid">
        <!-- Input Panel -->
        <div class="input-panel">
          <h2>Resume Analyzer</h2>
          <p class="subtitle">Paste your resume text below for AI-powered analysis</p>
          
          <mat-form-field class="full-width">
            <mat-label>Resume Text</mat-label>
            <textarea matInput 
              [(ngModel)]="resumeText" 
              placeholder="Paste your resume here..."
              rows="12"
              required></textarea>
            <mat-hint align="end">{{ resumeText.length }}/5000</mat-hint>
          </mat-form-field>

          <div class="button-group">
            <button mat-raised-button 
              color="primary" 
              (click)="analyze()"
              [disabled]="isLoading() || resumeText.length < 100">
              <mat-icon *ngIf="!isLoading()">upload_file</mat-icon>
              <mat-icon *ngIf="isLoading()" class="spinner">refresh</mat-icon>
              {{ isLoading() ? 'Analyzing...' : 'Analyze Resume' }}
            </button>
            <button mat-button (click)="loadSample()">Try with sample</button>
          </div>

          <div class="warning-box">
            <mat-icon>info</mat-icon>
            <span>Your resume is processed by Google Gemini AI. Do not paste personal identifying information.</span>
          </div>
        </div>

        <!-- Results Panel -->
        <div class="results-panel" *ngIf="showResults()">
          <mat-tab-group>
            <!-- Overview Tab -->
            <mat-tab label="Overview">
              <div class="tab-content" *ngIf="!isLoading(); else loading">
                <div class="score-display">
                  <app-score-ring 
                    [score]="analysis()?.score?.overall ?? 0" 
                    size="lg" 
                    label="Overall Score">
                  </app-score-ring>
                </div>

                <div class="breakdown-grid">
                  <div class="breakdown-item" *ngFor="let item of (analysis()?.score?.breakdown ?? [])">
                    <span class="category">{{ item.category }}</span>
                    <div class="progress-bar">
                      <div class="progress" [style.width.%]="item.score"></div>
                    </div>
                    <span class="score">{{ item.score }}/{{ item.maxScore }}</span>
                  </div>
                </div>

                <div class="info-grid">
                  <div class="info-box">
                    <strong>Experience Level</strong>
                    <p>{{ analysis()?.experienceLevel }}</p>
                  </div>
                  <div class="info-box">
                    <strong>ATS Compatibility</strong>
                    <p>{{ analysis()?.atsCompatibility?.score ?? 0 }}/100</p>
                  </div>
                </div>
              </div>
              <ng-template #loading>
                <app-skeleton-loader variant="card" [count]="3"></app-skeleton-loader>
              </ng-template>
            </mat-tab>

            <!-- Strengths & Gaps Tab -->
            <mat-tab label="Strengths & Gaps">
              <div class="tab-content" *ngIf="!isLoading()">
                <div class="columns">
                  <div class="column">
                    <h3>Strengths</h3>
                    <ul>
                      <li *ngFor="let strength of analysis()?.strengths">
                        <mat-icon>check_circle</mat-icon>
                        {{ strength }}
                      </li>
                    </ul>
                  </div>
                  <div class="column">
                    <h3>Weaknesses</h3>
                    <ul>
                      <li *ngFor="let weakness of analysis()?.weaknesses">
                        <mat-icon>warning</mat-icon>
                        {{ weakness }}
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </mat-tab>

            <!-- Improvements Tab -->
            <mat-tab label="Improvements">
              <div class="tab-content" *ngIf="!isLoading()">
                <div class="improvements-list">
                  <div class="improvement-card" 
                    *ngFor="let imp of analysis()?.improvements"
                    [class]="'priority-' + imp.priority">
                    <div class="improvement-header">
                      <span class="priority-badge">{{ imp.priority }}</span>
                      <span class="category">{{ imp.category }}</span>
                    </div>
                    <p>{{ imp.suggestion }}</p>
                    <details *ngIf="imp.example">
                      <summary>Example</summary>
                      <p class="example">{{ imp.example }}</p>
                    </details>
                  </div>
                </div>
              </div>
            </mat-tab>

            <!-- Skills Tab -->
            <mat-tab label="Skills & Keywords">
              <div class="tab-content" *ngIf="!isLoading()">
                <div class="skills-section">
                  <h3>Extracted Skills</h3>
                  <div class="skills-list">
                    <span class="skill-badge" *ngFor="let skill of analysis()?.extractedSkills">
                      {{ skill }}
                    </span>
                  </div>
                </div>
                <div class="keywords-section">
                  <h3>Keywords</h3>
                  <div class="keywords-list">
                    <span class="keyword" *ngFor="let kw of analysis()?.keywords">
                      {{ kw }}
                    </span>
                  </div>
                </div>
              </div>
            </mat-tab>
          </mat-tab-group>

          <div class="actions-bottom">
            <button mat-button (click)="matchJobs()">
              <mat-icon>work</mat-icon>
              Match Jobs
            </button>
            <button mat-button (click)="chatAssistant()">
              <mat-icon>chat</mat-icon>
              Ask AI
            </button>
            <button mat-raised-button (click)="saveAnalysis()">
              <mat-icon>save</mat-icon>
              Save Analysis
            </button>
          </div>
        </div>

        <!-- Empty State -->
        <div class="empty-state" *ngIf="!analysis() && !isLoading()">
          <mat-icon>description</mat-icon>
          <p>Paste your resume above to get started</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .analyzer-container {
      max-width: 1400px;
      margin: 0 auto;
    }

    .analyzer-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--space-xl);
    }

    .input-panel, .results-panel {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      padding: var(--space-lg);
    }

    h2 {
      margin-bottom: var(--space-sm);
      color: var(--text-primary);
    }

    .subtitle {
      color: var(--text-secondary);
      margin-bottom: var(--space-lg);
    }

    .full-width {
      width: 100%;
      margin-bottom: var(--space-lg);
    }

    .button-group {
      display: flex;
      gap: var(--space-md);
      margin-bottom: var(--space-lg);
    }

    .warning-box {
      background: rgba(245, 158, 11, 0.1);
      border: 1px solid var(--color-warning);
      border-radius: var(--radius-md);
      padding: var(--space-md);
      display: flex;
      align-items: center;
      gap: var(--space-md);
      color: var(--color-warning);
      font-size: var(--text-sm);
    }

    .spinner {
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    .tab-content {
      padding: var(--space-lg);
    }

    .score-display {
      display: flex;
      justify-content: center;
      margin-bottom: var(--space-2xl);
    }

    .breakdown-grid {
      display: grid;
      gap: var(--space-md);
      margin-bottom: var(--space-2xl);
    }

    .breakdown-item {
      display: grid;
      grid-template-columns: 1fr 2fr 100px;
      align-items: center;
      gap: var(--space-md);
    }

    .category {
      font-weight: 600;
      font-size: var(--text-sm);
    }

    .progress-bar {
      height: 8px;
      background: var(--border-subtle);
      border-radius: 4px;
      overflow: hidden;
    }

    .progress {
      height: 100%;
      background: linear-gradient(90deg, var(--color-primary), var(--color-accent));
      transition: width 0.6s ease;
    }

    .score {
      text-align: right;
      font-size: var(--text-sm);
      color: var(--text-secondary);
    }

    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--space-md);
    }

    .info-box {
      background: var(--bg-elevated);
      padding: var(--space-md);
      border-radius: var(--radius-md);
    }

    .info-box strong {
      display: block;
      font-size: var(--text-sm);
      color: var(--text-secondary);
      margin-bottom: 4px;
    }

    .info-box p {
      font-size: 1.25rem;
      color: var(--text-primary);
    }

    .columns {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--space-2xl);
    }

    .column h3 {
      margin-bottom: var(--space-lg);
      color: var(--text-primary);
    }

    .column ul {
      list-style: none;
      display: grid;
      gap: var(--space-md);
    }

    .column li {
      display: flex;
      align-items: flex-start;
      gap: var(--space-md);
      font-size: var(--text-sm);
      line-height: 1.5;
    }

    .column mat-icon {
      flex-shrink: 0;
      margin-top: 2px;
    }

    .improvements-list {
      display: grid;
      gap: var(--space-lg);
    }

    .improvement-card {
      background: var(--bg-elevated);
      padding: var(--space-lg);
      border-radius: var(--radius-md);
      border-left: 4px solid;
    }

    .priority-high { border-left-color: var(--color-error); }
    .priority-medium { border-left-color: var(--color-warning); }
    .priority-low { border-left-color: var(--color-primary); }

    .improvement-header {
      display: flex;
      gap: var(--space-md);
      margin-bottom: var(--space-sm);
    }

    .priority-badge {
      background: var(--bg-surface);
      padding: 4px 8px;
      border-radius: 4px;
      font-size: var(--text-xs);
      font-weight: 600;
      text-transform: uppercase;
    }

    .category {
      background: var(--bg-surface);
      padding: 4px 8px;
      border-radius: 4px;
      font-size: var(--text-xs);
    }

    .example {
      background: var(--bg-base);
      padding: var(--space-md);
      border-radius: 4px;
      margin-top: var(--space-md);
      font-size: var(--text-sm);
      font-style: italic;
    }

    .skills-section, .keywords-section {
      margin-bottom: var(--space-2xl);
    }

    .skills-section h3, .keywords-section h3 {
      margin-bottom: var(--space-lg);
      color: var(--text-primary);
    }

    .skills-list, .keywords-list {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-md);
    }

    .skill-badge {
      background: rgba(99, 102, 241, 0.15);
      color: var(--color-primary);
      padding: 6px 12px;
      border-radius: var(--radius-full);
      font-size: var(--text-sm);
      font-weight: 600;
      border: 1px solid var(--border-default);
    }

    .keyword {
      background: rgba(6, 182, 212, 0.1);
      color: var(--color-accent);
      padding: 6px 12px;
      border-radius: var(--radius-full);
      font-size: var(--text-sm);
      border: 1px solid rgba(6, 182, 212, 0.3);
    }

    .actions-bottom {
      display: flex;
      gap: var(--space-md);
      padding-top: var(--space-lg);
      border-top: 1px solid var(--border-subtle);
      justify-content: flex-end;
    }

    .empty-state {
      grid-column: 2;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: var(--space-lg);
      min-height: 400px;
      color: var(--text-secondary);
    }

    .empty-state mat-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      opacity: 0.5;
    }

    @media (max-width: 1024px) {
      .analyzer-grid {
        grid-template-columns: 1fr;
      }

      .columns {
        grid-template-columns: 1fr;
      }

      .empty-state {
        grid-column: 1;
      }

      .info-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class ResumeAnalyzerComponent {
  readonly geminiService = inject(GeminiService);
  readonly jobMatchingService = inject(JobMatchingService);
  readonly historyService = inject(HistoryService);
  readonly appState = inject(AppStateService);
  readonly toastService = inject(ToastService);
  private readonly router = inject(Router);

  resumeText = '';
  isLoading = signal(false);
  analysis = signal(this.appState.currentAnalysis());
  showResults = signal(false);

  private readonly SAMPLE_RESUME = `John Smith
Senior Software Engineer
Email: john.smith@email.com | LinkedIn: linkedin.com/in/johnsmith | GitHub: github.com/johnsmith

PROFESSIONAL SUMMARY
Results-driven software engineer with 6+ years of experience building scalable web applications. Proficient in Angular, React, TypeScript, and Node.js.

EXPERIENCE
Senior Frontend Developer | TechCorp Inc | 2021 - Present
- Led migration of legacy jQuery app to Angular 14, reducing load time by 60%
- Built real-time dashboard serving 50,000+ daily active users using RxJS
- Mentored team of 4 junior developers
- Implemented CI/CD pipeline reducing deployment time from 45 min to 8 min

Frontend Developer | StartupXYZ | 2019 - 2021
- Developed responsive React applications with TypeScript and Redux
- Integrated third-party APIs (Stripe, Twilio, SendGrid)
- Improved test coverage from 20% to 85%

SKILLS
Angular, React, TypeScript, JavaScript, Node.js, RxJS, HTML5, CSS3, SCSS, REST APIs, GraphQL, PostgreSQL, MongoDB, Jest, Docker, AWS

EDUCATION
B.S. Computer Science | State University | 2019`;

  analyze(): void {
    if (this.resumeText.length < 100) {
      this.toastService.error('Resume too short', 'Please paste at least 100 characters');
      return;
    }

    this.isLoading.set(true);
    this.geminiService.analyzeResume({ resumeText: this.resumeText }).subscribe({
      next: (result: ResumeAnalysis) => {
        this.analysis.set(result);
        this.appState.setAnalysis(result);
        this.appState.setResumeText(this.resumeText);
        this.showResults.set(true);
        this.isLoading.set(false);
        this.toastService.success('Analysis complete!', 'Your resume has been analyzed.');
      },
      error: (err: any) => {
        this.isLoading.set(false);
        this.toastService.error('Analysis failed', err.message || 'Please try again.');
      }
    });
  }

  loadSample(): void {
    this.resumeText = this.SAMPLE_RESUME;
  }

  matchJobs(): void {
    if (this.analysis()?.extractedSkills) {
      this.jobMatchingService.matchJobsForResume(this.analysis()!.extractedSkills).subscribe(() => {
        this.router.navigate(['/jobs']);
      });
    }
  }

  chatAssistant(): void {
    this.router.navigate(['/chat']);
  }

  saveAnalysis(): void {
    if (this.analysis()) {
      this.historyService.saveAnalysis(this.analysis()!).subscribe({
        next: () => {
          this.toastService.success('Saved!', 'Analysis saved to history');
        },
        error: () => {
          this.toastService.warning('Could not save', 'History server unavailable');
        }
      });
    }
  }
}
