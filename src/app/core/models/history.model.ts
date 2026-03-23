import { ResumeAnalysis } from './resume.model';

export interface HistoryEntry {
  id: string;
  resumeText: string;
  resumePreview: string;   // First 200 chars
  analyzedAt: string;
  score: number;
  experienceLevel: string;
  topSkills: string[];
  suggestedRoles: string[];
  analysis: ResumeAnalysis;
}

export interface HistoryState {
  isLoading: boolean;
  entries: HistoryEntry[];
  error: string | null;
  selectedEntry: HistoryEntry | null;
}
