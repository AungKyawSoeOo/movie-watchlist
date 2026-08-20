import { HttpInterceptorFn, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { APP_CONFIG } from '../tokens/config.token';

export const tmdbAuthInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
) => {

  const config = inject(APP_CONFIG);

  if (req.url.startsWith('https://api.themoviedb.org/3')) {
      const authReq = req.clone({
        setParams: {
          api_key: config.apiKey || '',
        },
      });
      return next(authReq);
  }

  return next(req);
};
