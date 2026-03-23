export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  type: JobType;
  salary: string;
  description: string;
  skills: string[];
  level: JobLevel;
  category: JobCategory;
  postedAt: string;
  logo: string;
}

export interface JobMatch extends Job {
  matchScore: number;         // 0-100
  matchingSkills: string[];
  missingSkills: string[];
  matchCategory: MatchCategory;
  strengthAreas: string[];
  developmentAreas: string[];
}

export type JobType = 'Full-time' | 'Part-time' | 'Contract' | 'Freelance' | 'Internship';
export type JobLevel = 'Entry' | 'Junior' | 'Mid' | 'Senior' | 'Lead' | 'Executive';
export type JobCategory = 'Frontend' | 'Backend' | 'Full Stack' | 'Mobile' | 'DevOps' | 'Data Science' | 'AI/ML' | 'Design' | 'Security' | 'QA';
export type MatchCategory = 'excellent' | 'good' | 'fair' | 'low';

export interface JobMatchState {
  isLoading: boolean;
  matches: JobMatch[];
  filteredMatches: JobMatch[];
  error: string | null;
  filters: JobMatchFilters;
}

export interface JobMatchFilters {
  minScore: number;
  categories: JobCategory[];
  levels: JobLevel[];
  types: JobType[];
  searchQuery: string;
}
