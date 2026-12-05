# Freikirche finden – Prototyp

Eine Web-App, die Freikirchen der Schweiz und ihre Gottesdienste auf einer Karte zeigt – und in eigenen Bereichen die Kirchen der drei Landeskirchen: **reformiert** (`/reformiert`), **römisch-katholisch** (`/katholisch`) und **christkatholisch** (`/christkatholisch`). Ablauf: **Karte öffnen → «In meiner Nähe» oder Ort suchen → die nächsten Gemeinden mit Distanz → Gemeindeprofil mit Route.** Gebaut für das Smartphone (iPhone zuerst), funktioniert ebenso auf dem Desktop.

- **Frontend:** Angular 22 (Standalone-Komponenten, Signals, ohne zone.js), Leaflet-Karte
- **Backend:** Node.js 22 mit Fastify und TypeScript
- **Echte Daten:** Kirchen aus [OpenStreetMap](https://www.openstreetmap.org) über die Overpass-API, im Kanton Bern ergänzt durch die [Religionslandkarte](https://opendata.swiss/de/dataset/religionslandkarte) des Kantons, Ortssuche über den Suchdienst von [geo.admin.ch](https://api3.geo.admin.ch)

## Starten

Voraussetzung: Node.js 22 oder neuer.

```bash
npm run install:alle      # einmalig
npm run backend           # Terminal 1: Backend auf http://127.0.0.1:3000 (echte Daten)
npm run frontend          # Terminal 2: App auf http://localhost:4200
```

Ohne Internet oder zum Ausprobieren: `npm run backend:testdaten` statt `npm run backend`. Dann liefert das Backend erfundene Beispieldaten (mit «Testdaten» gekennzeichnet).

Tests des Backends: `npm test`

Overpass: Das Backend fragt zuerst den Schweizer Server `overpass.osm.ch` (Swiss OSM Association) an und weicht bei Fehlern auf `overpass-api.de` aus. Andere Server lassen sich mit `OVERPASS_URL` setzen, mehrere durch Komma getrennt.

Religionslandkarte Kanton Bern neu laden (braucht Node 22.13+ und `unzip`): `npm --prefix backend run import:be`. Das schreibt `backend/data/religionslandkarte-be.json`.

Bitte in `backend/src/config.ts` oder per Umgebungsvariable `USER_AGENT` eine eigene Kontaktadresse eintragen. Das verlangen die Nutzungsregeln der Overpass-API.

## Was die App kann

- Karte aller Freikirchen der Schweiz mit den Logos der Verbände; herausgezoomt zu Gruppen zusammengefasst
- Dieselbe Karte für die Landeskirchen: alle Kirchgemeinden der reformierten Kantonalkirchen, alle Pfarreien und Missionen der Bistümer und alle christkatholischen Kirchgemeinden, jede Kirche mit ihrer Kirchgemeinde bzw. Pfarrei. Der erste Filter-Chip wechselt den Bereich; Kapellen sind zunächst ausgeblendet
- **Eigener Standort als Ausgangspunkt:** Knopf «In meiner Nähe» und Ortungs-Knopf auf der Karte. Die Karte zeigt den Standort mit den nächsten Gemeinden rundherum, die Liste ist nach Distanz sortiert. Ist der Standort im Browser schon freigegeben, startet die App direkt dort. Der Standort bleibt auf dem Gerät.
- Suche nach Ort, PLZ, Adresse oder Kirche; ein gewählter Ort ist Ausgangspunkt wie der eigene Standort
- Filter nach Verband, Sprache und «mit Gottesdienstzeiten»; Liste oder Gottesdienstplan nach Datum
- Smartphone: Suche und Filter schweben über der Karte, Liste und Profil liegen in einem Sheet mit drei Stufen, das sich an der ganzen Fläche ziehen lässt. Desktop und Querformat: Panel neben der Karte.
- Gemeindeprofil mit nächstem Gottesdienst, Kontakt, Adresse und Zugänglichkeit; Route in der Karten-App des Geräts, Anrufen, Website, Teilen
- Kontaktanfrage an die Ansprechperson, nur mit ausdrücklicher Einwilligung (im Prototyp wird nichts versendet)
- Merkliste, nur im Browser gespeichert
- Lässt sich auf dem iPhone «Zum Home-Bildschirm» hinzufügen (eigenes Icon, startet ohne Browserleisten)
- Nur helles Design (passend zur Karte und zu den Logos), Tastaturbedienung, reduzierte Bewegung wird respektiert

## Woher die Daten kommen

| Angabe | Quelle |
| --- | --- |
| Name, Lage, Konfession (`denomination`), Adresse, Gottesdienstzeiten (`service_times`), Telefon, Website, Rollstuhlzugang | OpenStreetMap |
| Verband (z. B. FEG, Viva Kirche) | OSM-Tag `operator` oder aus dem Namen abgeleitet |
| Kanton Bern: Gemeindename, Konfession, Adresse, Website, offizieller Kontakt; Gemeinden, die in OSM fehlen | [Religionslandkarte](https://opendata.swiss/de/dataset/religionslandkarte), Amt für Geoinformation des Kantons Bern (freie Nutzung, Quellenangabe Pflicht) |
| Landeskirchen: Kirchgemeinden, Pfarreien, Missionen mit Adresse, Website und Büro-Kontakt; teils ihre Kirchen | Verzeichnisse der Kantonalkirchen, Bistümer und der Christkatholischen Kirche, von deren Websites übernommen (`backend/data/landeskirchen-quellen/`, Herkunft und Vollständigkeit in `QUELLEN.md` dort) |
| Ansprechperson, Beschreibung, gepflegte Gottesdienstzeiten | Selbstpflege durch die Gemeinden (`backend/data/selbstpflege.json`) |
| Ortssuche | geo.admin.ch (swisstopo) |

Die Datenqualität in OpenStreetMap ist je nach Ort sehr unterschiedlich. Oft fehlen Gottesdienstzeiten, und Freikirchen in Mietlokalen sind manchmal gar nicht erfasst. Jede Gemeinde in der App verlinkt deshalb auf ihren OSM-Eintrag, damit Fehler direkt dort korrigiert werden können.

### Aufnahmeregeln

Gemäss Konzept zeigt die App nur trinitarisch-christliche Gemeinschaften. Die Zuordnung steht in `backend/src/konfession.ts`. Ausgeschlossen werden dort z. B. `jehovahs_witness` und `latter_day_saints`. Kirchen ohne Konfessionsangabe erscheinen unter «Alle Kirchen» als «Ohne Angabe».

### Selbstpflege durch Gemeinden

Persönliche Ansprechpersonen gibt es in OpenStreetMap nicht. Im Prototyp ergänzt man sie in `backend/data/selbstpflege.json`, verknüpft über die OSM-ID (z. B. `node-123456789`). Ein Beispiel steht in `selbstpflege.beispiel.json`. Später gehört das in eine Datenbank mit Login für Gemeinden.

## Architektur

```
frontend/src/app/
  core/      Datenmodell, API-Zugriff, Zustand (Signals), Zeit- und Distanzfunktionen
  pages/     Karten-Seite (Gerüst mit Sheet), Übersicht, Gemeinde, Gemerkt
  ui/        Karte, Suche, Filter, Verbandslogo, Kontaktformular
backend/src/
  quellen.ts         Overpass (mit Ausweichserver) und geo.admin.ch, mit Zwischenspeicher (6 Std.)
  religionslandkarte.ts  Religionslandkarte BE laden und mit OSM zusammenführen
  verzeichnis.ts     Freikirchen-Verzeichnis (Standortlisten der Verbände) mit OSM zusammenführen
  landeskirchen.ts   Landeskirchen-Verzeichnis; jede Kirche ihrer Kirchgemeinde/Pfarrei zuordnen
  pipeline.ts        gemeinsame Verarbeitung für Backend und statischen Build
  normalisieren.ts   OSM-Elemente → Gemeinde, Dubletten entfernen
  konfession.ts      Konfession und Verband aus OSM-Tags
  gottesdienste.ts   service_times lesen, z. B. "Sa 18:00; Su[1,3] 09:30"
  app.ts             REST-Schnittstelle
```

Schnittstelle:

- `GET /api/gemeinden?lat=&lon=&radiusKm=&konfession=` – Gemeinden bzw. Kirchen im Umkreis, sortiert nach Distanz, mit Anzahl pro Verband; `konfession` = `frei` (Standard), `ref`, `kath` oder `christkath`
- `GET /api/verzeichnis?konfession=` – alle Einträge des Verzeichnisses eines Bereichs (Übersichtskarte)
- `GET /api/verbaende` – Verbände, Kantonalkirchen und Bistümer mit Logo und Farbe
- `GET /api/gemeinden/:id` – eine Gemeinde, z. B. `node-123`, `be-<uuid>` (Religionslandkarte), `fk-…` (Freikirchen-Verzeichnis) oder `lk-…` (Landeskirchen-Verzeichnis)
- `GET /api/orte?q=` – Ortssuche in der Schweiz
- `POST /api/kontaktanfragen` – Nachricht an die Ansprechperson (Einwilligung nötig)

## Rechtliches und Grenzen des Prototyps

- **Lizenz der Daten:** OpenStreetMap-Daten stehen unter der ODbL. Die Quellenangabe ist in der App sichtbar. Wer die Daten anreichert und veröffentlicht, muss die Anreicherung ebenfalls unter ODbL teilen. Darum liegen die Selbstpflege-Angaben getrennt.
- **Karten-Kacheln:** Die Karte nutzt die Kacheln von openstreetmap.org. Für einen echten Betrieb mit vielen Nutzenden braucht es einen eigenen oder kommerziellen Kachel-Anbieter.
- **Datenschutz:** Kontaktanfragen verraten religiöse Interessen und sind nach Art. 5 lit. c DSG besonders schützenswert. Das Backend speichert sie nicht und schreibt keine Personenangaben ins Log. Vor einem echten Versand braucht es eine Datenschutzprüfung.
- **Overpass:** Der öffentliche Server ist für Spitzenlast nicht gedacht. Der eingebaute Zwischenspeicher reduziert Anfragen. Für den Betrieb lohnt sich ein eigener Datenimport (z. B. nächtlich) in eine Datenbank.

## Veröffentlichen auf GitHub Pages

Die Seite läuft dort ohne Backend: Beim Build werden alle Freikirchen und alle Kirchen der Landeskirchen der Schweiz
vorberechnet (Verzeichnisse + OpenStreetMap + Religionslandkarte Bern, eine Datei pro Bereich), die Ortssuche fragt geo.admin.ch direkt.
Das Landeskirchen-Verzeichnis neu bauen (nach Änderungen an den Rohdaten): `npm --prefix backend run landeskirchen`.

1. Einmalig: Repository → *Settings → Pages → Source: «GitHub Actions»*.
2. Jeder Push auf `main` baut und veröffentlicht die Seite (Workflow `.github/workflows/pages.yml`),
   zusätzlich jeden Montag, um die OSM-Daten aufzufrischen. Manuell: *Actions → GitHub Pages → Run workflow*.

Lokal nachbauen: `npm --prefix backend run statisch -- ../frontend/public` und danach in `frontend`
`npx ng build --configuration production,pages --base-href /freikirchen/`.
