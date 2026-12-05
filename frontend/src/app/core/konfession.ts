import type { Konfession } from './models';

export interface KonfessionInfo { label: string; plural: string; farbe: string; info: string }

export const HAUPT: Konfession[] = ['ref', 'kath', 'christkath', 'frei', 'orth', 'weitere'];

export const KONFESSIONEN: Record<Konfession, KonfessionInfo> = {
  ref: { label: 'Reformiert', plural: 'Reformierte Kirchen', farbe: '#3F7DD1', info: 'Evangelische Landeskirche aus der Reformation. Im Zentrum steht die Predigt, oft mit Orgel.' },
  christkath: { label: 'Christkatholisch', plural: 'Christkatholische Kirchen', farbe: '#6B4C9A', info: 'Christkatholische Kirche der Schweiz: katholisch, synodal verfasst, unabhängig von Rom.' },
  kath: { label: 'Katholisch', plural: 'Katholische Kirchen', farbe: '#E0A526', info: 'Römisch-katholische Kirche. Im Zentrum steht die Messe mit der Eucharistie.' },
  frei: { label: 'Freikirchlich', plural: 'Freikirchen', farbe: '#13836F', info: 'Evangelische Gemeinden, unabhängig vom Staat und von ihren Mitgliedern getragen. Oft mit Band und moderner Musik.' },
  orth: { label: 'Orthodox', plural: 'Orthodoxe Gemeinden', farbe: '#8657B5', info: 'Ostkirchliche Tradition mit feierlicher Liturgie, Gesang und Ikonen. Oft in der Sprache des Herkunftslandes.' },
  weitere: { label: 'Weitere Kirchen', plural: 'Weitere Kirchen', farbe: '#7A818A', info: 'Anglikanische, lutherische und weitere Kirchen.' },
  unbekannt: { label: 'Ohne Angabe', plural: 'Ohne Konfessionsangabe', farbe: '#9A9EA3', info: 'In OpenStreetMap ist für diese Kirche keine Konfession erfasst.' },
};

export function initialen(name: string): string {
  const teile = name.replace(/^(Vater|Pfarrerin|Pfarrer)\s+/, '').split(/\s+/).filter(Boolean);
  return ((teile[0]?.[0] ?? '') + (teile.length > 1 ? teile[teile.length - 1][0] : '')).toUpperCase();
}
