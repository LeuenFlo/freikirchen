# Bericht kath-lugano – Diocesi di Lugano (Kanton Tessin)

Stand: 5.12.2026

| Verband/Gebiet | Quelle (Link) | Einträge | offizielle Zahl (mit Beleg-Link) | Lage aus Quelle | Kirchen-Unterliste | GD-Zeiten | Bemerkung |
|---|---|---|---|---|---|---|---|
| Diocesi di Lugano (`kath-lugano.json`, slug `diocesi-lugano`) | [Annuario «Parrocchie sul territorio»](https://www.diocesilugano.ch/parrocchie-sul-territorio/) über WP-REST `https://www.diocesilugano.ch/wp-json/wp/v2/wd-annuario-enti` (262 Datensätze); [Messorari der Vicariati](https://www.diocesilugano.ch/sante-messe/) | 263 = 255 Pfarreien + 8 Gottesdienstorte (Santuari/Klöster) | 255 Pfarreien in 6 Vicariati ([SPI Kirchenstatistik, Tab. 2.6 «Struktur des Bistums Lugano (2025)», Quelle Bistum Lugano](https://kirchenstatistik.spi-sg.ch/die-schweizer-bistuemer/): Sopraceneri 143, Sottoceneri 112; ebenso Annuario Pontificio 2024 laut [catholic-hierarchy](https://www.catholic-hierarchy.org/diocese/dluga.html)) – **keine Differenz** | ja: Kartenpunkt der «Chiesa di riferimento» je Pfarrei (254 Pfarreien mit lat/lon); Adresse der Hauptkirche (134 mit Strasse, sonst PLZ/Ort) | ja, 325 Kirchen/Oratori aus «CHIESE» des Annuario | 160 Pfarreien + 18 Nebenkirchen + alle 8 Gottesdienstorte | Sprache `it`; Personalpfarrei San Francesco Locarno `de`; Website: 108 eigene Pfarrei-Websites, sonst Annuario-Seite |

## Vollständigkeit

- Annuario: 231 Einträge Typ «Comune parrocchiale» + 5 Stadtpfarreien Lugano (Cattedrale, Sacro Cuore, S. Maria degli Angioli, Cristo Risorto, S. Nicolao della Flüe) und 18 Leventina-Pfarreien, die im Annuario als Typ «Chiesa» geführt sind (je mit eigenem Parroco/Amministratore), + Losone (Typ «Comunità») = 255. Pro Vicariato: Locarnese 76, Tre Valli 49, Luganese 44, Malcantone-Vedeggio 34, Mendrisiotto 34, Bellinzonese 18 → Sopraceneri 143, Sottoceneri 112 = genau die SPI-Zahlen.
- Die Diözesanseite schreibt noch «240 parrocchie» (Text von 2018, veraltet). Die oft genannte Zahl 248 (z. B. RSI 2022) ist die Zahl der Comuni parrocchiali (Kirchgemeinden, SPI: 248); mehrere Pfarreien teilen sich eine Kirchgemeinde (z. B. die 5 Stadtpfarreien Lugano).
- Fusionen: Im Tessin sind die Pfarreien selbst öffentlich-rechtliche Körperschaften; es gab keine Pfarreifusionen in den Daten, nur gemeinsame Verwaltung (gleiches Pfarramt für mehrere Pfarreien, z. B. 16 Pfarreien der Vallemaggia ab Cevio, 13 Pfarreien Onsernone/Centovalli ab Intragna). Jede Pfarrei bleibt ein eigener Eintrag.
- Missionen (z. B. portugiesisch, spanisch) bewusst weggelassen (anderer Agent). Deutschsprachige Seelsorge: einzige als Pfarrei organisierte Einheit ist die Personalpfarrei **San Francesco Locarno** («parrocchia delle persone cattoliche di madrelingua tedesca»), erfasst mit `sprache: de`. Deutsche Messen in Lugano (Chiesa S. Carlo, So 08:00/10:00) sind keine eigene Gemeinde → bei Parrocchia S. Maria degli Angioli als `sprache: it,de` mit Bemerkung; Madonna del Sasso hat So 11:00 eine Messe auf Deutsch.

## Gottesdienstorte (art `gottesdienstort`)

Nur mit Beleg für regelmässigen öffentlichen Gottesdienst: Sacro Monte Madonna del Sasso (Orselina, eigene Website), Basilica-Santuario S. Maria dei Miracoli (Morbio Inferiore), Convento S. Maria al Bigorio, Carmelo S. Giuseppe (Locarno Monti), Monastero S. Caterina (Locarno), Santuario di S. Antonio (Balerna), Fraternità Francescana di Betania (Rovio, «Rovio FFB»), Casa S. Brigida (Lugano). Diese sind **nicht zusätzlich** in den `kirchen` der Pfarrei. Ohne Beleg für Zeiten und daher nur als Kirche der Pfarrei: Monastero S. Maria Assunta (Claro), Monastero Clarisse (Cademario), Santuario del Castelletto (Melano), Madonna della Fontana (Ascona), Convento Cappuccini Faido/Mendrisio.

## Korrekturen an Quelldaten

- Pianezzo: Annuario listet irrtümlich die Kirchen von Giubiasco → Kirche «Chiesa dei Ss. Giacomo e Filippo» aus dem Messorario Bellinzonese (Diözese).
- Melano: Annuario listet irrtümlich die Kirche von Maroggia → Pfarrkirche S. Andrea laut [parrocchiadimelano.ch](http://parrocchiadimelano.ch/).
- Brione Verzasca: Kirchenadresse «6632 Vogorno» → «6634 Brione (Verzasca)» (Kartenadresse des Annuario). Tippfehler korrigiert: «Mogheno» → Moghegno, «Ss. Ppietro» → Ss. Pietro (Ascona), «(C.P. 14)» bei Ligornetto entfernt.
- Morbio Inferiore: erster Ort im Annuario ist das Santuario (jetzt eigener Eintrag) → Pfarrei-Adresse = S. Giorgio, ohne lat/lon (Kartenpunkt gehörte evtl. zum Santuario).
- Leventina (18 Pfarreien): Annuario ohne Kirchenliste/Pfarramt → Kirche aus dem Messorario Tre Valli, Adresse/Koordinaten aus der Karte des Annuario; Villa Bedretto ohne Kirchenname (nur Zeit So 09:00).
- Websites: tote Seiten durch Annuario-Link ersetzt (zonapastorale.altervista.org Bellinzona, parrocchiasanmartino.ch Sessa-Monteggio/Astano); viganello.altervista.org tot → parrocchiaviganello.ch; parrocchiagordola.ch führt auf 404 → gemeinsame Website 8parrocchie.ch (Gordola, Lavertezzo Piano/Valle, Sonogno, Frasco, Gerra Valle, Brione, Corippo, Vogorno). Gemeindeseite faido.ch nicht als Pfarrei-Website verwendet. Zusätzlich 40 eigene Websites per DNS-Test gefunden und Inhalt geprüft (u. a. Agno, Porza, Paradiso, Minusio, Camorino, Sementina, Cadro, parrocchiemaggia.ch für 12 Vallemaggia-Pfarreien, dauncampanileallaltro.ch für Iseo-Cimo/Neggio/Vernate). http → https wo möglich.

## Gottesdienstzeiten

- Quelle: Messorari der Diözese (Luganese 11/2026, Locarnese 06/2025, Tre Valli 08/2026, Mendrisiotto 10/2026, Malcantone-Vedeggio 11/2026); San Francesco Locarno und Madonna del Sasso von der eigenen Website. Nur regelmässige wöchentliche Zeiten; saisonale, monatliche oder alternierende Termine weggelassen (Format «Sa 17:30; So 10:00,11:15»; Nebenkirchen in `kirchen[].gottesdienste`).
- **Bellinzonese ohne Zeiten**: das Messorario dort ist von 2019 (veraltet).
- Viele Bergpfarreien nur «Consultare l’albo parrocchiale» bzw. Website der Gemeinde Faido → keine Zeiten.

## Lücken / Unsicherheiten

- Kontakt: Telefon bei 205 Pfarreien (Pfarramt-Festnetz; Handynummern weggelassen), E-Mail nur bei 29 (nur Info-/Pfarramtsadressen; persönliche Priester-Adressen wie don…@, vicario@, arciprete…@ bewusst weggelassen). Die Faido-Pfarreien und mehrere Valcolla-Pfarreien haben im Annuario keinen Pfarramtskontakt.
- 121 Pfarreien ohne Strasse (Bergdörfer, Annuario nennt nur PLZ/Ort); Koordinaten aus dem Annuario sind vorhanden (mit geo.admin.ch plausibilisiert, alle innerhalb 3 km vom Ort; Onsernone/Vallemaggia manuell geprüft).
- Unklare Zuordnungen in den Messorari (Sessa vs. Sessa-Monteggio, Bedano, Manno, Corteglia, Cureggia, Orlino) nicht übernommen.
- Namen: «Parrocchia di » + Annuario-Name (z. B. «Parrocchia di Lugano - Cattedrale S. Lorenzo»).
- Logo: `frontend/public/logos/diocesi-lugano.png` (offizielles Wappen-Logo der Website, 127×250 px; kein SVG gefunden), Farbe #E2001A (Rot des Wappens; Blau #006AB3).
