import { parseServiceTimes } from '../src/gottesdienste';

/** "So 10:00; Sa 18:00" (deutsch) → "Su 10:00; Sa 18:00" (OSM-Format, das gottesdienste.ts liest). */
export function gottesdiensteNachOsm(roh: string | undefined): string | undefined {
  const s = roh?.trim();
  if (!s) return undefined;
  // Mehrere Leerzeichen und Zeilenumbrüche vereinheitlichen
  return umwandeln(s.replace(/\s+/g, ' '));
}

function umwandeln(s: string): string {
  const tage: Record<string, string> = { Mo: 'Mo', Di: 'Tu', Mi: 'We', Do: 'Th', Fr: 'Fr', Sa: 'Sa', So: 'Su' };
  const osm = s.replace(/\b(Mo|Di|Mi|Do|Fr|Sa|So)\b/g, (t) => tage[t]).replace(/(\d{1,2})\.(\d{2})/g, '$1:$2');
  return parseServiceTimes(osm).length ? osm : s;
}
