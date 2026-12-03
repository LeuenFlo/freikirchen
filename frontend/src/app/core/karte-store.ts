import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { EMPTY, catchError, debounceTime, filter, finalize, from, map, mergeMap, of } from 'rxjs';
import { Api, STATISCH, fehlertext } from './api';
import { lade, speichere } from './speicher';
import { Toast } from './stores';
import { distanzKm } from './zeit';
import type { Gemeinde, Ort } from './models';

export interface Ausschnitt { nord: number; sued: number; west: number; ost: number; zoom: number; lat: number; lon: number }
export interface Filter { verbaende: string[]; sprache: string | null; nurMitZeiten: boolean }
/** Befehl an die Karte: einen Punkt zeigen oder – mit `grenzen` – einen Bereich rund um den Punkt. */
export interface Fokus { lat: number; lon: number; zoom?: number; grenzen?: [number, number][]; n: number }
export interface Standort { lat: number; lon: number; genauM?: number }
/** Worauf sich Reihenfolge und Distanzen der Liste beziehen. */
export interface Bezug { lat: number; lon: number; art: 'standort' | 'suchort' | 'mitte' }

/** Ab diesem Zoom werden zum Verzeichnis die OSM-Daten des Ausschnitts nachgeladen. */
export const DETAIL_ZOOM = 13;
/** Raster für das Nachladen: feste Zellen, damit das Backend (und Overpass) den Cache trifft. */
const ZELLE_GRAD = 0.1;
const ZELLE_RADIUS_KM = 7;
const MAX_ZELLEN = 12;
/** So viele der nächsten Freikirchen kommen nach der Ortung sicher ins Bild. */
const NAECHSTE = 4;
const NAECHSTE_SUCHORT = 6;
const NAECHSTE_MAX_KM = 40;

export const LEERER_FILTER: Filter = { verbaende: [], sprache: null, nurMitZeiten: false };

export const sprachenVon = (g: Gemeinde) => (g.sprache ?? 'de').split(',').map((x) => x.trim()).filter(Boolean);

/**
 * Zustand der Karte: alle Freikirchen (Verzeichnis + nachgeladene Details), Filter, Kartenausschnitt,
 * Auswahl und eigener Standort. Karte, Liste und Profil lesen alle aus diesem Store.
 */
@Injectable({ providedIn: 'root' })
export class KartenStore {
  private api = inject(Api);
  private toast = inject(Toast);
  /** Touch-Geräte kennen kein Hover: dort bliebe die Hervorhebung nach dem Antippen hängen. */
  private kannHover = matchMedia('(hover: hover)').matches;

  readonly basis = signal<Gemeinde[]>([]);
  readonly laedt = signal(true);
  readonly fehler = signal<string | null>(null);
  private zellen = signal<ReadonlyMap<string, Gemeinde[]>>(new Map());
  private zellenInArbeit = new Set<string>();
  readonly laedtDetails = signal(0);

  readonly ausschnitt = signal<Ausschnitt | null>(null);
  readonly standort = signal<Standort | null>(null);
  readonly ortet = signal(false);
  /** In der Suche gewählter Ort: Bezugspunkt der Liste, solange er im Bild ist. */
  readonly suchort = signal<Ort | null>(null);
  private umgebungOffen: (() => void) | null = null;
  readonly auswahl = signal<string | null>(null);
  readonly hover = signal<string | null>(null);
  readonly fokus = signal<Fokus | null>(null);
  /** Wie viel der Karte von Suche (oben) und Sheet (unten) verdeckt ist (px). Die Karte zentriert Ziele im sichtbaren Teil. */
  readonly verdeckt = signal({ oben: 0, unten: 0 });
  readonly filter = signal<Filter>({ ...LEERER_FILTER, ...lade<Partial<Filter>>('kf-filter', {}) });

  /** Verzeichnis und Details zusammen; ein zusammengeführter Eintrag ersetzt seinen Verzeichniseintrag. */
  readonly alle = computed(() => {
    const nachId = new Map<string, Gemeinde>();
    const ersetzt = new Set<string>();
    for (const liste of this.zellen().values()) for (const g of liste) {
      nachId.set(g.id, g);
      if (g.verzeichnisId) ersetzt.add(g.verzeichnisId);
    }
    for (const g of this.basis()) if (!nachId.has(g.id) && !ersetzt.has(g.id)) nachId.set(g.id, g);
    return [...nachId.values()];
  });

  readonly filterAktiv = computed(() => {
    const f = this.filter();
    return f.verbaende.length + (f.sprache ? 1 : 0) + (f.nurMitZeiten ? 1 : 0);
  });

  readonly gefiltert = computed(() => {
    const f = this.filter();
    const vb = new Set(f.verbaende);
    return this.alle().filter((g) =>
      (!vb.size || vb.has(g.verbandSlug ?? 'ohne'))
      && (!f.sprache || sprachenVon(g).includes(f.sprache))
      && (!f.nurMitZeiten || g.gottesdienste.length > 0));
  });

  private imBild(p: { lat: number; lon: number } | null) {
    const a = this.ausschnitt();
    return !!a && !!p && p.lat <= a.nord && p.lat >= a.sued && p.lon >= a.west && p.lon <= a.ost;
  }
  /** Liegt der eigene Standort im sichtbaren Kartenausschnitt? */
  readonly standortImBild = computed(() => this.imBild(this.standort()));

  /**
   * Bezugspunkt für Reihenfolge und Distanzen in der Liste: der gesuchte Ort, solange er im Bild ist,
   * sonst der eigene Standort, sonst die Kartenmitte.
   */
  readonly bezug = computed<Bezug | null>(() => {
    const so = this.suchort(), st = this.standort(), a = this.ausschnitt();
    if (so && this.imBild(so)) return { lat: so.lat, lon: so.lon, art: 'suchort' };
    if (st) return { lat: st.lat, lon: st.lon, art: 'standort' };
    return a ? { lat: a.lat, lon: a.lon, art: 'mitte' } : null;
  });

  readonly imAusschnitt = computed(() => {
    const a = this.ausschnitt(), b = this.bezug();
    const liste = a ? this.gefiltert().filter((g) => g.lat <= a.nord && g.lat >= a.sued && g.lon >= a.west && g.lon <= a.ost) : this.gefiltert();
    if (!b) return liste;
    return liste.map((g) => ({ ...g, distanzKm: distanzKm(b.lat, b.lon, g.lat, g.lon) })).sort((x, y) => x.distanzKm - y.distanzKm);
  });

  constructor() {
    this.ladeBasis();
    effect(() => speichere('kf-filter', this.filter()));
    toObservable(this.ausschnitt).pipe(
      debounceTime(450),
      // Statischer Modus: alle Gemeinden sind schon vorberechnet, es gibt nichts nachzuladen
      filter((a): a is Ausschnitt => !STATISCH && !!a && a.zoom >= DETAIL_ZOOM),
      map((a) => this.zellenFuer(a).filter((z) => !this.zellen().has(z.key) && !this.zellenInArbeit.has(z.key))),
      filter((z) => z.length > 0 && z.length <= MAX_ZELLEN),
      // Nicht abbrechen, wenn die Karte weiterbewegt wird: die Zellen werden ohnehin gebraucht und gecacht.
      mergeMap((zellen) => from(zellen).pipe(
        mergeMap((z) => {
          this.zellenInArbeit.add(z.key);
          this.laedtDetails.update((n) => n + 1);
          return this.api.gemeinden({ label: '', lat: z.lat, lon: z.lon }, ZELLE_RADIUS_KM).pipe(
            map((r) => ({ key: z.key, gemeinden: r.gemeinden })),
            // Fehler beim Nachladen sind nicht schlimm: das Verzeichnis bleibt sichtbar.
            catchError(() => of(null)),
            finalize(() => { this.zellenInArbeit.delete(z.key); this.laedtDetails.update((n) => n - 1); }),
          );
        }, 3),
      )),
    ).subscribe((r) => {
      if (!r) return;
      this.zellen.update((m) => new Map(m).set(r.key, r.gemeinden));
    });
  }

  ladeBasis() {
    this.laedt.set(true);
    this.fehler.set(null);
    this.api.verzeichnis().pipe(catchError((e) => { this.fehler.set(fehlertext(e)); this.laedt.set(false); return EMPTY; }))
      .subscribe((r) => {
        this.basis.set(r.gemeinden);
        this.laedt.set(false);
        this.umgebungOffen?.();
      });
  }

  finde(id: string): Gemeinde | undefined { return this.alle().find((g) => g.id === id || g.verzeichnisId === id); }

  zeige(lat: number, lon: number, zoom?: number) { this.fokus.set({ lat, lon, zoom, n: (this.fokus()?.n ?? 0) + 1 }); }

  zeigeHover(id: string | null) { if (this.kannHover) this.hover.set(id); }

  /**
   * Eigenen Standort bestimmen und die nächsten Freikirchen ins Bild holen.
   * `leise`: ohne Fehlermeldung (beim Start der App, wenn der Standort schon freigegeben ist).
   * Der Standort bleibt im Speicher des Geräts und wird nirgends hingeschickt oder gespeichert.
   */
  ortung(opt: { leise?: boolean } = {}) {
    const melde = (t: string) => { if (!opt.leise) this.toast.zeige(t); };
    if (!('geolocation' in navigator)) { melde('Dein Browser kann den Standort nicht ermitteln.'); return; }
    if (this.ortet()) return;
    this.ortet.set(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        this.ortet.set(false);
        const { latitude: lat, longitude: lon, accuracy } = p.coords;
        if (lat < 45.7 || lat > 47.9 || lon < 5.8 || lon > 10.6) { melde('Du bist ausserhalb der Schweiz. Suche nach einem Ort, um Freikirchen zu finden.'); return; }
        this.standort.set({ lat, lon, genauM: accuracy });
        this.suchort.set(null);
        this.zeigeUmgebung({ lat, lon });
      },
      (e) => {
        this.ortet.set(false);
        melde(e.code === e.PERMISSION_DENIED
          ? 'Der Standort ist nicht freigegeben. Suche stattdessen nach einem Ort.'
          : 'Der Standort konnte nicht ermittelt werden. Versuche es nochmals oder suche nach einem Ort.');
      },
      { enableHighAccuracy: true, timeout: 12_000, maximumAge: 60_000 },
    );
  }

  /** Ort aus der Suche: wird Bezugspunkt der Liste; die Karte zeigt ihn mit den Freikirchen rundherum. */
  zeigeOrt(o: Ort) {
    this.suchort.set(o);
    this.zeigeUmgebung(o, NAECHSTE_SUCHORT, 14.5);
  }

  /** Karte auf einen Punkt richten – so weit herausgezoomt, dass die nächsten Freikirchen rundherum sichtbar sind. */
  zeigeUmgebung(um: { lat: number; lon: number }, anzahl = NAECHSTE, maxZoom = 15.5) {
    if (this.laedt()) { this.umgebungOffen = () => this.zeigeUmgebung(um, anzahl, maxZoom); return; }
    this.umgebungOffen = null;
    const naechste = this.gefiltert()
      .map((g) => ({ g, d: distanzKm(um.lat, um.lon, g.lat, g.lon) }))
      .sort((a, b) => a.d - b.d).slice(0, anzahl).filter((x) => x.d <= NAECHSTE_MAX_KM);
    this.fokus.set({ lat: um.lat, lon: um.lon, zoom: maxZoom, grenzen: naechste.map((x) => [x.g.lat, x.g.lon]), n: (this.fokus()?.n ?? 0) + 1 });
  }

  setzeFilter(f: Partial<Filter>) { this.filter.update((alt) => ({ ...alt, ...f })); this.nachFilter(); }
  filterZuruecksetzen() { this.filter.set({ ...LEERER_FILTER }); this.nachFilter(); }

  /** Filter geändert und Standort oder Suchort im Bild: Ausschnitt so anpassen, dass die nächsten passenden Gemeinden sichtbar sind. */
  private nachFilter() {
    const b = this.bezug();
    if (!b || b.art === 'mitte' || !this.imBild(b)) return;
    if (b.art === 'suchort') this.zeigeUmgebung(b, NAECHSTE_SUCHORT, 14.5); else this.zeigeUmgebung(b);
  }

  private zellenFuer(a: Ausschnitt) {
    const z: { key: string; lat: number; lon: number }[] = [];
    for (let i = Math.floor(a.sued / ZELLE_GRAD); i <= Math.floor(a.nord / ZELLE_GRAD); i++) {
      for (let j = Math.floor(a.west / ZELLE_GRAD); j <= Math.floor(a.ost / ZELLE_GRAD); j++) {
        const lat = +((i + 0.5) * ZELLE_GRAD).toFixed(3), lon = +((j + 0.5) * ZELLE_GRAD).toFixed(3);
        if (lat < 45.7 || lat > 47.9 || lon < 5.8 || lon > 10.6) continue;
        z.push({ key: `${i}:${j}`, lat, lon });
      }
    }
    return z;
  }
}
