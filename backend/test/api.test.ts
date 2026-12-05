import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.DATA_SOURCE = 'fixture';
process.env.NODE_ENV = 'test';
const { buildApp } = await import('../src/app');
const app = buildApp();

test('GET /api/gemeinden liefert sortierte, gefilterte Gemeinden', async () => {
  const res = await app.inject({ url: '/api/gemeinden?lat=47.4995&lon=8.7240&radiusKm=5' });
  assert.equal(res.statusCode, 200);
  const body = res.json();
  const namen = body.gemeinden.map((g: { name: string }) => g.name);
  assert.ok(!namen.some((n: string) => n.includes('Königreichssaal')), 'nicht-trinitarische Gemeinschaft ausgeschlossen');
  assert.ok(!namen.some((n: string) => n.includes('Wegkreuz')), 'Wegkreuz ausgeschlossen');
  assert.ok(!namen.some((n: string) => n.includes('Weit entfernte')), 'ausserhalb des Umkreises');
  assert.ok(!namen.some((n: string) => n.startsWith('Reformierte Kirche Testdorf')), 'Landeskirchen ausgeblendet');
  const d = body.gemeinden.map((g: { distanzKm: number }) => g.distanzKm);
  assert.deepEqual(d, [...d].sort((a, b) => a - b));
  assert.ok(body.gemeinden.every((g: { konfession: string }) => g.konfession === 'frei'), 'nur Freikirchen');
  assert.equal(body.gesamt, 4);
  assert.deepEqual(body.anzahlProVerband, { feg: 1, viva: 1, bewegungplus: 1, ohne: 1 });
  const feg = body.gemeinden.find((g: { id: string }) => g.id === 'node-1002');
  assert.equal(feg.ansprechperson.name, 'Miriam Keller');
  assert.equal(feg.verband, 'FEG', 'Verband aus dem Verzeichnis');
  assert.equal(feg.name, 'FEG Testdorf Zentrum (Testdaten)', 'Name aus dem Verzeichnis');
  assert.ok(feg.verzeichnis.quelleUrl);
  const viva = body.gemeinden.find((g: { id: string }) => g.id === 'node-1003');
  assert.equal(viva.verbandSlug, 'viva', 'Eintrag mit ungefährer Lage dem OSM-Standort zugeordnet');
  assert.ok(!body.gemeinden.some((g: { id: string }) => g.id === 'fk-viva-test0002'));
  const bp = body.gemeinden.find((g: { id: string }) => g.id === 'fk-bewegungplus-test0003');
  assert.equal(bp.quelle, 'verzeichnis');
  assert.equal(bp.gottesdienste[0].zeit, '09:30');
});

test('Filter nach Verband und ungültige Eingaben', async () => {
  const res = await app.inject({ url: '/api/gemeinden?lat=47.4995&lon=8.7240&verband=feg' });
  assert.deepEqual(res.json().gemeinden.map((g: { id: string }) => g.id), ['node-1002']);
  assert.equal((await app.inject({ url: '/api/gemeinden?lat=47.4995&lon=8.7240&verband=ohne' })).json().gemeinden[0].verband, 'Heilsarmee');
  assert.equal((await app.inject({ url: '/api/gemeinden?lat=47.4995&lon=8.7240&verband=<x>' })).statusCode, 400);
  assert.equal((await app.inject({ url: '/api/gemeinden?lat=52&lon=13' })).statusCode, 400, 'ausserhalb der Schweiz');
  assert.equal((await app.inject({ url: '/api/gemeinden?lat=47.4995&lon=8.7240&radiusKm=500' })).statusCode, 400);
});

test('GET /api/gemeinden/:id', async () => {
  assert.equal((await app.inject({ url: '/api/gemeinden/node-1003' })).json().verband, 'Viva Kirche');
  assert.equal((await app.inject({ url: '/api/gemeinden/fk-bewegungplus-test0003' })).json().adresse.strasse, 'Beispielstrasse 5');
  assert.equal((await app.inject({ url: '/api/gemeinden/node-1004' })).statusCode, 404, 'keine Freikirche');
  assert.equal((await app.inject({ url: '/api/gemeinden/node-999999' })).statusCode, 404);
  assert.equal((await app.inject({ url: '/api/gemeinden/foo' })).statusCode, 400);
});

test('POST /api/kontaktanfragen prüft Einwilligung und Empfänger', async () => {
  const send = (body: object) => app.inject({ method: 'POST', url: '/api/kontaktanfragen', payload: body });
  const basis = { gemeindeId: 'node-1002', vorname: 'Lara', kontakt: 'lara@example.org', nachricht: 'Hallo', einwilligung: true };
  assert.equal((await send(basis)).statusCode, 202);
  assert.equal((await send({ ...basis, einwilligung: false })).statusCode, 400);
  assert.equal((await send({ ...basis, gemeindeId: 'node-1003' })).statusCode, 409, 'ohne Ansprechperson keine Nachrichten');
});

test('GET /api/verbaende', async () => {
  const body = (await app.inject({ url: '/api/verbaende' })).json();
  assert.equal(body.verbaende.filter((v: { konfession?: string }) => !v.konfession).length, 3, 'Freikirchen-Verbände');
  assert.deepEqual(body.verbaende.filter((v: { konfession?: string }) => v.konfession).map((v: { slug: string }) => v.slug), ['ref-test', 'bistum-test', 'christkath']);
  assert.equal(body.stand, '2026-01-01');
  assert.equal(body.standLandeskirchen, '2026-01-02');
});

test('GET /api/verzeichnis liefert alle Einträge', async () => {
  const body = (await app.inject({ url: '/api/verzeichnis' })).json();
  assert.equal(body.gemeinden.length, 3);
  assert.ok(body.gemeinden.every((g: { quelle: string }) => g.quelle === 'verzeichnis'));
});

test('Zusammengeführte Gemeinde nennt ihren Verzeichniseintrag', async () => {
  const body = (await app.inject({ url: '/api/gemeinden?lat=47.4995&lon=8.7240&radiusKm=5' })).json();
  assert.equal(body.gemeinden.find((g: { id: string }) => g.id === 'node-1002').verzeichnisId, 'fk-feg-test0001');
});

test('GET /api/orte', async () => {
  assert.ok((await app.inject({ url: '/api/orte?q=Testort' })).json().orte.length > 0);
});
