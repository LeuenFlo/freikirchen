import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { catchError, of } from 'rxjs';
import { Api } from './api';
import { lade, speichere } from './speicher';
import type { Gemeinde, Verband } from './models';

export interface Gemerkt { id: string; name: string; verband?: string; verbandSlug?: string }

@Injectable({ providedIn: 'root' })
export class MerklisteStore {
  readonly eintraege = signal<Gemerkt[]>(lade('kf-gemerkt', []));
  constructor() { effect(() => speichere('kf-gemerkt', this.eintraege())); }
  ist(id: string) { return this.eintraege().some((e) => e.id === id); }
  umschalten(g: Gemeinde): boolean {
    if (this.ist(g.id)) { this.eintraege.update((l) => l.filter((e) => e.id !== g.id)); return false; }
    this.eintraege.update((l) => [...l, { id: g.id, name: g.name, verband: g.verband, verbandSlug: g.verbandSlug }]);
    return true;
  }
}

@Injectable({ providedIn: 'root' })
export class Toast {
  readonly text = signal<string | null>(null);
  private t?: ReturnType<typeof setTimeout>;
  zeige(s: string) { this.text.set(s); clearTimeout(this.t); this.t = setTimeout(() => this.text.set(null), 3800); }
}

/** Freikirchen-Verbände mit Logo und Farbe (einmal geladen). */
@Injectable({ providedIn: 'root' })
export class VerbandStore {
  readonly liste = signal<Verband[]>([]);
  readonly stand = signal('');
  private nachSlug = computed(() => new Map(this.liste().map((v) => [v.slug, v])));

  constructor() {
    inject(Api).verbaende().pipe(catchError(() => of({ stand: '', verbaende: [] as Verband[] })))
      .subscribe((r) => { this.liste.set(r.verbaende); this.stand.set(r.stand); });
  }
  finde(slug: string | undefined): Verband | undefined { return slug ? this.nachSlug().get(slug) : undefined; }
}
