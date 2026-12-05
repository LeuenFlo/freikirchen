# Bericht kath-stgallen (Bistum St. Gallen, Territorialabtei Einsiedeln, Christkatholische Kirche)

Stand: 5. Dezember 2026

| Verband/Gebiet | Quelle (Link) | Einträge | offizielle Zahl (mit Beleg-Link) | Lage aus Quelle | Kirchen-Unterliste | GD-Zeiten | Bemerkung |
|---|---|---|---|---|---|---|---|
| Bistum St. Gallen (SG, AR, AI) – `kath-stgallen.json` | Geodaten Kanton SG «Pfarreien (WFS)» ([opendata.swiss](https://opendata.swiss/de/dataset/pfarreien-wfs), [WFS](https://services.geo.sg.ch/wss/service/SG00089_WFS/guest?request=GetCapabilities&service=WFS)), [Dekanatsliste](https://www.bistum-stgallen.ch/bistum/se-/-pfarreien-/-dekanate/), [Linkliste](https://www.bistum-stgallen.ch/links/), dazu die Websites der 31 Seelsorgeeinheiten/Pfarreien | 153 (141 Pfarreien + 12 Gottesdienstorte) | 142 Pfarreien in 31 Seelsorgeeinheiten (WFS, Mutationen bis 26.08.2026, und Dekanatsliste [bistum-stgallen.ch](https://www.bistum-stgallen.ch/bistum/se-/-pfarreien-/-dekanate/)); der Einleitungssatz derselben Seite nennt noch veraltet «33 SE mit 143 Pfarreien» | nein (WFS liefert nur Pfarreigebiete als Polygone, keine Punkte) | 77 von 141 Pfarreien, 106 Kirchen; alle 12 Gottesdienstorte | Pfarreien 0, Gottesdienstorte 3 | 141 = 142 − Rickenbach TG (gehört zum Bistum Basel, steht in kath-basel-tg.json). 139 Pfarreien mit Strasse, 19 davon Kirchenadresse; 135 mit E-Mail, 136 mit Telefon |
| Territorialabtei Einsiedeln – `kath-einsiedeln.json` | [kloster-einsiedeln.ch](https://www.kloster-einsiedeln.ch/gottesdienst/gottesdienstordunung/eucharistiefeiern), [kloster-fahr.ch](https://www.kloster-fahr.ch/feiern-fuehrungen/feiern), [Kloster-ABC](https://www.kloster-einsiedeln.ch/information/allgemein/kloster-abc) | 2 Gottesdienstorte | keine Pfarreien; Gebiet = Kloster (ca. 1 km², 40 Katholiken laut Annuario Pontificio 2024, als Hinweis über [catholic-hierarchy.org](https://www.catholic-hierarchy.org/diocese/dmaei.html)) | nein | 2 von 2 (3 Kirchen) | 2 von 2 | Pfarrei Einsiedeln samt Vierteln gehört zum Bistum Chur (steht in kath-chur-sz.json) |
| Christkatholische Kirche der Schweiz – `christkath.json` | [Kirchgemeindeliste](https://christkatholisch.ch/kirchgemeinde/), [Adressen-PDF des Bistums](https://christkatholisch.ch/wp-content/uploads/christkatholische-kirche-der-schweiz-adressen-sekretariate-kirchen-2.pdf), [Zuständigkeits-PDF](https://christkatholisch.ch/wp-content/uploads/gemeinden-christkatholische-gemeinden.pdf), Websites der Kirchgemeinden | 33 | 29 Kirchgemeinden laut [Protokoll der 158. Nationalsynode 2025](https://christkatholisch.ch/wp-content/uploads/prot-nat-syn-158-bern-ohne-vzg-1.pdf); seit 1.1.2026 25 (5 Fricktaler Kirchgemeinden zur Kirchgemeinde Fricktal fusioniert) | nein | 33 von 33, 47 Kirchen/Gottesdienstorte | 20 von 33 | 33 = 25 Kirchgemeinden, davon Zürich in 3 Sprengel und Fricktal in 5 Gemeindegebiete aufgeteilt (uebergeordnet), plus Burgdorf (Gottesdienstort Bern) und Diaspora Tessin |

## Bistum St. Gallen

**Vorgehen und Abgleich**
- Die Pfarreiliste samt Zuordnung zu Seelsorgeeinheit und Dekanat kommt aus dem WFS-Layer `SG00089:Pfarreien` (142 Pfarreien, 31 SE, 8 Dekanate). Die Dekanatsliste auf bistum-stgallen.ch zählt Pfarrei für Pfarrei dieselben 142 Pfarreien und 31 SE. Dass die Einleitung derselben Seite «33 SE / 143 Pfarreien» nennt, ist ein veralteter Satz.
- Adressen, Websites, E-Mail und Telefon stammen von den Websites der Seelsorgeeinheiten und Pfarreien (Linkliste des Bistums). Jeder Eintrag hat seine `quelleUrl`.
- Eine Pfarrei fehlt bewusst: **Rickenbach bei Wil (TG)**. Laut dem überlagernden Hinweis im WFS gehört sie kirchenrechtlich weiterhin zum Bistum Basel und wird nur von der Pfarrei Wil pastoral betreut (KG-Fusion 2015). Sie steht schon als «Pfarrei Rickenbach, St. Verena» in kath-basel-tg.json. Den Seelsorgebereich Wilen (TG) auf kathwil.ch habe ich ebenfalls dort belassen.

**Fusionen und Strukturen (Stand 2026)**
- SE **St. Gallen-Gaiserwald** (WFS-Mutation 26.08.2026): eine einzige SE mit 13 Pfarreien (Stadt St. Gallen sowie Abtwil-St. Josefen und Engelburg). Sie ersetzt die früheren Stadt-SE Zentrum, Ost und West-Gaiserwald, deren Namen auf kathsg.ch noch als «News aus …» vorkommen.
- SE Alte Konstanzerstrasse: Für Häggenschwil, Muolen und Wittenbach ist eine KG-Fusion in Vorbereitung (WFS). Die drei Pfarreien bleiben bestehen.
- Die frühere Pfarrei **Bollingen** ist in die Pfarrei Jona integriert und steht dort als Kirche.
- **Schänis und Maseltrangen** treten auf kath-gaster.ch gemeinsam als «Pfarrei Schänis-Maseltrangen» auf, das Bistum führt sie aber als zwei Pfarreien. Sie sind deshalb als zwei Einträge mit gemeinsamem Sekretariat erfasst. Dasselbe gilt für **Gossau Andreas und Paulus** (gemeinsames Pfarramt) und für **Mols, Murg und Quarten** (ein Pfarramt in Murg).
- Die KG Neu St. Johann-Stein ist fusioniert (WFS 2026), die Pfarreien Neu St. Johann und Stein bleiben getrennt. Ebenso fallen die Pfarreigrenzen bei mehreren KG-Fusionen nicht mit den Kirchgemeinden zusammen: Region Rorschach, Alttoggenburg, Obersee, Region Flawil-Degersheim und Wil.
- Zentrale Sekretariate der SE (alle Pfarreien tragen deren Adresse, `adresseIstKirche: false`): Blattenberg (Oberriet), Eschenbach, Mittleres Fürstenland (Zuzwil), Oberbüren-Niederbüren-Niederwil (Niederbüren), Neutoggenburg (Wattwil), Oberes Toggenburg (Neu St. Johann), Bad Ragaz-Taminatal (Valens und Vättis über Pfäfers), Werdenberg (Sevelen und Wartau über Buchs), Obersee (Ernetschwil und Rieden über Gommiswald).

**Unsicherheiten und Quellenprobleme**
- **Obersee**: Auf kath-obersee.ch stehen die Kontakte nur in einem JavaScript-Personalverzeichnis, das ein Drittanbieter mit API-Schlüssel ausliefert. Das habe ich nicht abgefragt. Die Pfarramtsadressen stammen stattdessen aus dem offiziellen Pfarreiforum Obersee 5/2026 (PDF auf kath-obersee.ch).
- **Neutoggenburg**: Die Website nennt keine Postadresse. Die Adresse Grüenauweg 8, Wattwil stammt von bistum-stgallen.ch (Seite Pfarreisekretariate).
- **Hinterforst-Eichberg**: Ein eigenes Sekretariat ist nicht genannt. Erfasst ist das Sekretariat Altstätten, weil kath-altstaetten.ch beide Pfarreien betreut.
- **Marbach**: Die Adresse Hintergasse 8 ist die Pfarramtsadresse aus der Kontaktliste von kath-altstaetten.ch. Die Pfarreiwebsite selbst nennt nur den Ort.
- **Sennwald**: Der mailto-Link lautet pfarrbuero@kath-sennwald.ch, der angezeigte Text kathsennwald.ch. Übernommen ist der Link.
- **Wartau** (Bistum: «Azmoos-Wartau»), **Gams**, **Goldach**, **Untereggen**, **Marbach** und **Weisstannen**: keine Büro-E-Mail.
- **Weisstannen**, **Brülisau**, **Gonten**, **Schwende** und **Urnäsch-Hundwil**: kein Telefon, weil die Quelle nur Mobilnummern oder private Nummern von Einzelpersonen nennt.
- Der Gottesdienstort «Wienacht-Tobel» im GD-Plan der SE Buechberg ist keiner Pfarrei sicher zuzuordnen (laut WFS wurde der Dorfteil von der KG Thal abgetrennt). Er ist deshalb nicht erfasst.

**Kirchen-Unterliste und GD-Zeiten**
- Kirchen sind nur aufgenommen, wo die Quelle sie nennt, meist mit Name und Ort. Strassen gibt die Quelle selten an (St. Gallen-Gaiserwald, Uzwil, Amden, Weesen, Walzenhausen). Kapellen ohne regelmässigen Gottesdienst sind weitgehend weggelassen. 64 Pfarreien haben keine Kirchenliste, weil die SE-Website nur das Sekretariat nennt (z. B. Buechberg, Steinerburg, Neutoggenburg, Oberes Toggenburg, Eschenbach, Obersee, Gossau-Land).
- Die Pfarreiwebsites zeigen nur Kalender mit Einzelterminen, keine festen Gottesdienstzeiten. Deshalb hat kein Pfarrei-Eintrag ein `gottesdienste`-Feld.

**Klöster und Wallfahrtsorte**
- **Aufgenommen** als `gottesdienstort`, jeweils mit öffentlichen Gottesdiensten auf der eigenen Website belegt:
  - Klöster: Abtei St. Otmarsberg Uznach, Kapuzinerklöster Mels, Rapperswil und Wil, Notkersegg, St. Katharina Wil, Leiden Christi Jakobsbad (AI), Magdenau, Mariazell Wurmsbach
  - Wallfahrtsorte: St. Iddaburg, Maria Bildstein, Maria Dreibrunnen
- **Anders zugeordnet**:
  - Kloster Grimmenstein steht als Hauptkirche der Pfarrei Walzenhausen (tägliche Eucharistie mit den Schwestern).
  - Die Wallfahrtskirche Heiligkreuz (St. Gallen) steht als zweite Kirche der Pfarrei St. Gallen-Heiligkreuz.
- **Nicht aufgenommen**, weil auf der offiziellen Seite keine regelmässigen öffentlichen Gottesdienste belegt waren oder ich sie nicht geprüft habe:
  - Klöster: Wonnenstein, Maria Zuflucht Weesen, St. Gallenberg/Glattburg, Berg Sion, Maria Hilf Altstätten, St. Scholastika Tübach, Kloster Maria der Engel Appenzell (nicht auf der Bistumsliste)
  - Männergemeinschaften: Missionshaus Untere Waid, Steyler Marienburg Thal, Pallottiner Friedberg Gossau, Schönstatt-Patres St. Gallen
  - Schönstätter Marienschwestern Quarten und Weesen
- **Bewusst weggelassen**: anderssprachige Missionen (anderer Agent), Spital- und Spezialseelsorge, Fachstellen, Kirchgemeinden und Zweckverbände als Verwaltungseinheiten.

**Datenschutz**: Keine Personennamen. Nicht übernommen sind persönliche E-Mails (z. B. Halden, Goldach/Untereggen, Rapperswil-Jona), Mobilnummern und die Privatadresse der Mesmerin in Weisstannen.

**Logo**: [logo_bistum_stgallen_violett.svg](https://www.bistum-stgallen.ch/fileadmin/templates/img/logo_bistum_stgallen_violett.svg) → `frontend/public/logos/bistum-stgallen.svg`; geprüft, kein Script. Farbe #9B1889.

## Territorialabtei Einsiedeln

- Die Territorialabtei ist eine abbatia nullius und direkt dem Papst unterstellt. Ihr Gebiet umfasst heute nur das Kloster. Laut Annuario Pontificio 2024 (Hinweis über catholic-hierarchy.org) sind das ca. 1 km² und 40 Katholiken, also die Mönche, ohne eigene Pfarreien. Das Benediktinerinnenkloster Fahr gehört als Doppelkloster unter den Abt von Einsiedeln.
- Erfasst sind 2 Gottesdienstorte:
  - Klosterkirche mit Gnadenkapelle Einsiedeln: So 08:00, 09:30, 11:00, 17:30; Mo–Sa 06:15, 09:30, 11:15, 17:30
  - Klosterkirche Fahr (Kanton AG, Enklave): So 09:30, Di 08:00
- Die **Pfarrei Einsiedeln** (Maria Himmelfahrt) mit den Filialen Bennau, Egg, Euthal, Gross, Trachslau und Willerzell gehört zum Bistum Chur und steht in kath-chur-sz.json. Die Klosterkirche kann dort als Pfarrkirche nochmals am selben Ort vorkommen. Das ist kein Fehler, sondern eine andere organisatorische Einheit.
- Die Klosterwebsite nennt für Einsiedeln keine Strassenadresse, deshalb sind nur PLZ und Ort erfasst. Nicht aufgenommen: Propstei St. Gerold (Vorarlberg, Österreich).
- **Logo**: [logo_kloster_einsiedeln_web.svg](https://www.kloster-einsiedeln.ch/typo3conf/ext/tw_website/Resources/Public/Images/logo_kloster_einsiedeln_web.svg) → `frontend/public/logos/abtei-einsiedeln.svg`, einfarbig schwarz (#020203); geprüft, kein Script.

## Christkatholische Kirche der Schweiz

- **Offizielle Zahl**: 29 Kirchgemeinden laut Nationalsynode 2025. Seit 1.1.2026 sind die 5 Fricktaler Kirchgemeinden zur Kirchgemeinde Fricktal fusioniert, das ergibt **25**.
- **Erfasst**: 33 Einträge. Zürich ist in die 3 Sprengel Augustiner, Christuskirche und Winterthur aufgeteilt, Fricktal in 5 Gemeindegebiete, beide mit `uebergeordnet`. Dazu kommen Burgdorf (Gottesdienstort der Kirchgemeinde Bern) und die Diaspora Tessin (unter dem Patronat der Kirchgemeinde Zürich).
- **Angekündigte Fusionen**, hier noch getrennt: Allschwil-Schönenbuch und Birsigtal per 1.1.2027; Aarau und Baden-Brugg-Wettingen per 1.1.2028 («Aarau-Baden»). Ältere Zahlen (33 Kirchgemeinden laut HLS 2000 und Wikipedia 2018) sind durch die Fusionen überholt.
- **Kirchenliste**: 47 Kirchen und Gottesdienstorte, inkl. regelmässig genutzter Gastkirchen. Weggelassen sind nur ein- bis zweimal jährlich genutzte Diasporaorte (St. Gallen: Gerlikon, Biessenhofen, Glarus/Betschwanden) und Losone (nur auf Anfrage).
- **Einzugsgebiete** stammen aus dem Bistums-PDF «Zu welcher Kirchgemeinde gehört meine Wohngemeinde?». Die 3 Genfer Paroisses haben keines, weil das PDF den ganzen Kanton zuordnet.
- **Adressen**: Baselland hat keine eigene Kirche, erfasst ist die Klosterkirche Dornach (SO). Bei Obermumpf-Wallbach steht das Sekretariat, weil die Kirchadresse keine Strasse hat.
- **Sprachen**: 26 de, 6 fr, 1 it.
- **Logo**: einfarbiges Signet (Kreuz über Fisch), aus dem Inline-SVG im Seitenkopf von christkatholisch.ch übernommen und schwarz gesetzt → `frontend/public/logos/christkath.svg`; kein Script. `farbe` = Leitfarbe der Website #00A6A4.
