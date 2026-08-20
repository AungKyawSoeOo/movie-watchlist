import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { routes } from './app.routes';
import { APP_CONFIG, provideAppConfig } from './core/tokens/config.token';
import { tmdbAuthInterceptor } from './core/interceptors/tmdb-auth.interceptor';
import { errorHandlerInterceptor } from './core/interceptors/error-handler.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(
      withInterceptors([
        tmdbAuthInterceptor,
        errorHandlerInterceptor
      ])
    ),
    {
      provide: APP_CONFIG,
      useFactory: provideAppConfig
    }
  ]
};
