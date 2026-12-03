import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import type { Gemeinde, GemeindenAntwort, Ort, Verband } from './models';

export interface KontaktAnfrage { gemeindeId: string; vorname: string; kontakt: string; nachricht: string; einwilligung: boolean }

@Injectable({ providedIn: 'root' })
export class Api {
  private http = inject(HttpClient);
  gemeinden(ort: Ort, radiusKm: number) {
    return this.http.get<GemeindenAntwort>('/api/gemeinden', { params: { lat: ort.lat, lon: ort.lon, radiusKm } });
  }
  verzeichnis() { return this.http.get<{ stand: string; gemeinden: Gemeinde[] }>('/api/verzeichnis'); }
  verbaende() { return this.http.get<{ stand: string; verbaende: Verband[] }>('/api/verbaende'); }
  gemeinde(id: string) { return this.http.get<Gemeinde>(`/api/gemeinden/${encodeURIComponent(id)}`); }
  orte(q: string) { return this.http.get<{ orte: Ort[] }>('/api/orte', { params: { q } }).pipe(map((r) => r.orte)); }
  kontakt(a: KontaktAnfrage) { return this.http.post<{ status: string; hinweis: string; an: string }>('/api/kontaktanfragen', a); }
}

export function fehlertext(e: unknown): string {
  if (e instanceof HttpErrorResponse) {
    if (e.status === 0 || e.status === 504) return 'Der Server ist nicht erreichbar. Läuft das Backend?';
    return (e.error as { fehler?: string } | null)?.fehler ?? 'Etwas ist schiefgelaufen.';
  }
  return 'Etwas ist schiefgelaufen.';
}
