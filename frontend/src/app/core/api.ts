import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, shareReplay, throwError } from 'rxjs';
import { BEREICHE } from './bereich';
import type { Bereich, Gemeinde, GemeindenAntwort, Ort, Verband } from './models';

export interface KontaktAnfrage { gemeindeId: string; vorname: string; kontakt: string; nachricht: string; einwilligung: boolean }

/** Beim Build gesetzt (angular.json, Konfiguration «pages»): Hosting ohne Backend, z. B. auf GitHub Pages. */
declare const STATISCHE_DATEN: boolean | undefined;
/**
 * Statischer Modus: Alle Freikirchen und alle Kirchen der Landeskirchen der Schweiz sind beim Build vorberechnet
 * (backend/scripts/baue-statisch.ts) und liegen als daten/gemeinden*.json bei der Seite – eine Datei pro Bereich.
 * Die Ortssuche fragt geo.admin.ch direkt.
 */
export const STATISCH = typeof STATISCHE_DATEN !== 'undefined' && STATISCHE_DATEN;

const GEO_ADMIN = 'https://api3.geo.admin.ch/rest/services/api/SearchServer';

@Injectable({ providedIn: 'root' })
export class Api {
  private http = inject(HttpClient);
  // Relative Pfade: funktionieren auch unter einem Unterpfad wie /freikirchen/
  private statisch = new Map<Bereich, Observable<{ stand: string; gemeinden: Gemeinde[] }>>();
  private statischeDaten(b: Bereich) {
    if (!this.statisch.has(b)) this.statisch.set(b, this.http.get<{ stand: string; gemeinden: Gemeinde[] }>(BEREICHE[b].datei).pipe(shareReplay(1)));
    return this.statisch.get(b)!;
  }

  gemeinden(ort: Ort, radiusKm: number, konfession: Bereich) {
    return this.http.get<GemeindenAntwort>('/api/gemeinden', { params: { lat: ort.lat, lon: ort.lon, radiusKm, konfession } });
  }
  verzeichnis(b: Bereich) {
    return STATISCH ? this.statischeDaten(b) : this.http.get<{ stand: string; gemeinden: Gemeinde[] }>('/api/verzeichnis', { params: { konfession: b } });
  }
  verbaende() { return this.http.get<{ stand: string; standLandeskirchen?: string; verbaende: Verband[] }>(STATISCH ? 'daten/verbaende.json' : '/api/verbaende'); }
  gemeinde(id: string, b: Bereich): Observable<Gemeinde> {
    if (!STATISCH) return this.http.get<Gemeinde>(`/api/gemeinden/${encodeURIComponent(id)}`);
    return this.statischeDaten(b).pipe(map((d) => {
      const g = d.gemeinden.find((x) => x.id === id || x.verzeichnisId === id);
      if (!g) throw new HttpErrorResponse({ status: 404, error: { fehler: 'Gemeinde nicht gefunden.' } });
      return g;
    }));
  }
  orte(q: string): Observable<Ort[]> {
    if (!STATISCH) return this.http.get<{ orte: Ort[] }>('/api/orte', { params: { q } }).pipe(map((r) => r.orte));
    const params = { searchText: q, type: 'locations', origins: 'gg25,zipcode,address', limit: 8, sr: 4326 };
    return this.http.get<{ results?: { attrs: { label: string; lat: number; lon: number } }[] }>(GEO_ADMIN, { params })
      .pipe(map((j) => (j.results ?? []).map((r) => ({ label: r.attrs.label.replace(/<[^>]+>/g, '').trim(), lat: r.attrs.lat, lon: r.attrs.lon }))));
  }
  kontakt(a: KontaktAnfrage) {
    if (STATISCH) return throwError(() => new HttpErrorResponse({ status: 503, error: { fehler: 'In dieser Vorschau werden keine Nachrichten versendet.' } }));
    return this.http.post<{ status: string; hinweis: string; an: string }>('/api/kontaktanfragen', a);
  }
}

export function fehlertext(e: unknown): string {
  if (e instanceof HttpErrorResponse) {
    if (e.status === 0 || e.status === 504) return STATISCH ? 'Die Daten konnten nicht geladen werden. Bitte lade die Seite neu.' : 'Der Server ist nicht erreichbar. Läuft das Backend?';
    return (e.error as { fehler?: string } | null)?.fehler ?? 'Etwas ist schiefgelaufen.';
  }
  return 'Etwas ist schiefgelaufen.';
}
