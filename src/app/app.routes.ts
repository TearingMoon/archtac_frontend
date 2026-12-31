import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './services/auth/auth.service';
import { Routes } from '@angular/router';
import { AuthView } from './features/auth/auth-view';

import { MainLayout } from './layout/main-layout';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'workspace/map' },
  { path: 'auth', pathMatch: 'full', redirectTo: 'auth/login' },
  { path: 'auth/:action', component: AuthView, title: 'Iniciar sesión | ArchTac' },
  {
    path: 'workspace',
    component: MainLayout,
    canActivate: [
      () => inject(AuthService).isAuthenticated() || inject(Router).parseUrl('/auth/login'),
    ],
    children: [
      {
        path: 'admin',
        title: 'Operadores | ArchTac',
        canActivate: [
          () => inject(AuthService).isAdmin() || inject(Router).parseUrl('/workspace/map'),
        ],
        loadComponent: () => import('./features/admin/operators').then((m) => m.Operators),
      },
      {
        path: 'activity',
        loadComponent: () => import('./features/activity/activity').then((m) => m.Activity),
        title: 'Actividad | ArchTac',
      },
      { path: '', pathMatch: 'full', redirectTo: 'map' },
      {
        path: 'map',
        loadComponent: () => import('./features/map/map-view').then((m) => m.MapView),
        title: 'Mapa | ArchTac',
      },
    ],
  },
  { path: '**', redirectTo: 'auth' },
];
