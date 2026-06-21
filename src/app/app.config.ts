import {
  ApplicationConfig,
  provideZonelessChangeDetection,
} from '@angular/core';
import {
  provideRouter,
  Routes,
  withHashLocation,
  withInMemoryScrolling,
} from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./home/home.component').then((m) => m.HomeComponent),
    pathMatch: 'full',
  },
  {
    path: 'projets',
    loadComponent: () =>
      import('./pages/projets/projets.component').then((m) => m.ProjetsComponent),
  },
  {
    path: 'organisations',
    loadComponent: () =>
      import('./pages/organisations/organisations.component').then(
        (m) => m.OrganisationsComponent,
      ),
  },
  {
    path: 'transmission',
    loadComponent: () =>
      import('./pages/transmission/transmission.component').then(
        (m) => m.TransmissionComponent,
      ),
  },
  { path: '**', redirectTo: '' },
];

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    // Hash routing keeps deep links working on GitHub Pages (no server rewrites).
    provideRouter(
      routes,
      withHashLocation(),
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }),
    ),
  ],
};
