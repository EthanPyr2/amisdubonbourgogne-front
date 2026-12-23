import { mergeApplicationConfig, ApplicationConfig } from '@angular/core';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { appConfig } from './app.config';
import { serverRoutes } from './app.routes.server';
import { API_BASE_URL, SITE_URL } from './shared/site-config';

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(withRoutes(serverRoutes)),
    { provide: API_BASE_URL, useValue: process.env['API_URL'] ?? 'http://localhost:8080' },
    { provide: SITE_URL, useValue: (process.env['SITE_URL'] ?? 'http://localhost:4200').replace(/\/$/, '') },
  ],
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
