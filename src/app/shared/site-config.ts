import { DOCUMENT, InjectionToken, inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';

export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', { factory: () => '' });

export const SITE_URL = new InjectionToken<string>('SITE_URL', {
  factory: () => inject(DOCUMENT).location.origin,
});

export const apiBaseInterceptor: HttpInterceptorFn = (req, next) => {
  const base = inject(API_BASE_URL);
  return base && req.url.startsWith('/api/') ? next(req.clone({ url: base + req.url })) : next(req);
};
