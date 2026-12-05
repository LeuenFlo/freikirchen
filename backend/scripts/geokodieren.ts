/**
 * Geokodierung über geo.admin.ch – gemeinsam für das Freikirchen- und das Landeskirchen-Verzeichnis.
 * Ein Treffer der Adresssuche gilt nur, wenn PLZ bzw. Ort, Strasse und Hausnummer passen (`trefferPasst`);
 * sonst die Ortsmitte (`genau: false`). Ergebnisse werden in einer JSON-Datei zwischengespeichert.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { config } from '../src/config';
import { trefferPasst } from '../src/geo';

export type Treffer = { lat: number; lon: number; genau: boolean } | null;
export interface Adresse { strasse?: string; plz?: string; ort?: string }

const leer = (s: unknown) => (typeof s === 'string' && s.trim() ? s.trim() : undefined);

export class Geokodierer {
  private cache: Record<string, Treffer>;
  private neu = 0;
  private fehler = false;
  /** Nur den Zwischenspeicher nutzen (NUR_CACHE=1): keine Anfragen, fehlende Adressen bleiben ohne Lage. */
  readonly nurCache = process.env.NUR_CACHE === '1';
  readonly fehlend: string[] = [];
  constructor(private datei: string) {
    this.cache = existsSync(datei) ? JSON.parse(readFileSync(datei, 'utf8')) : {};
  }

  speichern() {
    if (this.nurCache) return; writeFileSync(this.datei, JSON.stringify(this.cache, null, 1) + '\n'); }

  private async suche(text: string, origins: string, limit = 3): Promise<{ lat: number; lon: number; origin: string; label: string }[]> {
    const url = `${config.geoAdminUrl}?type=locations&limit=${limit}&sr=4326&origins=${origins}&searchText=${encodeURIComponent(text)}`;
    for (let versuch = 0; ; versuch++) {
      try {
        const res = await fetch(url, { headers: { 'User-Agent': config.userAgent }, signal: AbortSignal.timeout(15_000) });
        if (!res.ok) throw new Error(`geo.admin.ch ${res.status}`);
        const j = (await res.json()) as { results?: { attrs: { lat: number; lon: number; origin: string; label: string } }[] };
        return (j.results ?? []).map((r) => r.attrs);
      } catch (e) {
        // Überlastet (503/429) oder Netzfehler: geduldig wiederholen (2, 6, 18, 54 s, dann jede Minute)
        // Nach mehreren Versuchen: diese Anfrage überspringen (Ergebnis wird nicht gespeichert, der nächste Lauf versucht es wieder)
        if (versuch >= 4) { console.warn(`geo.admin.ch: «${text}» (${origins}) – ${(e as Error).message}, übersprungen`); this.fehler = true; return []; }
        await new Promise((r) => setTimeout(r, 2000 * 3 ** versuch));
      }
    }
  }

  async geokodieren(g: Adresse): Promise<Treffer> {
    const strasse = leer(g.strasse), plz = leer(g.plz), ort = leer(g.ort);
    const schluessel = [strasse, plz, ort].join('|');
    if (schluessel in this.cache) return this.cache[schluessel];
    if (this.nurCache) { this.fehlend.push(schluessel); return null; }
    let t: Treffer = null;
    this.fehler = false;
    if (strasse && (plz || ort)) {
      // Abgekürzte Strassen («Seminarstr. 37») findet die Suche schlechter; Biel schreibt «Jakob-Strasse» statt «Jakobstrasse».
      const text = strasse.replace(/str\.(?=\s|\d|$)/i, 'strasse');
      for (const variante of new Set([text, text.replace(/([a-zäöü])strasse\b/i, '$1-Strasse')])) {
        // Nur übernehmen, wenn PLZ bzw. Ort passen (sonst ist es oft dieselbe Strasse in einem anderen Ort) und Strasse/Hausnummer stimmen.
        const treffer = (await this.suche(`${variante} ${plz ?? ''} ${ort ?? ''}`, 'address', 10)).filter((x) => (plz ? x.label.includes(plz) : !ort || x.label.toLowerCase().includes(ort.toLowerCase())));
        const r = treffer.find((x) => trefferPasst(variante, x.label)) ?? treffer.find((x) => trefferPasst(variante, x.label, true));
        if (r) { t = { lat: r.lat, lon: r.lon, genau: true }; break; }
      }
    }
    if (!t && (plz || ort)) {
      const r = (await this.suche(`${plz ?? ''} ${ort ?? ''}`.trim(), 'zipcode,gg25'))[0];
      if (r) t = { lat: r.lat, lon: r.lon, genau: false };
    }
    if (!t && ort) {
      // Weiler ohne eigene PLZ (z. B. Les Ecorcheresses): Ortsnamen im swisstopo-Namenbuch suchen
      const r = (await this.suche(ort, 'gazetteer'))[0];
      if (r) t = { lat: r.lat, lon: r.lon, genau: false };
    }
    if (this.fehler) return t;   // unvollständig gesucht: nicht zwischenspeichern
    this.cache[schluessel] = t;
    // Zwischendurch speichern: Bricht ein langer Lauf ab, ist die Arbeit nicht verloren.
    if (++this.neu % 100 === 0) this.speichern();
    await new Promise((r) => setTimeout(r, 350)); // geo.admin.ch schonen
    return t;
  }
}
