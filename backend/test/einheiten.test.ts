import { test } from 'node:test';
import assert from 'node:assert/strict';
import { konfessionAusTags } from '../src/konfession';
import { parseServiceTimes } from '../src/gottesdienste';
import { osmZuGemeinde, dubletten } from '../src/normalisieren';

const c = (t: Record<string, string>) => konfessionAusTags({ religion: 'christian', ...t });

test('Konfessionen aus OSM-Tags', () => {
  assert.equal(c({ denomination: 'reformed' }), 'ref');
  assert.equal(c({ denomination: 'roman_catholic' }), 'kath');
  assert.equal(c({ denomination: 'old_catholic' }), 'weitere');
  assert.equal(c({ denomination: 'serbian_orthodox' }), 'orth');
  assert.equal(c({ denomination: 'evangelical' }), 'frei');
  assert.equal(c({ denomination: 'salvation_army' }), 'frei');
  assert.equal(c({ denomination: 'jehovahs_witness' }), null);
  assert.equal(c({ denomination: 'mormon' }), null);
  assert.equal(c({ name: 'Ref. Kirche Oberdorf' }), 'ref');
  assert.equal(c({ name: 'Christkatholische Kirche' }), 'weitere');
  assert.equal(c({ name: 'Kapelle am See' }), 'unbekannt');
  assert.equal(konfessionAusTags({ religion: 'muslim', name: 'x' }), null);
});

test('Gottesdienstzeiten aus service_times', () => {
  assert.deepEqual(parseServiceTimes('Su 10:00'), [{ tag: 'So', zeit: '10:00' }]);
  assert.deepEqual(parseServiceTimes('Sa 18:00; Su 09:30,11:30').map((g) => g.tag + g.zeit), ['Sa18:00', 'So09:30', 'So11:30']);
  assert.deepEqual(parseServiceTimes('Su[1,3] 9:00'), [{ tag: 'So', zeit: '09:00', hinweis: '1. und 3. Sonntag im Monat' }]);
  assert.equal(parseServiceTimes('Mo-Fr 07:00').length, 5);
  assert.deepEqual(parseServiceTimes('nach Vereinbarung'), []);
});

test('Normalisieren und Dubletten', () => {
  assert.equal(osmZuGemeinde({ type: 'node', id: 1, lat: 47, lon: 8, tags: { amenity: 'place_of_worship', religion: 'christian' } }), null);
  assert.equal(osmZuGemeinde({ type: 'node', id: 2, lat: 47, lon: 8, tags: { amenity: 'place_of_worship', religion: 'christian', name: 'Kreuz', place_of_worship: 'wayside_shrine' } }), null);
  const a = osmZuGemeinde({ type: 'node', id: 3, lat: 47.1, lon: 8.1, tags: { amenity: 'place_of_worship', religion: 'christian', denomination: 'reformed', name: 'K', service_times: 'Su 10:00' } })!;
  const b = osmZuGemeinde({ type: 'way', id: 4, center: { lat: 47.1001, lon: 8.1001 }, tags: { amenity: 'place_of_worship', religion: 'christian', denomination: 'reformed', name: 'K' } })!;
  assert.equal(a.osmUrl, 'https://www.openstreetmap.org/node/3');
  const d = dubletten([b, a]);
  assert.equal(d.length, 1);
  assert.equal(d[0].id, 'node-3');
});

test('Romandie: reformierte Kirchen mit denomination=evangelical', () => {
  const t = (name: string) => konfessionAusTags({ religion: 'christian', denomination: 'evangelical', name });
  assert.equal(t('Temple de Lutry'), 'ref');
  assert.equal(t('Église Saint-Jacques'), 'ref');
  assert.equal(t('Église de Saint-Jean-Cour'), 'ref');
  assert.equal(t('Église du Prieuré'), 'ref');
  assert.equal(t('Zwinglihaus'), 'ref');
  assert.equal(t('Église évangélique de Villard'), 'frei');
  assert.equal(t('FEG Winterthur'), 'frei');
});

test('Deutschschweiz: Landeskirchen mit denomination=evangelical sind keine Freikirchen', () => {
  const t = (name: string, website?: string) => konfessionAusTags({ religion: 'christian', denomination: 'evangelical', name, ...(website ? { website } : {}) });
  assert.equal(t('Reformierte Kirche'), 'ref');
  assert.equal(t('Evangelische Kirche Bussnang'), 'ref');
  assert.equal(t('Evang. Kirche Eichberg'), 'ref');
  assert.equal(t('Evangelische Kirchgemeinde Davos Platz'), 'ref');
  assert.equal(t('Baselgia reformada Sagogn'), 'ref');
  assert.equal(t('Katholische Kirche Sarn'), 'kath');
  assert.equal(t('Stadtkirche', 'https://stadtkirche.ref-aarau.ch'), 'ref');
  assert.equal(t('St. Leonhardskirche'), 'unbekannt');
  assert.equal(t('Kapelle Sonnegg'), 'unbekannt');
  assert.equal(t('Église de Penthaz'), 'unbekannt');
  // Freikirchen bleiben Freikirchen – auch mit «Kapelle» oder «Evangelische Gemeinde» im Namen
  assert.equal(t('FEG Kapelle'), 'frei');
  assert.equal(t('Evangelische Gemeinde Muri'), 'frei');
  assert.equal(t('Evangelische Freikirche Action Biblique Bern'), 'frei');
  assert.equal(t('Christliche Gemeinde Winti Ost'), 'frei');
  assert.equal(t('Église Évangélique de la Chapelle'), 'frei');
  assert.equal(konfessionAusTags({ religion: 'christian', denomination: 'pentecostal', name: 'Kapelle' }), 'frei');
});
