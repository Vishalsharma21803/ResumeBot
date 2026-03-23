import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, catchError, tap, distinctUntilChanged } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Job, JobMatch, JobMatchState, JobMatchFilters, MatchCategory } from '../models/job.model';

@Injectable({ providedIn: 'root' })
export class JobMatchingService {
  private readonly http = inject(HttpClient);
  private readonly jobsUrl = `${environment.jsonServerUrl}/jobs`;

  /**
   * Common skill aliases for fuzzy matching (normalized to canonical form).
   */
  private readonly SKILL_ALIASES: Record<string, string> = {
    'js': 'JavaScript', 'javascript': 'JavaScript', 'ts': 'TypeScript', 'typescript': 'TypeScript',
    'react.js': 'React', 'reactjs': 'React', 'vue.js': 'Vue', 'vuejs': 'Vue',
    'node': 'Node.js', 'nodejs': 'Node.js', 'node.js': 'Node.js',
    'postgres': 'PostgreSQL', 'postgresql': 'PostgreSQL',
    'mongo': 'MongoDB', 'mongodb': 'MongoDB',
    'css3': 'CSS', 'html5': 'HTML', 'scss': 'CSS',
    'aws': 'AWS', 'amazon web services': 'AWS',
    'gcp': 'Google Cloud', 'azure': 'Azure',
    'k8s': 'Kubernetes', 'docker-compose': 'Docker',
    'ml': 'Machine Learning', 'ai': 'AI',
    'tf': 'TensorFlow', 'pytorch': 'PyTorch',
    'py': 'Python', 'python3': 'Python',
    'angular2': 'Angular', 'angularjs': 'Angular',
  };

  /**
   * Skill category groupings for semantic matching.
   */
  private readonly SKILL_GROUPS: Record<string, string[]> = {
    'Frontend Frameworks': ['React', 'Angular', 'Vue', 'Svelte', 'Next.js'],
    'JavaScript/TypeScript': ['JavaScript', 'TypeScript', 'ES6+'],
    'Python Ecosystem': ['Python', 'Django', 'FastAPI', 'Flask'],
    'Databases': ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'SQLite'],
    'Cloud Platforms': ['AWS', 'Azure', 'Google Cloud', 'DigitalOcean'],
    'Containerization': ['Docker', 'Kubernetes', 'Docker Compose'],
    'ML/AI': ['TensorFlow', 'PyTorch', 'Scikit-learn', 'Machine Learning', 'Deep Learning'],
  };

  private readonly state$ = new BehaviorSubject<JobMatchState>({
    isLoading: false,
    matches: [],
    filteredMatches: [],
    error: null,
    filters: {
      minScore: 0,
      categories: [],
      levels: [],
      types: [],
      searchQuery: '',
    },
  });

  readonly state = this.state$.asObservable();
  readonly matches$ = this.state$.pipe(map((s: JobMatchState) => s.filteredMatches), distinctUntilChanged());
  readonly isLoading$ = this.state$.pipe(map((s: JobMatchState) => s.isLoading), distinctUntilChanged());

  /**
   * Core matching pipeline: fetches jobs, scores them, and sorts by match.
   */
  matchJobsForResume(extractedSkills: string[]): Observable<JobMatch[]> {
    this.updateState({ isLoading: true, error: null });
    const normalizedResumeSkills = extractedSkills.map((s: string) => this.normalizeSkill(s));

    return this.http.get<Job[]>(this.jobsUrl).pipe(
      map((jobs: Job[]) => {
        const matches = jobs.map((job: Job) => this.scoreJobMatch(job, normalizedResumeSkills));
        const sorted = matches.sort((a: JobMatch, b: JobMatch) => b.matchScore - a.matchScore);
        return sorted;
      }),
      tap((matches: JobMatch[]) => this.updateState({
        isLoading: false,
        matches,
        filteredMatches: this.applyFilters(matches, this.state$.value.filters),
      })),
      catchError((error: any) => {
        this.updateState({ isLoading: false, error: error.message });
        return of([]);
      })
    );
  }

  /**
   * Scores a single job against resume skills.
   */
  private scoreJobMatch(job: Job, normalizedResumeSkills: string[]): JobMatch {
    const normalizedJobSkills = job.skills.map(s => this.normalizeSkill(s));
    
    let totalWeight = 0;
    const matchingSkills: string[] = [];
    const missingSkills: string[] = [];

    for (const jobSkill of job.skills) {
      const normalizedJobSkill = this.normalizeSkill(jobSkill);
      
      // Exact match
      if (normalizedResumeSkills.includes(normalizedJobSkill)) {
        totalWeight += 1.0;
        matchingSkills.push(jobSkill);
        continue;
      }
      
      // Alias match
      const aliasMatch = this.findAliasMatch(normalizedJobSkill, normalizedResumeSkills);
      if (aliasMatch) {
        totalWeight += 0.95;
        matchingSkills.push(jobSkill);
        continue;
      }
      
      // Semantic group match
      const groupScore = this.findGroupMatch(normalizedJobSkill, normalizedResumeSkills);
      if (groupScore > 0) {
        totalWeight += 0.6;
        matchingSkills.push(jobSkill + '*');
        continue;
      }
      
      missingSkills.push(jobSkill);
    }

    const rawScore = job.skills.length > 0 
      ? (totalWeight / job.skills.length) * 100 
      : 0;
    
    const matchScore = Math.round(Math.min(rawScore, 100));
    const matchCategory = this.categorizeMatch(matchScore);
    
    const strengthAreas = this.identifyStrengthAreas(matchingSkills, job);
    const developmentAreas = this.identifyDevelopmentAreas(missingSkills, job);

    return {
      ...job,
      matchScore,
      matchingSkills: matchingSkills.map(s => s.replace('*', '')),
      missingSkills,
      matchCategory,
      strengthAreas,
      developmentAreas,
    };
  }

  private normalizeSkill(skill: string): string {
    const lower = skill.toLowerCase().trim();
    return (this.SKILL_ALIASES[lower] ?? skill).toLowerCase();
  }

  private findAliasMatch(jobSkill: string, resumeSkills: string[]): boolean {
    const canonical = Object.values(this.SKILL_ALIASES)
      .find(v => v.toLowerCase() === jobSkill);
    if (!canonical) return false;
    return resumeSkills.some(rs => rs === canonical.toLowerCase());
  }

  private findGroupMatch(jobSkill: string, resumeSkills: string[]): number {
    for (const groupSkills of Object.values(this.SKILL_GROUPS)) {
      const normalizedGroup = groupSkills.map(s => s.toLowerCase());
      if (normalizedGroup.includes(jobSkill)) {
        const hasAnyGroupSkill = resumeSkills.some(rs => normalizedGroup.includes(rs));
        return hasAnyGroupSkill ? 1 : 0;
      }
    }
    return 0;
  }

  private categorizeMatch(score: number): MatchCategory {
    if (score >= 75) return 'excellent';
    if (score >= 55) return 'good';
    if (score >= 35) return 'fair';
    return 'low';
  }

  private identifyStrengthAreas(matchingSkills: string[], job: Job): string[] {
    const areas: string[] = [];
    if (matchingSkills.length >= job.skills.length * 0.7) areas.push('Strong technical alignment');
    if (matchingSkills.some(s => ['TypeScript', 'JavaScript', 'Python'].includes(s))) areas.push('Core language proficiency');
    return areas;
  }

  private identifyDevelopmentAreas(missingSkills: string[], job: Job): string[] {
    return missingSkills.slice(0, 3).map(skill => `Learn ${skill}`);
  }

  updateFilters(filters: Partial<JobMatchFilters>): void {
    const newFilters = { ...this.state$.value.filters, ...filters };
    const filteredMatches = this.applyFilters(this.state$.value.matches, newFilters);
    this.updateState({ filters: newFilters, filteredMatches });
  }

  private applyFilters(matches: JobMatch[], filters: JobMatchFilters): JobMatch[] {
    return matches.filter(match => {
      if (match.matchScore < filters.minScore) return false;
      if (filters.categories.length && !filters.categories.includes(match.category)) return false;
      if (filters.levels.length && !filters.levels.includes(match.level)) return false;
      if (filters.types.length && !filters.types.includes(match.type)) return false;
      if (filters.searchQuery) {
        const q = filters.searchQuery.toLowerCase();
        return match.title.toLowerCase().includes(q) ||
               match.company.toLowerCase().includes(q) ||
               match.skills.some(s => s.toLowerCase().includes(q));
      }
      return true;
    });
  }

  private updateState(partial: Partial<JobMatchState>): void {
    this.state$.next({ ...this.state$.value, ...partial });
  }
}
