# Herkunft der Daten im Freikirchen-Verzeichnis

Stand: 2026-12-03. Das Verzeichnis umfasst **977 Gemeinden aus 38 Listen**. Aufgenommen ist, wer zu einem der folgenden Kreise gehört:

1. die 19 Mitglieder von [Freikirchen.ch](https://freikirchen.ch/organisation/mitglieder/) (Dachverband Freikirchen und christliche
   Gemeinschaften Schweiz) und sein Beobachter Foursquare Suisse,
2. die Kirchen-Unionen des [Réseau évangélique suisse (RES)](https://evangelique.ch/unions/) in der Romandie,
3. weitere Bewegungen mit mehreren Schweizer Standorten (ICF, Action Biblique, Hillsong, C3, Gospel Center, CCINE),
4. Gemeinden ohne Verband, die Mitglied des RES, einer seiner kantonalen Sektionen oder einer Sektion der
   [Schweizerischen Evangelischen Allianz (SEA)](https://each.ch/unsere-mitglieder/lokale-allianzen/) sind (zwei Sammellisten).

Pro Verband wurde die Standortliste auf der **eigenen Website des Verbands** übernommen; wo sie nur Namen oder Orte nennt, stammen
Adresse und Gottesdienstzeit von der **Website der jeweiligen Gemeinde** (`quelleUrl`). Nicht übernommen: Namen, persönliche
Telefonnummern und E-Mails von Personen (nur Gemeinde-Kontakte). Drittverzeichnisse und Google Maps wurden nicht abgeschrieben.
Einzelheiten zu jeder Liste stehen im Feld `verband.bemerkung` der jeweiligen JSON-Datei.

## Mitglieder von Freikirchen.ch und ICF (erfasst bis 3.12.2026)

| Verband | Quelle (Standortliste) | Gemeinden | Lage aus Quelle | GD-Zeiten | Bemerkung |
|---|---|---:|---|---:|---|
| Viva Kirche | [vivakirche.ch/kirchen](https://www.vivakirche.ch/kirchen/) | 93 | ja (eingebettete Daten) | 86 | vollständig |
| FEG | [feg.ch/besuchen/feg-standorte](https://www.feg.ch/besuchen/feg-standorte) | 91 | ja (Kartenmarker) | 84 | Kinderheim weggelassen |
| SPM | [pfingstmission.ch/…/eine-spm-gemeinde-finden](https://www.pfingstmission.ch/wo-wir-sind/eine-spm-gemeinde-finden/) | 69 | ja, 2 Koordinaten falsch → geokodiert | – | Vandans (AT) weggelassen |
| Adventisten | [termine.adventisten.ch/api/churches](https://adventisten.ch/kontakt/kirchensuche/) + [adventiste.ch](https://www.adventiste.ch/contact/eglises/) | 64 | ja | 59 | Deutschschweiz + Romandie/Tessin |
| GfC | [gfc.ch/unsere-standorte](https://www.gfc.ch/unsere-standorte/) | 61 | ja (Karte) | – | inkl. EpC/CpC |
| EMK | [emk-schweiz.ch/kirchgemeinden](https://emk-schweiz.ch/kirchgemeinden/) | 53 | 49 ja, 4 geokodiert | – | Bregenz (AT) weggelassen |
| Heilsarmee | [heilsarmee.ch/unsere-standorte](https://heilsarmee.ch/unsere-standorte/) | 50 | ja | – | nur «Korps», keine Sozialinstitutionen |
| EGW | [egw.ch/egw/gemeinden](https://www.egw.ch/egw/gemeinden) | 35 | ja (Karte) | – | Quelle ohne Adressen |
| BewegungPlus | [bewegungplus.ch/standorte](https://www.bewegungplus.ch/standorte) | 30 | ja (Karte) | – | |
| VFMG | [vfmg.ch/unsere-gemeinden](https://www.vfmg.ch/unsere-gemeinden/) | 29 | geokodiert | 29 | Detailseiten je Gemeinde; französische Liste (Union des Assemblées Missionnaires) ist deckungsgleich |
| ICF | Standortseiten icf.church/‹ort› | 26 | geokodiert, 1 nur Ort | 14 | am 3.12.2026 überarbeitet: Zürcher Oberland neu, 10 Adressen korrigiert; nicht gegen die Standortsuche geprüft (lädt per Suchdienst) |
| Vineyard | [vineyard-dach.net/…/unsere-vineyards](https://www.vineyard-dach.net/entdecke-uns/unsere-vineyards/) | 21 | geokodiert, 8 nur Ort | – | Adressen teils per Websuche |
| Mennoniten | [menno.ch/…/les-communautes](https://www.menno.ch/a-propos/les-communautes/) | 18 | geokodiert | – | PLZ ergänzt (nicht in der Quelle) |
| ETG | [etg.church/wir-alt/gemeinden](https://www.etg.church/wir-alt/gemeinden/) | 17 | ja (Karte) | – | Seite heisst «wir-alt» – evtl. veraltet |
| FCGS | [fcgs-ecls.ch/gemeinden](https://fcgs-ecls.ch/gemeinden) | 16 | geokodiert | – | Adressen von Gemeinde-Websites/Websuche |
| Baptisten | [baptisten.ch/gemeinden](https://baptisten.ch/gemeinden/) | 12 | geokodiert | – | Deutschschweiz |
| G-Movement | [g-movement.com/about](https://www.g-movement.com/about) | 12 | geokodiert, 8 nur Ort | – | Netzwerk; Adressen nur teilweise |
| BEG | [beg-newlife.ch/mitglieder-copy](https://beg-newlife.ch/mitglieder-copy/) | 5 | geokodiert | – | Beratungsfirma weggelassen |
| FCELT | [fcelt.ch/membri](https://www.fcelt.ch/membri/) | 2 | geokodiert | – | kantonaler Verband (Tessin): 14 Mitglieder, 12 stehen bei ihrem Verband |
| GvC | [gvc.ch/Standorte](https://www.gvc.ch/Standorte) | 2 | nur Ort | – | 3. Standort ohne Ort/Adresse |

## Romandie: Unionen des Réseau évangélique suisse (erfasst am 3.12.2026)

| Verband | Quelle (Standortliste) | Gemeinden | Lage aus Quelle | GD-Zeiten | Bemerkung |
|---|---|---:|---|---:|---|
| FREE – Fédération romande d'Églises évangéliques | [lafree.ch/liste-eglises](https://lafree.ch/liste-eglises/) | 50 | 46 ja (Kartenmarker), 4 geokodiert | 42 | Liste nennt 52; Climbing Church (kein fester Ort) und Le Tag (keine Adresse) weggelassen; Zeiten von den Gemeinde-Websites |
| UEER – Églises Évangéliques de Réveil | [ueer.ch/nos-eglises](https://ueer.ch/nos-eglises/) | 19 | geokodiert | 18 | inkl. Tessin (Locarno, Lugano); Campus Thoiry (F) weggelassen; Zeiten gegen Gemeinde-Websites geprüft |
| Mouvement Plus (ehem. EEAR) | [mouvementplus.ch](https://mouvementplus.ch/#networks) | 17 | 2 ja, sonst geokodiert, 1 nur Ort | 14 | Quelle nennt nur Orte; 10 Orte ohne auffindbare Gemeinde weggelassen |
| EELG – Église évangélique libre de Genève | [portail.egliselibre.ch](https://portail.egliselibre.ch/) | 7 | geokodiert | 5 | alle 7 Paroisses; Adressen von deren Websites |
| FECPE – Plein Évangile | [fecpe.ch/eglises](https://www.fecpe.ch/eglises) | 6 | geokodiert, 1 nur Ort | 2 | Werk und Einzelpersonen weggelassen |
| AEEBLF – Baptistes romands | [associationbaptiste.org/eglises](https://associationbaptiste.org/eglises) | 5 | ja (eingebettete Daten) | 4 | nur die 5 Schweizer von 78 Gemeinden |
| AVEE – Association vaudoise | [avee.ch](http://www.avee.ch/wp/?page_id=11) | 3 | geokodiert | 2 | kantonaler Verband; C3 Lausanne steht bei C3; «Eglise LIFE» nicht mehr belegbar |
| Alliance Grâce et Vérité | [assemblee-chretienne-lasource.ch](https://www.assemblee-chretienne-lasource.ch/1003-horaires) | 2 | geokodiert | 2 | eine Gemeinde mit zwei Gottesdienstorten |
| Églises Horizon | [eglisehorizon.ch](https://www.eglisehorizon.ch/venir-nous-visiter) | 2 | geokodiert | – | Gottesdienst nur jedes zweite Wochenende |
| Églises SOS | [sosbienne.ch](https://www.sosbienne.ch/) | 2 | 1 ja, 1 geokodiert | 2 | Ausland weggelassen |

Schon vorher erfasste RES-Unionen: Armée du Salut (Heilsarmee), Conférence Mennonite, Église Viva, Union des Assemblées Missionnaires (VFMG).
Nicht erfasst: Mouvement de discipulat **@home** – ein Netz von Hausgemeinden ohne öffentlichen Gottesdienstort.

## Weitere Bewegungen (erfasst am 3.12.2026)

| Verband | Quelle (Standortliste) | Gemeinden | Lage aus Quelle | GD-Zeiten | Bemerkung |
|---|---|---:|---|---:|---|
| Action Biblique | [actionbiblique.ch/fr/nos-eglises](https://actionbiblique.ch/fr/nos-eglises/) | 16 | geokodiert | 11 | Romandie und Deutschschweiz; Lager- und Ferienorte weggelassen |
| CCINE – Chiese Cristiane Italiane | [ccine.org/it/chiese](https://ccine.org/it/chiese/) | 11 | geokodiert | 10 | Quelle ohne Gemeindenamen und PLZ; Schaffhausen (Treffen in Häusern) weggelassen |
| Foursquare Suisse | [foursquare-suisse.ch](https://www.foursquare-suisse.ch/#gemeinden) | 11 | geokodiert, 3 nur Ort | – | Beobachter bei Freikirchen.ch; 3 Hausgemeinden nur mit Ort |
| Gospel Center (Gospel Wave) | [gospel-center.org](https://gospel-center.org/) | 4 | geokodiert | 3 | 6 weitere Standorte sind FREE-Mitglied und stehen dort |
| C3 Church | Websites der Gemeinden ([c3zurich.ch](https://c3zurich.ch/sunday-services/)) | 3 | geokodiert | 3 | weltweite Standortsuche nicht auslesbar – evtl. unvollständig |
| Hillsong | [hillsong.com/switzerland](https://hillsong.com/switzerland/) | 3 | geokodiert | 2 | Zürich, Genève, Lausanne |

## Sammellisten: Gemeinden ohne erfassten Verband (erfasst am 3.12.2026)

| Liste | Quelle | Gemeinden | GD-Zeiten | Bemerkung |
|---|---|---:|---:|---|
| RES | [evangelique.ch/eglises](https://evangelique.ch/eglises/) (185 Kirchen) und die Mitgliederlisten der Sektionen [REG](https://www.evangelique-geneve.ch/eglises-membres) (39), [FEV](https://fev.ch/membres-finances/) (56), [FEN](https://lafen.ch/#membres) (23), [REVs](https://www.evangelique-vs.ch/) (7) | 45 | 10 | von 307 Nennungen bleiben 45, die in keiner Verbandsliste stehen; REJ (Jura) und REF (Freiburg) veröffentlichen keine Liste |
| SEA | Mitgliederlisten der 69 Sektionen und «Kirchgemeinden ohne lokale Allianz» auf [each.ch](https://each.ch/unsere-mitglieder/lokale-allianzen/) (556 Einträge), dazu Kirchenlisten der Sektions-Websites (v. a. Allianz Biel) | 65 | 32 | 314 Einträge gehören zu einem erfassten Verband, 89 sind landeskirchlich, 78 Werke; 14 Mitglieder nicht überprüfbar und weggelassen |

Steht eine Gemeinde in mehreren Listen, gilt beim Build (`scripts/baue-verzeichnis.ts`) die Verbandsliste vor dem kantonalen Verband
(FCELT, AVEE) und dieser vor den Sammellisten (RES vor SEA). Als dieselbe Gemeinde gilt: gleicher Name, gleiche eigene Website oder
gleiches Gebäude mit gemeinsamem Namensteil – die Lage allein nie, weil oft zwei Gemeinden ein Gebäude teilen.

**Geokodierung:** fehlende Koordinaten über die Adresssuche von [geo.admin.ch](https://api3.geo.admin.ch) (Bund);
ohne Strasse nur Ortsmitte (`lageGenau: false`, in der App vermerkt; 32 Einträge).

## Geprüfte, aber nicht genutzte Quellen

- **Kanton Solothurn, «Religionsgemeinschaften»** ([opendata.swiss](https://opendata.swiss/de/dataset/religionsgemeinschaften3), freie Nutzung, Stand 2024):
  16 freikirchliche Einträge, 13 schon im Verzeichnis; EMK Grenchen und Gerlafingen fehlen in der EMK-Liste und wurden nicht übernommen.
- **geo-religions.ch** (Centre intercantonal d'information sur les croyances; Genf, Waadt, Tessin, über 1500 Kultusorte):
  inhaltlich die beste Quelle, aber ohne Lizenzangabe – nicht kopiert. Anfrage an das CIC nötig.
- **Religionsvielfalt im Kanton Luzern** (Universität Luzern) und **Inforel Basel**: keine Lizenzangabe – nicht kopiert.
- **SITG Genf, swissNAMES3D, Wikidata, Geodaten BS/JU/Winterthur:** offen, enthalten aber kaum oder keine Freikirchen.
- **Google Maps:** nicht genutzt (Nutzungsbedingungen erlauben kein Übernehmen der Einträge auf eine eigene Karte).
- Nicht belegbar und deshalb weggelassen: Kirche des Nazareners (nur eine Gründung in Genf ohne Adresse), Brüdergemeinden (keine
  offizielle Standortliste), International Baptist Convention (Liste nur als Google-Karte).

## Prüfungen

- 2026-12-03 (bisherige 20 Verbände): Jede Koordinate gegen die Mitte ihrer PLZ verglichen – keine liegt > 12 km daneben.
  Alle 609 Website-Links abgerufen: 581 erreichbar; 13 Korrekturen, siehe `KORREKTUREN.md`.
- 2026-12-03 (neue Listen): Adressen gegen die Adresssuche von geo.admin.ch geprüft; alle Einträge der Sammellisten und der neuen
  Verbände einzeln gegen ihre nächsten Nachbarn im Verzeichnis verglichen (Dubletten ausgeschlossen, Gastgemeinden im selben Gebäude belassen).
  Die Website-Links der neuen Einträge wurden **nicht** systematisch auf Erreichbarkeit geprüft.
- Zusammenführung mit OpenStreetMap (6713 christliche Gotteshäuser) und der Religionslandkarte Bern für die ganze Schweiz nachgerechnet:
  1071 Freikirchen, davon 465 mit OSM/Religionslandkarte zusammengeführt, 512 nur aus dem Verzeichnis, 70 nur aus OSM, 24 nur aus der Religionslandkarte.
