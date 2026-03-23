import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./layout/shell/shell.component').then(m => m.ShellComponent),
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
        title: 'Dashboard — SmartHire AI',
        data: { animation: 'dashboard' },
      },
      {
        path: 'analyzer',
        loadComponent: () => import('./features/resume-analyzer/resume-analyzer.component').then(m => m.ResumeAnalyzerComponent),
        title: 'Resume Analyzer — SmartHire AI',
        data: { animation: 'analyzer' },
      },
      {
        path: 'jobs',
        loadComponent: () => import('./features/job-matching/job-matching.component').then(m => m.JobMatchingComponent),
        title: 'Job Matches — SmartHire AI',
        data: { animation: 'jobs' },
      },
      {
        path: 'chat',
        loadComponent: () => import('./features/chat-assistant/chat-assistant.component').then(m => m.ChatAssistantComponent),
        title: 'AI Chat — SmartHire AI',
        data: { animation: 'chat' },
      },
      {
        path: 'history',
        loadComponent: () => import('./features/history/history.component').then(m => m.HistoryComponent),
        title: 'History — SmartHire AI',
        data: { animation: 'history' },
      },
    ],
  },
  {
    path: '**',
    loadComponent: () => import('./shared/components/not-found/not-found.component').then(m => m.NotFoundComponent),
    title: '404 — SmartHire AI',
  },
];
