import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ToastService } from '../services/toast.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);
  
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // Don't show toast for Gemini errors — handled in service
      if (req.url.includes('generativelanguage.googleapis.com')) {
        return throwError(() => error);
      }
      
      let message = 'Something went wrong. Please try again.';
      if (error.status === 0) message = 'Cannot connect to server. Is json-server running?';
      else if (error.status === 404) message = 'Resource not found.';
      else if (error.status >= 500) message = 'Server error. Please try again later.';
      
      toast.error('Request Failed', message);
      return throwError(() => error);
    })
  );
};
