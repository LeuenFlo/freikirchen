# Bericht ref-ost-b – reformierte Kirchgemeinden TG, SG, AR/AI, GR

Stand der Abrufe: Dezember 2026. Alle Abrufe mit der Kennung `KircheFinden-Prototyp/0.1`, Rohdaten und Skripte im Scratch-Verzeichnis `lk-ref-ost-b/`.

| Verband/Gebiet | Quelle (Link) | Einträge | offizielle Zahl (mit Beleg-Link) | Lage aus Quelle | Kirchen-Unterliste | GD-Zeiten | Bemerkung |
|---|---|---|---|---|---|---|---|
| `ref-tg` Evangelische Landeskirche des Kantons Thurgau | [Kirchgemeinde-Karte](https://www.evang-tg.ch/de/mitwirkung/kirchgemeinden), JSON-Schnittstelle `https://www.evang-tg.ch/de/api/nezzochurchmap` | 59 | 59 Kirchgemeinden (Stand 1.1.2025), [evang-tg.ch/…/kirchgemeinden](https://www.evang-tg.ch/de/mitwirkung/kirchgemeinden); Abgleich mit [RB 187.151](https://www.rechtsbuch.tg.ch/app/de/texts_of_law/187.151) (2018: 63) minus Fusionen = 59 | ja, 59/59 (lat/lon der Kontaktadresse) | 17 (aus den Beschreibungen der Landeskirche) | 1 (Berg) | Adresse = Sekretariat/Pfarramt |
| `ref-sg` Evangelisch-reformierte Kirche des Kantons St. Gallen | [Kirchgemeinden von A–Z](https://www.ref-sg.ch/kirchgemeinden-von-a-z.html), [Karte](https://www.ref-sg.ch/karte-der-kirchgemeinden.html), Adressverzeichnis «Pfarrkalender» (PDF, Stand 12/2025), Websites der Kirchgemeinden | 40 (39 + Eglise française) | «neununddreissig Kirchgemeinden», [ref-sg.ch/Kirchgemeinden.html](https://www.ref-sg.ch/Kirchgemeinden.html); Karte ebenfalls 39 | nein | 17 (von den Websites der Kirchgemeinden) | – | Eglise française zusätzlich (fr) |
| `ref-appenzell` Evangelisch-reformierte Landeskirche beider Appenzell | [ref-arai.ch/kirchgemeinden](https://ref-arai.ch/kirchgemeinden) + Websites der Kirchgemeinden | 17 | 17 laut [Reglement Kirchgemeinden Art. 2](https://ref-arai.ch/wp-content/uploads/2025/12/02.10-Reglement-Kirchgemeinden.pdf) | nein | 1 (Appenzeller Hinterland: 5 Kirchen) | – | Logo als PNG aus offizieller JPG |
| `ref-gr` Evangelisch-reformierte Landeskirche Graubünden | [Gemeinde finden](https://gr-ref.ch/kontakte-service/kontakte/gemeinde-finden/) (alle 303 Ortschaften abgefragt) + [Amtsbericht 2025](https://gr-ref.ch/fileadmin/user_upload/gr-ref/Web/Downloads/Evangelischer_Grosser_Rat/GR-reformiert_Amtsbericht-2025.pdf) + Websites der Kirchgemeinden | 72 | «Anzahl Kirchgemeinden 72» (31.12.2025), Amtsbericht 2025, Kennzahlen + Liste nach Kirchenregionen | nein | 14 (von den Websites) | – | Einzugsgebiet für alle 72 aus der offiziellen Ortssuche |

## Thurgau (`ref-tg.json`)

- Vollständig: 59 = offizielle Zahl. Fusionen seit 2018: Affeltrangen + Braunau + Märwil (2021), Dussnang + Bichelsee (2025), Andwil + Erlen (2025); Alterswilen-Hugelshofen heisst heute Kemmental. Für 2026 keine weitere Fusion gefunden; Hüttwilen/Nussbaumen, Mammern/Wagenhausen, Uesslingen/Warth-Weiningen und Kesswil-Dozwil/Uttwil teilen Adresse bzw. Website, sind aber laut Karte und Websites noch eigene Kirchgemeinden (je eigene Kirchenvorsteherschaft).
- Kirchgemeinde Burg: Kirche und Adresse in Stein am Rhein (SH), Website leitet auf `ref-sh.ch/kg/burg` weiter → `kanton: SH`. **Mögliche Dublette mit der Datei des Schaffhauser Agenten.**
- Persönliche E-Mails (vorname.nachname@…, Privatadressen) aus der Karte weggelassen. Bei Arbon, Felben, Hüttwilen/Nussbaumen und Romanshorn-Salmsach durch die Sekretariatsadresse von der Website ersetzt; bei Amriswil, Berg, Burg, Frauenfeld, Kreuzlingen, Müllheim, Münchwilen-Eschlikon, Roggwil und Sitterdorf-Zihlschlacht ohne E-Mail (die Websites verstecken die Adresse per JavaScript). Mobilnummern (075–079) weggelassen (8 Einträge ohne Telefon).
- Koordinaten aus der Karte = Kontaktadresse, nicht die Kirche (`adresseIstKirche: false`).
- Kirchgemeinden mit Gebiet in anderen Kantonen: Bischofszell-Hauptwil (Niederbüren, Waldkirch SG), Neukirch an der Thur (Niederhelfenschwil, Zuckenriet SG), Sitterdorf-Zihlschlacht (Weiler in SG), Dussnang-Bichelsee (Schönau SG, Seelmatten ZH).
- Keine fremdsprachige reformierte Gemeinde im Thurgau gefunden (französischsprachige Thurgauer gehören zur Eglise française St. Gallen).

## St. Gallen (`ref-sg.json`)

- A–Z-Liste hat 46 Einträge: Mehrfacheinträge Au und Heerbrugg (= Berneck-Au-Heerbrugg), Diepoldsau, Kriessern und Widnau (= Diepoldsau-Widnau-Kriessern), Marbach (= Rebstein-Marbach). Dazu ein veralteter Eintrag «Lütisburg» (= Unteres Toggenburg; die verlinkte Domain `ref-unterestoggenburg.ch` leitet heute auf eine fremde Seite weiter). Ergibt 39 = offizielle Zahl.
- Eglise française de Saint-Gall zusätzlich erfasst (`sprache: fr`, kirchliche Vereinigung, keine Kirchgemeinde; Gottesdienste in St. Mangen St. Gallen, im Kirchgemeindesaal Rorschach und in Rapperswil).
- Adressen: wo die A–Z-Liste keine nennt (Eichberg-Oberriet, Nesslau, Rebstein-Marbach, Sevelen), aus dem Pfarrkalender bzw. von der Website. Abweichungen zwischen A–Z-Liste und Pfarrkalender (Goldach, Oberer Necker, Sargans, Wartau, Walenstadt, Sevelen) zugunsten der aktuellen Website entschieden.
- Ohne E-Mail: Diepoldsau-Widnau-Kriessern, Eichberg-Oberriet, Oberuzwil-Jonschwil, Sevelen (nur persönliche Adressen veröffentlicht).
- Thal-Lutzenberg umfasst Lutzenberg (AR), Wil auch Rickenbach und Wilen (TG).
- Nicht erfasst: «Chiesa Evangelica di lingua italiana» (im Pfarrkalender nur Kontaktperson in Basel, kein Gottesdienstort auffindbar), Evangelische Kirche im Fürstentum Liechtenstein (Patronat der St. Galler Kirche, aber Ausland), Gehörlosengemeinde/Gehörlosenpfarramt (Spezialseelsorge für SG, AR/AI, GL, TG, GR), Spital-, Gefängnis-, Schul- und Hochschulseelsorge.
- Kirchen-Unterliste nur für 17 Kirchgemeinden (Websites mit Seite «Kirchen/Standorte/Liegenschaften»); für die übrigen sind die Kirchen aus OSM zu erwarten.

## Beide Appenzell (`ref-appenzell.json`)

- 17 = offizielle Zahl. Appenzeller Hinterland = Herisau, Schönengrund, Schwellbrunn, Waldstatt (5 Kirchen inkl. Kreuzkapelle als Unterliste).
- Grenzfälle: Lutzenberg (AR) → Thal-Lutzenberg (in `ref-sg`); Eggersriet (SG) → Grub-Eggersriet; Bezirk Oberegg (AI) → Reute-Oberegg (ausser Kapf → Altstätten SG, Gebiet westlich St. Anton → Wald AR).
- Bühler: Sekretariat sitzt in Gais, darum nur PLZ/Ort Bühler ohne Strasse. Stein: Sekretariatstelefon ist jenes in Teufen (gemeinsames Sekretariat). Wald: keine Funktions-E-Mail und nur eine Mobilnummer → ohne E-Mail/Telefon. Ohne E-Mail ausserdem Appenzeller Hinterland, Speicher, Trogen, Urnäsch (Adressen per JavaScript versteckt oder nur persönlich).
- Logo: Die SVG-Dateien der Website sind nur weiss bzw. mit weisser Schrift (für dunklen Hintergrund). Verwendet: offizielle Datei `Logo-Landeskirche-NEU.jpg`, als PNG zugeschnitten (1000×402 px).

## Graubünden (`ref-gr.json`)

- 72 = offizielle Zahl 31.12.2025 (2024: 76). Fusionen 2025: Chur + Haldenstein + Maladers → Chur; Churwalden + Parpan + Malix → Churwalden. Laut Amtsbericht 2025 sonst keine strukturellen Veränderungen; Pastorationsgemeinschaften (8) als `uebergeordnet` angegeben, sonst die Kirchenregion (12).
- Quelle «Gemeinde finden» für alle 303 Ortschaften abgefragt → Einzugsgebiet je Kirchgemeinde. Pigniu und der Eintrag «oberengadin» lieferten einen Serverfehler (Pigniu vermutlich Waltensburg/Vuorz bzw. Ilanz – nicht zugeordnet).
- Die Quelle nennt nur Präsidium und Pfarramt mit Personennamen und teils Privatadressen (manche Pfarrpersonen wohnen ausserhalb, z. B. in Sevelen, Widnau, Sargans). Darum: Adresse/Telefon nur von Website (Sekretariat, «Corporaziun evangelica», Pfarramt) oder Pfarramt innerhalb des Gebiets der Kirchgemeinde; sonst nur PLZ/Ort des Hauptorts (25 Einträge ohne Strasse). Telefon = Festnetz von Pfarramt/Sekretariat. E-Mail nur Funktionsadressen (26 Einträge).
- Websites teils nicht eigene Domains: Bregaglia (Seite in `voceevangelica.ch`), Pany/Luzein und St. Antönien (Seite der politischen Gemeinde Luzein), Furna (Seite der politischen Gemeinde). Langwies und Trimmis/Says nur `http://`.
- Sprache nach Region und Website: it = Bregaglia, Brusio, Poschiavo, Mesolcina/Calanca; rm bzw. rm,de = Engadin, Val Müstair, Surselva-Gemeinden, Schams; de,it,rm = Bivio/Sursès. Bitte als Näherung verstehen.
- Kirchen-Unterliste für 14 Kirchgemeinden (u. a. Oberengadin 15 Kirchen, Valsot, Zernez, Ardez/Ftan/Guarda, Rheinwald, Avers/Ferrera, Chur). Für viele fusionierte Kirchgemeinden (Cadi, Val d'Alvra, Safiental, Ausserdomleschg, Mesolcina/Calanca, Sursès, Luven/Duvin u. a.) nennt die Website keine maschinenlesbare Kirchenliste → nur `einzugsgebiet`; Kirchen kommen aus OSM.
- Nicht erfasst: Gehörlosenseelsorge, Spital-/Gefängnisseelsorge, Tourismus-Angebote.

## Allgemein

- Keine Gottesdienstzeiten erfasst ausser Berg TG (alle anderen Quellen nennen keine regelmässigen Zeiten).
- Logos: `logos/ref-tg.svg`, `logos/ref-sg.svg`, `logos/ref-gr.svg` (offizielle SVG), `logos/ref-appenzell.png`.
