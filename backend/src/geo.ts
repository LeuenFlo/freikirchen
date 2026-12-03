export function distanzKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad, dLon = (lon2 - lon1) * rad;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

const ohneAkzent = (s: string) => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/<[^>]+>/g, ' ');
const STRASSENWORT = new Set(['strasse', 'route', 'chemin', 'avenue', 'place', 'ruelle', 'gasse', 'rue', 'via', 'allee', 'quai', 'sentier', 'impasse', 'piazza', 'vicolo']);

/**
 * Passt ein Treffer der Adresssuche zur gesuchten Adresse? Hausnummer und ein Teil des Strassennamens müssen im Treffer stehen.
 * Die Suche liefert sonst gern eine ähnlich klingende Strasse im selben PLZ-Gebiet (z. B. 800 m daneben).
 * `locker`: Hausnummer ohne Buchstabenzusatz vergleichen («27A» ≈ «27», «10» ≈ «10b»), falls es die genaue Nummer nicht gibt.
 */
export function trefferPasst(strasse: string, label: string, locker = false): boolean {
  const s = ohneAkzent(strasse), l = ohneAkzent(label);
  // Hausnummer: im Treffer muss genau diese Nummer stehen («9.3» oder «4c.3» sind andere Eingänge/Gebäude).
  const basis = (x: string) => (locker ? x.replace(/[a-z]$/, '') : x);
  const nr = s.match(/\b\d+\s*[a-z]?\b/)?.[0].replace(/\s/g, '');
  const nummern = (l.split(/\b\d{4}\b/)[0].match(/\b\d+\s*[a-z]?(\.\d+)?(?![0-9a-z])/g) ?? []).map((x) => basis(x.replace(/\s/g, '')));
  if (nr && !nummern.includes(basis(nr))) return false;
  const kompakt = l.replace(/[^a-z0-9]/g, '');
  const woerter = s.replace(/\d.*$/, '').split(/[^a-z]+/).map((w) => w.replace(/str$/, 'strasse')).filter((w) => w.length >= 4 && !STRASSENWORT.has(w));
  // Kleine Schreibvarianten zulassen («Grande-Rue» / «Grand-Rue»): Wortanfang mit mindestens 5 Buchstaben genügt.
  return !woerter.length || woerter.some((w) => kompakt.includes(w) || kompakt.includes(w.replace(/strasse$/, '')) || (w.length >= 6 && kompakt.includes(w.slice(0, Math.max(5, w.length - 2)))));
}
