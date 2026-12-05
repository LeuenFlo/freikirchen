export type Konfession = 'ref' | 'kath' | 'christkath' | 'frei' | 'orth' | 'weitere' | 'unbekannt';
/** Bereiche der App: Freikirchen und die drei Landeskirchen. */
export type Bereich = 'frei' | 'ref' | 'kath' | 'christkath';
export type Wochentag = 'Mo' | 'Di' | 'Mi' | 'Do' | 'Fr' | 'Sa' | 'So';

export interface Gottesdienst { tag: Wochentag; zeit: string; hinweis?: string; sprache?: string }
/** Landeskirchen: Kirchgemeinde, Pfarrei oder Mission, zu der eine Kirche gehört. */
export interface Traeger {
  id: string;
  name: string;
  art: 'kirchgemeinde' | 'pfarrei' | 'mission' | 'gottesdienstort';
  uebergeordnet?: string;
  website?: string;
}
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
  quelle: 'openstreetmap' | 'religionslandkarte-be' | 'verzeichnis' | 'landeskirchen' | 'testdaten';
  ergaenztDurch?: 'religionslandkarte-be';
  verzeichnis?: { verband: string; quelleUrl?: string; stand: string; ohneVerband?: boolean };
  verzeichnisId?: string;
  traeger?: Traeger;
  gebaeude?: 'kirche' | 'kapelle';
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
  konfession?: Bereich;       // fehlt bei Freikirchen-Verbänden
  kuerzel?: string;
  name: string;
  kurzname: string;
  website: string;
  logo?: string;
  logoHell?: boolean;
  farbe: string;
  standortListeUrl?: string;
  anzahl: number;
  ohneLage?: number;          // Landeskirchen: Einheiten, deren Standort noch fehlt (nicht auf der Karte)
}
