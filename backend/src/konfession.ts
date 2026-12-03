import type { Konfession } from './types';

/**
 * Ordnet OSM-Tags einer Konfession zu.
 * Gemäss Konzept: nur trinitarisch-christliche Gemeinschaften.
 * Gruppen ohne trinitarisches Bekenntnis werden ausgeschlossen (Rückgabe null).
 */
const AUSGESCHLOSSEN = new Set([
  'jehovahs_witness', 'jehovahs_witnesses', 'mormon', 'latter_day_saints', 'lds',
  'christian_science', 'unitarian', 'unitarian_universalist', 'oneness_pentecostal',
  'iglesia_ni_cristo', 'la_luz_del_mundo',
]);

const REF = new Set(['reformed', 'evangelical_reformed', 'swiss_reformed', 'protestant', 'calvinist', 'presbyterian', 'reformiert', 'united']);
const WEITERE = new Set(['old_catholic', 'christ_catholic', 'christkatholisch', 'anglican', 'episcopal', 'lutheran', 'evangelical_lutheran', 'new_apostolic', 'quaker']);
const FREI = new Set([
  'evangelical', 'baptist', 'pentecostal', 'methodist', 'united_methodist', 'mennonite', 'free_church',
  'evangelical_free_church', 'salvation_army', 'adventist', 'seventh_day_adventist', 'apostolic',
  'nondenominational', 'charismatic', 'vineyard', 'brethren', 'plymouth_brethren', 'church_of_god',
  'nazarene', 'foursquare', 'alliance', 'moravian', 'holiness', 'free_evangelical', 'evangelical_covenant',
]);

export function konfessionAusTags(tags: Record<string, string>): Konfession | null {
  if (tags['religion'] !== 'christian') return null;
  const d = (tags['denomination'] ?? '').toLowerCase().trim().replace(/[\s-]+/g, '_');
  if (d) {
    if (AUSGESCHLOSSEN.has(d)) return null;
    if (REF.has(d)) return 'ref';
    if (WEITERE.has(d)) return 'weitere';
    if (d.includes('orthodox') || d === 'armenian_apostolic' || d === 'assyrian' || d === 'church_of_the_east') return 'orth';
    if (d.includes('catholic')) return 'kath';
    if (FREI.has(d)) return d === 'evangelical' && sicherReformiert(tags['name'] ?? '') ? 'ref' : 'frei';
  }
  return konfessionAusName(tags['name'] ?? '') ?? 'unbekannt';
}

/**
 * In der Romandie sind reformierte Kirchen (EERV/EREN, «Église évangélique réformée») in OSM oft nur als
 * denomination=evangelical erfasst. Historische Kirchen mit Heiligen- oder Gebäudenamen sind keine Freikirchen.
 * Dasselbe gilt für Gebäude, die nach Zwingli heissen (reformierte Kirchgemeindehäuser, z. B. Zwinglihaus Zürich).
 */
function sicherReformiert(name: string): boolean {
  return /^temple\b/i.test(name)
    || /^[ée]glise (de |du |de la )?(saint|sainte|st\.?[- ]|ste\.?[- ])/i.test(name)
    || /prieur[ée]|abbatiale|cath[ée]drale|coll[ée]giale/i.test(name)
    || /zwingli/i.test(name);
}

export function konfessionAusName(name: string): Konfession | null {
  const n = name.toLowerCase();
  if (/christkath/.test(n)) return 'weitere';
  if (/reformiert|evang\.?-ref|\bref\.\s|réformé/.test(n)) return 'ref';
  if (/orthodox/.test(n)) return 'orth';
  if (/katholisch|\bkath\.\s|catholique|cattolic/.test(n)) return 'kath';
  if (/freikirche|chrischona|viva kirche|\bfeg\b|\bfmg\b|\bemk\b|methodist|heilsarmee|pfingst|baptist|vineyard|\bicf\b|bewegungplus|evangelische gemeinde|mennonit/.test(n)) return 'frei';
  return null;
}

const VERBAND_AUS_NAME: [RegExp, string][] = [
  [/\bfeg\b|freie evangelische gemeinde/i, 'FEG Schweiz'],
  [/viva kirche|chrischona/i, 'Viva Kirche Schweiz'],
  [/\bemk\b|methodist/i, 'EMK Schweiz'],
  [/heilsarmee|salvation army/i, 'Heilsarmee'],
  [/bewegungplus/i, 'BewegungPlus'],
  [/vineyard/i, 'Vineyard'],
  [/\bicf\b/i, 'ICF Movement'],
  [/\bfmg\b|freie missionsgemeinde/i, 'VFMG'],
  [/baptist/i, 'Baptisten'],
  [/mennonit/i, 'Mennoniten'],
  [/advent/i, 'Adventisten'],
  [/gemeinde für christus|\bgfc\b/i, 'Gemeinde für Christus'],
  [/\begw\b|evangelisches gemeinschaftswerk/i, 'EGW'],
  [/\befg\b|evangelisch[- ]freikirchliche gemeinde/i, 'Bund EFG'],
];

const ORTH_NAMEN: Record<string, string> = {
  serbian_orthodox: 'Serbisch-orthodox', russian_orthodox: 'Russisch-orthodox', greek_orthodox: 'Griechisch-orthodox',
  romanian_orthodox: 'Rumänisch-orthodox', bulgarian_orthodox: 'Bulgarisch-orthodox', coptic_orthodox: 'Koptisch-orthodox',
  eritrean_orthodox: 'Eritreisch-orthodox', ethiopian_orthodox: 'Äthiopisch-orthodox', syriac_orthodox: 'Syrisch-orthodox',
  armenian_apostolic: 'Armenisch-apostolisch', georgian_orthodox: 'Georgisch-orthodox', ukrainian_orthodox: 'Ukrainisch-orthodox',
};

export function verbandAusTags(tags: Record<string, string>, k: Konfession): string | undefined {
  const name = tags['name'] ?? '';
  const op = tags['operator'] ?? tags['brand'];
  if (k === 'frei') {
    for (const [re, v] of VERBAND_AUS_NAME) if (re.test(name) || (op && re.test(op))) return v;
    return op;
  }
  if (k === 'ref') return 'Evang.-ref. Landeskirche';
  if (k === 'kath') return 'Röm.-kath. Kirche';
  const d = (tags['denomination'] ?? '').toLowerCase();
  if (k === 'orth') return ORTH_NAMEN[d] ?? 'Orthodoxe Kirche';
  if (k === 'weitere') {
    if (/old_catholic|christ_catholic|christkath/.test(d) || /christkath/i.test(name)) return 'Christkath. Kirche der Schweiz';
    if (/anglican|episcopal/.test(d)) return 'Anglikanische Kirche';
    if (/lutheran/.test(d)) return 'Evang.-lutherische Kirche';
    if (d === 'new_apostolic') return 'Neuapostolische Kirche';
    return op;
  }
  return op;
}
