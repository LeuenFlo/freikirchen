import type { Gottesdienst, Wochentag } from './models';

const JS_TAG: Record<Wochentag, number> = { So: 0, Mo: 1, Di: 2, Mi: 3, Do: 4, Fr: 5, Sa: 6 };
const WT = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const MON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

/** Tage bis zum nächsten Termin. Ein Gottesdienst, der heute schon vorbei ist, zählt für nächste Woche. */
export function tageBis(g: Pick<Gottesdienst, 'tag' | 'zeit'>, jetzt = new Date()): number {
  let diff = (JS_TAG[g.tag] - jetzt.getDay() + 7) % 7;
  const hhmm = String(jetzt.getHours()).padStart(2, '0') + ':' + String(jetzt.getMinutes()).padStart(2, '0');
  if (diff === 0 && g.zeit < hhmm) diff = 7;
  return diff;
}

export function datumLabel(diff: number, jetzt = new Date()): string {
  const d = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate() + diff);
  const voll = `${WT[d.getDay()]}, ${d.getDate()}. ${MON[d.getMonth()]}`;
  return diff === 0 ? `Heute, ${voll}` : diff === 1 ? `Morgen, ${voll}` : voll;
}

export function kurz(g: Gottesdienst): string {
  const d = tageBis(g);
  return `${d === 0 ? 'Heute' : d === 1 ? 'Morgen' : WT[JS_TAG[g.tag]]} ${g.zeit}`;
}

export const tagName = (t: Wochentag) => WT[JS_TAG[t]];

export function naechster(liste: Gottesdienst[]): Gottesdienst | undefined {
  return [...liste].sort((a, b) => tageBis(a) - tageBis(b) || a.zeit.localeCompare(b.zeit))[0];
}

export function distanz(km: number | undefined): string {
  if (km == null) return '';
  if (km < 1) return Math.max(50, Math.round(km * 20) * 50) + ' m';
  return (km < 10 ? km.toFixed(1).replace('.', ',') : String(Math.round(km))) + ' km';
}

export function weg(km: number | undefined): string {
  if (km == null) return '';
  if (km <= 1.2) return `ca. ${Math.max(2, Math.round(km * 13))} Min. zu Fuss`;
  return `ca. ${Math.round(km <= 6 ? 5 + km * 3 : 15 + km * 2)} Min. mit ÖV`;
}

export function distanzKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371, r = Math.PI / 180, dLat = (lat2 - lat1) * r, dLon = (lon2 - lon1) * r;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}
