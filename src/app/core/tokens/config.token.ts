import { InjectionToken } from '@angular/core';
import { environment } from '../../../environments/environment';

export interface AppConfig {
  apiUrl: string;
  apiKey: string | null;
}

export const APP_CONFIG = new InjectionToken<AppConfig>('app.config');

export function provideAppConfig(): AppConfig {

  return {
    apiUrl: environment.tmdbApiUrl,
    apiKey: environment.tmdbApiKey || null
  };
}
