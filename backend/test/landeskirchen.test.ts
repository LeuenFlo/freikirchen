import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.DATA_SOURCE = 'fixture';
process.env.NODE_ENV = 'test';
const { buildApp } = await import('../src/app');
const { mitLandeskirchen, istKapelle, teile } = await import('../src/landeskirchen');
const { naheDubletten } = await import('../src/pipeline');
const app = buildApp();

type G = { id: string; name: string; konfession: string; traeger?: { name: string; art: string; uebergeordnet?: string }; verbandSlug?: string;
  verzeichnisId?: string; gebaeude?: string; kontakt: { website?: string; telefon?: string }; quelle: string; sprache?: string };
const lade = async (k: string) => (await app.inject({ url: `/api/gemeinden?lat=47.4995&lon=8.7240&radiusKm=5&konfession=${k}` })).json() as { gemeinden: G[]; hinweis: string };

test('Reformiert: Kirche aus OSM mit ihrer Kirchgemeinde, weitere Kirche über das Einzugsgebiet', async () => {
  const body = await lade('ref');
  assert.ok(body.gemeinden.every((g) => g.konfession === 'ref'), 'nur reformiert');
  const kirche = body.gemeinden.find((g) => g.id === 'node-1001')!;
  assert.equal(kirche.traeger?.name, 'Reformierte Kirchgemeinde Testdorf (Testdaten)');
  assert.equal(kirche.verbandSlug, 'ref-test');
  assert.equal(kirche.verzeichnisId, 'lk-ref-test-0001-k1', 'in der Quelle genannte Kirche');
  assert.equal(kirche.kontakt.website, 'https://example.org/ref-testdorf', 'Website der Kirchgemeinde geht vor OSM');
  assert.ok(!body.gemeinden.some((g) => g.id === 'way-2002'), 'Punkt und Gebäude derselben Kirche nur einmal');
  const nord = body.gemeinden.find((g) => g.name.startsWith('Evangelisch-reformierte Kirche Nord'))!;
  assert.equal(nord.traeger?.name, 'Reformierte Kirchgemeinde Testdorf (Testdaten)', 'Ort «Nord» im Einzugsgebiet');
  assert.equal(nord.verzeichnisId, 'lk-ref-test-0001');
  assert.ok(!body.gemeinden.some((g) => g.id.startsWith('lk-ref-test-0001')), 'Kirchgemeinde nicht zusätzlich an ihrer Adresse');
  assert.ok(!body.gemeinden.some((g) => g.name.includes('Weit entfernte')), 'ausserhalb des Umkreises');
  assert.match(body.hinweis, /Kantonalkirchen und Bistümer/);
});

test('Katholisch: Pfarrei über den Namen zugeordnet, Kapelle ohne Bezug bleibt Kapelle, Gebäude ohne Konfession nicht', async () => {
  const body = await lade('kath');
  const pfarrkirche = body.gemeinden.find((g) => g.id === 'way-2001')!;
  assert.equal(pfarrkirche.traeger?.name, 'Pfarrei St. Beispiel Testdorf (Testdaten)');
  assert.equal(pfarrkirche.traeger?.uebergeordnet, 'Pastoralraum Testtal');
  assert.equal(pfarrkirche.gebaeude, 'kirche');
  const kapelle = body.gemeinden.find((g) => g.id === 'node-1013')!;
  assert.equal(kapelle.gebaeude, 'kapelle');
  assert.equal(kapelle.traeger, undefined);
  assert.ok(!body.gemeinden.some((g) => g.id === 'node-1006'), 'Kapelle ohne Konfessionsangabe und ohne Zuordnung fehlt');
  assert.ok(!body.gemeinden.some((g) => g.konfession === 'frei'));
});

test('Christkatholisch: allgemeiner OSM-Name erhält den Namen der genannten Kirche', async () => {
  const body = await lade('christkath');
  assert.equal(body.gemeinden.length, 1);
  assert.equal(body.gemeinden[0].id, 'node-1005');
  assert.equal(body.gemeinden[0].name, 'Christkatholische Kirche Testdorf');
  assert.equal(body.gemeinden[0].verzeichnisId, 'lk-christkath-test-0001-k1');
});

test('Verzeichnis und Einzelabruf der Landeskirchen', async () => {
  const vz = (await app.inject({ url: '/api/verzeichnis?konfession=ref' })).json();
  assert.deepEqual(vz.gemeinden.map((g: G) => g.id).sort(), ['lk-ref-test-0001-k1', 'lk-ref-test-0002']);
  assert.equal(vz.stand, '2026-01-02');
  assert.equal((await app.inject({ url: '/api/verzeichnis?konfession=orth' })).statusCode, 400);
  assert.equal((await app.inject({ url: '/api/gemeinden/lk-ref-test-0002' })).json().name, 'Reformierte Kirchgemeinde Weitweg (Testdaten)');
  const osm = (await app.inject({ url: '/api/gemeinden/node-1001' })).json();
  assert.equal(osm.traeger.name, 'Reformierte Kirchgemeinde Testdorf (Testdaten)');
  assert.equal((await app.inject({ url: '/api/gemeinden/node-1004' })).statusCode, 404, 'orthodox: kein Bereich der App');
  assert.equal((await app.inject({ url: '/api/gemeinden?lat=47.4995&lon=8.7240&konfession=xyz' })).statusCode, 400);
});

// --- Einheiten ---

const kirche = (id: string, name: string, lat: number, lon: number, konfession = 'kath', ort?: string) => ({
  id, name, konfession, lat, lon, adresse: { ort }, gottesdienste: [], kontakt: {}, quelle: 'openstreetmap', selbstgepflegt: false,
}) as never;
const einheit = (id: string, name: string, lat: number, lon: number, mehr: object = {}) => ({
  id, verband: 'bistum-x', konfession: 'kath', art: 'pfarrei', name, lat, lon, lageGenau: true, ...mehr,
}) as never;
const vz = { stand: 's', verbaende: [{ slug: 'bistum-x', konfession: 'kath', name: 'Bistum X', kurzname: 'Bistum X', website: 'https://x', farbe: '#000', anzahl: 2 }], einheiten: [] } as never;

test('Patrozinium entscheidet vor der Nähe: zwei Pfarreien in derselben Stadt', () => {
  const r = mitLandeskirchen([
    kirche('node-1', 'Kirche St. Anton', 47.3700, 8.5600, 'kath', 'Zürich'),
    kirche('node-2', 'Bruder Klaus', 47.3800, 8.5700, 'kath', 'Zürich'),
  ], 'kath', [
    // Pfarramt St. Anton liegt näher bei Bruder Klaus
    einheit('lk-x-1', 'Pfarrei St. Anton', 47.3790, 8.5690, { adresseIstKirche: false, ort: 'Zürich' }),
    einheit('lk-x-2', 'Pfarrei Bruder Klaus', 47.3650, 8.5550, { adresseIstKirche: false, ort: 'Zürich' }),
  ], vz) as unknown as G[];
  assert.equal(r.find((g) => g.id === 'node-1')!.traeger?.name, 'Pfarrei St. Anton');
  assert.equal(r.find((g) => g.id === 'node-2')!.traeger?.name, 'Pfarrei Bruder Klaus');
  assert.equal(r.length, 2, 'keine Pfarrei zusätzlich an ihrer Adresse');
});

test('Zwei verschiedene Namen nebeneinander sind zwei Kirchen; Einheit ohne Kirche erscheint an ihrer Adresse', () => {
  const r = mitLandeskirchen([kirche('node-3', 'Marienkapelle', 47.0, 8.0)], 'kath',
    [einheit('lk-x-3', 'Pfarrei St. Josef', 47.0005, 8.0, { adresseIstKirche: true, ort: 'Irgendwo' })], vz) as unknown as G[];
  assert.equal(r.find((g) => g.id === 'node-3')!.traeger, undefined);
  assert.equal(r.find((g) => g.id === 'node-3')!.gebaeude, 'kapelle');
  assert.ok(r.some((g) => g.id === 'lk-x-3' && g.quelle === 'landeskirchen'));
});

test('Gebäude ohne Konfessionsangabe nur über eine genannte Kirche, nie über den Ort', () => {
  const r = mitLandeskirchen([kirche('node-4', 'Kirche Oberdorf', 47.0, 8.0, 'unbekannt', 'Oberdorf')], 'kath',
    [einheit('lk-x-4', 'Pfarrei Oberdorf', 47.01, 8.0, { adresseIstKirche: false, ort: 'Oberdorf' })], vz) as unknown as G[];
  assert.ok(!r.some((g) => g.id === 'node-4'));
  const r2 = mitLandeskirchen([kirche('node-5', 'Kirche Oberdorf', 47.0, 8.0, 'unbekannt', 'Oberdorf')], 'kath',
    [einheit('lk-x-5', 'Pfarrei Oberdorf', 47.01, 8.0, { adresseIstKirche: false, ort: 'Oberdorf',
      kirchen: [{ id: 'lk-x-5-a', name: 'Pfarrkirche Oberdorf', lat: 47.0003, lon: 8.0, lageGenau: true }] })], vz) as unknown as G[];
  assert.equal(r2.find((g) => g.id === 'node-5')!.konfession, 'kath');
});

test('Mission in der Kirche einer Pfarrei nimmt dieser das Gebäude nicht weg und zieht keine Kirchen über den Ort an', () => {
  const r = mitLandeskirchen([
    kirche('node-10', 'Kirche St. Anton', 47.3700, 8.5600, 'kath', 'Zürich'),
    kirche('node-11', 'Kirche Guthirt', 47.3900, 8.5300, 'kath', 'Zürich'),
  ], 'kath', [
    // Die Mission steht im Verzeichnis vor der Pfarrei und feiert in St. Anton
    einheit('lk-x-m', 'Missione Cattolica Italiana Zürich', 47.3899, 8.5301, { art: 'mission', adresseIstKirche: false, ort: 'Zürich', sprache: 'it',
      kirchen: [{ id: 'lk-x-m-a', name: 'Kirche St. Anton', lat: 47.3701, lon: 8.5600, lageGenau: true }] }),
    einheit('lk-x-6', 'Pfarrei St. Anton', 47.3702, 8.5601, { adresseIstKirche: true, ort: 'Zürich' }),
  ], vz) as unknown as G[];
  assert.equal(r.find((g) => g.id === 'node-10')!.traeger?.name, 'Pfarrei St. Anton');
  assert.ok(r.some((g) => g.id === 'lk-x-m-a' && g.traeger?.art === 'mission'), 'Mission als eigener Eintrag');
  assert.notEqual(r.find((g) => g.id === 'node-11')!.traeger?.art, 'mission', 'Guthirt gehört nicht zur Mission, obwohl ihr Büro daneben liegt');
  assert.equal(r.find((g) => g.id === 'node-11')!.traeger?.name, 'Pfarrei St. Anton', 'Ort Zürich → die Pfarrei');
});

test('Kapellen, Namensteile und nahe Dubletten', () => {
  assert.equal(istKapelle('Kapelle St. Anna'), true);
  assert.equal(istKapelle('Oratorio di San Rocco'), true);
  assert.equal(istKapelle('Pfarrkirche St. Martin'), false);
  assert.equal(istKapelle('Kirche Oberdorf', 'kapelle'), false, 'heisst Kirche');
  assert.equal(istKapelle('St. Martin', 'kapelle'), true, 'Gebäude in OSM als Kapelle erfasst');
  assert.deepEqual(teile('Römisch-katholische Pfarrei St. Peter und Paul'), ['peter', 'paul']);
  assert.deepEqual(teile('Église réformée de Saint-Gervais'), ['gervais']);
  const d = naheDubletten([
    kirche('node-6', 'Reformierte Kirche', 47.0, 8.0, 'ref'),
    kirche('way-7', 'Kirche Wädenswil', 47.0002, 8.0, 'unbekannt'),
    kirche('node-8', 'Kapelle Au', 47.0001, 8.0001, 'ref'),
  ], 'ref') as unknown as G[];
  assert.deepEqual(d.map((g) => g.id).sort(), ['node-8', 'way-7'], 'allgemeiner Name verschwindet, Kapelle bleibt');
  assert.equal(d.find((g) => g.id === 'way-7')!.konfession, 'ref', 'Konfession vom Doppel übernommen');
});
