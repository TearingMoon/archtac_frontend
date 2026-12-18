import { Routes } from '@angular/router';
import { AuthView } from './views/auth-view';
import { HomeView } from './views/home-view';
import { MainLayout } from './layout/main-layout';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'auth/login' },
  { path: 'auth', redirectTo: 'auth/login' },
  { path: 'auth/:action', component: AuthView, title: 'Iniciar sesión | ArchTac' },
  {
    path: 'workspace',
    component: MainLayout,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'map' },
      { path: 'map', component: HomeView, title: 'Mapa | ArchTac' },
    ],
  },
  { path: '**', redirectTo: 'auth' },
];
