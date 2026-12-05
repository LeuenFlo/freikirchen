# Bericht ref-mitte-a – Refbejuso und reformierte Kirche Kanton Solothurn

Stand: 5. Dezember 2026

| Verband/Gebiet | Quelle (Link) | Einträge | offizielle Zahl (mit Beleg-Link) | Lage aus Quelle | Kirchen-Unterliste | GD-Zeiten | Bemerkung |
|---|---|---|---|---|---|---|---|
| Reformierte Kirchen Bern-Jura-Solothurn (`ref-bejuso.json`) | [Kantonale Geodaten ADMKG](https://opendata.swiss/de/dataset/administrativer-perimeter-der-kirchgemeinden), [Refbejuso-Übersicht](https://www.refbejuso.ch/kirche/kirchgemeinden/uebersicht-kirchgemeinden), [Bezirkssynode SO](https://www.ref-bezirkssynode-solothurn.ch/Links/), [erej.ch](https://www.erej.ch/), Websites der Kirchgemeinden | 215 | 208 Kirchgemeinden = 199 BE ([ADMKG](https://opendata.swiss/de/dataset/administrativer-perimeter-der-kirchgemeinden), Stand 1.1.2026) + 6 SO ([Bezirkssynode](https://www.ref-bezirkssynode-solothurn.ch/Links/)) + 3 JU ([Geodaten JU](https://geo.jura.ch), erej.ch); Abgleich [Wikipedia 2016](https://de.wikipedia.org/wiki/Liste_der_Kirchgemeinden_der_Reformierten_Kirchen_Bern%E2%80%93Jura%E2%80%93Solothurn): 215 minus 7 Fusionen = 208 | 205 Einträge mit lat/lon (Religionslandkarte BE bzw. Geodaten JU) | 205 Einträge, 269 Kirchen (267 mit Koordinaten) | keine | Mehr Einträge als Kirchgemeinden, weil Köniz, Jegenstorf-Urtenen und Gsteig-Interlaken in Kreise geteilt sind |
| Evangelisch-Reformierte Kirche Kanton Solothurn (`ref-so.json`) | [ref-so.ch/portrait/kirchgemeinden](https://www.ref-so.ch/portrait/kirchgemeinden/), [Staatskalender SO](https://so.ch/fileadmin/internet/staatskanzlei/stk-regierungsdienste/pdf/staatskalender/12_kirchliche_Behoerden_und_Geistlichkeit.pdf), Websites der Kirchgemeinden | 16 | 13 Kirchgemeinden ([ref-so.ch](https://www.ref-so.ch/portrait/kirchgemeinden/), Staatskalender) | keine (Quelle ohne Koordinaten) | 6 Einträge, 8 Kirchen (ohne Koordinaten) | keine | Region Olten in 4 Kirchenkreise geteilt |

## Vorgehen

- **Liste der Einheiten** – Die offizielle Grundlage ist der rechtsverbindliche Datensatz ADMKG des Kantons Bern (Perimeter nach LKV): 177 deutschsprachige und 22 französischsprachige reformierte Kirchgemeinden. Dazu kommen die Solothurner Kirchgemeinden der Bezirkssynode Solothurn und die Paroisses der Église réformée évangélique du Canton du Jura (EREJU). Die Refbejuso-Übersicht (212 Positionen) habe ich Zeile für Zeile abgeglichen. Sie mischt Kirchgemeinden mit Verbünden (KIRCHE32, Par8, Erguël), Gesamtkirchgemeinden, Inselspital-Seelsorge und offener kirche Bern; Par8-Paroisses wie Bévilard, Court, Grandval, Haute-Birse und Moutier fehlen dort als eigene Zeilen. Die Wikipedia-Liste 2016 und die kantonale [Liste der Fusionsprojekte](https://www.gemeinden.dij.be.ch/content/dam/gemeinden_dij/dokumente/de/gemeindereformen/fusion/praxisbeispiele/liste%20fusionsprojekte%20kirchgemeinden-de.pdf) (Stand 1.3.2026) dienten der Kontrolle.
- **Fusionen seit 2016**:
  - Johannes + Markus → Bern-Nord (2025)
  - Frieden + Heiliggeist (2026)
  - Lengnau + Pieterlen → Leugene (2026)
  - Rapperswil + Wengi (2025)
  - Grafenried + Limpach (2023)
  - Tavannes + Reconvilier → Haute-Birse (2019)
  - Saanen + Gsteig (2018)
  - Umbenennungen: Blumenstein → Blumenstein-Pohlern; Münchenwiler-Clavaleyres → Bernisch Murten (Münchenwiler).
- **Aufgeteilte Kirchgemeinden** (je mit `uebergeordnet` = Kirchgemeinde) – nur, wo die Kirchgemeinde die Einheiten selbst öffentlich so führt:
  - Köniz: 5 Kirchenkreise mit eigenem Kreissekretariat
  - Jegenstorf-Urtenen: 2 Kirchenkreise mit eigenen Websites
  - Gsteig-Interlaken: 3 Pfarrkreise mit eigenen Websites
  - Region Olten: 4 Kirchenkreise
  - Nicht geteilt: Die Kirchgemeinde Solothurn nennt zwar 5 Kreise, ihre Website führt sie aber nicht als eigene Einheiten (die Kreise stehen in `einzugsgebiet`). Niederamt (2 Pfarrämter, eine Website) ist ebenfalls nicht geteilt.
- **Gesamtkirchgemeinden** (Bern, Biel/Bienne, Thun) sind kein eigener Eintrag, sondern stehen nur als `uebergeordnet`. Weitere `uebergeordnet`-Angaben: Par8, Paroisses de l'Erguël, EREJU und Bezirkssynode Solothurn.
- **Adressen**:
  - Hauptadresse ist die Hauptkirche, mit `adresseIstKirche: true` und Koordinaten aus der Religionslandkarte des Kantons Bern (im Repo vorhanden; Quellenangabe «Religionslandkarte, Amt für Geoinformation des Kantons Bern» nötig).
  - Ohne bekannte Kirche steht das Sekretariat (`false`, 8 Fälle).
  - Kirchen-Unterlisten stammen aus der Religionslandkarte: Namenszusatz der Quelle (z. B. «Kirche Einigen»), sonst «Reformierte Kirche ‹Ort›» bzw. «Temple de ‹Ort›». Für die Stadtkirchen in Bern, Thun und Biel habe ich Namen von den Websites gesetzt (Münster, Nydeggkirche, Johanneskirche usw.).
  - Plausibilitätsprüfung: 251 von 262 Punkten der Religionslandkarte liegen höchstens 50 m von einem OSM-Kirchengebäude entfernt. OSM diente nur zur Prüfung, Daten daraus wurden nicht übernommen. Punkte, die Pfarramt oder Pfarrhaus sind (Rüegsau Pfarramt 1/2, Péry, Bévilard), sind nicht als Kirche aufgenommen.
  - Kirchen im Jura stammen aus den kantonalen Geodaten «Paroisse et lieu de culte» (LV95 → WGS84 mit den swisstopo-Näherungsformeln).
  - Hausnummern-Listen der Religionslandkarte (z. B. «Ring 2, 6») sind auf die erste Nummer gekürzt.
- **Kontakte**:
  - Gesammelt habe ich nur Sekretariats-, Verwaltungs-, Pfarramts- und Info-Adressen von den Websites der Kirchgemeinden: etwa 300 Websites, rund 1100 Seiten, mit ehrlicher Kennung, höchstens etwa 1 Abruf pro Sekunde und Server.
  - Persönliche E-Mails, Mobilnummern und Namen habe ich konsequent weggelassen. Die E-Mails der Religionslandkarte sind teils persönlich (z. B. vorname.nachname@) und wurden nicht übernommen.
  - Ergebnis: Refbejuso 161 Telefonnummern und 135 E-Mails bei 215 Einträgen; ref-so 9 und 9 bei 16.
- **Gottesdienstzeiten**: keine eingetragen. Die Websites führen Agenden, aber keine festen Zeiten.

## Lücken, Unsicherheiten, bewusst Weggelassenes

- **Ohne Telefon und E-Mail** (die Website zeigt nur Mobilnummern, Kontaktformulare oder Personen): Court, Diesse, Haute-Birse, Nods, Sornetan, Tramelan, Aarwangen, Adelboden, Diessbach, Erlenbach i. S., Frauenkappelen, Gadmen, Gerzensee, Grafenried-Limpach, Grossaffoltern, Guttannen, Innertkirchen, Lauterbrunnen, Rapperswil-Wengi, Riggisberg, Rüschegg, Signau, Trachselwald, Walterswil. Gadmen, Guttannen und Innertkirchen haben eine gemeinsame Website (kirche-gadmen.ch), die beim Abruf nicht antwortete.
- **Geteilte Kontakte**:
  - Die Erguël-Paroisses haben die gemeinsame Adresse secretariat@referguel.ch (Saint-Imier eine eigene).
  - Die KIRCHE32-Kirchgemeinden (Bargen, Kallnach-Niederried, Walperswil-Bühl) teilen sekretariat@kirche32.ch.
  - Biel und Bienne française haben die Telefonnummer der Gesamtkirchgemeinde-Verwaltung.
- **Grenzfälle, mögliche Doppelungen mit anderen Dateien**:
  - Kerzers (FR, «Bernisch und Freiburgisch Kerzers») und Ferenbalm stehen in der Berner Liste und in der Kirchenregion Laupen – bitte gegen die Freiburger Liste abgleichen.
  - Münchenwiler («Bernisch Murten») ist eine eigene Berner Kirchgemeinde, pastoriert von Murten FR.
  - Erlinsbach (ref-so) umfasst Erlinsbach SO und AG – bitte gegen die Aargauer Liste abgleichen.
  - Moutier ist seit 1.1.2026 jurassisch, Paroisse transfrontalière (EREJU und Par8) und nur einmal erfasst (Kanton JU).
  - Messen (SO) steht wegen Berner Ortsteilen in der Berner Liste; Oberwil b. Büren (BE) gehört zur Bezirkssynode Solothurn.
- **Beschlossene Fusionen per 1.1.2027, noch nicht umgesetzt**, deshalb gilt der heutige Stand:
  - Thun: die 5 Kirchgemeinden und die Gesamtkirchgemeinde werden zur «Kirchgemeinde Thun».
  - Bern: 8 Kirchgemeinden und die Église française werden zur «Kirchgemeinde Bern»; Bethlehem und Paulus bleiben selbständig, die Beschwerde wurde vom Bundesgericht im Herbst 2026 erledigt.
  - Diesse und Nods werden zur «Paroisse réformée évangélique du Plateau».
  - Geplant per 1.1.2028: Erlach-Tschugg, Gampelen-Gals und Vinelz-Lüscherz.
  - Diese Einträge sollten nach dem Jahreswechsel nachgeführt werden.
- **Deutschsprachige im Jura**: Die Pastoration der deutschsprachigen Reformierten im Berner Jura liegt bei einer Stiftung. Eine eigene Gemeinde mit Website oder Gottesdienstort habe ich nicht gefunden. Delémont und Porrentruy haben deutschsprachige Angebote und sind deshalb mit `sprache: "fr,de"` erfasst.
- **Ohne Koordinaten** sind die Solothurner Einträge und ref-so: Für diese Kantone liefert keine Quelle Koordinaten. Die Adresse ist teils nur PLZ/Ort, so bei Fulenbach, Kleinlützel, Kienberg, Gäu, Oensingen, Aetingen und Biberist. Fulenbach und Kleinlützel haben keine eigene Website (nur eine ref-so-Unterseite).
- **Bewusst weggelassen**:
  - Inselspital-Seelsorge und «offene kirche Bern» (Refbejuso-Liste)
  - landeskirchliche Gemeinschaften (EGW Worb, Wattenwil, Uetendorf; jahu Biel und Thun) und die Herrnhuter Sozietät (Religionslandkarte)
  - Verbünde und Gesamtkirchgemeinden als eigene Einträge
- **Logos**:
  - Refbejuso: offizielles SVG der Website (`logos/ref-bejuso.svg`, Farbe #4178BE).
  - ref-so: Die Website hat nur ein JPG (765×313); ich habe es ohne Änderung als PNG gespeichert (`logos/ref-so.png`, Farbe #FE0000).
