# Bericht kath-basel-b – Bistum Basel: SO, BL, BS, BE, JU, SH, TG

Stand: 5.12.2026. Verband in allen Dateien: `"bistum-basel"` (das Verbandsobjekt kommt von kath-basel-a).

Grundlage aller Dateien ist das Pfarreiverzeichnis des Bistums mit Name, Pfarramt-Adresse, Telefon, E-Mail und Website,
<https://www.bistum-basel.ch/ueber-uns/struktur/pfarreien-1>. Die Zuordnung zu den Pastoralräumen (`uebergeordnet`) stammt aus
den Pastoralraum-Seiten unter `/ueber-uns/struktur/pfarreien/<kanton>/<pr>`. Pro Kanton habe ich das gegen die kantonale
Kirche bzw. die Pastoralraum-Websites abgeglichen.

| Verband/Gebiet | Quelle (Link) | Einträge | offizielle Zahl (mit Beleg-Link) | Lage aus Quelle | Kirchen-Unterliste | GD-Zeiten | Bemerkung |
|---|---|---|---|---|---|---|---|
| Bistum Basel – Kanton Solothurn (`kath-basel-so.json`) | [Bistum Pfarreien](https://www.bistum-basel.ch/ueber-uns/struktur/pfarreien-1), [Pastoralräume SO](https://www.bistum-basel.ch/ueber-uns/struktur/pfarreien/solothurn) | 81 Pfarreien + 1 Gottesdienstort (Kloster Mariastein) | 81 Pfarreien laut Bistum. Die Synode SO führt 72 Kirchgemeinden ([Verzeichnis](https://www.synode-so.ch/verzeichnis-kirchgemeinden.html)); die Differenz ist unten erklärt | nein | bei 8 Einträgen, nur Name + Ort | nur Mariastein | Dornach, Gempen und Hochwald gehören zum PR BL 01 Birstal, Kleinlützel zum PR BL 04; Kienberg ist keinem PR des Bistums zugeordnet |
| Bistum Basel – Basel-Landschaft (`kath-basel-bl.json`) | Bistum (wie oben), [kathbl.ch Pfarreien](https://www.kathbl.ch/pfarreien/) | 33 | 33 Pfarreien ([kathbl.ch](https://www.kathbl.ch/pfarreien/)), deckungsgleich | nein (die Koordinaten von kathbl.ch zeigen nur auf die Sekretariate) | – | – | Namen nach kathbl.ch (z. B. «Binningen-Bottmingen», «Therwil/Biel-Benken», «Roggenburg-Ederswiler»); Burg im Leimental gehört zum PR SO 05 |
| Bistum Basel – Basel-Stadt (`kath-basel-bs.json`) | Bistum, [rkk-bs.ch Pastoralraum](https://www.rkk-bs.ch/pastoralraum) | 8 | 8 Pfarreien (rkk-bs.ch, deckungsgleich) | nein | – | – | enthält Sacré-Cœur (fr) und die Parrocchia San Pio X (it, Personalpfarrei; siehe Lücken) |
| Bistum Basel – Kanton Bern inkl. Berner Jura (`kath-basel-be.json`) | Bistum, [kathbern.ch Pfarreien](https://www.kathbern.ch/ueber-uns/pfarreien-organisationen), [Kirchgemeinden](https://www.kathbern.ch/ueber-uns/kirchgemeinden), Religionslandkarte BE (Repo), [jurapastoral.ch](https://www.jurapastoral.ch/pierre-pertuis-tavannes-st-imier/) | 39 | 39 Pfarreien laut Bistum, deckungsgleich mit kathbern.ch (dort 33 Kirchgemeinden inkl. Gesamtkirchgemeinde) | lat/lon nur in den Kirchen-Unterlisten (aus der Religionslandkarte) | ja, 55 Orte; die meisten mit lat/lon aus der Religionslandkarte, die im Berner Jura von jurapastoral.ch | – | Berner Jura: Malleray-Bévilard, St-Imier, Tavannes, Tramelan (fr). Biel und Bern führen deutsch- und französischsprachige Pfarreien je einzeln |
| Bistum Basel – Kanton Jura inkl. Moutier (`kath-basel-ju.json`) | Bistum, [jurapastoral.ch](https://www.jurapastoral.ch/) Paroisses, Geodaten RCJU «CEC_17_23 Paroisse et lieu de culte» (Export 29.11.2026) | 19 | 19 Paroisses (Bistum und kantonale Geodaten P01–P19 stimmen überein) | ja: bei Pfarreien mit nur einer Kirche ist die Hauptadresse die Kirche (mit lat/lon); sonst ist sie das Sekretariat | ja: 66 Églises mit lat/lon aus LV95, dazu Chapelle du Vorbourg und Carmel Develier | – | Namen, Websites und Einzugsgebiete nach jurapastoral.ch; Moutier liegt seit 1.1.2026 in JU |
| Bistum Basel – Schaffhausen (`kath-basel-sh.json`) | Bistum, [kathschaffhausen.ch Pfarreien](https://www.kathschaffhausen.ch/de/bistum-pastoralraeume-pfarreien/pfarreien-und-pastoralraeume-im-kanton-schaffhausen), [Gotteshäuser](https://www.kathschaffhausen.ch/de/bistum-pastoralraeume-pfarreien/katholische-gotteshaeuser-im-kanton-schaffhausen) | 8 | 8 Pfarreien in 6 Kirchgemeinden (kathschaffhausen.ch) | nein | Hallau, Ramsen, Stein am Rhein (nur Name + Ort) | – | Ramsen und Stein am Rhein liegen im PR TG 11 «Am See und Rhy»; laut kathschaffhausen.ch ist ihr Wechsel nach Schaffhausen-Reiat geplant |
| Bistum Basel – Thurgau (`kath-basel-tg.json`) | Bistum, [kath-tg.ch](https://www.kath-tg.ch/de/landeskirche/rechtssammlung/kirchgemeinden), Websites der Pastoralräume | 46 Pfarreien + 2 Gottesdienstorte (Kloster Fischingen, Insel Werd) | 46 Pfarreien laut Bistum. Das Statistische Jahrbuch TG nennt 38 kath. Kirchgemeinden ([2022](https://www.tg.ch/public/upload/assets/135813/2022_Statistisches%20Jahrbuch.pdf?fp=1)); der Unterschied kommt von den Kirchgemeinden mit mehreren Pfarreien | nein | bei Tobel, Frauenfeld, Basadingen, Diessenhofen, Eschenz u. a. (Name + Ort) | Fischingen (So 10:30) | Frauenfeld St. Anna ist seit 2012 eine Grosspfarrei (mit Gachnang, Uesslingen, Hüttwilen, Herdern, Warth), deshalb nur 1 Eintrag; Rickenbach b. Wil wird von der Kath. Kirchgemeinde Wil (SG) betreut |

## Vollständigkeit und Differenzen

- **SO:** 81 Pfarreien gegenüber 72 Kirchgemeinden. Mehrere Pfarreien bilden zusammen eine Kirchgemeinde:
  - Wasseramt West-Bucheggberg: Biberist, Gerlafingen, Kriegstetten, Lohn-Ammannsegg (4 Pfarreien, 1 Kirchgemeinde)
  - Olten (2), Solothurn (2), Trimbach-Wisen (2), Gretzenbach-Däniken (2)
  - Langendorf und Lommiswil erscheinen im Synode-Verzeichnis nicht als eigene Kirchgemeinden
  - Ergibt 72 + 9 = 81.

  Alle 72 Kirchgemeinden der Synode haben mindestens eine Pfarrei in der Datei. Kienberg (SO) ist im Bistum keinem SO-Pastoralraum zugeordnet; seine Website ist die des Oberen Fricktals (AG). Deshalb fehlt dort `uebergeordnet`.
- **SO 04 und SO 09** sind beim Bistum nur in Klammern aufgeführt (kein errichteter Pastoralraum). Deshalb bekommt Wangen b. O. kein `uebergeordnet`. Gunzgen, Hägendorf und Kappel haben `uebergeordnet` = «Seelsorgeverband Untergäu» (kath-untergaeu.ch).
- **BL 04b Röschenz** und **BS 04b Sacré-Cœur** stehen beim Bistum ausserhalb der Pastoralräume. Röschenz hat darum kein `uebergeordnet`. Sacré-Cœur führt rkk-bs.ch im Pastoralraum Basel-Stadt, deshalb dort «Pastoralraum Basel-Stadt».
- **BS:** Die Fusionen 2004–2009 (St. Clara mit St. Christophorus, St. Joseph und St. Michael) sind berücksichtigt; St. Clara erscheint als eine Pfarrei.
- **TG:** Bei kath-tg.ch gibt es keine maschinenlesbare Pfarreiliste. Die Navigation dort zeigt 25 Einheiten (Pastoralräume/Pfarreien). Die Bistumsliste mit 46 Pfarreien ist vollständig zu den 10 Pastoralräumen zugeordnet; nur Rickenbach fehlt dort (siehe oben). Geprüft:
  - Frauenfeld: Grosspfarrei, bestätigt auf der eigenen Website
  - Fischingen (Au, Bichelsee, Dussnang, Fischingen) und Sirnach (Eschlikon, Münchwilen) sind Sammelpfarreien
- **BE:** stimmt mit kathbern.ch überein.
  - Biel: «Pfarreien Biel» umfasst St. Maria, Bruder Klaus und den Standort Christ-König. Christ-König ist keine eigene Pfarrei mehr und ist keiner der beiden Pfarreien zugeordnet (der Religionslandkarte-Punkt bleibt deshalb ungenutzt).
  - Belp (Heiliggeist) ist als Standort der Pfarrei St. Michael Wabern erfasst, laut kathbern.ch.
- **JU:** 19 = 19 (Bistum, kantonale Geodaten, jurapastoral.ch).

## Adressen, Lage, Kontakte

- Die Hauptadresse ist das Pfarramt laut Bistum (`adresseIstKirche: false`). Ausnahmen sind JU-Pfarreien mit nur einer Kirche und Tobel; dort ist es die Kirche (`true`).
- **Geteilte Sekretariate:** Ein Sekretariat liegt oft in einem anderen Dorf als die Pfarrei, z. B. teilen sich die 10 Pfarreien von Nollen-Lauchetal-Thur ein Sekretariat in Bettwiesen. Damit die Pfarrei nicht im falschen Dorf auf der Karte landet, habe ich die Adresse durch den Ort der Pfarrei ersetzt:
  - Wo die Pastoralraum-Website eine «Anschrift» nennt, steht diese (7 NLT-Pfarreien).
  - Sonst steht nur `ort` = Dorf der Pfarrkirche, ohne Strasse und PLZ. Betrifft SO 13, BL 10, SH 2 und TG 13 Einträge; Telefon und E-Mail des Sekretariats bleiben.

  Das sollte bei der Geokodierung bekannt sein: die Lage ist dann nur der Ortsmittelpunkt.
- **Koordinaten des Bistums nicht übernommen:** Die «Bistumskarte»-Links (FOCUS-Koordinaten) liegen meist 300–2000 m neben der Kirche, wohl Gebietsschwerpunkte.
- **JU-Koordinaten:** aus LV95 umgerechnet; Abgleich mit OSM, Median 17 m, alle unter 60 m.
- **Gleicher Ort, gleiches Sekretariat:** Olten, Solothurn, Allschwil, Kreuzlingen, Basel Allerheiligen/St. Marien teilen das Sekretariat im selben Ort. Dort sind die Adressen unverändert; die Kirchenadressen habe ich nicht ergänzt.

## Datenschutz, bewusst Weggelassenes

- **Persönliche E-Mails entfernt:** fam.christ@…, regulaprobst@…, markus.degen@…, sabine.leutenegger@…. Die persönlichen Adressen und Mobilnummern aus den JU-Geodaten habe ich nicht übernommen (dort nur Kirchen genutzt).
- **Mobilnummern** (075–079) weggelassen; dadurch fehlt das Telefon bei 5 SO-Pfarreien. Fax-Nummern weggelassen.
- **Nicht erfasst:**
  - Missionen (macht ein anderer Agent)
  - Spital-, Gefängnis- und Fachseelsorge
  - Ordensgemeinschaften ohne nachgewiesenen regelmässigen öffentlichen Gottesdienst: Solothurner Frauenklöster, Bernrain, Eppishausen, Le Noirmont (ICRSP), Kapuziner Delémont
- **Gottesdienstorte:**
  - Mariastein und Fischingen: belegt mit Zeiten
  - Insel Werd: wöchentlicher Wallfahrtsgottesdienst am Mittwochmorgen, ohne genaue Zeit
  - Vorbourg und Carmel Develier stehen als Kirchen der Pfarreien Delémont bzw. Bassecourt
- **Gottesdienstzeiten der Pfarreien** nicht erfasst: Sie wechseln in den Pastoralräumen wöchentlich, die Quellen nennen keine festen Zeiten.

## Mögliche Überschneidungen mit anderen Agenten

- **Parrocchia San Pio X Basel:** Personalpfarrei, it. Das Missionen-Verzeichnis könnte sie auch als Mission führen.
- **Rickenbach b. Wil:** gehört zum Bistum Basel, wird aber von der Kirchgemeinde Wil (Bistum St. Gallen) betreut. Bitte beim St.-Galler Agenten auf Doppelung prüfen.
- **Kienberg (SO):** wird vom Oberen Fricktal (AG) betreut. Bitte bei kath-basel-a auf Doppelung prüfen.

## Lizenzen

- **Geodaten RCJU:** frei zugänglich. Vermerk laut Nutzungsbedingungen (Conditions d'utilisation des géodonnées, 1.7.2019, Ziff. 4–5): «© Géodonnées de la République et Canton du Jura». Weitergabe nur zusammen mit den Nutzungsbedingungen. Die Koordinaten der JU-Kirchen und der Kapelle Vorbourg / des Carmel stammen daraus.
- **Religionslandkarte Kanton Bern** (Amt für Geoinformation, opendata.swiss): Quellenvermerk nötig. Die Kirchen-Unterlisten mit lat/lon in `kath-basel-be.json` stammen daraus.
