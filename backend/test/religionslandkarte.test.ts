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
  assert.equal(konfessionAusKategorie('christkatholisch', 'Christkath.'), 'christkath');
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

test('Religionslandkarte: Migrationsgemeinde zu Gast nimmt der Gastgeberin den OSM-Punkt nicht (EMK Biel)', () => {
  const osm = osmZuGemeinde({ type: 'node', id: 7, lat: 47.13705, lon: 7.24393, tags: { amenity: 'place_of_worship', religion: 'christian', denomination: 'methodist', name: 'Evangelisch-methodistische Kirche', website: 'https://www.emk-biel.ch/' } })!;
  const gast = rlkZuGemeinde(e({ uuid: '00000000-0000-0000-0000-0000000000c1', name: 'Communauté Chrétienne Reste de Victoire EMK/Biel/Bienne', kategorie: 'evangelische Migrationskirche', lat: 47.13702, lon: 7.24398, website: 'https://emk-biel.ch/' }))!;
  const emk = rlkZuGemeinde(e({ uuid: '00000000-0000-0000-0000-0000000000c2', name: 'Evangelisch-methodistische Kirche Biel', lat: 47.13713, lon: 7.24398, website: 'https://emk-biel.ch/' }))!;
  // Die Gastgemeinde steht in der Liste zuerst und liegt näher – trotzdem bekommt die EMK den Punkt
  const r = zusammenfuehren([osm], [gast, emk]);
  assert.equal(r.length, 2);
  assert.equal(r.find((g) => g.id === 'node-7')!.name, 'Evangelisch-methodistische Kirche Biel');
  assert.ok(r.some((g) => g.id === gast.id), 'Gastgemeinde bleibt eigener Eintrag');
});

test('Religionslandkarte: OSM-Punkt einer anderen Gemeinde wird nicht umbenannt', () => {
  const o = (id: number, name: string, denomination = 'evangelical') => osmZuGemeinde({ type: 'node', id, lat: 46.9436, lon: 7.42648, tags: { amenity: 'place_of_worship', religion: 'christian', denomination, name } })!;
  const etg = rlkZuGemeinde(e({ uuid: '00000000-0000-0000-0000-0000000000d1', name: 'Evangelische Täufergemeinde Bern', lat: 46.94379, lon: 7.4263 }))!;
  // «Assemblia de Deus» nennt eine andere Gemeinde (25 m daneben): kein Zusammenführen
  assert.equal(zusammenfuehren([o(1, 'Assemblia de Deus - Impacto de Glória', 'pentecostal')], [etg]).length, 2);
  // Gebäudename («Burgsaal») oder derselbe Verband: zusammenführen
  assert.equal(zusammenfuehren([o(2, 'Burgsaal')], [etg]).length, 1);
  assert.equal(zusammenfuehren([o(3, 'ETG Bern')], [etg]).length, 1);
  // Name ohne Verband, aber denomination passt zum Verband der Religionslandkarte (früherer Name der Pfimi Herzogenbuchsee)
  const pfimi = rlkZuGemeinde(e({ uuid: '00000000-0000-0000-0000-0000000000d2', name: 'Pfimi Herzogenbuchsee', lat: 46.9436, lon: 7.42648 }))!;
  assert.equal(zusammenfuehren([o(4, 'CGO Christliche Gemeinde im Oberaargau', 'pentecostal')], [pfimi]).length, 1);
  assert.equal(zusammenfuehren([o(5, 'CGO Christliche Gemeinde im Oberaargau', 'baptist')], [pfimi]).length, 2);
});
