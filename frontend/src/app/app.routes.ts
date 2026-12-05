import { Routes } from '@angular/router';
import { BEREICHE, BEREICH_LISTE, type BereichInfo } from './core/bereich';
import { KartenSeite } from './pages/karten-seite';

/** Dieselben Seiten in jedem Bereich: «/» (Freikirchen), «/reformiert», «/katholisch», «/christkatholisch». */
const seiten = (b: BereichInfo): Routes => {
  const p = b.pfad ? b.pfad + '/' : '';
  return [
    { path: b.pfad, title: b.titel, loadComponent: () => import('./pages/uebersicht').then((m) => m.Uebersicht) },
    { path: p + 'gemeinde/:id', title: `${b.id === 'frei' ? 'Gemeinde' : 'Kirche'} – ${b.titel}`, loadComponent: () => import('./pages/gemeinde').then((m) => m.GemeindeSeite) },
    { path: p + 'kriterien', title: `Was zeigt die Karte? – ${b.titel}`, loadComponent: () => import('./pages/kriterien').then((m) => m.KriterienSeite) },
    { path: p + 'gemerkt', title: `Gemerkt – ${b.titel}`, loadComponent: () => import('./pages/gemerkt').then((m) => m.GemerktSeite) },
  ];
};

/** Die Karte bleibt bei jeder Navigation stehen – auch beim Wechsel des Bereichs; Liste, Profil und Merkliste wechseln im Panel. */
export const routes: Routes = [
  { path: '', component: KartenSeite, children: BEREICH_LISTE.flatMap((b) => seiten(BEREICHE[b])) },
  { path: '**', redirectTo: '' },
];
