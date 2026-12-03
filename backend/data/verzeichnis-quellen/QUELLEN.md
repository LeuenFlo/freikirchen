# Herkunft der Daten im Freikirchen-Verzeichnis

Stand: 2026-12-03. Auswahl der Verbände: alle 19 Mitglieder von [Freikirchen.ch](https://freikirchen.ch/mitglieder/)
(Dachverband Freikirchen und christliche Gemeinschaften Schweiz) plus ICF (kein Mitglied, aber gross).
Pro Verband wurde die Standortliste auf der **eigenen Website des Verbands** übernommen.
Nicht übernommen: Namen, persönliche Telefonnummern und E-Mails von Personen (nur Gemeinde-Kontakte).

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
| VFMG | [vfmg.ch/unsere-gemeinden](https://www.vfmg.ch/unsere-gemeinden/) | 29 | geokodiert | 29 | Detailseiten je Gemeinde |
| ICF | Regionalseiten icf.church/‹ort› + relinfo.ch | 25 | geokodiert, 10 nur Ort | – | **unvollständig** (Standortliste lädt per Suchdienst) |
| Vineyard | [vineyard-dach.net/…/unsere-vineyards](https://www.vineyard-dach.net/entdecke-uns/unsere-vineyards/) | 21 | geokodiert, 8 nur Ort | – | Adressen teils per Websuche |
| Mennoniten | [menno.ch/…/les-communautes](https://www.menno.ch/a-propos/les-communautes/) | 18 | geokodiert | – | PLZ ergänzt (nicht in der Quelle) |
| ETG | [etg.church/wir-alt/gemeinden](https://www.etg.church/wir-alt/gemeinden/) | 17 | ja (Karte) | – | Seite heisst «wir-alt» – evtl. veraltet |
| FCGS | [fcgs-ecls.ch/gemeinden](https://fcgs-ecls.ch/gemeinden) | 16 | geokodiert | – | Adressen von Gemeinde-Websites/Websuche |
| Baptisten | [baptisten.ch/gemeinden](https://baptisten.ch/gemeinden/) | 12 | geokodiert | – | |
| G-Movement | [g-movement.com/about](https://www.g-movement.com/about) | 12 | geokodiert, 8 nur Ort | – | Netzwerk; Adressen nur teilweise |
| FCELT | [fcelt.ch/membri](https://www.fcelt.ch/membri/) | 7 | geokodiert | – | 14 Mitglieder, 7 bereits beim Bundesverband geführt |
| BEG | [beg-newlife.ch/mitglieder-copy](https://beg-newlife.ch/mitglieder-copy/) | 5 | geokodiert | – | Beratungsfirma weggelassen |
| GvC | [gvc.ch/Standorte](https://www.gvc.ch/Standorte) | 2 | nur Ort | – | 3. Standort ohne Ort/Adresse |

**Geokodierung:** fehlende Koordinaten über die Adresssuche von [geo.admin.ch](https://api3.geo.admin.ch) (Bund);
ohne Strasse nur Ortsmitte (`lageGenau: false`, in der App vermerkt).

**Prüfungen (2026-12-03):**
- Jede Koordinate gegen die Mitte ihrer PLZ verglichen – keine liegt > 12 km daneben.
- Alle 609 Website-Links abgerufen: 581 erreichbar; Weiterleitungen und tote Links geprüft → 13 Korrekturen, siehe `KORREKTUREN.md`.
- Zusammenführung mit OpenStreetMap (5089 Kirchen) und der Religionslandkarte Bern für die ganze Schweiz nachgerechnet:
  keine Zuordnung mehr zu einem anderen Verband; 4 verbleibende Nachbarn im selben Gebäude führt der Kanton bewusst getrennt.
