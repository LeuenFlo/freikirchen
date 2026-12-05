import { existsSync, readFileSync } from 'node:fs';
import { distanzKm } from './geo';
import { parseServiceTimes } from './gottesdienste';
import type { Gemeinde, Landeskirche, Traeger, Verband } from './types';

/**
 * Landeskirchen-Verzeichnis: alle Kirchgemeinden (reformiert), Pfarreien und Missionen (römisch-katholisch) und
 * christkatholischen Kirchgemeinden der Schweiz – aus den Verzeichnissen der Kantonalkirchen, Bistümer und der
 * Christkatholischen Kirche. Erzeugt mit `npm run landeskirchen` (scripts/baue-landeskirchen.ts).
 *
 * Die Kirchengebäude kommen aus OpenStreetMap (und der Religionslandkarte Bern). `mitLandeskirchen` ordnet jedem
 * Gebäude die Kirchgemeinde bzw. Pfarrei zu, zu der es gehört – eine Pfarrei hat oft mehrere Kirchen.
 */
export interface LkKirche {
  id: string;                 // "<id der Einheit>-k<n>"
  name: string;
  lat: number;
  lon: number;
  lageGenau: boolean;
  strasse?: string;
  plz?: string;
  ort?: string;
}

export interface LkEinheit {
  id: string;                 // "lk-<verband>-<hash>"
  verband: string;            // Slug, z. B. "ref-zh", "bistum-basel"
  konfession: Landeskirche;
  art: Traeger['art'];
  name: string;
  uebergeordnet?: string;
  lat: number;
  lon: number;
  lageGenau: boolean;         // false = nur Ortsmitte bekannt
  adresseIstKirche?: boolean; // true = die Adresse ist die Kirche; false = Sekretariat/Pfarramt
  strasse?: string;
  plz?: string;
  ort?: string;
  kanton?: string;
  website?: string;
  email?: string;
  telefon?: string;
  gottesdienste?: string;     // OSM-Format
  sprache?: string;
  einzugsgebiet?: string[];
  kirchen?: LkKirche[];
  quelleUrl?: string;
}

export interface LkVerzeichnis { stand: string; verbaende: Verband[]; einheiten: LkEinheit[] }

export const LK_PREFIX = 'lk-';

let lk: LkVerzeichnis = { stand: '', verbaende: [], einheiten: [] };

export function ladeLandeskirchen(datei: string | undefined): number {
  lk = { stand: '', verbaende: [], einheiten: [] };
  if (datei && existsSync(datei)) lk = JSON.parse(readFileSync(datei, 'utf8')) as LkVerzeichnis;
  return lk.einheiten.length;
}

export function landeskirchenStand(): string { return lk.stand; }
export function landeskirchenVerbaende(): Verband[] { return lk.verbaende; }
export function einheitenVon(k: Landeskirche, liste = lk): LkEinheit[] { return liste.einheiten.filter((e) => e.konfession === k); }
export function einheitenImUmkreis(k: Landeskirche, lat: number, lon: number, radiusKm: number, liste = lk): LkEinheit[] {
  return einheitenVon(k, liste).filter((e) => distanzKm(lat, lon, e.lat, e.lon) <= radiusKm
    || (e.kirchen ?? []).some((x) => distanzKm(lat, lon, x.lat, x.lon) <= radiusKm));
}

// --- Umwandlung in Gemeinden der App ---

function traegerVon(e: LkEinheit): Traeger {
  return { id: e.id, name: e.name, art: e.art, ...(e.uebergeordnet ? { uebergeordnet: e.uebergeordnet } : {}), ...(e.website ? { website: e.website } : {}) };
}

function verbandVon(e: LkEinheit, liste: LkVerzeichnis) { return liste.verbaende.find((v) => v.slug === e.verband); }

function provenienz(e: LkEinheit, liste: LkVerzeichnis): Gemeinde['verzeichnis'] {
  const v = verbandVon(e, liste);
  return { verband: v?.name ?? e.verband, quelleUrl: e.quelleUrl ?? v?.standortListeUrl, stand: liste.stand };
}

/** Die Einheit selbst (z. B. eine Pfarrei an der Adresse ihres Pfarramts), wenn keine ihrer Kirchen bekannt ist. */
export function einheitZuGemeinde(e: LkEinheit, liste = lk): Gemeinde {
  const v = verbandVon(e, liste);
  const gottesdienste = parseServiceTimes(e.gottesdienste);
  return {
    id: e.id,
    name: e.name,
    konfession: e.konfession,
    verband: v?.kurzname,
    verbandSlug: e.verband,
    lat: e.lat, lon: e.lon,
    lageUngefaehr: !e.lageGenau || undefined,
    adresse: { strasse: e.strasse, plz: e.plz, ort: e.ort },
    gottesdienste,
    gottesdiensteRoh: e.gottesdienste && !gottesdienste.length ? e.gottesdienste : undefined,
    kontakt: { telefon: e.telefon, email: e.email, website: e.website },
    sprache: e.sprache,
    quelle: 'landeskirchen',
    verzeichnis: provenienz(e, liste),
    traeger: traegerVon(e),
    gebaeude: 'kirche',
    selbstgepflegt: false,
  };
}

/** Eine in der Quelle genannte Kirche der Einheit (Gottesdienstort), die nicht in OSM steht. */
export function kircheZuGemeinde(k: LkKirche, e: LkEinheit, liste = lk): Gemeinde {
  const g = einheitZuGemeinde(e, liste);
  return {
    ...g,
    id: k.id,
    name: k.name,
    lat: k.lat, lon: k.lon,
    lageUngefaehr: !k.lageGenau || undefined,
    adresse: k.strasse || k.plz || k.ort ? { strasse: k.strasse, plz: k.plz, ort: k.ort } : { ort: e.ort },
    // Die Gottesdienstzeiten der Einheit gelten nicht für jede ihrer Kirchen.
    gottesdienste: [], gottesdiensteRoh: undefined,
  };
}

/** Alle Einträge des Verzeichnisses einer Konfession – Kirchen, wo bekannt, sonst die Einheit. */
export function landeskirchenAlle(k: Landeskirche, liste = lk): Gemeinde[] {
  return einheitenVon(k, liste).flatMap((e) => (e.kirchen?.length ? e.kirchen.map((x) => kircheZuGemeinde(x, e, liste)) : [einheitZuGemeinde(e, liste)]));
}

export function landeskircheNachId(id: string, liste = lk): Gemeinde | null {
  for (const e of liste.einheiten) {
    if (e.id === id) return einheitZuGemeinde(e, liste);
    const k = e.kirchen?.find((x) => x.id === id);
    if (k) return kircheZuGemeinde(k, e, liste);
  }
  return null;
}

// --- Namen vergleichen ---

const norm = (s: string) => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue')
  .normalize('NFD').replace(/[̀-ͯ]/g, '');
/** Wörter, die nichts über die einzelne Kirche oder Gemeinde sagen. */
const ALLGEMEIN = new Set(('kirche kirchen kirchgemeinde kirchgemeinden pfarrei pfarreien pfarrkirche pfarramt kirchenkreis kreis gemeinde '
  + 'reformierte reformierten reformiert ref evangelisch evangelische evangelischen reformee reformees reformata reformierti '
  + 'katholische katholischen katholisch kath roemisch roemische christkatholische christkatholisch chretienne catholique catholiques cattolica '
  + 'paroisse paroisses parrocchia parrocchiale parrocchie chiesa chiese eglise eglises temple tempio chapelle kapelle cappella oratorio '
  + 'baselgia baselgias pleiv plaiv sankt saint sainte saints santa santo santi sogn sontga notre unser unsere lieben frau '
  + 'mission missione mision missao misija misja catholic church zentrum centre centro haus maison casa der die das des de du la le les di del della '
  + 'und et e von im in am an au aux zu zum zur und '
  // Zusatz der Testdaten in allen Namen
  + 'testdaten').split(' '));
/** Unterscheidende Wörter eines Namens (Patrozinium, Ort, Quartier). */
export function teile(name: string): string[] {
  return norm(name).split(/[^a-z0-9]+/).filter((w) => w.length >= 3 && !ALLGEMEIN.has(w));
}
const gemeinsam = (a: string[], b: string[]) => a.some((w) => b.includes(w));
/** Ortsnamen einer Einheit: Ort der Adresse, Einzugsgebiet und Ortsnamen im Namen. */
function orteVon(e: LkEinheit): string[] {
  return [...new Set([e.ort, ...(e.einzugsgebiet ?? [])].filter(Boolean).flatMap((o) => teile(o!)))];
}

/** Kapelle (nicht Pfarr- oder Hauptkirche): selten Gottesdienste, standardmässig ausgeblendet. */
const KAPELLE = /kapell|chapelle|cappell|oratori|chäppeli|chaeppeli|chapel\b|beinhaus|friedhofhalle|abdankungs|aufbahrung|grotte|bildstock/i;
export function istKapelle(name: string, gebaeude?: string): boolean {
  if (/kirche\b|église|eglise|chiesa|temple|baselgia|kloster|abbaye|stift|kathedrale|cathédrale|münster|basilika/i.test(name) && !/kapell|chapelle|cappell|oratori/i.test(name)) return false;
  return gebaeude === 'kapelle' || KAPELLE.test(name);
}

// --- Zuordnung ---

const KIRCHE_GLEICH_KM = 0.15;   // in der Quelle genannte Kirche ↔ OSM-Punkt ohne Namensbezug
const KIRCHE_NAME_KM = 1;        // … mit gemeinsamem Namensteil
const UNGEFAEHR_KM = 4;          // nur Ortsmitte bekannt: gleicher Name im selben Ort
const ADRESSE_KIRCHE_KM = 0.1;   // Adresse der Einheit liegt an einer Kirche (Pfarramt neben der Kirche)
const NAME_KM = 2.5;             // Kirche nennt Patrozinium/Quartier der Pfarrei
const ORT_KM = 8;                // Kirche liegt in einem Ort der Einheit

interface Punkt { g: Gemeinde; e: LkEinheit; k?: LkKirche }

/**
 * Ordnet Kirchengebäude (OSM, Religionslandkarte) den Einheiten des Landeskirchen-Verzeichnisses zu.
 *
 * 1. In der Quelle genannte Kirchen (und Einheiten, deren Adresse die Kirche ist) ↔ ein Gebäude (1:1):
 *    erst gleiche Namensteile (bis 1 km, bei ungefährer Lage bis 4 km), dann die Distanz (bis 150 m bzw. 100 m),
 *    nie wenn beide Seiten unterscheidende Namen tragen, die nichts gemeinsam haben.
 * 2. Übrige Gebäude der Konfession → die Einheit, deren Name das Patrozinium/den Ort der Kirche nennt (bis 2.5 km),
 *    sonst die nächste Einheit, zu deren Orten (Adresse, Einzugsgebiet) die Kirche gehört (bis 8 km).
 *    Gebäude ohne Konfessionsangabe nur über Schritt 1 – sonst könnte eine katholische Kapelle reformiert werden.
 * 3. Was übrig bleibt: Gebäude der Konfession ohne Zuordnung bleiben (Angaben aus OSM), Kirchen und Einheiten
 *    des Verzeichnisses ohne Gebäude erscheinen an ihrer Adresse.
 */
export function mitLandeskirchen(basis: Gemeinde[], k: Landeskirche, einheiten: LkEinheit[], liste = lk): Gemeinde[] {
  const kandidaten = basis
    .filter((g) => g.konfession === k || g.konfession === 'unbekannt')
    .map((g) => ({ ...g, adresse: { ...g.adresse }, kontakt: { ...g.kontakt } }));
  // Namensteile einmal berechnen (Tausende Vergleiche)
  const kTeile = kandidaten.map((g) => teile(g.name));
  const kOrt = kandidaten.map((g, i) => [...kTeile[i], ...teile(g.adresse.ort ?? '')]);
  const vergeben = new Map<number, Punkt>();

  // Punkte, die genau einem Gebäude entsprechen: genannte Kirchen, sonst die Einheit selbst (wenn ihre Adresse die Kirche sein kann).
  const punkte: Punkt[] = [];
  // Missionen zuletzt: Sie feiern meist in der Kirche einer Pfarrei. Kämen sie zuerst, nähmen sie deren Gebäude und die
  // Pfarrei erschiene zusätzlich an ihrer Adresse. Eine Mission in einer fremden Kirche erscheint als eigener Eintrag daneben.
  const reihenfolge = [...einheiten.filter((e) => e.art !== 'mission'), ...einheiten.filter((e) => e.art === 'mission')];
  for (const e of reihenfolge) {
    if (e.kirchen?.length) for (const x of e.kirchen) punkte.push({ g: kircheZuGemeinde(x, e, liste), e, k: x });
    else if (e.adresseIstKirche !== false) punkte.push({ g: einheitZuGemeinde(e, liste), e });
  }
  const offen = new Set(punkte);

  for (const runde of [1, 2]) for (const p of punkte) {
    if (!offen.has(p)) continue;
    const tp = teile(p.g.name), op = [...tp, ...teile(p.g.adresse.ort ?? '')], ungefaehr = !!p.g.lageUngefaehr;
    if (runde === 2 && ungefaehr) continue;
    const max = runde === 1 ? (ungefaehr ? UNGEFAEHR_KM : KIRCHE_NAME_KM) : p.k || p.e.adresseIstKirche ? KIRCHE_GLEICH_KM : ADRESSE_KIRCHE_KM;
    let beste = -1, besteD = Infinity;
    kandidaten.forEach((g, i) => {
      if (vergeben.has(i) || !nah(g, p.g, max)) return;
      const d = distanzKm(g.lat, g.lon, p.g.lat, p.g.lon);
      if (d > max) return;
      const tg = kTeile[i];
      const namensbezug = gemeinsam(tp, kOrt[i]) || gemeinsam(tg, op);
      // Runde 1 nur mit Namensbezug; Runde 2: zwei unterscheidende Namen ohne Gemeinsamkeit sind verschiedene Kirchen
      // (z. B. Kirche und Kapelle nebeneinander).
      if (runde === 1 ? !namensbezug : tp.length && tg.length && !namensbezug) return;
      if (d < besteD) { beste = i; besteD = d; }
    });
    if (beste < 0) continue;
    offen.delete(p);
    vergeben.set(beste, p);
  }

  // Schritt 2: übrige Gebäude der Konfession einer Einheit zuordnen (1:n)
  const zuordnung = new Map<number, LkEinheit>();
  // Nur Kirchgemeinden und Pfarreien haben ein Gebiet; Missionen und Klöster ziehen keine Kirchen in ihrer Nähe an sich.
  const info = einheiten.filter((e) => e.art === 'kirchgemeinde' || e.art === 'pfarrei').map((e) => {
    const orte = orteVon(e);
    return { e, orte, teile: teile(e.name).filter((w) => !orte.includes(w)), lagen: [{ lat: e.lat, lon: e.lon }, ...(e.kirchen ?? [])] };
  });
  kandidaten.forEach((g, i) => {
    if (vergeben.has(i) || g.konfession !== k) return;
    const tg = kTeile[i], og = kOrt[i];
    let beste: LkEinheit | undefined, besteWert = Infinity;
    for (const x of info) {
      if (!x.lagen.some((l) => nah(g, l, ORT_KM))) continue;
      const d = Math.min(...x.lagen.map((l) => distanzKm(g.lat, g.lon, l.lat, l.lon)));
      // Patrozinium/Quartier («Pfarrei St. Anton» ↔ «Kirche St. Anton») oder Ort der Einheit
      const name = d <= NAME_KM && gemeinsam(x.teile, tg);
      if (!name && !(d <= ORT_KM && gemeinsam(x.orte, og))) continue;
      // Namensbezug geht vor Ortsbezug: eine Kirche, die das Patrozinium einer Pfarrei nennt, gehört zu dieser.
      const wert = d + (name ? 0 : 100);
      if (wert < besteWert) { beste = x.e; besteWert = wert; }
    }
    if (beste) zuordnung.set(i, beste);
  });

  const ergebnis: Gemeinde[] = [];
  const vertreten = new Set<LkEinheit>();
  kandidaten.forEach((g, i) => {
    const p = vergeben.get(i);
    const e = p?.e ?? zuordnung.get(i);
    if (!e) {
      // Ohne Konfessionsangabe und ohne Zuordnung wissen wir nicht, ob die Kirche zu dieser Konfession gehört.
      if (g.konfession === k) ergebnis.push({ ...g, gebaeude: istKapelle(g.name, g.gebaeude) ? 'kapelle' : 'kirche' });
      return;
    }
    vertreten.add(e);
    const v = verbandVon(e, liste);
    // Allgemeiner OSM-Name («Reformierte Kirche»): Name der genannten Kirche, sonst den Ort ergänzen
    const name = kTeile[i].length ? g.name : p?.k?.name ?? (g.adresse.ort ? `${g.name} ${g.adresse.ort}` : e.ort ? `${g.name} ${e.ort}` : g.name);
    let adresse = g.adresse;
    if (!adresse.strasse) {
      if (p?.k && (p.k.strasse || p.k.ort)) adresse = { strasse: p.k.strasse, plz: p.k.plz, ort: p.k.ort };
      else if (p && !p.k && e.adresseIstKirche && e.strasse) adresse = { strasse: e.strasse, plz: e.plz, ort: e.ort };
    }
    ergebnis.push({
      ...g,
      name,
      konfession: k,
      verband: v?.kurzname ?? g.verband,
      verbandSlug: e.verband,
      adresse,
      // Website, Telefon und E-Mail der Kirchgemeinde/Pfarrei sind verlässlicher als OSM (dort oft veraltet).
      kontakt: { website: e.website ?? g.kontakt.website, telefon: e.telefon ?? g.kontakt.telefon, email: e.email ?? g.kontakt.email },
      gottesdienste: g.gottesdienste.length ? g.gottesdienste : p && !p.k ? parseServiceTimes(e.gottesdienste) : [],
      sprache: g.sprache ?? e.sprache,
      traeger: traegerVon(e),
      verzeichnis: provenienz(e, liste),
      verzeichnisId: p?.k?.id ?? e.id,
      // In der Quelle als Gottesdienstort genannt: keine «Kapelle», auch wenn sie so heisst
      gebaeude: p ? 'kirche' : istKapelle(g.name, g.gebaeude) ? 'kapelle' : 'kirche',
    });
  });

  // Genannte Kirchen ohne Gebäude in OSM erscheinen einzeln; Einheiten ohne jede Kirche an ihrer Adresse.
  for (const p of offen) if (p.k) { ergebnis.push(p.g); vertreten.add(p.e); }
  for (const e of einheiten) if (!vertreten.has(e)) ergebnis.push(einheitZuGemeinde(e, liste));

  // Sprache: aus der Einheit, sonst von der nächsten Einheit (Sprachregion); Deutsch ist der Standard der App
  for (const g of ergebnis) {
    if (g.sprache) continue;
    let s: string | undefined, best = 15;
    for (const e of einheiten) {
      if (!e.sprache || e.art === 'mission' || !nah(g, e, best)) continue;
      const d = distanzKm(g.lat, g.lon, e.lat, e.lon);
      if (d < best) { best = d; s = e.sprache.split(',')[0].trim(); }
    }
    if (s && s !== 'de') g.sprache = s;
  }
  return ergebnis;
}

/** Schnelle Vorprüfung ohne Trigonometrie: liegen zwei Punkte höchstens etwa `km` auseinander? */
function nah(a: { lat: number; lon: number }, b: { lat: number; lon: number }, km: number): boolean {
  return Math.abs(a.lat - b.lat) <= km / 110 && Math.abs(a.lon - b.lon) <= km / 74;
}

/** Konfessionen, die in der App einen eigenen Bereich haben, aus einer Angabe im Query-String. */
export function istLandeskirche(k: string | undefined): k is Landeskirche { return k === 'ref' || k === 'kath' || k === 'christkath'; }
