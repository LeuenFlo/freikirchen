import Fastify, { type FastifyInstance } from 'fastify';
import { fileURLToPath } from 'node:url';
import { config } from './config';
import { kirchenImUmkreis, kircheNachId, orteSuchen, QuelleFehler } from './quellen';
import { mitSelbstpflege, ladeSelbstpflege } from './selbstpflege';
import { distanzKm } from './geo';
import { ladeReligionslandkarte, rlkImUmkreis, rlkNachId, RLK_PREFIX, RLK_QUELLE } from './religionslandkarte';
import { ladeVerzeichnis, verbaende, verzeichnisAlle, verzeichnisImUmkreis, verzeichnisNachId, verzeichnisStand, VZ_PREFIX } from './verzeichnis';
import { einheitenImUmkreis, istLandeskirche, ladeLandeskirchen, landeskircheNachId, landeskirchenAlle, landeskirchenStand, landeskirchenVerbaende, LK_PREFIX } from './landeskirchen';
import { basis, freikirchen, landeskirchen } from './pipeline';
import { LANDESKIRCHEN, type Gemeinde, type Landeskirche } from './types';

const ID_MUSTER = '^((node|way|relation)-\\d+|be-[0-9a-f-]{36}|fk-[a-z0-9-]{3,60}|lk-[a-z0-9-]{3,90})$';
/** Einheiten des Landeskirchen-Verzeichnisses so weit um den Ausschnitt laden, dass die Zuordnung am Rand stimmt. */
const LK_RAND_KM = 10;
/** Verzeichniseinträge mit nur ungefährer Lage werden bis zu dieser Distanz mit OSM abgeglichen. */
const ABGLEICH_KM = 4;
const quelle = (): Gemeinde['quelle'] => (config.dataSource === 'fixture' ? 'testdaten' : 'openstreetmap');

export function buildApp(): FastifyInstance {
  const standard = config.dataSource === 'fixture' ? '../data/selbstpflege.testdaten.json' : '../data/selbstpflege.json';
  ladeSelbstpflege(config.selbstpflegeDatei ?? fileURLToPath(new URL(standard, import.meta.url)));
  const rlkAnzahl = config.dataSource === 'osm'
    ? ladeReligionslandkarte(config.religionslandkarteDatei ?? fileURLToPath(new URL('../data/religionslandkarte-be.json', import.meta.url)))
    : ladeReligionslandkarte(undefined);

  const vzStandard = config.dataSource === 'fixture' ? '../test/fixtures/verzeichnis-beispiel.json' : '../data/freikirchen-schweiz.json';
  const vzAnzahl = ladeVerzeichnis(config.verzeichnisDatei ?? fileURLToPath(new URL(vzStandard, import.meta.url)));

  const lkStandard = config.dataSource === 'fixture' ? '../test/fixtures/landeskirchen-beispiel.json' : '../data/landeskirchen-schweiz.json';
  const lkAnzahl = ladeLandeskirchen(config.landeskirchenDatei ?? fileURLToPath(new URL(lkStandard, import.meta.url)));

  const app = Fastify({ logger: process.env.NODE_ENV !== 'test' });

  if (rlkAnzahl) app.log.info(`Religionslandkarte Kanton Bern geladen: ${rlkAnzahl} Orte`);
  if (vzAnzahl) app.log.info(`Freikirchen-Verzeichnis geladen: ${vzAnzahl} Gemeinden`);
  if (lkAnzahl) app.log.info(`Landeskirchen-Verzeichnis geladen: ${lkAnzahl} Kirchgemeinden und Pfarreien`);

  /** Basis für einen Ausschnitt: OSM, Religionslandkarte und Freikirchen-Verzeichnis zusammengeführt. */
  async function basisImUmkreis(lat: number, lon: number, radiusKm: number) {
    const els = await kirchenImUmkreis(lat, lon, radiusKm);
    return basis(els, quelle(), rlkImUmkreis(lat, lon, radiusKm), verzeichnisImUmkreis(lat, lon, radiusKm + ABGLEICH_KM));
  }

  /**
   * Eine Gemeinde per ID: Verzeichnisse, Religionslandkarte oder OSM-Element – jeweils mit den Ergänzungen der anderen Quellen.
   * Freikirchen und Kirchen der Landeskirchen; andere Konfessionen gibt es in der App nicht.
   */
  async function gemeindeNachId(id: string): Promise<Gemeinde | null> {
    if (id.startsWith(VZ_PREFIX)) { const g = verzeichnisNachId(id); return g && mitSelbstpflege(g); }
    if (id.startsWith(LK_PREFIX)) { const g = landeskircheNachId(id); return g && mitSelbstpflege(g); }
    let b: Gemeinde[];
    if (id.startsWith(RLK_PREFIX)) {
      const r = rlkNachId(id);
      if (!r) return null;
      b = basis([], quelle(), [r], verzeichnisImUmkreis(r.lat, r.lon, ABGLEICH_KM));
    } else {
      const [typ, num] = id.split('-');
      const el = await kircheNachId(typ, Number(num));
      const lage = el && (el.lat != null ? { lat: el.lat, lon: el.lon! } : el.center);
      if (!el || !lage) return null;
      b = basis([el], quelle(), rlkImUmkreis(lage.lat, lage.lon, 0.2), verzeichnisImUmkreis(lage.lat, lage.lon, ABGLEICH_KM));
    }
    const g = b.find((x) => x.id === id);
    if (!g) return null;
    if (g.konfession === 'frei') return mitSelbstpflege(g);
    const moeglich: readonly Landeskirche[] = istLandeskirche(g.konfession) ? [g.konfession] : g.konfession === 'unbekannt' ? LANDESKIRCHEN : [];
    for (const k of moeglich) {
      const lk = landeskirchen([g], k, einheitenImUmkreis(k, g.lat, g.lon, LK_RAND_KM)).find((x) => x.id === id);
      if (lk) return lk;
    }
    return null;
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

  // Verbände aller Bereiche; Kantonalkirchen, Bistümer und die Christkatholische Kirche tragen ihre Konfession.
  app.get('/api/verbaende', async () => ({
    stand: verzeichnisStand(), standLandeskirchen: landeskirchenStand(), verbaende: [...verbaende(), ...landeskirchenVerbaende()],
  }));

  const KONFESSION = { type: 'string', enum: ['frei', ...LANDESKIRCHEN], default: 'frei' } as const;

  // Alle Einträge eines Verzeichnisses – für die Karte der ganzen Schweiz, ohne Overpass-Abfrage.
  // Beim Hineinzoomen ergänzt das Frontend den Ausschnitt mit /api/gemeinden (OSM, Religionslandkarte).
  const alleCache = new Map<string, { stand: string; gemeinden: Gemeinde[] }>();
  app.get<{ Querystring: { konfession?: string } }>('/api/verzeichnis', {
    schema: { querystring: { type: 'object', properties: { konfession: KONFESSION } } },
  }, async (req, reply) => {
    const k = req.query.konfession ?? 'frei';
    if (!alleCache.has(k)) {
      alleCache.set(k, istLandeskirche(k)
        ? { stand: landeskirchenStand(), gemeinden: landeskirchenAlle(k).map(mitSelbstpflege) }
        : { stand: verzeichnisStand(), gemeinden: verzeichnisAlle().map(mitSelbstpflege) });
    }
    reply.header('Cache-Control', 'public, max-age=3600');
    return alleCache.get(k);
  });

  app.get<{ Querystring: { lat: number; lon: number; radiusKm?: number; verband?: string; konfession?: string } }>('/api/gemeinden', {
    schema: {
      querystring: {
        type: 'object', required: ['lat', 'lon'],
        properties: {
          lat: { type: 'number', minimum: 45.7, maximum: 47.9 },
          lon: { type: 'number', minimum: 5.8, maximum: 10.6 },
          radiusKm: { type: 'number', minimum: 0.5, maximum: config.maxRadiusKm, default: 5 },
          verband: { type: 'string', pattern: '^[a-z0-9-]{1,40}$' },
          konfession: KONFESSION,
        },
      },
    },
  }, async (req) => {
    const { lat, lon, radiusKm = 5, verband, konfession = 'frei' } = req.query;
    // Für die Landeskirchen etwas mehr laden: Kirchen am Rand brauchen ihre Kirchgemeinde/Pfarrei
    const b = await basisImUmkreis(lat, lon, radiusKm);
    const liste = istLandeskirche(konfession) ? landeskirchen(b, konfession, einheitenImUmkreis(konfession, lat, lon, radiusKm + LK_RAND_KM)) : freikirchen(b);
    const alle = liste
      .map((g) => ({ ...g, distanzKm: Math.round(distanzKm(lat, lon, g.lat, g.lon) * 100) / 100 }))
      .filter((g) => g.distanzKm <= radiusKm)
      .sort((a, b) => a.distanzKm - b.distanzKm);
    const anzahlProVerband: Record<string, number> = {};
    for (const g of alle) { const k = g.verbandSlug ?? 'ohne'; anzahlProVerband[k] = (anzahlProVerband[k] ?? 0) + 1; }
    const quellen = ['Daten © OpenStreetMap-Mitwirkende (ODbL)'];
    if (alle.some((g) => g.verzeichnis)) quellen.push(istLandeskirche(konfession) ? 'Verzeichnisse der Kantonalkirchen und Bistümer' : 'Standortlisten der Freikirchen-Verbände');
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
