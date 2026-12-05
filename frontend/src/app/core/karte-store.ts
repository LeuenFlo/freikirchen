import { Location } from '@angular/common';
import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { EMPTY, catchError, debounceTime, filter, finalize, from, map, mergeMap, of } from 'rxjs';
import { Api, STATISCH, fehlertext } from './api';
import { BEREICHE, bereichAusPfad } from './bereich';
import { lade, speichere } from './speicher';
import { Toast } from './stores';
import { distanzKm } from './zeit';
import type { Bereich, Gemeinde, Ort } from './models';

export interface Ausschnitt { nord: number; sued: number; west: number; ost: number; zoom: number; lat: number; lon: number }
/** `kapellen`: nur Landeskirchen – Kapellen sind standardmässig ausgeblendet (selten Gottesdienste). */
export interface Filter { verbaende: string[]; sprache: string | null; nurMitZeiten: boolean; kapellen: boolean }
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
/** So viele der nächsten Kirchen kommen nach der Ortung sicher ins Bild. */
const NAECHSTE = 4;
const NAECHSTE_SUCHORT = 6;
const NAECHSTE_MAX_KM = 40;

export const LEERER_FILTER: Filter = { verbaende: [], sprache: null, nurMitZeiten: false, kapellen: false };

export const sprachenVon = (g: Gemeinde) => (g.sprache ?? 'de').split(',').map((x) => x.trim()).filter(Boolean);

/** Gespeicherte Filter: früher ein einzelner Filter (Freikirchen), heute einer pro Bereich. */
function gespeicherteFilter(): Partial<Record<Bereich, Filter>> {
  const roh = lade<Record<string, unknown>>('kf-filter', {});
  if ('verbaende' in roh) return { frei: { ...LEERER_FILTER, ...(roh as Partial<Filter>) } };
  return roh as Partial<Record<Bereich, Filter>>;
}

/**
 * Zustand der Karte: alle Kirchen des aktiven Bereichs (Verzeichnis + nachgeladene Details), Filter, Kartenausschnitt,
 * Auswahl und eigener Standort. Karte, Liste und Profil lesen alle aus diesem Store.
 * Der Bereich (Freikirchen, reformiert, katholisch, christkatholisch) folgt der URL; Standort, Suchort und
 * Kartenausschnitt bleiben beim Wechsel erhalten.
 */
@Injectable({ providedIn: 'root' })
export class KartenStore {
  private api = inject(Api);
  private toast = inject(Toast);
  /** Touch-Geräte kennen kein Hover: dort bliebe die Hervorhebung nach dem Antippen hängen. */
  private kannHover = matchMedia('(hover: hover)').matches;

  /** Aktiver Bereich – aus der URL (Direktlinks wie /katholisch/gemeinde/… laden gleich die richtigen Daten). */
  readonly bereich = signal<Bereich>(bereichAusPfad(inject(Location).path()));
  readonly info = computed(() => BEREICHE[this.bereich()]);

  private daten = signal<Partial<Record<Bereich, Gemeinde[]>>>({});
  private ladend = new Set<Bereich>();
  private fehlerJe = signal<Partial<Record<Bereich, string>>>({});
  readonly basis = computed(() => this.daten()[this.bereich()] ?? []);
  readonly fehler = computed(() => this.fehlerJe()[this.bereich()] ?? null);
  readonly laedt = computed(() => !this.daten()[this.bereich()] && !this.fehler());
  /** Nachgeladene Zellen, Schlüssel «<bereich>:<i>:<j>» */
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
  private filterJe = signal<Partial<Record<Bereich, Filter>>>(gespeicherteFilter());
  readonly filter = computed<Filter>(() => ({ ...LEERER_FILTER, ...this.filterJe()[this.bereich()] }));

  /** Verzeichnis und Details zusammen; ein zusammengeführter Eintrag ersetzt seinen Verzeichniseintrag. */
  readonly alle = computed(() => {
    const nachId = new Map<string, Gemeinde>();
    const ersetzt = new Set<string>();
    const praefix = this.bereich() + ':';
    for (const [key, liste] of this.zellen()) {
      if (!key.startsWith(praefix)) continue;
      for (const g of liste) {
        nachId.set(g.id, g);
        if (g.verzeichnisId) ersetzt.add(g.verzeichnisId);
      }
    }
    for (const g of this.basis()) if (!nachId.has(g.id) && !ersetzt.has(g.id)) nachId.set(g.id, g);
    return [...nachId.values()];
  });

  readonly filterAktiv = computed(() => {
    const f = this.filter();
    return f.verbaende.length + (f.sprache ? 1 : 0) + (f.nurMitZeiten ? 1 : 0) + (f.kapellen ? 1 : 0);
  });

  readonly gefiltert = computed(() => {
    const f = this.filter();
    const vb = new Set(f.verbaende);
    return this.alle().filter((g) =>
      (!vb.size || vb.has(g.verbandSlug ?? 'ohne'))
      && (!f.sprache || sprachenVon(g).includes(f.sprache))
      && (!f.nurMitZeiten || g.gottesdienste.length > 0)
      && (f.kapellen || g.gebaeude !== 'kapelle'));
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
    // Bereich folgt der URL
    inject(Router).events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe((e) => this.bereich.set(bereichAusPfad(e.urlAfterRedirects)));
    // Daten des Bereichs einmal laden; nach einem Wechsel die Umgebung von Standort/Suchort neu zeigen
    let vorher: Bereich | null = null;
    effect(() => {
      const b = this.bereich();
      untracked(() => {
        if (!this.daten()[b]) this.ladeBasis();
        if (vorher && vorher !== b) this.nachFilter();
        vorher = b;
      });
    });
    effect(() => speichere('kf-filter', this.filterJe()));
    // Auch beim Wechsel des Bereichs: die Zellen des neuen Bereichs für denselben Ausschnitt laden
    toObservable(computed(() => ({ bereich: this.bereich(), a: this.ausschnitt() }))).pipe(
      debounceTime(450),
      map((x) => x.a),
      // Statischer Modus: alle Gemeinden sind schon vorberechnet, es gibt nichts nachzuladen
      filter((a): a is Ausschnitt => !STATISCH && !!a && a.zoom >= DETAIL_ZOOM),
      map((a) => this.zellenFuer(a).filter((z) => !this.zellen().has(z.key) && !this.zellenInArbeit.has(z.key))),
      filter((z) => z.length > 0 && z.length <= MAX_ZELLEN),
      // Nicht abbrechen, wenn die Karte weiterbewegt wird: die Zellen werden ohnehin gebraucht und gecacht.
      mergeMap((zellen) => from(zellen).pipe(
        mergeMap((z) => {
          this.zellenInArbeit.add(z.key);
          this.laedtDetails.update((n) => n + 1);
          return this.api.gemeinden({ label: '', lat: z.lat, lon: z.lon }, ZELLE_RADIUS_KM, z.bereich).pipe(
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
    const b = this.bereich();
    if (this.ladend.has(b)) return;
    this.ladend.add(b);
    this.fehlerJe.update((f) => ({ ...f, [b]: undefined }));
    this.api.verzeichnis(b).pipe(
      catchError((e) => { this.fehlerJe.update((f) => ({ ...f, [b]: fehlertext(e) })); return EMPTY; }),
      finalize(() => this.ladend.delete(b)),
    ).subscribe((r) => {
      this.daten.update((d) => ({ ...d, [b]: r.gemeinden }));
      if (this.bereich() === b) this.umgebungOffen?.();
    });
  }

  finde(id: string): Gemeinde | undefined { return this.alle().find((g) => g.id === id || g.verzeichnisId === id); }

  zeige(lat: number, lon: number, zoom?: number) { this.fokus.set({ lat, lon, zoom, n: (this.fokus()?.n ?? 0) + 1 }); }

  zeigeHover(id: string | null) { if (this.kannHover) this.hover.set(id); }

  /**
   * Eigenen Standort bestimmen und die nächsten Kirchen ins Bild holen.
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
        if (lat < 45.7 || lat > 47.9 || lon < 5.8 || lon > 10.6) { melde(`Du bist ausserhalb der Schweiz. Suche nach einem Ort, um ${this.info().plural} zu finden.`); return; }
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

  /** Ort aus der Suche: wird Bezugspunkt der Liste; die Karte zeigt ihn mit den Kirchen rundherum. */
  zeigeOrt(o: Ort) {
    this.suchort.set(o);
    this.zeigeUmgebung(o, NAECHSTE_SUCHORT, 14.5);
  }

  /** Karte auf einen Punkt richten – so weit herausgezoomt, dass die nächsten Kirchen rundherum sichtbar sind. */
  zeigeUmgebung(um: { lat: number; lon: number }, anzahl = NAECHSTE, maxZoom = 15.5) {
    if (this.laedt()) { this.umgebungOffen = () => this.zeigeUmgebung(um, anzahl, maxZoom); return; }
    this.umgebungOffen = null;
    const naechste = this.gefiltert()
      .map((g) => ({ g, d: distanzKm(um.lat, um.lon, g.lat, g.lon) }))
      .sort((a, b) => a.d - b.d).slice(0, anzahl).filter((x) => x.d <= NAECHSTE_MAX_KM);
    this.fokus.set({ lat: um.lat, lon: um.lon, zoom: maxZoom, grenzen: naechste.map((x) => [x.g.lat, x.g.lon]), n: (this.fokus()?.n ?? 0) + 1 });
  }

  setzeFilter(f: Partial<Filter>) {
    const b = this.bereich();
    this.filterJe.update((alt) => ({ ...alt, [b]: { ...LEERER_FILTER, ...alt[b], ...f } }));
    this.nachFilter();
  }
  filterZuruecksetzen() {
    const b = this.bereich();
    this.filterJe.update((alt) => ({ ...alt, [b]: { ...LEERER_FILTER } }));
    this.nachFilter();
  }

  /** Filter oder Bereich geändert und Standort oder Suchort im Bild: Ausschnitt so anpassen, dass die nächsten passenden Kirchen sichtbar sind. */
  private nachFilter() {
    const b = this.bezug();
    if (!b || b.art === 'mitte' || !this.imBild(b)) return;
    if (b.art === 'suchort') this.zeigeUmgebung(b, NAECHSTE_SUCHORT, 14.5); else this.zeigeUmgebung(b);
  }

  private zellenFuer(a: Ausschnitt) {
    const z: { key: string; lat: number; lon: number; bereich: Bereich }[] = [];
    const bereich = this.bereich();
    for (let i = Math.floor(a.sued / ZELLE_GRAD); i <= Math.floor(a.nord / ZELLE_GRAD); i++) {
      for (let j = Math.floor(a.west / ZELLE_GRAD); j <= Math.floor(a.ost / ZELLE_GRAD); j++) {
        const lat = +((i + 0.5) * ZELLE_GRAD).toFixed(3), lon = +((j + 0.5) * ZELLE_GRAD).toFixed(3);
        if (lat < 45.7 || lat > 47.9 || lon < 5.8 || lon > 10.6) continue;
        z.push({ key: `${bereich}:${i}:${j}`, lat, lon, bereich });
      }
    }
    return z;
  }
}
