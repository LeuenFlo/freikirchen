import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { catchError, of } from 'rxjs';
import { Api } from './api';
import { lade, speichere } from './speicher';
import type { Bereich, Gemeinde, Verband } from './models';

/** Ein gemerkter Eintrag; `bereich` fehlt bei Einträgen aus der Zeit vor den Landeskirchen (= Freikirchen). */
export interface Gemerkt { id: string; name: string; verband?: string; verbandSlug?: string; bereich?: Bereich }

@Injectable({ providedIn: 'root' })
export class MerklisteStore {
  readonly eintraege = signal<Gemerkt[]>(lade('kf-gemerkt', []));
  constructor() { effect(() => speichere('kf-gemerkt', this.eintraege())); }
  ist(id: string) { return this.eintraege().some((e) => e.id === id); }
  umschalten(g: Gemeinde, bereich: Bereich): boolean {
    if (this.ist(g.id)) { this.eintraege.update((l) => l.filter((e) => e.id !== g.id)); return false; }
    this.eintraege.update((l) => [...l, { id: g.id, name: g.name, verband: g.verband, verbandSlug: g.verbandSlug, ...(bereich !== 'frei' ? { bereich } : {}) }]);
    return true;
  }
}

@Injectable({ providedIn: 'root' })
export class Toast {
  readonly text = signal<string | null>(null);
  private t?: ReturnType<typeof setTimeout>;
  zeige(s: string) { this.text.set(s); clearTimeout(this.t); this.t = setTimeout(() => this.text.set(null), 3800); }
}

/** Verbände aller Bereiche mit Logo und Farbe (einmal geladen): Freikirchen-Verbände, Kantonalkirchen, Bistümer. */
@Injectable({ providedIn: 'root' })
export class VerbandStore {
  readonly liste = signal<Verband[]>([]);
  /** Stand des Freikirchen-Verzeichnisses bzw. des Landeskirchen-Verzeichnisses */
  readonly stand = signal('');
  readonly standLandeskirchen = signal('');
  private nachSlug = computed(() => new Map(this.liste().map((v) => [v.slug, v])));

  constructor() {
    inject(Api).verbaende().pipe(catchError(() => of({ stand: '', standLandeskirchen: '', verbaende: [] as Verband[] })))
      .subscribe((r) => { this.liste.set(r.verbaende); this.stand.set(r.stand); this.standLandeskirchen.set(r.standLandeskirchen ?? ''); });
  }
  finde(slug: string | undefined): Verband | undefined { return slug ? this.nachSlug().get(slug) : undefined; }
  /** Verbände eines Bereichs (Freikirchen-Verbände haben keine Konfession). */
  von(b: Bereich): Verband[] { return this.liste().filter((v) => (v.konfession ?? 'frei') === b); }
  standVon(b: Bereich): string { return b === 'frei' ? this.stand() : this.standLandeskirchen(); }
}
