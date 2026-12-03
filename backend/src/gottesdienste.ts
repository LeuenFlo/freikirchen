import type { Gottesdienst, Wochentag } from './types';

const OSM_TAGE = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] as const;
const DE: Record<string, Wochentag> = { Mo: 'Mo', Tu: 'Di', We: 'Mi', Th: 'Do', Fr: 'Fr', Sa: 'Sa', Su: 'So' };
const LANG: Record<string, string> = { Mo: 'Montag', Tu: 'Dienstag', We: 'Mittwoch', Th: 'Donnerstag', Fr: 'Freitag', Sa: 'Samstag', Su: 'Sonntag' };

function tageAusSpec(spec: string): { tag: string; nth?: string }[] {
  const out: { tag: string; nth?: string }[] = [];
  for (const teil of spec.split(/,(?![^\[]*\])/)) {
    const t = teil.trim();
    const nth = t.match(/^(Mo|Tu|We|Th|Fr|Sa|Su)\[([\d,\s-]+)\]$/);
    if (nth) { out.push({ tag: nth[1], nth: nth[2].replace(/\s/g, '') }); continue; }
    const range = t.match(/^(Mo|Tu|We|Th|Fr|Sa|Su)\s*-\s*(Mo|Tu|We|Th|Fr|Sa|Su)$/);
    if (range) {
      let i = OSM_TAGE.indexOf(range[1] as typeof OSM_TAGE[number]);
      const end = OSM_TAGE.indexOf(range[2] as typeof OSM_TAGE[number]);
      for (let n = 0; n < 7; n++) { out.push({ tag: OSM_TAGE[i] }); if (i === end) break; i = (i + 1) % 7; }
      continue;
    }
    if ((OSM_TAGE as readonly string[]).includes(t)) out.push({ tag: t });
    else return [];
  }
  return out;
}

function nthText(nth: string, tag: string): string {
  const nummern = nth.split(',').map((n) => n.trim()).filter(Boolean);
  const liste = nummern.length > 1 ? nummern.slice(0, -1).map((n) => n + '.').join(', ') + ' und ' + nummern[nummern.length - 1] + '.' : nummern[0] + '.';
  return `${liste} ${LANG[tag]} im Monat`;
}

/**
 * Liest das OSM-Tag service_times, z. B. "Su 10:00; Sa 18:00" oder "Su[1,3] 09:30,11:00".
 * Unlesbare Teile werden übersprungen; ist gar nichts lesbar, kommt eine leere Liste zurück.
 */
export function parseServiceTimes(raw: string | undefined): Gottesdienst[] {
  if (!raw) return [];
  const result: Gottesdienst[] = [];
  for (const regel of raw.split(';')) {
    const m = regel.trim().match(/^([A-Za-z,\[\]\d\s-]+?)\s+(\d{1,2}:\d{2}.*)$/);
    if (!m) continue;
    const tage = tageAusSpec(m[1].trim());
    const zeiten = m[2].split(',').map((z) => z.trim().match(/^(\d{1,2}):(\d{2})/)).filter(Boolean) as RegExpMatchArray[];
    for (const t of tage) for (const z of zeiten) {
      result.push({ tag: DE[t.tag], zeit: z[1].padStart(2, '0') + ':' + z[2], ...(t.nth ? { hinweis: nthText(t.nth, t.tag) } : {}) });
    }
  }
  const order: Wochentag[] = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
  return result.sort((a, b) => order.indexOf(a.tag) - order.indexOf(b.tag) || a.zeit.localeCompare(b.zeit));
}
