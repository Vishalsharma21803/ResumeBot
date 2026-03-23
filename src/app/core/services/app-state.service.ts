import { Injectable, signal, computed } from '@angular/core';
import { AppState, ThemeMode } from '../models/ui.model';
import { ResumeAnalysis } from '../models/resume.model';

@Injectable({ providedIn: 'root' })
export class AppStateService {
  /** Current resume analysis — persisted across navigation */
  readonly currentAnalysis = signal<ResumeAnalysis | null>(null);
  readonly resumeText = signal<string>('');
  readonly sidebarCollapsed = signal<boolean>(false);
  readonly theme = signal<ThemeMode>('dark');
  readonly globalLoading = signal<boolean>(false);

  readonly hasAnalysis = computed(() => this.currentAnalysis() !== null);
  readonly analysisScore = computed(() => this.currentAnalysis()?.score.overall ?? 0);

  setAnalysis(analysis: ResumeAnalysis): void {
    this.currentAnalysis.set(analysis);
  }

  setResumeText(text: string): void {
    this.resumeText.set(text);
  }

  toggleSidebar(): void {
    this.sidebarCollapsed.update(v => !v);
  }

  clearAnalysis(): void {
    this.currentAnalysis.set(null);
    this.resumeText.set('');
  }
}
