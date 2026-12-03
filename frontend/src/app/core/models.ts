export type Konfession = 'ref' | 'kath' | 'frei' | 'orth' | 'weitere' | 'unbekannt';
export type Wochentag = 'Mo' | 'Di' | 'Mi' | 'Do' | 'Fr' | 'Sa' | 'So';

export interface Gottesdienst { tag: Wochentag; zeit: string; hinweis?: string; sprache?: string }
export interface Ansprechperson { name: string; rolle: string; nachricht?: string; telefon?: string; nimmtNachrichten: boolean }

export interface Gemeinde {
  id: string;
  osmUrl?: string;
  name: string;
  konfession: Konfession;
  konfessionRoh?: string;
  verband?: string;
  lat: number;
  lon: number;
  adresse: { strasse?: string; plz?: string; ort?: string };
  gottesdienste: Gottesdienst[];
  gottesdiensteRoh?: string;
  kontakt: { telefon?: string; email?: string; website?: string };
  rollstuhl?: 'ja' | 'teilweise' | 'nein';
  beschreibung?: string;
  ansprechperson?: Ansprechperson;
  verbandSlug?: string;
  sprache?: string;
  lageUngefaehr?: boolean;
  quelle: 'openstreetmap' | 'religionslandkarte-be' | 'verzeichnis' | 'testdaten';
  ergaenztDurch?: 'religionslandkarte-be';
  verzeichnis?: { verband: string; quelleUrl?: string; stand: string; ohneVerband?: boolean };
  verzeichnisId?: string;
  selbstgepflegt: boolean;
  distanzKm?: number;
}

export interface GemeindenAntwort {
  quelle: 'openstreetmap' | 'testdaten';
  zentrum: { lat: number; lon: number };
  radiusKm: number;
  anzahlProVerband: Record<string, number>;   // Schlüssel: Verband-Slug oder "ohne"
  gesamt: number;
  gemeinden: Gemeinde[];
  hinweis: string;
}

export interface Ort { label: string; lat: number; lon: number }

export interface Verband {
  slug: string;
  name: string;
  kurzname: string;
  website: string;
  logo?: string;
  logoHell?: boolean;
  farbe: string;
  standortListeUrl?: string;
  anzahl: number;
}
