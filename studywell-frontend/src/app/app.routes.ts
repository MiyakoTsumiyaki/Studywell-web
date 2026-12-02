import { Routes } from '@angular/router';
import { authGuard } from './guards/auth-guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login').then(m => m.Login)
  },

  {
    path: '',
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./dashboard/dashboard').then(m => m.Dashboard)
      },
      {
        path: 'tasks',
        loadComponent: () =>
          import('./pages/tasks/tasks').then(m => m.Tasks)
      },
      {
        path: 'schedule',
        loadComponent: () =>
          import('./pages/schedule/schedule').then(m => m.Schedule)
      },
      {
        path: 'focus',
        loadComponent: () =>
          import('./pages/focus/focus').then(m => m.Focus)
      },
      {
        path: 'mood',
        loadComponent: () =>
          import('./pages/mood/mood').then(m => m.Mood)
      },
      {
        path: 'wellbeing',
        loadComponent: () =>
          import('./pages/wellbeing/wellbeing').then(m => m.Wellbeing)
      },
      {
        path: 'progress',
        loadComponent: () =>
          import('./pages/progress/progress').then(m => m.Progress)
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./pages/settings/settings').then(m => m.Settings)
      }
    ]
  }
];