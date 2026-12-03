import { readFileSync, existsSync } from 'node:fs';
import type { Gemeinde, Ansprechperson, Gottesdienst } from './types';

/**
 * Angaben, die Gemeinden im Konzept selbst pflegen (Ansprechperson, Beschreibung, Gottesdienste).
 * Im Prototyp liegen sie in einer JSON-Datei; später in einer Datenbank mit Login für Gemeinden.
 */
export interface Selbstpflege {
  beschreibung?: string;
  ansprechperson?: Ansprechperson;
  gottesdienste?: Gottesdienst[];
}

let daten: Record<string, Selbstpflege> = {};

export function ladeSelbstpflege(datei: string | undefined): void {
  daten = {};
  if (datei && existsSync(datei)) daten = JSON.parse(readFileSync(datei, 'utf8'));
}

export function mitSelbstpflege(g: Gemeinde): Gemeinde {
  const s = daten[g.id];
  if (!s) return g;
  return {
    ...g,
    beschreibung: s.beschreibung ?? g.beschreibung,
    ansprechperson: s.ansprechperson ?? g.ansprechperson,
    gottesdienste: s.gottesdienste?.length ? s.gottesdienste : g.gottesdienste,
    selbstgepflegt: true,
  };
}
