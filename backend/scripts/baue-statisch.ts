/**
 * Berechnet alle Freikirchen der Schweiz vor – für das Hosting ohne Backend (GitHub Pages).
 *
 * Gleiche Verarbeitung wie /api/gemeinden, aber für die ganze Schweiz auf einmal:
 * OSM (eine einzige Overpass-Abfrage) → Dubletten → Religionslandkarte Bern → Freikirchen-Verzeichnis
 * → nur Freikirchen → Selbstpflege. Ergebnis als statische Dateien:
 *
 *   <ziel>/daten/gemeinden.json   { stand, erzeugt, quellen, gemeinden }
 *   <ziel>/daten/verbaende.json   { stand, verbaende }
 *
 * Aufruf: npm run statisch -- <ziel>   (z. B. ../frontend/public); OSM_DATEI=<overpass.json> nutzt eine gespeicherte Antwort
 * Ist Overpass nicht erreichbar, entsteht der Datensatz ohne OSM (Verzeichnis + Religionslandkarte) und eine Warnung.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from '../src/config';
import { dubletten, osmZuGemeinde } from '../src/normalisieren';
import { ladeReligionslandkarte, rlkImUmkreis, RLK_QUELLE, zusammenfuehren } from '../src/religionslandkarte';
import { ladeSelbstpflege, mitSelbstpflege } from '../src/selbstpflege';
import { ladeVerzeichnis, mitVerzeichnis, verbaende, verzeichnisAlle, verzeichnisStand } from '../src/verzeichnis';
import type { Gemeinde, OsmElement } from '../src/types';

const pfad = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const ziel = resolve(process.argv[2] ?? pfad('../../frontend/public'));

async function osmSchweiz(): Promise<OsmElement[]> {
  // Zum Testen: bereits geladene Overpass-Antwort statt einer neuen Abfrage
  if (process.env.OSM_DATEI) return (JSON.parse(readFileSync(process.env.OSM_DATEI, 'utf8')) as { elements: OsmElement[] }).elements;
  const q = '[out:json][timeout:170];area["ISO3166-1"="CH"][admin_level=2]->.ch;'
    + 'nwr["amenity"="place_of_worship"]["religion"="christian"](area.ch);out center tags;';
  for (const url of config.overpassUrls) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': config.userAgent },
        body: new URLSearchParams({ data: q }),
        signal: AbortSignal.timeout(200_000),
      });
      if (!res.ok) { console.warn(`Overpass ${new URL(url).host}: Status ${res.status}`); continue; }
      const els = ((await res.json()) as { elements?: OsmElement[] }).elements ?? [];
      if (els.length > 1000) return els;
      console.warn(`Overpass ${new URL(url).host}: nur ${els.length} Elemente – verworfen`);
    } catch (e) {
      console.warn(`Overpass ${new URL(url).host}: ${(e as Error).message}`);
    }
  }
  return [];
}

async function main() {
  ladeSelbstpflege(config.selbstpflegeDatei ?? pfad('../data/selbstpflege.json'));
  ladeReligionslandkarte(config.religionslandkarteDatei ?? pfad('../data/religionslandkarte-be.json'));
  ladeVerzeichnis(config.verzeichnisDatei ?? pfad('../data/freikirchen-schweiz.json'));

  const els = await osmSchweiz();
  if (!els.length) console.warn('WARNUNG: ohne OpenStreetMap-Daten gebaut (nur Verzeichnis und Religionslandkarte).');
  const osm = dubletten(els.map((e) => osmZuGemeinde(e)).filter((g): g is Gemeinde => !!g));
  const mitRlk = zusammenfuehren(osm, rlkImUmkreis(46.8, 8.2, 400));
  const gemeinden = mitVerzeichnis(mitRlk, verzeichnisAlle())
    .filter((g) => g.konfession === 'frei')
    .map(mitSelbstpflege)
    .map(({ distanzKm: _, ...g }) => g);

  const quellen = ['Standortlisten der Freikirchen-Verbände'];
  if (els.length) quellen.push('Daten © OpenStreetMap-Mitwirkende (ODbL)');
  if (gemeinden.some((g) => g.quelle === 'religionslandkarte-be' || g.ergaenztDurch)) quellen.push(RLK_QUELLE);

  mkdirSync(resolve(ziel, 'daten'), { recursive: true });
  const erzeugt = new Date().toISOString();
  writeFileSync(resolve(ziel, 'daten/gemeinden.json'), JSON.stringify({ stand: verzeichnisStand(), erzeugt, quellen, gemeinden }));
  writeFileSync(resolve(ziel, 'daten/verbaende.json'), JSON.stringify({ stand: verzeichnisStand(), verbaende: verbaende() }));

  const n = (q: Gemeinde['quelle']) => gemeinden.filter((g) => g.quelle === q).length;
  console.log(`Statische Daten: ${gemeinden.length} Freikirchen → ${resolve(ziel, 'daten')}`);
  console.log(`  aus dem Verzeichnis zugeordnet: ${gemeinden.filter((g) => g.verzeichnisId).length}, nur Verzeichnis: ${n('verzeichnis')}, `
    + `nur OSM: ${gemeinden.filter((g) => g.quelle === 'openstreetmap' && !g.verzeichnisId).length}, `
    + `nur Religionslandkarte: ${gemeinden.filter((g) => g.quelle === 'religionslandkarte-be' && !g.verzeichnisId).length}`);
}

await main();
