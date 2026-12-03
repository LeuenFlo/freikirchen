import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mitVerzeichnis, verzeichnisZuGemeinde, type Verzeichnis, type VerzeichnisEintrag } from '../src/verzeichnis';
import { distanzKm } from '../src/geo';
import type { Gemeinde } from '../src/types';

const vz: Verzeichnis = {
  stand: '2026-01-01',
  verbaende: [
    { slug: 'emk', name: 'EMK Schweiz', kurzname: 'EMK', website: 'https://emk.example', farbe: '#000', anzahl: 1 },
    { slug: 'bewegungplus', name: 'BewegungPlus', kurzname: 'BewegungPlus', website: 'https://bp.example', farbe: '#000', anzahl: 1 },
  ],
  gemeinden: [],
};
const eintrag = (o: Partial<VerzeichnisEintrag>): VerzeichnisEintrag => ({ id: 'fk-x-1', verband: 'emk', name: 'X', lat: 46.68317, lon: 7.85737, lageGenau: true, ...o });
const osm = (o: Partial<Gemeinde>): Gemeinde => ({
  id: 'node-1', name: 'X', konfession: 'frei', lat: 46.68317, lon: 7.85737, adresse: {}, gottesdienste: [], kontakt: {},
  quelle: 'openstreetmap', selbstgepflegt: false, ...o,
});

test('Zwei Gemeinden im selben Gebäude werden nicht vertauscht', () => {
  // OSM: der BewegungPlus-Punkt liegt näher beim EMK-Eintrag des Verzeichnisses und umgekehrt
  const basis = [
    osm({ id: 'node-bp', name: 'Waldegg', kontakt: { website: 'https://www.bewegungplus-interlaken.ch/' }, lat: 46.68298, lon: 7.85745 }),
    osm({ id: 'node-emk', name: 'EMK Interlaken', kontakt: { website: 'https://emk-interlaken.ch/' }, lat: 46.68317, lon: 7.85738 }),
  ];
  const eintraege = [
    verzeichnisZuGemeinde(eintrag({ id: 'fk-bewegungplus-1', verband: 'bewegungplus', name: 'BewegungPlus Interlaken', website: 'http://www.bewegungplus-interlaken.ch' }), vz),
    verzeichnisZuGemeinde(eintrag({ id: 'fk-emk-1', verband: 'emk', name: 'EMK Interlaken', lat: 46.68298, lon: 7.85745, website: 'https://interlaken.emk-schweiz.ch/' }), vz),
  ];
  const r = mitVerzeichnis(basis, eintraege);
  assert.equal(r.length, 2);
  const bp = r.find((g) => g.id === 'node-bp')!, emk = r.find((g) => g.id === 'node-emk')!;
  assert.equal(bp.name, 'BewegungPlus Interlaken');
  assert.equal(bp.kontakt.website, 'http://www.bewegungplus-interlaken.ch');
  assert.equal(emk.name, 'EMK Interlaken');
  assert.equal(emk.kontakt.website, 'https://interlaken.emk-schweiz.ch/', 'Website aus der Verbandsliste hat Vorrang');
});

test('Anderer Verband in OSM → kein Zusammenführen, sondern eigener Eintrag', () => {
  const r = mitVerzeichnis([osm({ name: 'FEG Interlaken' })], [verzeichnisZuGemeinde(eintrag({ id: 'fk-emk-2', name: 'EMK Interlaken' }), vz)]);
  assert.equal(r.length, 2);
  assert.equal(r.find((g) => g.id === 'node-1')!.name, 'FEG Interlaken');
});

test('Unabhängige Gemeinde im selben Gebäude (eigene Website, anderer Name) bleibt eigener Eintrag', () => {
  const basis = [osm({ name: 'Christliche Gemeinde Rundhaus', kontakt: { website: 'https://www.christliche-gemeinde.ch/' } })];
  const r = mitVerzeichnis(basis, [verzeichnisZuGemeinde(eintrag({ id: 'fk-emk-3', name: 'EMK Hunzenschwil', website: 'https://hunzenschwil.emk.example/' }), vz)]);
  assert.equal(r.length, 2);
});

test('Gleiche Gemeinde mit alter Website in OSM wird zusammengeführt', () => {
  const basis = [osm({ name: 'Kirche im Prisma', kontakt: { website: 'http://prisma-online.org/' } })];
  const r = mitVerzeichnis(basis, [verzeichnisZuGemeinde(eintrag({ id: 'fk-emk-4', name: 'Prisma Kirche', website: 'http://www.prisma.ch' }), vz)]);
  assert.equal(r.length, 1);
  assert.equal(r[0].kontakt.website, 'http://www.prisma.ch');
});

test('Gleicher Verband: Zuordnung auch bei 250 m Abstand; doppelter OSM-Punkt daneben verschwindet', () => {
  const basis = [
    osm({ id: 'node-a', name: 'EMK Sargans', lat: 46.68317 + 0.00225 }),            // ~250 m nördlich
    osm({ id: 'node-b', name: 'EMK Sargans Saal', lat: 46.68317 + 0.00225 + 0.0003 }), // ~33 m daneben
  ];
  const r = mitVerzeichnis(basis, [verzeichnisZuGemeinde(eintrag({ id: 'fk-emk-5', name: 'EMK Sargans' }), vz)]);
  assert.deepEqual(r.map((g) => g.id), ['node-a']);
  assert.equal(r[0].verzeichnisId, 'fk-emk-5');
});

test('Gleicher Verband und gleicher Name: dieselbe Gemeinde auch bei 450 m Abstand (FEG Kloten)', () => {
  const vzFeg: Verzeichnis = { ...vz, verbaende: [...vz.verbaende, { slug: 'feg', name: 'FEG Schweiz', kurzname: 'FEG', website: 'https://feg.example', farbe: '#000', anzahl: 1 }] };
  const basis = [osm({ id: 'node-feg', name: 'FEG Kloten', lat: 47.4502875, lon: 8.5814106, kontakt: { website: 'https://feg-kloten.ch/' } })];
  const kloten = verzeichnisZuGemeinde(eintrag({ id: 'fk-feg-1', verband: 'feg', name: 'FEG Kloten', lat: 47.446327, lon: 8.58014 }), vzFeg);
  const r = mitVerzeichnis(basis, [kloten]);
  assert.equal(r.length, 1);
  assert.equal(r[0].verzeichnisId, 'fk-feg-1');
  // Anderer Name im selben Verband bleibt bei 450 m ein eigener Eintrag (zwei Gemeinden desselben Verbands in einer Stadt)
  const andere = verzeichnisZuGemeinde(eintrag({ id: 'fk-feg-2', verband: 'feg', name: 'FEG Kloten Nord', lat: 47.446327, lon: 8.58014 }), vzFeg);
  assert.equal(mitVerzeichnis(basis, [andere]).length, 2);
});

test('Baptisten der Romandie: am Namen erkannter Verband «baptisten» passt zum Verzeichniseintrag der AEEBLF', () => {
  const vzB: Verzeichnis = { ...vz, verbaende: [...vz.verbaende, { slug: 'aeeblf', name: 'AEEBLF', kurzname: 'Baptistes romands', website: 'https://ab.example', farbe: '#000', anzahl: 1 }] };
  const basis = [osm({ id: 'node-eebb', name: 'Eglise Evangélique Baptiste de Bienne' })];
  const r = mitVerzeichnis(basis, [verzeichnisZuGemeinde(eintrag({ id: 'fk-aeeblf-1', verband: 'aeeblf', name: 'Église évangélique baptiste de Bienne' }), vzB)]);
  assert.equal(r.length, 1);
  assert.equal(r[0].verbandSlug, 'aeeblf');
});

test('Sammelliste (RES): Gemeinde mit erkanntem Verband wird nur bei gemeinsamem Namensteil zusammengeführt', () => {
  const vzR: Verzeichnis = { ...vz, verbaende: [...vz.verbaende, { slug: 'res', name: 'Réseau évangélique suisse', kurzname: 'RES', website: 'https://res.example', farbe: '#000', anzahl: 2 }] };
  const basis = [osm({ id: 'node-emk', name: 'Eglise évangélique méthodiste Onex' })];
  // dieselbe Gemeinde, im Verzeichnis nur als Mitglied des RES geführt
  const gleich = verzeichnisZuGemeinde(eintrag({ id: 'fk-res-1', verband: 'res', name: 'Eglise évangélique méthodiste (Onex)' }), vzR);
  const r = mitVerzeichnis(basis, [gleich]);
  assert.equal(r.length, 1);
  assert.equal(r[0].verzeichnisId, 'fk-res-1');
  // Gastgemeinde im selben Gebäude: anderer Name → eigener Eintrag
  const gast = verzeichnisZuGemeinde(eintrag({ id: 'fk-res-2', verband: 'res', name: 'Iglesia Las Buenas Nuevas' }), vzR);
  assert.equal(mitVerzeichnis(basis, [gast]).length, 2);
});

test('Zweiter OSM-Punkt ohne erkennbaren Verband neben einer zugeordneten Gemeinde verschwindet bei gleichem Namensteil', () => {
  const vzF: Verzeichnis = { ...vz, verbaende: [...vz.verbaende, { slug: 'free', name: 'FREE', kurzname: 'FREE', website: 'https://free.example', farbe: '#000', anzahl: 1 }] };
  const basis = [
    osm({ id: 'way-1', name: 'Église Evangélique de la Pélisserie' }),
    osm({ id: 'node-2', name: 'Eglise de la Pélisserie', lat: 46.68317 + 0.0004 }),   // ~45 m daneben
    osm({ id: 'node-3', name: 'Iglesia Las Buenas Nuevas', lat: 46.68317 + 0.0005 }), // andere Gemeinde im Quartier
  ];
  const r = mitVerzeichnis(basis, [verzeichnisZuGemeinde(eintrag({ id: 'fk-free-1', verband: 'free', name: 'Eglise évangélique de la Pélisserie' }), vzF)]);
  assert.deepEqual(r.map((g) => g.id).sort(), ['node-3', 'way-1']);
});

test('Alttäufer gelten als Mennoniten, Neutäufer als ETG', async () => {
  const { verbandSlugAusName } = await import('../src/verzeichnis');
  assert.equal(verbandSlugAusName('Alttäufergemeinde Emmental Bowil'), 'mennoniten');
  assert.equal(verbandSlugAusName('Eglise Evangélique Néobaptiste de Chaindon'), 'etg');
  assert.equal(verbandSlugAusName('Evangelische Täufergemeinde Bern'), 'etg');
  assert.equal(verbandSlugAusName('Baptistengemeinde Basel'), 'baptisten');
  assert.equal(verbandSlugAusName('Eglise évangélique méthodiste Onex'), 'emk');
});

test('Gleicher Name geht vor Distanz: Nachbargemeinde schnappt sich den OSM-Punkt nicht (Meyrin)', () => {
  const vzM: Verzeichnis = { ...vz, verbaende: [...vz.verbaende,
    { slug: 'adventisten', name: 'Adventisten', kurzname: 'Adventisten', website: 'https://adventisten.example', farbe: '#000', anzahl: 1 },
    { slug: 'free', name: 'FREE', kurzname: 'FREE', website: 'https://free.example', farbe: '#000', anzahl: 1 }] };
  const basis = [osm({ id: 'way-ee', name: 'Église Evangélique de Meyrin', kontakt: { website: 'https://www.eemeyrin.ch/' }, lat: 46.22846, lon: 6.0703 })];
  // Der Adventisten-Eintrag liegt näher am OSM-Punkt und wird zuerst verarbeitet
  const eintraege = [
    verzeichnisZuGemeinde(eintrag({ id: 'fk-adventisten-1', verband: 'adventisten', name: 'Eglise Adventiste Meyrin', lat: 46.228441, lon: 6.070342 }), vzM),
    verzeichnisZuGemeinde(eintrag({ id: 'fk-free-1', verband: 'free', name: 'Eglise évangélique de Meyrin', website: 'https://eemeyrin.ch/', lat: 46.228451, lon: 6.0703 }), vzM),
  ];
  const r = mitVerzeichnis(basis, eintraege);
  assert.equal(r.find((g) => g.id === 'way-ee')?.verzeichnisId, 'fk-free-1');
  assert.ok(r.some((g) => g.id === 'fk-adventisten-1'), 'Adventisten bleiben eigener Eintrag');
});

test('Liste «weitere»: Gemeinde ohne Verband, auch wenn der Name nach einem Verband klingt', async () => {
  const { verbandSlugAusName } = await import('../src/verzeichnis');
  const vzW: Verzeichnis = { ...vz, verbaende: [...vz.verbaende,
    { slug: 'weitere', name: 'Weitere Freikirchen', kurzname: 'Weitere', website: 'https://w.example', farbe: '#000', anzahl: 1 }] };
  const w = verzeichnisZuGemeinde(eintrag({ id: 'fk-weitere-1', verband: 'weitere', name: 'Evangelical Baptist Church of Geneva', quelleUrl: 'https://ebcg.example' }), vzW);
  assert.equal(w.verbandSlug, undefined);
  assert.equal(w.verzeichnis?.ohneVerband, true);
  assert.equal(w.verzeichnis?.quelleUrl, 'https://ebcg.example');
  // Ohne Gegenstück in OSM bleibt sie ohne Verband (keine Erkennung «baptisten» am Namen)
  const allein = mitVerzeichnis([], [w]);
  assert.equal(allein[0].verbandSlug, undefined);
  // Mit OSM-Punkt «Chiesa Battista …» im selben Gebäude und gemeinsamem Namensteil: zusammengeführt, weiterhin ohne Verband
  const r = mitVerzeichnis([osm({ id: 'node-b', name: 'Evangelical Baptist Church' })], [w]);
  assert.equal(r.length, 1);
  assert.equal(r[0].verzeichnisId, 'fk-weitere-1');
  assert.equal(r[0].verbandSlug, undefined);
  // Ohne Verband zählt nicht als «gleicher Verband»: keine Zuordnung über 150 m hinaus
  const weit = mitVerzeichnis([osm({ id: 'node-x', name: 'Freikirche', lat: 46.6852, lon: 7.85737 })], [w]);
  assert.equal(weit.length, 2);
  assert.equal(verbandSlugAusName('Chiesa Viva (Missione Popolare Evangelica)'), 'viva');
  assert.equal(verbandSlugAusName('Centro Cristiano', 'https://mpe-mendrisio.ch'), 'viva');
  assert.equal(verbandSlugAusName('Église réformée baptiste de la Broye'), undefined);
  assert.equal(verbandSlugAusName('Baptistengemeinde Bülach'), 'baptisten');
});

test('Gleicher Name ohne Füllwörter: dieselbe Gemeinde auch 300 m daneben (Chavornay); allgemeine Namen nicht', () => {
  const vzR: Verzeichnis = { ...vz, verbaende: [...vz.verbaende, { slug: 'res', name: 'RES', kurzname: 'RES', website: 'https://res.example', farbe: '#000', anzahl: 1 }] };
  const e = verzeichnisZuGemeinde(eintrag({ id: 'fk-res-1', verband: 'res', name: 'Centre Chrétien de Chavornay', lat: 46.71093, lon: 6.56408 }), vzR);
  const r = mitVerzeichnis([osm({ id: 'node-c', name: 'Centre Chrétien Chavornay', lat: 46.71093, lon: 6.56805 })], [e]);
  assert.equal(r.length, 1);
  assert.equal(r[0].verzeichnisId, 'fk-res-1');
  const allgemein = verzeichnisZuGemeinde(eintrag({ id: 'fk-res-2', verband: 'res', name: 'Freikirche', lat: 46.71093, lon: 6.56408 }), vzR);
  assert.equal(mitVerzeichnis([osm({ id: 'node-f', name: 'Freikirche', lat: 46.71093, lon: 6.56805 })], [allgemein]).length, 2);
});

test('Abweichende Lage: gleicher Verband bis 1 km – die Lage der Verbandsliste gilt (GfC Winterthur, alter OSM-Punkt)', () => {
  const vzG: Verzeichnis = { ...vz, verbaende: [...vz.verbaende, { slug: 'gfc', name: 'GfC', kurzname: 'GfC', website: 'https://gfc.example', farbe: '#000', anzahl: 1 }] };
  const basis = [osm({ id: 'node-alt', name: 'Gemeinde für Christus', lat: 47.50109, lon: 8.73926, adresse: { strasse: 'Pflanzschulstrasse 52', ort: 'Winterthur' } })];
  const v = verzeichnisZuGemeinde(eintrag({ id: 'fk-gfc-1', verband: 'gfc', name: 'GfC Winterthur', lat: 47.50355, lon: 8.7291, strasse: 'Kreuzstrasse 5', ort: 'Winterthur' }), vzG);
  assert.ok(distanzKm(47.50109, 8.73926, 47.50355, 8.7291) > 0.8);
  const r = mitVerzeichnis(basis, [v]);
  assert.equal(r.length, 1);
  assert.equal(r[0].id, 'node-alt');
  assert.equal(r[0].verzeichnisId, 'fk-gfc-1');
  assert.equal(r[0].adresse.strasse, 'Kreuzstrasse 5');
  assert.equal(r[0].lat, 47.50355);
  // Zu weit weg (über 1 km) oder ein anderer Verband: zwei Einträge
  assert.equal(mitVerzeichnis([osm({ ...basis[0], lat: 47.513 })], [v]).length, 2);
  assert.equal(mitVerzeichnis([osm({ ...basis[0], name: 'FEG Winterthur' })], [v]).length, 2);
});

test('Abweichende Lage: gleiche eigene Website bis 5 km, nur wenn keine zweite Gemeinde sie nennt (Quelle Belp)', () => {
  const rlk = osm({ id: 'be-quelle', quelle: 'religionslandkarte-be', name: 'Verein Quelle', lat: 46.91535, lon: 7.46812,
    adresse: { strasse: 'Bernstrasse 70', ort: 'Kehrsatz' }, kontakt: { website: 'https://www.vereinquelle.ch/' } });
  const belp = verzeichnisZuGemeinde(eintrag({ id: 'fk-bewegungplus-1', verband: 'bewegungplus', name: 'Quelle Belp', lat: 46.905153, lon: 7.49617,
    strasse: 'Hühnerhubelstrasse 66', ort: 'Belp', website: 'https://www.vereinquelle.ch/' }), vz);
  const r = mitVerzeichnis([rlk], [belp]);
  assert.equal(r.length, 1);
  assert.equal(r[0].name, 'Quelle Belp');
  assert.equal(r[0].adresse.strasse, 'Hühnerhubelstrasse 66');
  // Eine Gemeinde mit zwei Standorten (beide mit derselben Website im Verzeichnis): der andere Standort bleibt eigener Eintrag
  const zweiter = verzeichnisZuGemeinde(eintrag({ id: 'fk-bewegungplus-2', verband: 'bewegungplus', name: 'Quelle Thun', lat: 46.75, lon: 7.62,
    website: 'https://www.vereinquelle.ch/' }), vz);
  assert.equal(mitVerzeichnis([rlk], [belp, zweiter]).length, 3);
});

test('Religionslandkarte: zweiter Eintrag derselben Gemeinde (gleiche Website, gleicher Verband) neben der zugeordneten verschwindet', () => {
  const vzG: Verzeichnis = { ...vz, verbaende: [...vz.verbaende, { slug: 'gfc', name: 'GfC', kurzname: 'GfC', website: 'https://gfc.example', farbe: '#000', anzahl: 1 }] };
  const rlk = (id: string, name: string, website: string, lat: number) => osm({ id, quelle: 'religionslandkarte-be', name, lat, kontakt: { website } });
  const basis = [
    rlk('be-ef', 'Evangelical Fellowship (GfC)', 'https://unterseen.gfc.ch/english-service/', 46.686912),
    rlk('be-gfc', 'Gemeinde für Christus Unterseen', 'https://unterseen.gfc.ch/startseite/', 46.686777),
    rlk('be-gast', 'Iglesia Hispana (GfC)', 'https://iglesia.example/', 46.68685),   // eigene Website → eigene Gemeinde
  ];
  const v = verzeichnisZuGemeinde(eintrag({ id: 'fk-gfc-1', verband: 'gfc', name: 'GfC Unterseen/Interlaken | Evangelical Fellowship', lat: 46.68684, website: 'https://unterseen.gfc.ch/' }), vzG);
  const r = mitVerzeichnis(basis, [v]);
  assert.equal(r.length, 2);
  assert.ok(r.some((g) => g.id === 'be-gast'));
  assert.equal(r.filter((g) => g.verzeichnisId === 'fk-gfc-1').length, 1);
});
