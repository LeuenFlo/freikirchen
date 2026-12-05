export const config = {
  port: Number(process.env.PORT ?? 3000),
  host: process.env.HOST ?? '127.0.0.1',
  // "osm" = echte Daten über die Overpass-API, "fixture" = Testdaten ohne Internet
  dataSource: (process.env.DATA_SOURCE ?? 'osm') as 'osm' | 'fixture',
  // Der Reihe nach versucht. overpass.osm.ch (Swiss OSM Association) enthält nur die Schweiz und ist
  // meist viel schneller als der stark ausgelastete Hauptserver. Mehrere URLs mit Komma trennen.
  overpassUrls: (process.env.OVERPASS_URL ?? 'https://overpass.osm.ch/api/interpreter,https://overpass-api.de/api/interpreter')
    .split(',').map((u) => u.trim()).filter(Boolean),
  geoAdminUrl: process.env.GEOADMIN_URL ?? 'https://api3.geo.admin.ch/rest/services/api/SearchServer',
  // Die Nutzungsbedingungen von Overpass verlangen eine erkennbare Anwendung.
  userAgent: process.env.USER_AGENT ?? 'KircheFinden-Prototyp/0.1 (bitte eigene Kontaktadresse eintragen)',
  overpassTimeoutMs: Number(process.env.OVERPASS_TIMEOUT_S ?? 20) * 1000,
  cacheTtlMs: Number(process.env.CACHE_TTL_MIN ?? 360) * 60_000,
  maxRadiusKm: 25,
  selbstpflegeDatei: process.env.SELBSTPFLEGE_DATEI,
  // Religionslandkarte Kanton Bern (erzeugt mit `npm run import:be`); nur mit DATA_SOURCE=osm
  religionslandkarteDatei: process.env.RELIGIONSLANDKARTE_DATEI,
  // Freikirchen-Verzeichnis (erzeugt mit `npm run verzeichnis`); im Testdaten-Modus eine kleine Beispieldatei
  verzeichnisDatei: process.env.VERZEICHNIS_DATEI,
  // Landeskirchen-Verzeichnis (erzeugt mit `npm run landeskirchen`); im Testdaten-Modus eine kleine Beispieldatei
  landeskirchenDatei: process.env.LANDESKIRCHEN_DATEI,
};
