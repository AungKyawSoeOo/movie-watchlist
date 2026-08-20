import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { throwError, catchError } from 'rxjs';

export const errorHandlerInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: unknown) => {
      let friendlyMessage = 'An unexpected error occurred. Please try again.';

      if (error instanceof HttpErrorResponse) {
        if (error.status === 0) {
          friendlyMessage = 'Network connection issue. Please check your internet connection.';
        } else if (error.status === 401) {
          friendlyMessage = 'Unauthorized. Please check if your TMDB API Key is valid.';
        } else if (error.status === 404) {
          friendlyMessage = 'The requested movie or resource could not be found.';
        } else if (error.status === 429) {
          friendlyMessage = 'Your request count (#) is over the allowed limit of (40)';
        }
      }
      return throwError(() => new Error(friendlyMessage));
    })
  );
};
