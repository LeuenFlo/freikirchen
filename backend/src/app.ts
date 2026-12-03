import Fastify, { type FastifyInstance } from 'fastify';
import { fileURLToPath } from 'node:url';
import { config } from './config';
import { kirchenImUmkreis, kircheNachId, orteSuchen, QuelleFehler } from './quellen';
import { dubletten, osmZuGemeinde } from './normalisieren';
import { mitSelbstpflege, ladeSelbstpflege } from './selbstpflege';
import { distanzKm } from './geo';
import { ladeReligionslandkarte, rlkImUmkreis, rlkNachId, RLK_PREFIX, RLK_QUELLE, zusammenfuehren } from './religionslandkarte';
import { ladeVerzeichnis, mitVerzeichnis, verbaende, verzeichnisAlle, verzeichnisImUmkreis, verzeichnisNachId, verzeichnisStand, VZ_PREFIX } from './verzeichnis';
import type { Gemeinde } from './types';

const ID_MUSTER = '^((node|way|relation)-\\d+|be-[0-9a-f-]{36}|fk-[a-z0-9-]{3,60})$';
/** Verzeichniseinträge mit nur ungefährer Lage werden bis zu dieser Distanz mit OSM abgeglichen. */
const ABGLEICH_KM = 4;
/** Die App zeigt nur Freikirchen. */
const istFreikirche = (g: Gemeinde) => g.konfession === 'frei';
const quelle = (): Gemeinde['quelle'] => (config.dataSource === 'fixture' ? 'testdaten' : 'openstreetmap');

export function buildApp(): FastifyInstance {
  const standard = config.dataSource === 'fixture' ? '../data/selbstpflege.testdaten.json' : '../data/selbstpflege.json';
  ladeSelbstpflege(config.selbstpflegeDatei ?? fileURLToPath(new URL(standard, import.meta.url)));
  const rlkAnzahl = config.dataSource === 'osm'
    ? ladeReligionslandkarte(config.religionslandkarteDatei ?? fileURLToPath(new URL('../data/religionslandkarte-be.json', import.meta.url)))
    : ladeReligionslandkarte(undefined);

  const vzStandard = config.dataSource === 'fixture' ? '../test/fixtures/verzeichnis-beispiel.json' : '../data/freikirchen-schweiz.json';
  const vzAnzahl = ladeVerzeichnis(config.verzeichnisDatei ?? fileURLToPath(new URL(vzStandard, import.meta.url)));

  const app = Fastify({ logger: process.env.NODE_ENV !== 'test' });

  if (rlkAnzahl) app.log.info(`Religionslandkarte Kanton Bern geladen: ${rlkAnzahl} Orte`);
  if (vzAnzahl) app.log.info(`Freikirchen-Verzeichnis geladen: ${vzAnzahl} Gemeinden`);

  /** Eine Freikirche per ID: Verzeichnis, Religionslandkarte oder OSM-Element – jeweils mit den Ergänzungen der anderen Quellen. */
  async function gemeindeNachId(id: string): Promise<Gemeinde | null> {
    let g: Gemeinde | null;
    if (id.startsWith(VZ_PREFIX)) g = verzeichnisNachId(id);
    else if (id.startsWith(RLK_PREFIX)) {
      const r = rlkNachId(id);
      g = r && (mitVerzeichnis([r], verzeichnisImUmkreis(r.lat, r.lon, ABGLEICH_KM)).find((x) => x.id === id) ?? null);
    } else {
      const [typ, num] = id.split('-');
      const el = await kircheNachId(typ, Number(num));
      const o = el && osmZuGemeinde(el, quelle());
      if (!o) return null;
      const mitRlk = zusammenfuehren([o], rlkImUmkreis(o.lat, o.lon, 0.2))[0];
      g = mitVerzeichnis([mitRlk], verzeichnisImUmkreis(o.lat, o.lon, ABGLEICH_KM))[0];
    }
    return g && istFreikirche(g) ? mitSelbstpflege(g) : null;
  }

  app.setErrorHandler((err, _req, reply) => {
    if (err instanceof QuelleFehler) {
      app.log.warn({ msg: 'Externe Datenquelle nicht erreichbar', err: err.message });
      return reply.code(502).send({ fehler: 'Die Datenquelle ist gerade nicht erreichbar. Bitte versuche es gleich nochmals.' });
    }
    const status = (err as { statusCode?: number }).statusCode ?? 500;
    if (status >= 500) app.log.error(err);
    return reply.code(status).send({ fehler: status === 400 ? 'Ungültige Anfrage.' : 'Unerwarteter Fehler.' });
  });

  app.get('/api/health', async () => ({ ok: true, quelle: quelle() }));

  app.get<{ Querystring: { q: string } }>('/api/orte', {
    schema: { querystring: { type: 'object', required: ['q'], properties: { q: { type: 'string', minLength: 1, maxLength: 80 } } } },
  }, async (req) => ({ orte: await orteSuchen(req.query.q) }));

  app.get('/api/verbaende', async () => ({ stand: verzeichnisStand(), verbaende: verbaende() }));

  // Alle Freikirchen des Verzeichnisses – für die Karte der ganzen Schweiz, ohne Overpass-Abfrage.
  // Beim Hineinzoomen ergänzt das Frontend den Ausschnitt mit /api/gemeinden (OSM, Religionslandkarte).
  let alleCache: { stand: string; gemeinden: Gemeinde[] } | undefined;
  app.get('/api/verzeichnis', async (_req, reply) => {
    alleCache ??= { stand: verzeichnisStand(), gemeinden: verzeichnisAlle().map(mitSelbstpflege) };
    reply.header('Cache-Control', 'public, max-age=3600');
    return alleCache;
  });

  app.get<{ Querystring: { lat: number; lon: number; radiusKm?: number; verband?: string } }>('/api/gemeinden', {
    schema: {
      querystring: {
        type: 'object', required: ['lat', 'lon'],
        properties: {
          lat: { type: 'number', minimum: 45.7, maximum: 47.9 },
          lon: { type: 'number', minimum: 5.8, maximum: 10.6 },
          radiusKm: { type: 'number', minimum: 0.5, maximum: config.maxRadiusKm, default: 5 },
          verband: { type: 'string', pattern: '^[a-z0-9-]{1,40}$' },
        },
      },
    },
  }, async (req) => {
    const { lat, lon, radiusKm = 5, verband } = req.query;
    const els = await kirchenImUmkreis(lat, lon, radiusKm);
    const osm = dubletten(els.map((e) => osmZuGemeinde(e, quelle())).filter((g): g is Gemeinde => !!g));
    const mitRlk = zusammenfuehren(osm, rlkImUmkreis(lat, lon, radiusKm));
    const alle = mitVerzeichnis(mitRlk, verzeichnisImUmkreis(lat, lon, radiusKm + ABGLEICH_KM))
      .filter(istFreikirche)
      .map(mitSelbstpflege)
      .map((g) => ({ ...g, distanzKm: Math.round(distanzKm(lat, lon, g.lat, g.lon) * 100) / 100 }))
      .filter((g) => g.distanzKm <= radiusKm)
      .sort((a, b) => a.distanzKm - b.distanzKm);
    const anzahlProVerband: Record<string, number> = {};
    for (const g of alle) { const k = g.verbandSlug ?? 'ohne'; anzahlProVerband[k] = (anzahlProVerband[k] ?? 0) + 1; }
    const quellen = ['Daten © OpenStreetMap-Mitwirkende (ODbL)'];
    if (alle.some((g) => g.verzeichnis)) quellen.push('Standortlisten der Freikirchen-Verbände');
    if (alle.some((g) => g.quelle === 'religionslandkarte-be' || g.ergaenztDurch)) quellen.push(RLK_QUELLE);
    return {
      quelle: quelle(),
      zentrum: { lat, lon }, radiusKm,
      anzahlProVerband,
      gesamt: alle.length,
      gemeinden: verband ? alle.filter((g) => (g.verbandSlug ?? 'ohne') === verband) : alle,
      hinweis: quellen.join('; '),
    };
  });

  app.get<{ Params: { id: string } }>('/api/gemeinden/:id', {
    schema: { params: { type: 'object', properties: { id: { type: 'string', pattern: ID_MUSTER } } } },
  }, async (req, reply) => {
    const g = await gemeindeNachId(req.params.id);
    if (!g) return reply.code(404).send({ fehler: 'Gemeinde nicht gefunden.' });
    return g;
  });

  app.post<{ Body: { gemeindeId: string; vorname: string; kontakt: string; nachricht: string; einwilligung: boolean } }>('/api/kontaktanfragen', {
    schema: {
      body: {
        type: 'object', required: ['gemeindeId', 'vorname', 'kontakt', 'nachricht', 'einwilligung'],
        properties: {
          gemeindeId: { type: 'string', pattern: ID_MUSTER },
          vorname: { type: 'string', minLength: 1, maxLength: 60 },
          kontakt: { type: 'string', minLength: 3, maxLength: 120 },
          nachricht: { type: 'string', minLength: 1, maxLength: 1000 },
          einwilligung: { type: 'boolean' },
        },
      },
    },
  }, async (req, reply) => {
    const { gemeindeId, einwilligung } = req.body;
    if (einwilligung !== true) return reply.code(400).send({ fehler: 'Ohne Einwilligung wird nichts weitergegeben.' });
    const person = (await gemeindeNachId(gemeindeId))?.ansprechperson;
    if (!person?.nimmtNachrichten) return reply.code(409).send({ fehler: 'Diese Gemeinde nimmt keine Nachrichten über Kirche finden an.' });
    // Prototyp: Es wird nichts gespeichert oder versendet. Im Log steht bewusst keine Personenangabe.
    req.log.info({ msg: 'Kontaktanfrage (Prototyp, nicht versendet)', gemeindeId });
    return reply.code(202).send({ status: 'angenommen', hinweis: 'Im Prototyp wird die Nachricht nicht versendet.', an: person.name });
  });

  return app;
}
