import { existsSync, readFileSync } from 'node:fs';
import { distanzKm } from './geo';
import { parseServiceTimes } from './gottesdienste';
import type { Gemeinde, Verband } from './types';

/**
 * Freikirchen-Verzeichnis: Standorte, die von den Websites der Freikirchen-Verbände zusammengetragen wurden
 * (Mitglieder von Freikirchen.ch, Unionen des Réseau évangélique suisse und weitere). Erzeugt mit `npm run verzeichnis` (scripts/baue-verzeichnis.ts).
 */
export interface VerzeichnisEintrag {
  id: string;               // "fk-<verband>-<hash>"
  verband: string;          // Slug, z. B. "feg"
  name: string;
  lat: number;
  lon: number;
  lageGenau: boolean;       // false = nur Ortsmitte bekannt
  strasse?: string;
  plz?: string;
  ort?: string;
  kanton?: string;
  website?: string;
  email?: string;
  telefon?: string;
  gottesdienste?: string;   // OSM-Format, z. B. "Su 10:00; Sa 18:00"
  sprache?: string;
  quelleUrl?: string;
}

export interface Verzeichnis { stand: string; verbaende: Verband[]; gemeinden: VerzeichnisEintrag[] }

export const VZ_PREFIX = 'fk-';

let vz: Verzeichnis = { stand: '', verbaende: [], gemeinden: [] };

export function ladeVerzeichnis(datei: string | undefined): number {
  vz = { stand: '', verbaende: [], gemeinden: [] };
  if (datei && existsSync(datei)) vz = JSON.parse(readFileSync(datei, 'utf8')) as Verzeichnis;
  return vz.gemeinden.length;
}

export function verbaende(): Verband[] { return vz.verbaende; }
export function verzeichnisStand(): string { return vz.stand; }

/** Erkennt den Verband am Namen (für Gemeinden aus OSM oder der Religionslandkarte). */
const VERBAND_MUSTER: [RegExp, string][] = [
  [/\bfeg\b|freie evangelische gemeinde/i, 'feg'],
  [/viva kirche|chrischona/i, 'viva'],
  [/\bemk\b|m[ée]thodist|metodist/i, 'emk'],
  [/heilsarmee|salvation army|armée du salut|esercito della salvezza/i, 'heilsarmee'],
  [/bewegungplus/i, 'bewegungplus'],
  [/vineyard/i, 'vineyard'],
  [/\bicf\b/i, 'icf'],
  [/\bfmg\b|freie missionsgemeinde/i, 'vfmg'],
  // Reihenfolge: «Alttäufer» sind Mennoniten, «Neutäufer»/«néobaptiste» die ETG – beides vor den allgemeineren Mustern.
  [/mennonit|alttäufer/i, 'mennoniten'],
  [/täufergemeinde|neutäufer|n[ée]obaptist|\betg\b/i, 'etg'],
  [/baptist/i, 'baptisten'],
  [/advent/i, 'adventisten'],
  [/gemeinde für christus|\bgfc\b/i, 'gfc'],
  [/\begw\b|evangelisches gemeinschaftswerk/i, 'egw'],
  [/pfingstmission|pfingstgemeinde|\bspm\b|\bpfimi/i, 'spm'],
  [/\bgvc\b/i, 'gvc'],
  [/\bbeg\b/i, 'beg'],
  [/action biblique/i, 'actionbiblique'],
  [/[ée]glise [ée]vang[ée]lique de r[ée]veil|\beer\b|chiesa evangelica di risveglio/i, 'ueer'],
  [/mouvement ?plus/i, 'mouvementplus'],
  [/hillsong/i, 'hillsong'],
  [/\bc3\b/i, 'c3'],
  [/foursquare/i, 'foursquare'],
  [/\beelg\b/i, 'eelg'],
];

/**
 * Sammellisten: Dachverbände mit Einzelmitgliedern (RES, SEA) und kantonale Verbände (FCELT, AVEE). Ihr Slug sagt nichts
 * über die Bewegung einer Gemeinde – eine EMK-Gemeinde kann z. B. als Mitglied des RES im Verzeichnis stehen.
 */
const SAMMELLISTE = new Set(['res', 'sea', 'fcelt', 'avee']);
/** Verbände, die am Namen nicht zu unterscheiden sind (Baptisten der Deutschschweiz und der Romandie). */
const FAMILIE: Record<string, string> = { aeeblf: 'baptisten' };
const familie = (slug: string | undefined) => (slug ? FAMILIE[slug] ?? slug : undefined);

export function verbandSlugAusName(...texte: (string | undefined)[]): string | undefined {
  const t = texte.filter(Boolean).join(' ');
  return VERBAND_MUSTER.find(([re]) => re.test(t))?.[1];
}

export function verzeichnisZuGemeinde(e: VerzeichnisEintrag, liste = vz): Gemeinde {
  const v = liste.verbaende.find((x) => x.slug === e.verband);
  const gottesdienste = parseServiceTimes(e.gottesdienste);
  return {
    id: e.id,
    name: e.name,
    konfession: 'frei',
    verband: v?.kurzname,
    verbandSlug: e.verband,
    lat: e.lat, lon: e.lon,
    lageUngefaehr: !e.lageGenau || undefined,
    adresse: { strasse: e.strasse, plz: e.plz, ort: e.ort },
    gottesdienste: gottesdienste.map((g) => (e.sprache && e.sprache !== 'de' ? { ...g, sprache: e.sprache } : g)),
    gottesdiensteRoh: e.gottesdienste && !gottesdienste.length ? e.gottesdienste : undefined,
    kontakt: { telefon: e.telefon, email: e.email, website: e.website },
    sprache: e.sprache,
    quelle: 'verzeichnis',
    verzeichnis: { verband: v?.name ?? e.verband, quelleUrl: e.quelleUrl ?? v?.standortListeUrl, stand: liste.stand },
    selbstgepflegt: false,
  };
}

export function verzeichnisImUmkreis(lat: number, lon: number, radiusKm: number, liste = vz): Gemeinde[] {
  return liste.gemeinden.filter((e) => distanzKm(lat, lon, e.lat, e.lon) <= radiusKm).map((e) => verzeichnisZuGemeinde(e, liste));
}

/** Alle Einträge des Verzeichnisses (für die Übersichtskarte der ganzen Schweiz). */
export function verzeichnisAlle(liste = vz): Gemeinde[] { return liste.gemeinden.map((e) => verzeichnisZuGemeinde(e, liste)); }

export function verzeichnisNachId(id: string, liste = vz): Gemeinde | null {
  const e = liste.gemeinden.find((x) => x.id === id);
  return e ? verzeichnisZuGemeinde(e, liste) : null;
}

const MAX_DISTANZ_KM = 0.15;
const MAX_DISTANZ_REF_KM = 0.05;
const MAX_DISTANZ_UNGEFAEHR_KM = 4;
/** Gleicher Verband auf beiden Seiten erkannt: Verbandsliste und OSM setzen den Punkt oft unterschiedlich. */
const MAX_DISTANZ_GLEICHER_VERBAND_KM = 0.3;
/** Gleicher Verband und derselbe Name (z. B. «FEG Kloten»): dieselbe Gemeinde, auch wenn die Adresse der Verbandsliste etwas daneben liegt. */
const MAX_DISTANZ_GLEICHER_NAME_KM = 1;
const gleicherName = (a: string, b: string) => a.trim().toLowerCase().replace(/\s+/g, ' ') === b.trim().toLowerCase().replace(/\s+/g, ' ');
/** Doppelt erfasste OSM-Punkte (Gebäudeteile, zweiter Punkt) neben einer zugeordneten Gemeinde. */
const OSM_DUBLETTE_KM = 0.08;

/** Verband einer Gemeinde aus OSM / der Religionslandkarte, erkannt an Name, Betreiber und Website. */
function erkannterVerband(g: Gemeinde): string | undefined {
  return g.verbandSlug ?? verbandSlugAusName(g.name, g.verband, g.kontakt.website);
}

const ALLGEMEIN = new Set(['kirche', 'freikirche', 'gemeinde', 'evangelische', 'evangelisch', 'christliche', 'christlich', 'church', 'eglise', 'chiesa',
  'evangelica', 'evangelique', 'cristiana', 'chretienne', 'zentrum', 'centre', 'centro', 'gemeinschaft', 'communaute', 'comunita', 'schweiz', 'suisse']);
/** Unterscheidende Namensteile (ohne allgemeine Wörter und ohne den Ort). */
function namensteile(name: string, ort?: string): Set<string> {
  const norm = (x: string) => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const orte = new Set(norm(ort ?? '').split(/[^a-z0-9]+/));
  return new Set(norm(name).split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !ALLGEMEIN.has(w) && !orte.has(w)));
}
const domain = (u?: string) => { try { return new URL(u!).hostname.replace(/^www\./, '').split('.').slice(-2).join('.'); } catch { return ''; } };

/**
 * Passt ein Verzeichniseintrag zu einer Gemeinde aus OSM / der Religionslandkarte?
 * Nie, wenn dort ein anderer Verband erkennbar ist: Teilen sich zwei Gemeinden ein Gebäude
 * (z. B. EMK und BewegungPlus Interlaken), entscheidet sonst nur die Distanz – und vertauscht sie.
 * Ebenso nicht, wenn die Gemeinde dort ohne Verband, aber mit eigener Website und ganz anderem Namen
 * erfasst ist (z. B. eine unabhängige Gemeinde im selben Gebäude): dann sind es zwei Gemeinden.
 */
function passt(g: Gemeinde, v: Gemeinde, d: number): boolean {
  const vg = familie(erkannterVerband(g)), vv = familie(v.verbandSlug);
  if (vg && vg !== vv) {
    // Sammelliste: nur dieselbe Gemeinde, wenn sie am selben Ort steht und einen Namensteil teilt.
    if (!SAMMELLISTE.has(v.verbandSlug ?? '') || v.lageUngefaehr || d > MAX_DISTANZ_KM) return false;
    const a = namensteile(g.name, g.adresse.ort ?? v.adresse.ort), b = namensteile(v.name, v.adresse.ort);
    return [...a].some((w) => b.has(w));
  }
  if (!vg && g.kontakt.website && v.kontakt.website && domain(g.kontakt.website) !== domain(v.kontakt.website)) {
    const a = namensteile(g.name, g.adresse.ort ?? v.adresse.ort), b = namensteile(v.name, v.adresse.ort);
    if (![...a].some((w) => b.has(w))) return false;
  }
  if (vg === vv && !v.lageUngefaehr) return d <= (gleicherName(g.name, v.name) ? MAX_DISTANZ_GLEICHER_NAME_KM : MAX_DISTANZ_GLEICHER_VERBAND_KM);
  if (v.lageUngefaehr) {
    // Nur Ortsmitte bekannt: gleicher Verband im selben Ort reicht.
    return d <= MAX_DISTANZ_UNGEFAEHR_KM && g.konfession === 'frei' && vg === vv;
  }
  if (g.konfession === 'frei' || g.konfession === 'unbekannt') return d <= MAX_DISTANZ_KM;
  // OSM erfasst Freikirchen oft nur als "protestant" (→ ref)
  return g.konfession === 'ref' && d <= MAX_DISTANZ_REF_KM;
}

/**
 * Führt Gemeinden aus OSM / Religionslandkarte mit dem Verzeichnis zusammen.
 * Passender Eintrag: Name, Verband und fehlende Angaben kommen aus dem Verzeichnis, die genauere Lage bleibt.
 * Sonst erscheint der Verzeichniseintrag als eigene Gemeinde.
 */
export function mitVerzeichnis(basis: Gemeinde[], eintraege: Gemeinde[]): Gemeinde[] {
  const ergebnis = basis.map((g) => ({ ...g, adresse: { ...g.adresse }, kontakt: { ...g.kontakt } }));
  const vergeben = new Set<number>();
  for (const v of eintraege) {
    // Bester Kandidat: gleicher Verband erkannt vor «ohne Angabe», danach die kleinere Distanz
    let beste = -1, besteWert = Infinity;
    ergebnis.forEach((g, i) => {
      if (vergeben.has(i) || g.quelle === 'verzeichnis') return;
      const d = distanzKm(g.lat, g.lon, v.lat, v.lon);
      if (!passt(g, v, d)) return;
      const wert = d + (familie(erkannterVerband(g)) === familie(v.verbandSlug) ? 0 : 10);
      if (wert < besteWert) { beste = i; besteWert = wert; }
    });
    if (beste < 0) { ergebnis.push(v); continue; }
    vergeben.add(beste);
    const g = ergebnis[beste];
    // Steht die Gemeinde nur in einer Sammelliste, bleibt ein am Namen erkannter Verband (z. B. EMK) bestehen.
    const eigener = SAMMELLISTE.has(v.verbandSlug ?? '') ? vz.verbaende.find((x) => x.slug === erkannterVerband(g)) : undefined;
    g.name = v.name;
    g.konfession = 'frei';
    g.verband = eigener?.kurzname ?? v.verband;
    g.verbandSlug = eigener?.slug ?? v.verbandSlug;
    if (!g.adresse.strasse && v.adresse.strasse) g.adresse = { ...v.adresse };
    // Die Verbandsliste ist bei der Website verlässlicher als OSM (dort oft veraltet oder vertauscht)
    g.kontakt.website = v.kontakt.website ?? g.kontakt.website;
    g.kontakt.telefon ??= v.kontakt.telefon;
    g.kontakt.email ??= v.kontakt.email;
    if (!g.gottesdienste.length && v.gottesdienste.length) { g.gottesdienste = v.gottesdienste; g.gottesdiensteRoh = undefined; }
    g.gottesdiensteRoh ??= v.gottesdiensteRoh;
    g.sprache ??= v.sprache;
    g.verzeichnis = v.verzeichnis;
    g.verzeichnisId = v.id;
  }
  // Weitere OSM-Punkte desselben Verbands direkt daneben sind dieselbe Gemeinde (z. B. «Kindergarten» FEG Sulgen).
  // Nur OSM: Die Religionslandkarte führt Gemeinden im selben Gebäude bewusst einzeln (z. B. Sprachgruppen).
  const zugeordnet = ergebnis.filter((g) => g.verzeichnisId);
  // Ist am OSM-Punkt kein Verband erkennbar (z. B. FREE-Gemeinden), gilt ein gemeinsamer Namensteil als Beleg.
  const gleicheGemeinde = (g: Gemeinde, z: Gemeinde) => {
    const vg = familie(erkannterVerband(g));
    if (vg) return vg === familie(z.verbandSlug);
    const a = namensteile(g.name, g.adresse.ort ?? z.adresse.ort), b = namensteile(z.name, z.adresse.ort);
    return [...a].some((w) => b.has(w));
  };
  const ergebnisOhneDubletten = ergebnis.filter((g) => g.verzeichnisId || g.quelle !== 'openstreetmap' || g.selbstgepflegt || !zugeordnet.some((z) =>
    distanzKm(g.lat, g.lon, z.lat, z.lon) <= OSM_DUBLETTE_KM && gleicheGemeinde(g, z)));
  ergebnis.length = 0;
  ergebnis.push(...ergebnisOhneDubletten);
  // Gemeinden ohne Verzeichniseintrag: Verband am Namen erkennen, damit Logo und Bezeichnung einheitlich sind.
  for (const g of ergebnis) {
    if (g.konfession !== 'frei' || g.verbandSlug) continue;
    const slug = verbandSlugAusName(g.name, g.verband);
    const vb = slug && vz.verbaende.find((x) => x.slug === slug);
    if (vb) { g.verbandSlug = vb.slug; g.verband = vb.kurzname; }
  }
  return ergebnis;
}
