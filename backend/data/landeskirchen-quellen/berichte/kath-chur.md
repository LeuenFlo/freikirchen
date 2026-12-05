# Bericht kath-chur – röm.-kath. Pfarreien des Bistums Chur (ZH, GR, SZ, UR, OW, NW, GL)

Stand: 5. Dezember 2026. Verband `bistum-chur` (vollständiges Objekt in `kath-chur-zh.json`), Logo `frontend/public/logos/bistum-chur.png`
(500 × 173 px, offizielle Datei von bistum-chur.ch; Farbe `#3E5560` = Schriftfarbe des Logos, das Wappen ist `#8A959C`).

Grundlage aller Dateien ist die **Adressdatenbank der katholischen Kirche Schweiz** (kath.ch/addresses, Knoten «Diözese Chur», instid 365;
die Website des Bistums hat kein eigenes Pfarreiverzeichnis mehr). Abgerufen wurden alle 415 Einheiten unter diesem Knoten (Pfarrei,
Pfarr-Rektorat, Pfarr-Vikariat, Kaplanei, Seelsorgeraum, Dekanat). Danach Abgleich mit den aktuellen Listen der Kantonalkirchen und
Prüfung jeder Website (239 URLs, nur 5 nicht erreichbar → entfernt; Weiterleitungen auf neue Domains übernommen).

| Verband/Gebiet | Quelle (Link) | Einträge | offizielle Zahl (mit Beleg-Link) | Lage aus Quelle | Kirchen-Unterliste | GD-Zeiten | Bemerkung |
|---|---|---|---|---|---|---|---|
| Bistum Chur – Kanton Zürich (`kath-chur-zh.json`) | [zhkath.ch Pfarreien](https://www.zhkath.ch/ueber-uns/pfarreien) = [kath.ch-Adressdatenbank](https://www.kath.ch/addresses/?instid=365) | 99 (98 Pfarreien + 1 Personalpfarrei) | 98 Pfarreien in 74 KG; Albis 22, Oberland 26, Winterthur 27, Stadt 23 ([bistum-chur.ch](https://www.bistum-chur.ch/zuerich-glarus.html)) – erfasst je Dekanat genau 22/26/27/23 | nein (Adresse Pfarramt) | teilweise (Glattfelden-Eglisau-Rafz, Weinland, Schwerzenbach, Zumikon, Personalpfarrei) | nur Personalpfarrei | Stadt Zürich: 23 Pfarreien = 23 Kirchgemeinden der offenen Geodaten «Gebietseinteilung der röm.-kath. Kirchgemeinden» |
| Bistum Chur – Graubünden (`kath-chur-gr.json`) | [kath.ch-Adressdatenbank](https://www.kath.ch/addresses/?instid=365), [gr.kath.ch Kirchgemeinden](https://www.gr.kath.ch/landeskirche/kirchgemeinden-in-graubuenden/) | 144 (143 Pfarreien + Kloster Disentis) | 121 Pfarreien, 82 KG ([SPI-Kirchenstatistik 2025, Tab. 2.3](https://kirchenstatistik.spi-sg.ch/die-schweizer-bistuemer/)); Landeskirche: 81 Kirchgemeinden ([Adressliste 1.1.2026](https://www.gr.kath.ch/wp-content/uploads/2026/01/Adressliste-Kirchgemeinde_Homepage-01.01.2026.pdf)) | nein | aus dem Pfarreinamen (Patrozinium + Dorf), wenn das Pfarramt in einem anderen Ort liegt | nein | Differenz +22 siehe unten; `sprache` de/rm/it abgeleitet |
| Bistum Chur – Schwyz (`kath-chur-sz.json`) | [sz.kath.ch/pfarreien](https://sz.kath.ch/pfarreien/) (mit kath.ch-instid) | 56 (40 Pfarreien + Personalpfarrei + 12 Kaplaneien/Pfarr-Vikariate + 3 Klöster) | 40 inkl. Personalpfarrei Oberarth ([SPI 2025](https://kirchenstatistik.spi-sg.ch/die-schweizer-bistuemer/)); 41 Einträge auf sz.kath.ch (inkl. Kaplanei Merlischachen) | nein | Viertelkirchen Einsiedeln, Kaplaneien als eigene Einträge | Klöster | Einsiedeln (Pfarrei) gehört laut Datenbank und sz.kath.ch zum Dekanat Ausserschwyz |
| Bistum Chur – Uri (`kath-chur-ur.json`) | [kath-uri.ch Pfarreien und Seelsorgeräume](https://www.kath-uri.ch/seelsorge-und-diakonie/pfarreien-und-seelsorgeraeume/) | 28 (24 Pfarreien + 3 Kaplaneien + Kloster Seedorf) | 24 ([kath-uri.ch](https://www.kath-uri.ch/seelsorge-und-diakonie/pfarreien-und-seelsorgeraeume/)) | nein | – | Kloster Seedorf | 3 Seelsorgeräume (Altdorf, Seedorf-Bauen-Isenthal, Urner Oberland) in `uebergeordnet` |
| Bistum Chur – Obwalden (`kath-chur-ow.json`) | [kath.ch-Adressdatenbank](https://www.kath.ch/addresses/?instid=1183), [kirche-obwalden.ch](https://www.kirche-obwalden.ch/dekanat) | 14 (11 Pfarreien + 3 Kaplaneien) | 11 = «8 Pfarreien und ein Seelsorgeraum» (Sarnen mit 3 Pfarreien) ([Dekanat OW](https://www.kirche-obwalden.ch/dekanat), [SPI](https://kirchenstatistik.spi-sg.ch/die-schweizer-bistuemer/)) | Engelberg: Klosterkirche | Engelberg, Sachseln, Flüeli-Ranft | Engelberg, Sachseln (Bruder-Klausen-Messe), Ranft | Flüeli-Ranft als Kaplanei/Wallfahrtsort |
| Bistum Chur – Nidwalden (`kath-chur-nw.json`) | [kath-nw.ch/pfarreien](https://www.kath-nw.ch/pfarreien) | 17 (11 Pfarreien + 5 Kaplaneien + Kloster Maria-Rickenbach) | 11 Pfarreien + 4 Kaplaneien ([kath-nw.ch](https://www.kath-nw.ch/pfarreien)) | nein | – | Kloster Maria-Rickenbach | Kaplanei Wiesenberg zusätzlich aus der Datenbank (nicht auf kath-nw.ch) |
| Bistum Chur – Glarus (`kath-chur-gl.json`) | [kath-glarus.ch/pfarreien](https://www.kath-glarus.ch/pfarreien) | 8 | 8 Pfarreien (SR Glarus Süd mit 3 + 5) / 6 KG ([SPI](https://kirchenstatistik.spi-sg.ch/die-schweizer-bistuemer/); bistum-chur.ch nennt veraltet «6 Pfarreien») | nein | – | nein | Kontakte von kath-glarus.ch (aktueller als Datenbank) |

## Lücken, Fusionen, Unsicherheiten, bewusst Weggelassenes

**Allgemein**
- `quelleUrl` = kath.ch-Datensatz (`?instid=…`), ausser wo die kantonale Liste die Daten liefert (SZ, GL) oder ergänzt (UR, NW: Websites).
- Adressen sind fast immer Pfarramt/Sekretariat (`adresseIstKirche: false`). Postfächer weggelassen. Mobilnummern und persönliche
  E-Mails (z. B. Pfarrer in Oberurnen, Kirchenräte) weggelassen; c/o-Privatadresse Steinerberg weggelassen.
- Wo das Pfarramt in einem anderen Dorf liegt (v. a. GR, Kaplaneien), steht die Pfarrkirche (Patrozinium + Ort aus dem Datenbank-Namen) in `kirchen`.
- Kaplaneien, Pfarr-Vikariate von Einsiedeln (Bennau, Egg, Euthal, Gross, Trachslau, Willerzell) und Klöster: `art: gottesdienstort` mit `uebergeordnet`.
- Gottesdienstzeiten nur bei Klöstern/Wallfahrtsorten mit fester Ordnung; Pfarreien haben wechselnde Pläne (Pfarreiblätter) → weggelassen.
- Nicht aufgenommen: anderssprachige Missionen (anderer Agent; inkl. Missione Cattolica Glarus, MCLI Winterthur), Kloster Einsiedeln/Fahr
  (Territorialabtei, anderer Agent), Flughafenpfarramt Kloten, Bahnhofkirche Zürich, Spital/Schulen, Frauenkloster Au Trachslau und Kloster
  Ingenbohl (keine öffentlichen Gottesdienstzeiten gefunden), Kloster Ilanz (keine Zeiten gefunden), Kloster Melchtal (seit 2019 in Sarnen, keine Zeiten).

**Zürich**
- Datenbank-Dubletten/Altlasten entfernt: Effretikon (2× St. Martin), Ebmatingen (2×), Pfarreizentrum St. Gabriel Schwerzenbach (→ Kirche bei
  Dübendorf; Zuordnung zu Dübendorf statt Fällanden unsicher), Bruder-Klaus-Kapelle Zumikon (→ Kirche bei Zollikerberg-Zumikon).
- Fusion: Glattfelden, Eglisau, Rafz = **eine** Pfarrei «Glattfelden-Eglisau-Rafz» (glegra.ch), in der Datenbank noch drei Einträge.
- Weinland: laut kath-weinland.ch nur zwei Pfarreien (Stammheim-Andelfingen, Feuerthalen); Datenbankeintrag «Andelfingen, St. Sigisbert und Placidus» weggelassen.
- Mit diesen Bereinigungen stimmen die Zahlen je Dekanat exakt mit bistum-chur.ch überein (98). SPI nennt 95 inkl. 3 Personalpfarreien – andere Zählweise (Pfarr-Rektorate/-Vikariate).
- Personalpfarrei Hl. Maximilian Kolbe (Thalwil, ausserordentliche Form) ergänzt (Quelle: Priesterbruderschaft St. Petrus, personalpfarrei.ch).
- Website Hinwil (kath-pfarrei-hinwil.ch) nicht erreichbar → leer.

**Graubünden** (grösste Unsicherheit)
- Datenbank: 143 Pfarreien nach Entfernen von Dubletten (Lantsch/Lenz 2×, Sedrun/Tujetsch 2×, Platta = Medel, Angeli Custodi = San Carlo).
  SPI 2025: 121. Die Kleinpfarreien bestehen kanonisch offenbar weiter: catolica-surses.ch nennt ausdrücklich die «Pfarreien von Bivio, Cunter,
  Mulegns, Parsonz, Riom, Rona, Salouf, Sur/Marmorera und Tinizong», pleiv-lumnezia.ch die Pfarreien Degen, Morissen, Vella und Vignogn.
  Welche ~22 Einheiten SPI nicht mehr zählt (vermutlich Kuratien in Calanca/Puschlav, Albula), liess sich ohne Bistumsliste nicht klären.
- Unsicher: «Nossadunna, Caltgadira» (Trun) und «Maienfeld, Hl. Bruder Klaus» (neuer Datensatz, Pfarramt Landquart) – aus der Datenbank übernommen.
- Möglicherweise fehlend: Schluein (es gibt die Kirchgemeinde «Pleiv catolica Schluein», aber keinen Pfarrei-Datensatz).
- Viele GR-Datensätze ohne Strasse/Website; Websites Seelsorgeverband Bernina und Andeer/Splügen (jimdo) nicht erreichbar → leer.
- `sprache`: aus Dekanat (Mesolcina-Calanca, Poschiavo/Bregaglia = it), romanischem Patrozinium im Datenbanknamen und Gemeindesprache
  abgeleitet (rm, de, gemischt `de,rm` / `de,it`); nicht pro Pfarrei auf der Website geprüft.
- Kloster Müstair: Klosterkirche ist zugleich Pfarrkirche → als Kirche bei Pfarrei Müstair, kein eigener Eintrag.

**Schwyz**
- Pfarrei Einsiedeln samt Viertelkirchen gehört laut kath.ch und sz.kath.ch zum Bistum Chur (Dekanat Ausserschwyz) und ist hier erfasst –
  **mögliche Überschneidung** mit dem Agenten für die Territorialabtei Einsiedeln (nur Kloster/Klosterkirche sollte dort stehen).
- SPI-Zahl 40 inkl. Personalpfarrei Oberarth würde 39 Territorialpfarreien bedeuten; erfasst 40 (vermutlich zählt SPI Einsiedeln nicht oder Berg/Wollerau-Schindellegi als eine).
- Personalpfarrei Maria Immaculata (Oberarth, ausserordentliche Form): nur Ort und Marienkapelle bekannt (Errichtung 2012 laut petrusbruderschaft.de), keine Adresse/Website gefunden.
- Kontaktdaten aus sz.kath.ch (aktueller als die Datenbank, z. B. Tippfehler «nfo@» Buttikon korrigiert).

**Uri / Obwalden / Nidwalden / Glarus**
- UR: Datenbank-Dublette «Seedorf, Hl. Ulrich» entfernt; Websites aus kath-uri.ch.
- OW: Datenbank führt Sarnen doppelt («Seelsorgeraum Sarnen» und «Sarnen, Hl. Peter und Paul») → einmal erfasst. Engelberg = Klosterpfarrei (Website Pfarrei 404 → Gottesdienstseite des Klosters).
- NW: Kaplanei Büren dreifach in der Datenbank → einmal. Kehrsiten/Niederrickenbach ohne `uebergeordnet` (Zuordnung nicht belegt).
- GL: Datenbank-E-Mails teils veraltet → Kontakte von kath-glarus.ch; Oberurnen ohne E-Mail (nur persönliche Adresse vorhanden).
