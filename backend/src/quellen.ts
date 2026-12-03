import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { config } from './config';
import type { OsmElement, Ort } from './types';

interface CacheEintrag<T> { bis: number; wert: Promise<T> }
const cache = new Map<string, CacheEintrag<unknown>>();

/** Zwischenspeicher mit gemeinsamem Promise: gleiche Anfragen gehen nur einmal an den externen Dienst. */
function gecacht<T>(key: string, laden: () => Promise<T>): Promise<T> {
  const jetzt = Date.now();
  const e = cache.get(key) as CacheEintrag<T> | undefined;
  if (e && e.bis > jetzt) return e.wert;
  const wert = laden().catch((err) => { cache.delete(key); throw err; });
  cache.set(key, { bis: jetzt + config.cacheTtlMs, wert });
  return wert;
}

export class QuelleFehler extends Error {}

const FIXTURE = fileURLToPath(new URL('../test/fixtures/overpass-beispiel.json', import.meta.url));
const fixture = (): OsmElement[] => (JSON.parse(readFileSync(FIXTURE, 'utf8')) as { elements: OsmElement[] }).elements;

/** Fragt die Overpass-Server der Reihe nach an, bis einer antwortet. */
async function overpass(query: string): Promise<OsmElement[]> {
  const fehler: string[] = [];
  for (const url of config.overpassUrls) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': config.userAgent },
        body: new URLSearchParams({ data: query }),
        signal: AbortSignal.timeout(config.overpassTimeoutMs),
      });
      if (!res.ok) { fehler.push(`${new URL(url).host}: Status ${res.status}`); continue; }
      const json = await res.json() as { elements?: OsmElement[] };
      return json.elements ?? [];
    } catch (e) {
      fehler.push(`${new URL(url).host}: ${(e as Error).message}`);
    }
  }
  throw new QuelleFehler(`Overpass nicht erreichbar (${fehler.join('; ')})`);
}

export function kirchenImUmkreis(lat: number, lon: number, radiusKm: number): Promise<OsmElement[]> {
  if (config.dataSource === 'fixture') return Promise.resolve(fixture());
  const key = `umkreis:${lat.toFixed(3)}:${lon.toFixed(3)}:${radiusKm}`;
  const q = `[out:json][timeout:25];nwr["amenity"="place_of_worship"]["religion"="christian"](around:${Math.round(radiusKm * 1000)},${lat},${lon});out center tags;`;
  return gecacht(key, () => overpass(q));
}

export function kircheNachId(typ: string, id: number): Promise<OsmElement | undefined> {
  if (config.dataSource === 'fixture') return Promise.resolve(fixture().find((e) => e.type === typ && e.id === id));
  return gecacht(`id:${typ}:${id}`, async () => (await overpass(`[out:json][timeout:25];${typ}(${id});out center tags;`))[0]);
}

const TESTORTE: Ort[] = [
  { label: 'Testort Zentrum', lat: 47.4995, lon: 8.7240 },
  { label: 'Testort Nord', lat: 47.5150, lon: 8.7300 },
  { label: 'Testort Süd', lat: 47.4850, lon: 8.7200 },
];

/** Ortssuche über den offiziellen Suchdienst des Bundes (geo.admin.ch). */
export function orteSuchen(q: string): Promise<Ort[]> {
  if (config.dataSource === 'fixture') {
    const n = q.toLowerCase();
    return Promise.resolve(TESTORTE.filter((o) => n.length < 2 || o.label.toLowerCase().includes(n) || 'testort'.includes(n)));
  }
  const url = `${config.geoAdminUrl}?${new URLSearchParams({ searchText: q, type: 'locations', origins: 'gg25,zipcode,address', limit: '8', sr: '4326' })}`;
  return gecacht(`ort:${q.toLowerCase()}`, async () => {
    let res: Response;
    try { res = await fetch(url, { headers: { 'User-Agent': config.userAgent }, signal: AbortSignal.timeout(10_000) }); }
    catch (e) { throw new QuelleFehler(`geo.admin.ch nicht erreichbar: ${(e as Error).message}`); }
    if (!res.ok) throw new QuelleFehler(`geo.admin.ch antwortete mit Status ${res.status}`);
    const json = await res.json() as { results?: { attrs: { label: string; lat: number; lon: number } }[] };
    return (json.results ?? []).map((r) => ({ label: r.attrs.label.replace(/<[^>]+>/g, '').trim(), lat: r.attrs.lat, lon: r.attrs.lon }));
  });
}
