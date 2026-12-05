/**
 * Berechnet alle Freikirchen und alle Kirchen der Landeskirchen der Schweiz vor – für das Hosting ohne Backend (GitHub Pages).
 *
 * Gleiche Verarbeitung wie /api/gemeinden (src/pipeline.ts), aber für die ganze Schweiz auf einmal:
 * OSM (eine einzige Overpass-Abfrage) → Dubletten → Religionslandkarte Bern → Freikirchen-Verzeichnis,
 * dann je Bereich: Freikirchen bzw. Landeskirchen-Verzeichnis (reformiert, katholisch, christkatholisch) → Selbstpflege.
 * Ergebnis als statische Dateien (eine pro Bereich, damit nur die gewählte Konfession geladen wird):
 *
 *   <ziel>/daten/gemeinden.json              Freikirchen   { stand, erzeugt, quellen, gemeinden }
 *   <ziel>/daten/gemeinden-ref.json          reformiert
 *   <ziel>/daten/gemeinden-kath.json         römisch-katholisch
 *   <ziel>/daten/gemeinden-christkath.json   christkatholisch
 *   <ziel>/daten/verbaende.json              { stand, standLandeskirchen, verbaende }
 *
 * Aufruf: npm run statisch -- <ziel>   (z. B. ../frontend/public); OSM_DATEI=<overpass.json> nutzt eine gespeicherte Antwort
 * Ist Overpass nicht erreichbar, entsteht der Datensatz ohne OSM (Verzeichnis + Religionslandkarte) und eine Warnung.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from '../src/config';
import { einheitenVon, ladeLandeskirchen, landeskirchenStand, landeskirchenVerbaende } from '../src/landeskirchen';
import { basis, freikirchen, landeskirchen } from '../src/pipeline';
import { ladeReligionslandkarte, rlkImUmkreis, RLK_QUELLE } from '../src/religionslandkarte';
import { ladeSelbstpflege } from '../src/selbstpflege';
import { ladeVerzeichnis, verbaende, verzeichnisAlle, verzeichnisStand } from '../src/verzeichnis';
import { LANDESKIRCHEN, type Gemeinde, type OsmElement } from '../src/types';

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

/** Für die Ausgabe: berechnete Distanz weglassen, leere Felder nicht mitschicken (kleinere Dateien). */
function schlank({ distanzKm: _, ...g }: Gemeinde): Gemeinde {
  return JSON.parse(JSON.stringify(g, (_k, v) => (v === undefined || v === null ? undefined : v))) as Gemeinde;
}

async function main() {
  ladeSelbstpflege(config.selbstpflegeDatei ?? pfad('../data/selbstpflege.json'));
  ladeReligionslandkarte(config.religionslandkarteDatei ?? pfad('../data/religionslandkarte-be.json'));
  ladeVerzeichnis(config.verzeichnisDatei ?? pfad('../data/freikirchen-schweiz.json'));
  ladeLandeskirchen(config.landeskirchenDatei ?? pfad('../data/landeskirchen-schweiz.json'));

  const els = await osmSchweiz();
  if (!els.length) console.warn('WARNUNG: ohne OpenStreetMap-Daten gebaut (nur Verzeichnisse und Religionslandkarte).');
  const b = basis(els, 'openstreetmap', rlkImUmkreis(46.8, 8.2, 400), verzeichnisAlle());
  const rlk = (l: Gemeinde[]) => l.some((g) => g.quelle === 'religionslandkarte-be' || g.ergaenztDurch);

  mkdirSync(resolve(ziel, 'daten'), { recursive: true });
  const erzeugt = new Date().toISOString();

  // Freikirchen (unverändert: daten/gemeinden.json)
  const frei = freikirchen(b).map(schlank);
  const quellen = ['Standortlisten der Freikirchen-Verbände'];
  if (els.length) quellen.push('Daten © OpenStreetMap-Mitwirkende (ODbL)');
  if (rlk(frei)) quellen.push(RLK_QUELLE);
  writeFileSync(resolve(ziel, 'daten/gemeinden.json'), JSON.stringify({ stand: verzeichnisStand(), erzeugt, quellen, gemeinden: frei }));
  const n = (l: Gemeinde[], q: Gemeinde['quelle']) => l.filter((g) => g.quelle === q).length;
  console.log(`Statische Daten: ${frei.length} Freikirchen → ${resolve(ziel, 'daten')}`);
  console.log(`  aus dem Verzeichnis zugeordnet: ${frei.filter((g) => g.verzeichnisId).length}, nur Verzeichnis: ${n(frei, 'verzeichnis')}, `
    + `nur OSM: ${frei.filter((g) => g.quelle === 'openstreetmap' && !g.verzeichnisId).length}, `
    + `nur Religionslandkarte: ${frei.filter((g) => g.quelle === 'religionslandkarte-be' && !g.verzeichnisId).length}`);

  // Landeskirchen: eine Datei pro Konfession
  for (const k of LANDESKIRCHEN) {
    const liste = landeskirchen(b, k, einheitenVon(k)).map(schlank);
    const q = ['Verzeichnisse der Kantonalkirchen und Bistümer'];
    if (els.length) q.push('Daten © OpenStreetMap-Mitwirkende (ODbL)');
    if (rlk(liste)) q.push(RLK_QUELLE);
    writeFileSync(resolve(ziel, `daten/gemeinden-${k}.json`), JSON.stringify({ stand: landeskirchenStand(), erzeugt, quellen: q, gemeinden: liste }));
    const mitTraeger = liste.filter((g) => g.traeger && g.quelle !== 'landeskirchen').length;
    console.log(`  ${k}: ${liste.length} Einträge – Gebäude mit Kirchgemeinde/Pfarrei: ${mitTraeger}, Gebäude ohne Zuordnung: ${liste.filter((g) => !g.traeger).length}, `
      + `nur Verzeichnis: ${n(liste, 'landeskirchen')}, davon Kapellen: ${liste.filter((g) => g.gebaeude === 'kapelle').length}`);
  }

  writeFileSync(resolve(ziel, 'daten/verbaende.json'), JSON.stringify({
    stand: verzeichnisStand(), standLandeskirchen: landeskirchenStand(), verbaende: [...verbaende(), ...landeskirchenVerbaende()],
  }));
}

await main();
