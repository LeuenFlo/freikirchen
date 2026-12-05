import type { Gemeinde, OsmElement } from './types';
import { konfessionAusTags, verbandAusTags } from './konfession';
import { parseServiceTimes } from './gottesdienste';

const KEINE_GEMEINDE = new Set(['wayside_shrine', 'wayside_chapel', 'cross', 'wayside_cross', 'lourdes_grotto']);

export function osmZuGemeinde(el: OsmElement, quelle: Gemeinde['quelle'] = 'openstreetmap'): Gemeinde | null {
  const t = el.tags ?? {};
  if (t['amenity'] !== 'place_of_worship') return null;
  if (!t['name']) return null;
  if (KEINE_GEMEINDE.has(t['place_of_worship'] ?? '')) return null;
  if (t['disused'] === 'yes' || t['abandoned'] === 'yes' || t['disused:amenity'] || t['abandoned:amenity']) return null;
  const lat = el.lat ?? el.center?.lat, lon = el.lon ?? el.center?.lon;
  if (lat == null || lon == null) return null;
  const konfession = konfessionAusTags(t);
  if (!konfession) return null;
  const roh = t['service_times'];
  const gottesdienste = parseServiceTimes(roh);
  const rollstuhl = t['wheelchair'] === 'yes' ? 'ja' : t['wheelchair'] === 'limited' ? 'teilweise' : t['wheelchair'] === 'no' ? 'nein' : undefined;
  const strasse = [t['addr:street'] ?? t['addr:place'], t['addr:housenumber']].filter(Boolean).join(' ') || undefined;
  return {
    id: `${el.type}-${el.id}`,
    osmUrl: quelle === 'openstreetmap' ? `https://www.openstreetmap.org/${el.type}/${el.id}` : undefined,
    name: t['name'],
    konfession,
    konfessionRoh: t['denomination'],
    verband: verbandAusTags(t, konfession),
    lat, lon,
    adresse: { strasse, plz: t['addr:postcode'], ort: t['addr:city'] },
    gottesdienste,
    gottesdiensteRoh: roh && !gottesdienste.length ? roh : undefined,
    kontakt: {
      telefon: t['contact:phone'] ?? t['phone'],
      email: t['contact:email'] ?? t['email'],
      website: t['contact:website'] ?? t['website'] ?? t['url'],
    },
    rollstuhl,
    beschreibung: t['description'],
    // Landeskirchen: Kapellen sind standardmässig ausgeblendet (siehe landeskirchen.ts)
    ...(t['building'] === 'chapel' ? { gebaeude: 'kapelle' as const } : {}),
    quelle,
    selbstgepflegt: false,
  };
}

/** Kirchen sind in OSM oft doppelt erfasst (Punkt und Gebäude). Behalte den Eintrag mit mehr Angaben. */
export function dubletten(liste: Gemeinde[]): Gemeinde[] {
  const besteProSchluessel = new Map<string, Gemeinde>();
  const score = (g: Gemeinde) => g.gottesdienste.length * 3 + Object.values(g.kontakt).filter(Boolean).length + (g.adresse.strasse ? 1 : 0);
  for (const g of liste) {
    const key = g.name.toLowerCase() + '|' + g.lat.toFixed(3) + '|' + g.lon.toFixed(3);
    const alt = besteProSchluessel.get(key);
    if (!alt || score(g) > score(alt)) besteProSchluessel.set(key, g);
  }
  return [...besteProSchluessel.values()];
}
