import { Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/landing/landing').then((m) => m.Landing) },
  { path: 'carte', loadComponent: () => import('./pages/list/list').then((m) => m.List) },
  { path: 'carte/:slug', loadComponent: () => import('./pages/wine-detail/wine-detail').then((m) => m.WineDetail) },
  { path: 'mentions-legales', loadComponent: () => import('./pages/mentions-legales/mentions-legales').then((m) => m.MentionsLegales) },
  { path: 'confidentialite', loadComponent: () => import('./pages/confidentialite/confidentialite').then((m) => m.Confidentialite) },
  { path: 'login', loadComponent: () => import('./pages/login/login').then((m) => m.Login), title: 'Connexion · Les amis du bon Bourgogne' },
  { path: 'admin', canActivate: [authGuard], loadComponent: () => import('./pages/admin/admin').then((m) => m.Admin), title: 'Admin · Les amis du bon Bourgogne' },
  { path: '**', redirectTo: '' },
];
