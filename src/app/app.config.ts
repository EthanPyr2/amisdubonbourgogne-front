import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter, withInMemoryScrolling, withViewTransitions } from '@angular/router';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './auth/auth.interceptor';
import { apiBaseInterceptor } from './shared/site-config';
import { onViewTransitionCreated } from './shared/view-transitions';
import { providePrimeNG } from 'primeng/config';
import { AmisDuBonBourgognePreset } from './theme';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(
      routes,
      withInMemoryScrolling(),
      withViewTransitions({ skipInitialTransition: true, onViewTransitionCreated }),
    ),
    provideHttpClient(withFetch(), withInterceptors([apiBaseInterceptor, authInterceptor])),
    providePrimeNG({
      license:
        'eyJpZCI6IjIwYzM4ZjYyLTFhZjItNDk1OC1iZmEwLTAwN2YxYzU1MWZlNSIsInByb2R1Y3QiOiJwcmltZXVpIiwidGllciI6ImNvbW11bml0eSIsInR5cGUiOiJkZXYiLCJpYXQiOjE3OTQ4MjUxNDUsImV4cCI6MTgyNjM2MTE0NX0.eyP8a1btTBISsBh8vxxQOtBvbMbXP_4WB2VfWwSg3-iLW1u9N2Ae4gP2X69LFZD-PZ8B9k8jp30YjCqbELKQAQ',
      theme: {
        preset: AmisDuBonBourgognePreset,
        options: {
          cssLayer: { name: 'primeng', order: 'theme, base, primeng' },
        },
      },
    }),
    provideClientHydration(withEventReplay()),
  ]
};
