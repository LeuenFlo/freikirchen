import { Routes } from '@angular/router';
import { KartenSeite } from './pages/karten-seite';

/** Die Karte bleibt bei jeder Navigation stehen; Liste, Profil und Merkliste wechseln im Panel. */
export const routes: Routes = [
  {
    path: '', component: KartenSeite,
    children: [
      { path: '', title: 'Freikirche finden', loadComponent: () => import('./pages/uebersicht').then((m) => m.Uebersicht) },
      { path: 'gemeinde/:id', title: 'Gemeinde – Freikirche finden', loadComponent: () => import('./pages/gemeinde').then((m) => m.GemeindeSeite) },
      { path: 'kriterien', title: 'Welche Gemeinden? – Freikirche finden', loadComponent: () => import('./pages/kriterien').then((m) => m.KriterienSeite) },
      { path: 'gemerkt', title: 'Gemerkt – Freikirche finden', loadComponent: () => import('./pages/gemerkt').then((m) => m.GemerktSeite) },
    ],
  },
  { path: '**', redirectTo: '' },
];
