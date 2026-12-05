import { existsSync, readFileSync } from 'node:fs';
import { konfessionAusName, verbandAusTags } from './konfession';
import { distanzKm } from './geo';
import { eindeutig, namensteile, verbandSlugAusName } from './verzeichnis';
import type { Gemeinde, Konfession } from './types';

/**
 * Zweite Datenquelle: «Religionslandkarte» des Kantons Bern (nur Kanton Bern).
 * Erzeugt mit `npm run import:be` (scripts/import-religionslandkarte.ts). Freie Nutzung, Quellenangabe Pflicht.
 */
export interface RlkEintrag {
  uuid: string;
  name: string;
  kategorie: string;      // z. B. "freikirchlich", "evangelisch-reformiert", "christlich, weitere"
  lat: number;
  lon: number;
  strasse?: string;
  plz?: string;
  ort?: string;
  website?: string;
  telefon?: string;       // nur offizielle Kontakte
  email?: string;
}

export const RLK_QUELLE = 'Religionslandkarte, Amt für Geoinformation des Kantons Bern';
export const RLK_PREFIX = 'be-';
/** Kategorie der Religionslandkarte für Gemeinden von Zugewanderten (meist eigene Sprache, oft zu Gast in einem anderen Haus). */
export const MIGRATIONSKIRCHE = 'evangelische Migrationskirche';

let eintraege: RlkEintrag[] = [];

export function ladeReligionslandkarte(datei: string | undefined): number {
  eintraege = [];
  if (datei && existsSync(datei)) eintraege = (JSON.parse(readFileSync(datei, 'utf8')) as { eintraege: RlkEintrag[] }).eintraege;
  return eintraege.length;
}

/** Kategorie der Religionslandkarte → Konfession. Nicht-trinitarische Gemeinschaften → null (wie bei OSM). */
export function konfessionAusKategorie(kategorie: string, name: string): Konfession | null {
  const k = kategorie.toLowerCase().trim();
  const n = name.toLowerCase();
  // Gilt für jede Kategorie: Der Kanton führt z. B. eine Gemeinde der Kirche Jesu Christi HLT als «freikirchlich».
  if (/christliche wissenschaft|heiligen der letzten tage|saints des derniers jours|zeugen jehovas|témoins de jéhovah|königreichssaal/.test(n)) return null;
  if (k === 'evangelisch-reformiert') return 'ref';
  if (k === 'römisch-katholisch') return 'kath';
  if (k === 'freikirchlich' || k === 'mennonitisch' || k === 'evangelische migrationskirche') return 'frei';
  if (k.includes('orthodox')) return 'orth';
  if (k === 'christkatholisch') return 'christkath';
  if (k === 'lutherisch' || k === 'anglikanisch') return 'weitere';
  // "christlich, weitere": anhand des Namens unterscheiden
  if (/neuapostol|néo-apostol/.test(n)) return 'weitere';
  if (/advent/.test(n)) return 'frei';
  return konfessionAusName(name) ?? 'weitere';
}

function denominationFuer(e: RlkEintrag): string | undefined {
  const k = e.kategorie.toLowerCase();
  if (k === 'christkatholisch') return 'christ_catholic';
  if (k === 'lutherisch') return 'lutheran';
  if (k === 'anglikanisch') return 'anglican';
  if (/neuapostol|néo-apostol/i.test(e.name)) return 'new_apostolic';
  return undefined;
}

export function rlkZuGemeinde(e: RlkEintrag): Gemeinde | null {
  const konfession = konfessionAusKategorie(e.kategorie, e.name);
  if (!konfession) return null;
  const denomination = denominationFuer(e);
  return {
    id: RLK_PREFIX + e.uuid,
    name: e.name,
    konfession,
    konfessionRoh: e.kategorie,
    verband: verbandAusTags({ name: e.name, ...(denomination ? { denomination } : {}) }, konfession),
    lat: e.lat, lon: e.lon,
    adresse: { strasse: e.strasse, plz: e.plz, ort: e.ort },
    gottesdienste: [],
    kontakt: { telefon: e.telefon, email: e.email, website: e.website },
    quelle: 'religionslandkarte-be',
    selbstgepflegt: false,
  };
}

export function rlkImUmkreis(lat: number, lon: number, radiusKm: number, liste = eintraege): Gemeinde[] {
  return liste
    .filter((e) => distanzKm(lat, lon, e.lat, e.lon) <= radiusKm)
    .map(rlkZuGemeinde)
    .filter((g): g is Gemeinde => !!g);
}

export function rlkNachId(id: string, liste = eintraege): Gemeinde | null {
  const e = liste.find((x) => RLK_PREFIX + x.uuid === id);
  return e ? rlkZuGemeinde(e) : null;
}

const PROTESTANTISCH = new Set<Konfession>(['ref', 'frei']);
const MAX_DISTANZ_KM = 0.15;
const MAX_DISTANZ_GEMISCHT_KM = 0.05;

/**
 * OSM-denomination → Verbände, zu denen sie passt, wenn der Name keinen Verband erkennen lässt
 * («CGO Christliche Gemeinde im Oberaargau», pentecostal = Pfimi Herzogenbuchsee). Pfingstlich-charismatisch sind viele.
 */
const PFINGSTLICH = ['spm', 'bewegungplus', 'mouvementplus', 'g-movement', 'foursquare', 'vineyard', 'icf', 'c3', 'hillsong', 'gvc', 'cop',
  'gospelcenter', 'ueer', 'fcgs', 'vfmg'];
const DENOMINATION_VERBAENDE: Record<string, string[]> = {
  pentecostal: PFINGSTLICH, charismatic: PFINGSTLICH, adventist: ['adventisten'], seventh_day_adventist: ['adventisten'],
  methodist: ['emk'], united_methodist: ['emk'], baptist: ['baptisten', 'aeeblf'], mennonite: ['mennoniten'], salvation_army: ['heilsarmee'],
};
/** Name einer Gemeinde – nicht eines Gebäudes («Burgsaal», «Andreaskapelle») oder einer Adresse. */
const GEMEINDENAME = /[ée]glise|kirche|gemeinde|church|chiesa|assembl|iglesia|igreja|communaut|comunit|ministr|fellowship/i;

/**
 * Nennt der OSM-Punkt mit Namen eine andere Gemeinde? Dann ist er nicht der Ort des Eintrags, auch wenn er daneben liegt
 * (im selben Haus sind oft mehrere Gemeinden: «Assemblia de Deus» neben der ETG Bern, «Église des Écluses» neben der
 * italienischen Gemeinde in Biel). Gleicher Verband, gleiche Website oder ein gemeinsamer Namensteil sprechen dagegen.
 */
function andereGemeinde(osm: Gemeinde, rlk: Gemeinde, a: string | undefined, b: string | undefined): boolean {
  if (!GEMEINDENAME.test(osm.name) || eindeutig(osm, rlk) || (a && a === b)) return false;
  if (!a && b && DENOMINATION_VERBAENDE[osm.konfessionRoh ?? '']?.includes(b)) return false;
  const x = [...namensteile(osm.name, osm.adresse.ort ?? rlk.adresse.ort)], y = [...namensteile(rlk.name, rlk.adresse.ort)];
  if (!x.length) return false;
  // Zusammengesetzte Wörter: «Advent-Gemeinde» / «Adventgemeinde», «Fokusköniz» / «Fokus Köniz»
  const jx = x.join(' '), jy = y.join(' ');
  return !x.some((w) => jy.includes(w)) && !y.some((w) => jx.includes(w));
}

/** Passen die beiden Einträge zum selben Ort? OSM erfasst Freikirchen oft nur als "protestant" (→ ref). */
function passt(osm: Gemeinde, rlk: Gemeinde, d: number): boolean {
  // Teilen sich zwei Gemeinden ein Gebäude (z. B. EMK und BewegungPlus Interlaken), darf die Distanz allein
  // nicht entscheiden: Ist auf beiden Seiten ein Verband erkennbar, muss er übereinstimmen.
  const a = verbandSlugAusName(osm.name, osm.verband, osm.kontakt.website);
  const b = verbandSlugAusName(rlk.name, rlk.verband, rlk.kontakt.website);
  if (a && b && a !== b) return false;
  if (andereGemeinde(osm, rlk, a, b)) return false;
  if (osm.konfession === rlk.konfession || osm.konfession === 'unbekannt') return d <= MAX_DISTANZ_KM;
  return PROTESTANTISCH.has(osm.konfession) && PROTESTANTISCH.has(rlk.konfession) && d <= MAX_DISTANZ_GEMISCHT_KM;
}

/**
 * Führt OSM-Gemeinden und Einträge der Religionslandkarte zusammen.
 * Liegt ein Eintrag beim gleichen Ort wie eine OSM-Kirche, ergänzt er deren fehlende Angaben
 * (Name und Konfession des Kantons haben Vorrang). Sonst erscheint er als eigene Gemeinde.
 */
export function zusammenfuehren(osm: Gemeinde[], rlk: Gemeinde[]): Gemeinde[] {
  const ergebnis = osm.map((g) => ({ ...g, adresse: { ...g.adresse }, kontakt: { ...g.kontakt } }));
  const vergeben = new Set<number>();
  const offen = new Set(rlk);
  // Runde 1: eindeutige Paare (gleicher Name oder gleiche eigene Website). Runde 2: übrige Gemeinden nach Distanz,
  // Runde 3: Migrationsgemeinden – sie sind oft bei einer anderen Gemeinde zu Gast. Kämen sie zuerst an die Reihe,
  // nähmen sie deren OSM-Punkt (EMK Biel: brasilianische und afrikanische Gemeinde im selben Haus) und die
  // Gastgeberin erschiene doppelt. Umgekehrt darf die Gastgeberin nicht den Punkt nehmen, der die Gastgemeinde
  // mit Namen nennt (El Shalom Evangelical Church Bern) – deshalb Runde 1.
  const migration = (g: Gemeinde) => g.konfessionRoh === MIGRATIONSKIRCHE;
  // Auch in Runde 1 die Migrationsgemeinden zuletzt: Sie nennen oft die Website ihrer Gastgeberin (Reste de Victoire → emk-biel.ch).
  const reihenfolge = [...rlk.filter((g) => !migration(g)), ...rlk.filter(migration)];
  for (const runde of [1, 2, 3]) for (const r of reihenfolge) {
    if (!offen.has(r) || (runde === 2 && migration(r))) continue;
    let beste = -1, besteD = Infinity;
    ergebnis.forEach((g, i) => {
      if (vergeben.has(i) || g.quelle !== 'openstreetmap') return;
      if (runde === 1 && !eindeutig(g, r)) return;
      const d = distanzKm(g.lat, g.lon, r.lat, r.lon);
      if (d < besteD && passt(g, r, d)) { beste = i; besteD = d; }
    });
    if (beste < 0) continue;
    offen.delete(r);
    vergeben.add(beste);
    const g = ergebnis[beste];
    // Der kantonale Name ist der Name der Gemeinde, in OSM steht oft nur das Gebäude («Burgsaal»).
    g.name = r.name;
    g.konfession = r.konfession;
    g.verband = r.verband ?? g.verband;
    if (!g.adresse.strasse) g.adresse = { ...r.adresse };
    g.kontakt.website ??= r.kontakt.website;
    g.kontakt.telefon ??= r.kontakt.telefon;
    g.kontakt.email ??= r.kontakt.email;
    g.ergaenztDurch = 'religionslandkarte-be';
  }
  for (const r of rlk) if (offen.has(r)) ergebnis.push(r);
  return ergebnis;
}
