export type Konfession = 'ref' | 'kath' | 'frei' | 'orth' | 'weitere' | 'unbekannt';
export type Wochentag = 'Mo' | 'Di' | 'Mi' | 'Do' | 'Fr' | 'Sa' | 'So';

export interface Gottesdienst {
  tag: Wochentag;
  zeit: string;          // "10:00"
  hinweis?: string;      // z. B. "1. und 3. Sonntag im Monat"
  sprache?: string;
}

export interface Kontakt {
  telefon?: string;
  email?: string;
  website?: string;
}

export interface Ansprechperson {
  name: string;
  rolle: string;
  nachricht?: string;
  telefon?: string;
  nimmtNachrichten: boolean;
}

export interface Adresse {
  strasse?: string;
  plz?: string;
  ort?: string;
}

export interface Gemeinde {
  id: string;                 // "node-123" | "way-456" | "relation-789"
  osmUrl?: string;
  name: string;
  konfession: Konfession;
  konfessionRoh?: string;     // OSM denomination, unverändert
  verband?: string;
  lat: number;
  lon: number;
  adresse: Adresse;
  gottesdienste: Gottesdienst[];
  gottesdiensteRoh?: string;  // OSM service_times, falls nicht lesbar
  kontakt: Kontakt;
  rollstuhl?: 'ja' | 'teilweise' | 'nein';
  beschreibung?: string;
  ansprechperson?: Ansprechperson;
  verbandSlug?: string;       // Schlüssel in /api/verbaende (Logo, Farbe)
  sprache?: string;           // Gottesdienstsprache(n), z. B. "fr" oder "de,en"
  lageUngefaehr?: boolean;    // nur die Ortsmitte ist bekannt
  quelle: 'openstreetmap' | 'religionslandkarte-be' | 'verzeichnis' | 'testdaten';
  ergaenztDurch?: 'religionslandkarte-be';  // OSM-Eintrag mit Angaben aus der Religionslandkarte ergänzt
  verzeichnis?: { verband: string; quelleUrl?: string; stand: string; ohneVerband?: boolean };  // Angaben aus dem Freikirchen-Verzeichnis
  verzeichnisId?: string;     // ID des Verzeichniseintrags, wenn er mit dieser Gemeinde zusammengeführt wurde
  selbstgepflegt: boolean;    // Angaben wurden von der Gemeinde ergänzt
  distanzKm?: number;
}

export interface OsmElement {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

export interface Ort {
  label: string;
  lat: number;
  lon: number;
}

export interface Verband {
  slug: string;
  name: string;
  kurzname: string;
  website: string;
  logo?: string;              // Dateiname unter frontend/public/logos
  logoHell?: boolean;         // helles Logo → auf farbigem Grund zeigen
  farbe: string;
  standortListeUrl?: string;
  anzahl: number;
}
