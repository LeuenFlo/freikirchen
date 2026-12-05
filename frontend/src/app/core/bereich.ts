import type { Bereich, Traeger } from './models';

/**
 * Die vier Bereiche der App. Freikirchen liegen unter «/» (wie bisher), die Landeskirchen unter eigenen Pfaden.
 * Alle teilen Karte, Liste und Profil; es unterscheiden sich Daten, Texte und Filter.
 */
export interface BereichInfo {
  id: Bereich;
  pfad: string;               // erstes URL-Segment ('' = Freikirchen)
  titel: string;              // Wortmarke und Seitentitel
  kurz: string;               // Chip und Auswahl, z. B. «Reformiert»
  Plural: string;             // am Satzanfang: «Reformierte Kirchen»
  plural: string;             // im Satz: «reformierte Kirchen»
  pluralArtikel: string;      // nach «die»: «die reformierten Kirchen»
  einzahl: string;            // im Satz: «reformierte Kirche»
  verband: string;            // Bezeichnung der Verbände: «Verband», «Kantonalkirche», «Bistum»
  verbaende: string;          // Mehrzahl
  verbandWebsite: string;     // Linktext zur Website des Verbands
  farbe: string;              // Grundfarbe (Gruppen ohne Verband)
  beschreibung: string;       // Auswahl-Dialog
  datei: string;              // statische Daten (GitHub Pages)
}

export const BEREICHE: Record<Bereich, BereichInfo> = {
  frei: {
    id: 'frei', pfad: '', titel: 'Freikirche finden', kurz: 'Freikirchen', Plural: 'Freikirchen', plural: 'Freikirchen', pluralArtikel: 'Freikirchen', einzahl: 'Freikirche',
    verband: 'Verband', verbaende: 'Verbände', verbandWebsite: 'Website des Verbands', farbe: '#13836F', datei: 'daten/gemeinden.json',
    beschreibung: 'Evangelische Gemeinden, unabhängig vom Staat und von ihren Mitgliedern getragen.',
  },
  ref: {
    id: 'ref', pfad: 'reformiert', titel: 'Reformierte Kirche finden', kurz: 'Reformiert', Plural: 'Reformierte Kirchen', plural: 'reformierte Kirchen', pluralArtikel: 'reformierten Kirchen',
    einzahl: 'reformierte Kirche', verband: 'Kantonalkirche', verbaende: 'Kantonalkirchen', verbandWebsite: 'Website der Kantonalkirche',
    farbe: '#3F7DD1', datei: 'daten/gemeinden-ref.json',
    beschreibung: 'Evangelisch-reformierte Landeskirchen: Kirchgemeinden aller Kantone.',
  },
  kath: {
    id: 'kath', pfad: 'katholisch', titel: 'Katholische Kirche finden', kurz: 'Katholisch', Plural: 'Katholische Kirchen', plural: 'katholische Kirchen', pluralArtikel: 'katholischen Kirchen',
    einzahl: 'katholische Kirche', verband: 'Bistum', verbaende: 'Bistümer', verbandWebsite: 'Website des Bistums',
    farbe: '#C8901B', datei: 'daten/gemeinden-kath.json',
    beschreibung: 'Römisch-katholische Kirche: Pfarreien aller Bistümer und anderssprachige Missionen.',
  },
  christkath: {
    id: 'christkath', pfad: 'christkatholisch', titel: 'Christkatholische Kirche finden', kurz: 'Christkatholisch', Plural: 'Christkatholische Kirchen',
    plural: 'christkatholische Kirchen', pluralArtikel: 'christkatholischen Kirchen', einzahl: 'christkatholische Kirche', verband: 'Kirche', verbaende: 'Kirchen', verbandWebsite: 'Website der Kirche',
    farbe: '#6B4C9A', datei: 'daten/gemeinden-christkath.json',
    beschreibung: 'Christkatholische Kirche der Schweiz: alle Kirchgemeinden.',
  },
};

export const BEREICH_LISTE: Bereich[] = ['frei', 'ref', 'kath', 'christkath'];
export const istLandeskirche = (b: Bereich) => b !== 'frei';

/** Bereich aus einem Pfad wie «/reformiert/gemeinde/node-1» (ohne base href). */
export function bereichAusPfad(pfad: string): Bereich {
  const erstes = pfad.replace(/^\//, '').split(/[/?#]/)[0];
  return BEREICH_LISTE.find((b) => BEREICHE[b].pfad && BEREICHE[b].pfad === erstes) ?? 'frei';
}

/** Router-Link innerhalb eines Bereichs: link('ref', 'gemeinde', id) → ['/reformiert', 'gemeinde', id]. */
export function link(b: Bereich, ...teile: string[]): string[] {
  const p = BEREICHE[b].pfad;
  return p ? ['/' + p, ...teile] : ['/', ...teile];
}

/** Ist die URL ein Profil (in irgendeinem Bereich)? */
export const istProfil = (url: string) => /^\/([a-z]+\/)?gemeinde\//.test(url);
export const istSeite = (url: string, seite: string) => new RegExp(`^/([a-z]+/)?${seite}(\\b|$)`).test(url);

/** «Kirchgemeinde», «Pfarrei», «Mission» – für Profil und Liste. */
export function traegerArt(t: Traeger | undefined, b: Bereich): string {
  if (!t) return b === 'kath' ? 'Pfarrei' : 'Kirchgemeinde';
  return { kirchgemeinde: 'Kirchgemeinde', pfarrei: 'Pfarrei', mission: 'Mission', gottesdienstort: 'Gottesdienstort' }[t.art];
}
