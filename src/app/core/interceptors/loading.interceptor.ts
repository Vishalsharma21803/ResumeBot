import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs';
import { AppStateService } from '../services/app-state.service';

let activeRequests = 0;

export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
  const appState = inject(AppStateService);
  
  // Skip Gemini calls — they have their own loading state
  if (req.url.includes('generativelanguage.googleapis.com')) {
    return next(req);
  }

  activeRequests++;
  appState.globalLoading.set(true);
  
  return next(req).pipe(
    finalize(() => {
      activeRequests--;
      if (activeRequests === 0) appState.globalLoading.set(false);
    })
  );
};
