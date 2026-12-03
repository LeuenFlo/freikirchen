import { test } from 'node:test';
import assert from 'node:assert/strict';
import { konfessionAusKategorie, rlkImUmkreis, rlkNachId, rlkZuGemeinde, zusammenfuehren, type RlkEintrag } from '../src/religionslandkarte';
import { osmZuGemeinde } from '../src/normalisieren';

const e = (o: Partial<RlkEintrag>): RlkEintrag => ({ uuid: '00000000-0000-0000-0000-000000000001', name: 'X', kategorie: 'freikirchlich', lat: 46.758, lon: 7.628, ...o });

test('Kategorien der Religionslandkarte → Konfession', () => {
  assert.equal(konfessionAusKategorie('evangelisch-reformiert', 'Ref. Kirche'), 'ref');
  assert.equal(konfessionAusKategorie('römisch-katholisch', 'Pfarrei'), 'kath');
  assert.equal(konfessionAusKategorie('mennonitisch ', 'Mennoniten'), 'frei');
  assert.equal(konfessionAusKategorie('evangelische Migrationskirche', 'El Shalom'), 'frei');
  assert.equal(konfessionAusKategorie('orientalisch-orthodox', 'Koptisch'), 'orth');
  assert.equal(konfessionAusKategorie('christkatholisch', 'Christkath.'), 'weitere');
  assert.equal(konfessionAusKategorie('christlich, weitere', 'Neuapostolische Kirche Thun'), 'weitere');
  assert.equal(konfessionAusKategorie('christlich, weitere', 'Adventgemeinde Bern'), 'frei');
  assert.equal(konfessionAusKategorie('christlich, weitere', 'Christliche Wissenschaft'), null);
  assert.equal(konfessionAusKategorie('christlich, weitere', 'Kirche Jesu Christi der Heiligen der letzten Tage'), null);
});

test('Eintrag → Gemeinde, Umkreis und ID', () => {
  const g = rlkZuGemeinde(e({ name: 'FEG Thun', website: 'https://feg-thun.ch' }))!;
  assert.equal(g.id, 'be-00000000-0000-0000-0000-000000000001');
  assert.equal(g.quelle, 'religionslandkarte-be');
  assert.equal(g.verband, 'FEG Schweiz');
  const liste = [e({}), e({ uuid: '00000000-0000-0000-0000-000000000002', lat: 47.5 })];
  assert.equal(rlkImUmkreis(46.758, 7.628, 5, liste).length, 1);
  assert.equal(rlkNachId('be-00000000-0000-0000-0000-000000000002', liste)?.lat, 47.5);
});

test('Zusammenführen mit OSM: ergänzen statt verdoppeln', () => {
  const osm = osmZuGemeinde({ type: 'node', id: 1, lat: 46.758, lon: 7.628, tags: { amenity: 'place_of_worship', religion: 'christian', denomination: 'protestant', name: 'FEG' } })!;
  assert.equal(osm.konfession, 'ref');
  const nah = rlkZuGemeinde(e({ name: 'FEG Thun', lat: 46.7582, website: 'https://feg-thun.ch', strasse: 'Waisenhausstrasse 5' }))!;
  const fern = rlkZuGemeinde(e({ uuid: '00000000-0000-0000-0000-000000000003', name: 'ICF Thun', lat: 46.762 }))!;
  const r = zusammenfuehren([osm], [nah, fern]);
  assert.equal(r.length, 2);
  assert.equal(r[0].id, 'node-1');
  assert.equal(r[0].konfession, 'frei', 'kantonale Konfession hat Vorrang');
  assert.equal(r[0].name, 'FEG Thun', 'Name der Gemeinde statt des Gebäudes');
  assert.equal(r[0].kontakt.website, 'https://feg-thun.ch');
  assert.equal(r[0].adresse.strasse, 'Waisenhausstrasse 5');
  assert.equal(r[0].ergaenztDurch, 'religionslandkarte-be');
  assert.equal(r[1].name, 'ICF Thun');
  assert.equal(osm.kontakt.website, undefined, 'Eingabe bleibt unverändert');
});

test('Religionslandkarte: Gemeinden verschiedener Verbände im selben Gebäude nicht vertauschen', () => {
  const o = (id: number, name: string, lat: number) => osmZuGemeinde({ type: 'node', id, lat, lon: 7.857, tags: { amenity: 'place_of_worship', religion: 'christian', denomination: 'evangelical', name } })!;
  const r = zusammenfuehren(
    [o(1, 'BewegungPlus', 46.68298), o(2, 'EMK Interlaken', 46.68317)],
    [rlkZuGemeinde(e({ uuid: '00000000-0000-0000-0000-00000000000a', name: 'EMK Interlaken', lat: 46.68299, lon: 7.857 }))!,
     rlkZuGemeinde(e({ uuid: '00000000-0000-0000-0000-00000000000b', name: 'BewegungPlus Interlaken', lat: 46.68316, lon: 7.857 }))!],
  );
  assert.equal(r.find((g) => g.id === 'node-1')!.name, 'BewegungPlus Interlaken');
  assert.equal(r.find((g) => g.id === 'node-2')!.name, 'EMK Interlaken');
});
