import { distanzKm } from './geo';
import { mitLandeskirchen, teile, type LkEinheit } from './landeskirchen';
import { dubletten, osmZuGemeinde } from './normalisieren';
import { zusammenfuehren } from './religionslandkarte';
import { mitSelbstpflege } from './selbstpflege';
import { mitVerzeichnis } from './verzeichnis';
import type { Gemeinde, Landeskirche, OsmElement } from './types';

/**
 * Gemeinsame Verarbeitung für das Backend (/api/gemeinden) und den statischen Build (scripts/baue-statisch.ts):
 * OSM → Dubletten → Religionslandkarte Bern → Freikirchen-Verzeichnis. Danach trennen sich die Bereiche:
 * Freikirchen (konfession «frei») bzw. Landeskirchen (mit dem Landeskirchen-Verzeichnis).
 */
export function basis(els: OsmElement[], quelle: Gemeinde['quelle'], rlk: Gemeinde[], fk: Gemeinde[]): Gemeinde[] {
  const osm = dubletten(els.map((e) => osmZuGemeinde(e, quelle)).filter((g): g is Gemeinde => !!g));
  return mitVerzeichnis(zusammenfuehren(osm, rlk), fk);
}

export function freikirchen(b: Gemeinde[]): Gemeinde[] {
  return b.filter((g) => g.konfession === 'frei').map(mitSelbstpflege);
}

export function landeskirchen(b: Gemeinde[], k: Landeskirche, einheiten: LkEinheit[]): Gemeinde[] {
  return mitLandeskirchen(naheDubletten(b, k), k, einheiten).map(mitSelbstpflege);
}

/** Punkt und Gebäude derselben Kirche liegen in OSM oft wenige Meter auseinander, mit verschiedenen Namen. */
const DUBLETTE_KM = 0.04;

/**
 * Landeskirchen: zwei OSM-Einträge derselben Konfession (oder ohne Angabe) bis 40 m auseinander sind dieselbe Kirche,
 * wenn ihre Namen etwas gemeinsam haben oder einer nur allgemein ist («Reformierte Kirche» neben «Kirche Wädenswil»).
 * Behalten wird der Eintrag mit unterscheidendem Namen und mehr Angaben; fehlende Angaben kommen vom anderen.
 */
export function naheDubletten(b: Gemeinde[], k: Landeskirche): Gemeinde[] {
  const relevant = (g: Gemeinde) => (g.konfession === k || g.konfession === 'unbekannt') && g.quelle !== 'verzeichnis';
  const weg = new Set<Gemeinde>();
  // Kopien: dieselbe Basis dient allen Bereichen und darf nicht verändert werden
  const kopie = new Map(b.filter(relevant).map((g) => [g, { ...g, adresse: { ...g.adresse }, kontakt: { ...g.kontakt } }]));
  const liste = [...kopie.values()].sort((x, y) => x.lat - y.lat);
  const t = new Map(liste.map((g) => [g, teile(g.name)]));
  const wert = (g: Gemeinde) => (t.get(g)!.length ? 10 : 0) + (g.konfession === k ? 5 : 0) + (g.quelle === 'religionslandkarte-be' || g.ergaenztDurch ? 3 : 0)
    + Object.values(g.kontakt).filter(Boolean).length + (g.adresse.strasse ? 1 : 0) + g.gottesdienste.length;
  for (let i = 0; i < liste.length; i++) {
    const a = liste[i];
    if (weg.has(a)) continue;
    for (let j = i + 1; j < liste.length && liste[j].lat - a.lat <= DUBLETTE_KM / 110; j++) {
      const c = liste[j];
      if (weg.has(c) || distanzKm(a.lat, a.lon, c.lat, c.lon) > DUBLETTE_KM) continue;
      const ta = t.get(a)!, tc = t.get(c)!;
      if (ta.length && tc.length && !ta.some((w) => tc.includes(w))) continue;
      // Kapelle neben Kirche sind zwei Gebäude
      if (/kapell|chapelle|cappell|oratori/i.test(a.name) !== /kapell|chapelle|cappell|oratori/i.test(c.name)) continue;
      const [bleibt, geht] = wert(a) >= wert(c) ? [a, c] : [c, a];
      weg.add(geht);
      bleibt.kontakt = { website: bleibt.kontakt.website ?? geht.kontakt.website, telefon: bleibt.kontakt.telefon ?? geht.kontakt.telefon, email: bleibt.kontakt.email ?? geht.kontakt.email };
      if (!bleibt.adresse.strasse && geht.adresse.strasse) bleibt.adresse = { ...geht.adresse };
      if (bleibt.konfession === 'unbekannt' && geht.konfession !== 'unbekannt') bleibt.konfession = geht.konfession;
      if (bleibt === c) break;
    }
  }
  return b.map((g) => kopie.get(g) ?? g).filter((g) => !weg.has(g));
}
