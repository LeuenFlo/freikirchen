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

/** Verbände für Filter und Logos – ohne die Liste der Gemeinden ohne Verband. */
export function verbaende(): Verband[] { return vz.verbaende.filter((v) => v.slug !== OHNE_VERBAND); }
export function verzeichnisStand(): string { return vz.stand; }

/** Erkennt den Verband am Namen (für Gemeinden aus OSM oder der Religionslandkarte). */
const VERBAND_MUSTER: [RegExp, string][] = [
  [/\bfeg\b|freie evangelische gemeinde/i, 'feg'],
  // «Missione Popolare Evangelica» (MPE) ist der frühere Name der Viva Kirche im Tessin (z. B. mpe-mendrisio.ch).
  [/viva kirche|chrischona|missione popolare evangelica|\bmpe\b/i, 'viva'],
  [/\bemk\b|m[ée]thodist|metodist/i, 'emk'],
  [/heilsarmee|salvation army|armée du salut|esercito della salvezza/i, 'heilsarmee'],
  [/bewegungplus/i, 'bewegungplus'],
  [/vineyard/i, 'vineyard'],
  [/\bicf\b/i, 'icf'],
  [/\bfmg\b|freie missionsgemeinde/i, 'vfmg'],
  // Reihenfolge: «Alttäufer» sind Mennoniten, «Neutäufer»/«néobaptiste» die ETG – beides vor den allgemeineren Mustern.
  [/mennonit|alttäufer/i, 'mennoniten'],
  [/täufergemeinde|neutäufer|n[ée]obaptist|\betg\b/i, 'etg'],
  [/(?<!(?:johann(?:es)?|jean)[\s-])baptist/i, 'baptisten'],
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
/**
 * Liste einzeln geprüfter Freikirchen, die zu keinem erfassten Verband gehören (Angaben von der eigenen Website der Gemeinde).
 * Sie erscheinen in der App ohne Verband (Filter «Weitere Freikirchen»), nicht als eigener Verband.
 */
export const OHNE_VERBAND = 'weitere';
/** Verbände, die am Namen nicht zu unterscheiden sind (Baptisten der Deutschschweiz und der Romandie). */
const FAMILIE: Record<string, string> = { aeeblf: 'baptisten' };
const familie = (slug: string | undefined) => (slug ? FAMILIE[slug] ?? slug : undefined);

export function verbandSlugAusName(...texte: (string | undefined)[]): string | undefined {
  const t = texte.filter(Boolean).join(' ');
  // Reformierte Baptisten gehören keinem der beiden Baptistenbünde an.
  if (/r[ée]form[ée]es? baptiste|reformed baptist/i.test(t)) return undefined;
  return VERBAND_MUSTER.find(([re]) => re.test(t))?.[1];
}

export function verzeichnisZuGemeinde(e: VerzeichnisEintrag, liste = vz): Gemeinde {
  const v = liste.verbaende.find((x) => x.slug === e.verband);
  const ohneVerband = e.verband === OHNE_VERBAND;
  const gottesdienste = parseServiceTimes(e.gottesdienste);
  return {
    id: e.id,
    name: e.name,
    konfession: 'frei',
    verband: ohneVerband ? undefined : v?.kurzname,
    verbandSlug: ohneVerband ? undefined : e.verband,
    lat: e.lat, lon: e.lon,
    lageUngefaehr: !e.lageGenau || undefined,
    adresse: { strasse: e.strasse, plz: e.plz, ort: e.ort },
    gottesdienste: gottesdienste.map((g) => (e.sprache && e.sprache !== 'de' ? { ...g, sprache: e.sprache } : g)),
    gottesdiensteRoh: e.gottesdienste && !gottesdienste.length ? e.gottesdienste : undefined,
    kontakt: { telefon: e.telefon, email: e.email, website: e.website },
    sprache: e.sprache,
    quelle: 'verzeichnis',
    verzeichnis: { verband: v?.name ?? e.verband, quelleUrl: e.quelleUrl ?? v?.standortListeUrl, stand: liste.stand, ...(ohneVerband ? { ohneVerband: true } : {}) },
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
/** Derselbe Name (z. B. «FEG Kloten»): dieselbe Gemeinde, auch wenn die Adresse der Verbandsliste etwas daneben liegt. */
const MAX_DISTANZ_GLEICHER_NAME_KM = 1;
/** Doppelt erfasste OSM-Punkte (Gebäudeteile, zweiter Punkt) neben einer zugeordneten Gemeinde. */
const OSM_DUBLETTE_KM = 0.08;

/** Verband einer Gemeinde aus OSM / der Religionslandkarte, erkannt an Name, Betreiber und Website. */
function erkannterVerband(g: Gemeinde): string | undefined {
  return g.verbandSlug ?? verbandSlugAusName(g.name, g.verband, g.kontakt.website);
}

const ALLGEMEIN = new Set(['kirche', 'freikirche', 'gemeinde', 'evangelische', 'evangelisch', 'christliche', 'christlich', 'church', 'eglise', 'chiesa',
  'evangelica', 'evangelique', 'cristiana', 'chretienne', 'zentrum', 'centre', 'centro', 'gemeinschaft', 'communaute', 'comunita', 'schweiz', 'suisse']);
const FUELLWORT = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'l', 'd', 'di', 'del', 'della', 'der', 'die', 'das', 'von', 'the', 'of', 'et', 'und']);
const GENERISCH = new Set([...ALLGEMEIN, 'chapelle', 'kapelle', 'temple', 'tempio', 'pfingstgemeinde', 'freikirchliche']);
const nameNorm = (n: string) => n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter((w) => w && !FUELLWORT.has(w));
/**
 * Gleicher Name, abgesehen von Gross-/Kleinschreibung, Akzenten, Satzzeichen und Füllwörtern
 * («Centre Chrétien Chavornay» = «Centre Chrétien de Chavornay»). Rein allgemeine Namen («Freikirche», «Chapelle») zählen nicht.
 */
const gleicherName = (a: string, b: string) => {
  const x = nameNorm(a), y = nameNorm(b);
  return x.join(' ') === y.join(' ') && x.some((w) => !GENERISCH.has(w));
};
/** Unterscheidende Namensteile (ohne allgemeine Wörter und ohne den Ort). */
export function namensteile(name: string, ort?: string): Set<string> {
  const norm = (x: string) => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const orte = new Set(norm(ort ?? '').split(/[^a-z0-9]+/));
  return new Set(norm(name).split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !ALLGEMEIN.has(w) && !orte.has(w)));
}
const domain = (u?: string) => { try { return new URL(u!).hostname.replace(/^www\./, '').split('.').slice(-2).join('.'); } catch { return ''; } };
const host = (u?: string) => { try { return new URL(u!).hostname.replace(/^www\./, '').toLowerCase(); } catch { return ''; } };
/** Hosts, die viele Gemeinden teilen (soziale Medien, Baukästen), sagen nichts über Gleichheit. */
const SAMMELHOST = /(^|\.)(facebook|instagram|youtube|linktr|google|churchcenter|wixsite|webself|wordpress|jimdofree|jimdosite|weebly|site123)\./;

/** Eindeutig dieselbe Gemeinde: gleicher Name oder gleiche eigene Website (voller Hostname, nicht nur die Domain). */
export function eindeutig(g: Gemeinde, v: Gemeinde): boolean {
  if (gleicherName(g.name, v.name)) return true;
  const h = host(g.kontakt.website);
  return !!h && !SAMMELHOST.test(h + '.') && h === host(v.kontakt.website);
}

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
    const sammel = SAMMELLISTE.has(v.verbandSlug ?? '') || !!v.verzeichnis?.ohneVerband;
    if (!sammel || v.lageUngefaehr || d > MAX_DISTANZ_KM) return false;
    const a = namensteile(g.name, g.adresse.ort ?? v.adresse.ort), b = namensteile(v.name, v.adresse.ort);
    return [...a].some((w) => b.has(w));
  }
  // Eine Facebook-Seite o. Ä. sagt nichts darüber, ob es eine andere Gemeinde ist.
  const eigene = (u?: string) => (u && !SAMMELHOST.test(host(u) + '.') ? u : undefined);
  if (!vg && eigene(g.kontakt.website) && eigene(v.kontakt.website) && domain(g.kontakt.website) !== domain(v.kontakt.website)) {
    const a = namensteile(g.name, g.adresse.ort ?? v.adresse.ort), b = namensteile(v.name, v.adresse.ort);
    if (![...a].some((w) => b.has(w))) return false;
  }
  // Gleicher Name: dieselbe Gemeinde, auch wenn die beiden Lagen bis 1 km auseinanderliegen (ungefähre Lage: im selben Ort).
  if (gleicherName(g.name, v.name) && d <= (v.lageUngefaehr ? MAX_DISTANZ_UNGEFAEHR_KM : MAX_DISTANZ_GLEICHER_NAME_KM)) return true;
  // «Gleicher Verband» nur, wenn der Eintrag überhaupt einen hat (nicht bei Gemeinden ohne Verband).
  if (vv && vg === vv && !v.lageUngefaehr) return d <= MAX_DISTANZ_GLEICHER_VERBAND_KM;
  if (v.lageUngefaehr) {
    // Nur Ortsmitte bekannt: im selben Ort reicht der gleiche Verband oder – bei einer Freikirche – ein gemeinsamer Namensteil.
    if (d > MAX_DISTANZ_UNGEFAEHR_KM) return false;
    if (vv && vg === vv) return true;
    if (g.konfession !== 'frei' && g.konfession !== 'unbekannt') return false;
    const a = namensteile(g.name, g.adresse.ort ?? v.adresse.ort), b = namensteile(v.name, v.adresse.ort);
    return [...a].some((w) => b.has(w));
  }
  if (g.konfession === 'frei' || g.konfession === 'unbekannt') return d <= MAX_DISTANZ_KM;
  // OSM erfasst Freikirchen oft nur als "protestant" (→ ref)
  return g.konfession === 'ref' && d <= MAX_DISTANZ_REF_KM;
}

/** Eigene Website (voller Hostname), die sonst kein Verzeichniseintrag nennt – also keine Gemeinde mit mehreren Standorten. */
function einzigeWebsite(v: Gemeinde, eintraege: Gemeinde[]): string {
  const h = host(v.kontakt.website);
  if (!h || SAMMELHOST.test(h + '.')) return '';
  return eintraege.filter((x) => host(x.kontakt.website) === h).length === 1 ? h : '';
}

/**
 * Runde 3: dieselbe Gemeinde, aber an anderer Lage erfasst – meist ist der Punkt in OSM / der Religionslandkarte veraltet
 * (Gemeinde umgezogen) oder nennt die Postadresse statt des Gottesdienstorts. Nur wenn es eindeutig ist:
 * gleicher Verband auf beiden Seiten bis 1 km (GfC Winterthur, EMK Flaach), oder gleiche eigene Website bis 5 km,
 * die kein anderer Eintrag des Verzeichnisses nennt (Quelle Belp, Möser Church). Ein anderer Verband schliesst es aus.
 */
const ABWEICHEND_GLEICHER_VERBAND_KM = 1;
const ABWEICHEND_GLEICHE_WEBSITE_KM = 5;
function abweichendeLage(g: Gemeinde, v: Gemeinde, d: number, website: string): boolean {
  if (g.konfession !== 'frei' && g.konfession !== 'unbekannt') return false;
  const vg = familie(erkannterVerband(g)), vv = familie(v.verbandSlug);
  if (vg && vg !== vv) return false;
  if (vg && d <= ABWEICHEND_GLEICHER_VERBAND_KM) {
    // Der Name im Verzeichnis darf nichts enthalten, was dem OSM-Namen fehlt: «FEG Kloten Nord» ≠ «FEG Kloten»,
    // aber «GfC Winterthur» = «Gemeinde für Christus» (der Ort zählt nicht).
    const osmName = [...namensteile(g.name, g.adresse.ort ?? v.adresse.ort)].join(' ');
    if ([...namensteile(v.name, v.adresse.ort)].every((w) => osmName.includes(w))) return true;
  }
  return !!website && host(g.kontakt.website) === website && d <= ABWEICHEND_GLEICHE_WEBSITE_KM;
}

/**
 * Führt Gemeinden aus OSM / Religionslandkarte mit dem Verzeichnis zusammen.
 * Passender Eintrag: Name, Verband und fehlende Angaben kommen aus dem Verzeichnis, die genauere Lage bleibt.
 * Sonst erscheint der Verzeichniseintrag als eigene Gemeinde.
 */
export function mitVerzeichnis(basis: Gemeinde[], eintraege: Gemeinde[]): Gemeinde[] {
  const ergebnis = basis.map((g) => ({ ...g, adresse: { ...g.adresse }, kontakt: { ...g.kontakt } }));
  const vergeben = new Set<number>();
  const offen = new Set(eintraege);
  // Runde 1 ordnet nur eindeutige Paare zu (gleicher Name oder gleiche eigene Website), Runde 2 den Rest nach Distanz.
  // Sonst schnappt sich ein früher verarbeiteter Eintrag den OSM-Punkt einer Nachbargemeinde (Adventisten und
  // Église évangélique Meyrin liegen 30 m auseinander). Runde 3 nimmt die übrigen, deren Lagen voneinander abweichen.
  for (const runde of [1, 2, 3]) for (const v of eintraege) {
    if (!offen.has(v)) continue;
    const website = runde === 3 ? einzigeWebsite(v, eintraege) : '';
    // Bester Kandidat: gleicher Verband erkannt vor «ohne Angabe», danach die kleinere Distanz
    let beste = -1, besteWert = Infinity;
    ergebnis.forEach((g, i) => {
      if (vergeben.has(i) || g.quelle === 'verzeichnis') return;
      if (runde === 1 && !eindeutig(g, v)) return;
      const d = distanzKm(g.lat, g.lon, v.lat, v.lon);
      if (runde < 3 ? !passt(g, v, d) : !abweichendeLage(g, v, d, website)) return;
      // Runde 3: Liegt ein anderer offener Eintrag desselben Verbands näher, gehört der Punkt eher zu jenem.
      if (runde === 3 && [...offen].some((x) => x !== v && familie(x.verbandSlug) === familie(v.verbandSlug)
        && distanzKm(g.lat, g.lon, x.lat, x.lon) < d)) return;
      const wert = d + (familie(erkannterVerband(g)) === familie(v.verbandSlug) ? 0 : 10);
      if (wert < besteWert) { beste = i; besteWert = wert; }
    });
    if (beste < 0) continue;
    offen.delete(v);
    vergeben.add(beste);
    const g = ergebnis[beste];
    // Abweichende Lage: Die Verbandsliste (bzw. die Website der Gemeinde) nennt den heutigen Gottesdienstort.
    // Ohne Strasse ist ihr Punkt aber nur ungefähr – dann bleibt die Lage aus OSM / der Religionslandkarte.
    if (runde === 3 && v.adresse.strasse && !v.lageUngefaehr) {
      g.lat = v.lat; g.lon = v.lon;
      g.adresse = { ...v.adresse };
    }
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
  for (const v of eintraege) if (offen.has(v)) ergebnis.push(v);
  // Weitere OSM-Punkte desselben Verbands direkt daneben sind dieselbe Gemeinde (z. B. «Kindergarten» FEG Sulgen).
  // Die Religionslandkarte führt Gemeinden im selben Gebäude bewusst einzeln (z. B. Sprachgruppen) – dort braucht es mehr.
  const zugeordnet = ergebnis.filter((g) => g.verzeichnisId);
  // Ist am OSM-Punkt kein Verband erkennbar (z. B. FREE-Gemeinden), gilt ein gemeinsamer Namensteil als Beleg.
  const gleicheGemeinde = (g: Gemeinde, z: Gemeinde) => {
    const vg = familie(erkannterVerband(g));
    if (vg) return vg === familie(z.verbandSlug);
    const a = namensteile(g.name, g.adresse.ort ?? z.adresse.ort), b = namensteile(z.name, z.adresse.ort);
    return [...a].some((w) => b.has(w));
  };
  // Die Religionslandkarte nur, wenn zusätzlich die eigene Website dieselbe ist (GfC Unterseen: Hauptgemeinde und
  // englischsprachiger Gottesdienst sind dort zwei Einträge, in der Verbandsliste einer).
  const gleicheWebsite = (g: Gemeinde, z: Gemeinde) => {
    const h = host(g.kontakt.website);
    return !!h && !SAMMELHOST.test(h + '.') && h === host(z.kontakt.website);
  };
  const doppelt = (g: Gemeinde) => {
    if (g.verzeichnisId || g.selbstgepflegt) return false;
    if (g.quelle === 'openstreetmap') return zugeordnet.some((z) => distanzKm(g.lat, g.lon, z.lat, z.lon) <= OSM_DUBLETTE_KM && gleicheGemeinde(g, z));
    if (g.quelle === 'religionslandkarte-be') return zugeordnet.some((z) => distanzKm(g.lat, g.lon, z.lat, z.lon) <= OSM_DUBLETTE_KM
      && gleicheWebsite(g, z) && !!erkannterVerband(g) && gleicheGemeinde(g, z));
    return false;
  };
  const ergebnisOhneDubletten = ergebnis.filter((g) => !doppelt(g));
  ergebnis.length = 0;
  ergebnis.push(...ergebnisOhneDubletten);
  // Gemeinden ohne Verzeichniseintrag: Verband am Namen erkennen, damit Logo und Bezeichnung einheitlich sind.
  // Einzeln geprüfte Gemeinden ohne Verband (Liste «weitere») gehören nachweislich zu keinem erfassten Verband.
  for (const g of ergebnis) {
    if (g.konfession !== 'frei' || g.verbandSlug || g.verzeichnis) continue;
    const slug = verbandSlugAusName(g.name, g.verband);
    const vb = slug && vz.verbaende.find((x) => x.slug === slug);
    if (vb) { g.verbandSlug = vb.slug; g.verband = vb.kurzname; }
  }
  return ergebnis;
}
