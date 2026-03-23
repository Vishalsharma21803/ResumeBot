export interface ResumeAnalysis {
  id: string;
  resumeText: string;
  analyzedAt: string; // ISO date string
  score: ResumeScore;
  strengths: string[];
  weaknesses: string[];
  improvements: ImprovementItem[];
  extractedSkills: string[];
  experienceLevel: ExperienceLevel;
  suggestedRoles: string[];
  keywords: string[];
  atsCompatibility: AtsCompatibility;
}

export interface ResumeScore {
  overall: number;          // 0-100
  content: number;          // 0-100
  formatting: number;       // 0-100
  keywords: number;         // 0-100
  impact: number;           // 0-100
  breakdown: ScoreBreakdown[];
}

export interface ScoreBreakdown {
  category: string;
  score: number;
  maxScore: number;
  feedback: string;
}

export interface ImprovementItem {
  priority: 'high' | 'medium' | 'low';
  category: 'content' | 'formatting' | 'skills' | 'experience' | 'education';
  suggestion: string;
  example?: string;
}

export interface AtsCompatibility {
  score: number;          // 0-100
  issues: string[];
  passed: string[];
}

export type ExperienceLevel = 'entry' | 'junior' | 'mid' | 'senior' | 'lead' | 'executive';

export interface ResumeAnalysisRequest {
  resumeText: string;
  targetRole?: string;
}

export interface AnalysisState {
  isLoading: boolean;
  currentAnalysis: ResumeAnalysis | null;
  error: string | null;
  progress: AnalysisProgress;
}

export interface AnalysisProgress {
  stage: 'idle' | 'extracting' | 'analyzing' | 'scoring' | 'matching' | 'complete';
  percentage: number;
  message: string;
}
