/**
 * Importiert die «Religionslandkarte» des Kantons Bern (Amt für Geoinformation) nach
 * data/religionslandkarte-be.json. Nutzung frei, Quellenangabe Pflicht.
 * https://opendata.swiss/de/dataset/religionslandkarte
 *
 * Aufruf: npm run import:be   (braucht Node 22.13+ für node:sqlite und das Programm `unzip`)
 *
 * Übernommen werden nur christliche Orte. Telefon und E-Mail nur, wenn der Kontakt als
 * «offiziell» markiert ist; private Kontaktangaben von Einzelpersonen bleiben weg.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { config } from '../src/config';
import type { RlkEintrag } from '../src/religionslandkarte';

const URL_GPKG = 'https://geofiles.be.ch/geoportal/pub/download/RELIGION/religion.gpkg.zip';
const ZIEL = fileURLToPath(new URL('../data/religionslandkarte-be.json', import.meta.url));

/** LV95 (EPSG:2056) → WGS84, Näherungsformel von swisstopo (Genauigkeit ca. 1 m). */
function lv95ZuWgs84(e: number, n: number): { lat: number; lon: number } {
  const y = (e - 2_600_000) / 1e6, x = (n - 1_200_000) / 1e6;
  const lon = 2.6779094 + 4.728982 * y + 0.791484 * y * x + 0.1306 * y * x * x - 0.0436 * y ** 3;
  const lat = 16.9023892 + 3.238272 * x - 0.270978 * y * y - 0.002528 * x * x - 0.0447 * y * y * x - 0.014 * x ** 3;
  return { lat: Math.round((lat * 100) / 36 * 1e6) / 1e6, lon: Math.round((lon * 100) / 36 * 1e6) / 1e6 };
}

const text = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);
const istEmail = (v?: string) => (v && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? v : undefined);
const istUrl = (v?: string) => (v && /^https?:\/\//i.test(v) ? v : v && /^www\./i.test(v) ? `https://${v}` : undefined);

async function main() {
  const tmp = mkdtempSync(join(tmpdir(), 'religionslandkarte-'));
  try {
    const res = await fetch(URL_GPKG, { headers: { 'User-Agent': config.userAgent } });
    if (!res.ok) throw new Error(`Download fehlgeschlagen: Status ${res.status}`);
    writeFileSync(join(tmp, 'religion.gpkg.zip'), Buffer.from(await res.arrayBuffer()));
    execFileSync('unzip', ['-q', '-o', 'religion.gpkg.zip', '*.gpkg'], { cwd: tmp });
    const gpkg = readdirSync(tmp).find((f) => f.toLowerCase().endsWith('.gpkg'));
    if (!gpkg) throw new Error('Keine .gpkg-Datei im Archiv gefunden');

    const db = new DatabaseSync(join(tmp, gpkg), { readOnly: true });
    const zeilen = db.prepare(`SELECT * FROM "geodb.religion_relstaet_vw" WHERE reltra_id = 1`).all() as Record<string, unknown>[];
    db.close();

    const eintraege: RlkEintrag[] = zeilen.map((z) => {
      const offiziell = z['kontakt_id'] === 1;
      const [plz, ...ortTeile] = (text(z['plz_ort']) ?? '').split(' ');
      return {
        uuid: String(z['uuid']).toLowerCase(),
        name: text(z['name_staet']) ?? text(z['bez_staet']) ?? 'Ohne Namen',
        kategorie: text(z['nkennt_nkenn_de']) ?? '',
        ...lv95ZuWgs84(Number(z['e_koord']), Number(z['n_koord'])),
        strasse: text(z['adresse']),
        plz: /^\d{4}$/.test(plz) ? plz : undefined,
        ort: ortTeile.join(' ') || undefined,
        website: istUrl(text(z['url'])),
        telefon: offiziell ? text(z['telefon']) : undefined,
        email: offiziell ? istEmail(text(z['email'])) : undefined,
      };
    });

    writeFileSync(ZIEL, JSON.stringify({
      quelle: 'Religionslandkarte, Amt für Geoinformation des Kantons Bern',
      url: 'https://opendata.swiss/de/dataset/religionslandkarte',
      importiert: new Date().toISOString(),
      eintraege,
    }, null, 1) + '\n');
    console.log(`${eintraege.length} christliche Orte nach ${ZIEL} geschrieben.`);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
