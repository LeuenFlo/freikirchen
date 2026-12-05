# Bericht ref-romandie – reformierte Kirchen VD, GE, NE, FR, VS, TI

Stand der Abrufe: 5. Dezember 2026. Alle Angaben stammen von den Websites der Kantonalkirchen und ihrer Kirchgemeinden sowie aus offenen Daten des Kantons Freiburg.

| Verband/Gebiet | Quelle (Link) | Einträge | offizielle Zahl (mit Beleg-Link) | Lage aus Quelle | Kirchen-Unterliste | GD-Zeiten | Bemerkung |
|---|---|---|---|---|---|---|---|
| ref-vd – EERV (Waadt) | [Annuaire des paroisses](https://www.eerv.ch/annuaire-des-paroisses), [Trouvez votre lieu de culte](https://www.eerv.ch/trouvez-votre-lieu-de-culte) | 87 (82 fr + 5 de) | 88 Paroisses ([vd.ch](https://www.vd.ch/population/religions/relations-de-letat-avec-les-eglises-reconnues-de-droit-public), [Synode März 2025](https://www.eerv.ch/fileadmin/eerv/1._Site_cantonal/PDF/Espace_Presse/Legislature2024-2029/Communique_Synode_extraordinaire_EERV_-_14.-15.03.25.pdf)) | ja: lat/lon der Hauptkirche aus der EERV-Karte (Einzelfälle ohne Koordinaten) | ja, 381 Orte (aus 627 Lieux gefiltert) | nein | Adresse = Hauptkirche |
| ref-ge – EPG (Genf) | [Paroisses et espaces](https://epg.ch/paroisses-et-espaces/), Paroisse-Websites, EPG-Agenda | 26 (23 Paroisses + COPH + COSMG + Espace Saint-Gervais) | 24 Paroisses ([epg.ch/à propos](https://epg.ch/eglise-protestante-de-geneve/a-propos/)) | nein | ja, 44 | Saint-Pierre (So 10:00; Do 12:30), Cologny-Vandœuvres-Choulex (So 10:00) | Adresse = Hauptkirche |
| ref-ne – EREN (Neuenburg) | [Paroisses](https://www.eren.ch/paroisses/), [Trouver un temple](https://www.eren.ch/trouver/trouver-un-temple/), Kontaktseiten der Paroisses | 11 (9 Paroisses + 2 deutschsprachige Gemeinschaften) | 9 Paroisses ([eren.ch/paroisses](https://www.eren.ch/paroisses/)) | nein | ja, 62 (nur Ortschaft, keine Strasse) | La BARC (So 10:00) | Adresse = Sekretariat |
| ref-fr – EERF (Freiburg) | [Aperçu des paroisses](https://www.ref-fr.ch/paroisses), Websites der Kirchgemeinden | 16 | 16 ([ref-fr.ch](https://www.ref-fr.ch/paroisses); offene Daten [Limites des paroisses réformées fribourgeoises](https://maps.fr.ch/ags/rest/services/OpenData/Paroisses_reformees/MapServer/0) = 16 Flächen) | nein | ja, 18 (meist 1 Kirche je Kirchgemeinde) | Châtel-St-Denis (So 10:00) | zweisprachig erfasst |
| ref-vs – EREV/ERKW (Wallis) | [erev.ch/paroisses](https://erev.ch/paroisses/), [erkw.ch/kirchgemeinden](https://erkw.ch/kirchgemeinden/), Paroisse-Websites | 11 (10 Paroisses + Siders) | 10 Paroisses («dix paroisses», [erev.ch/paroisses](https://erev.ch/paroisses/)) | nein | teilweise, 10 | nein | Adresse = Paroisse/Sekretariat |
| ref-ti – CERT (Tessin) | [Comunità regionali](https://www.cert-ticino.ch/comunit%C3%A0-regionali/), [cerbell.ch](https://cerbell.ch/contatti/), [cerl.ch](https://cerl.ch/), [CERS](https://www.voceevangelica.ch/sottoceneri) | 3 | 3 Comunità regionali ([cert-ticino.ch](https://www.cert-ticino.ch/comunit%C3%A0-regionali/)) | nein | ja, 8 Predigtorte | nein | it/de |

## Waadt (ref-vd.json)

- Das Annuaire listet 88 Zeilen: 82 französischsprachige Paroisses in 11 Régions, 5 deutschsprachige Kirchgemeinden (Broyetal, Morges – La Côte – Nyon, Est Vaudois = Vevey – Montreux – Aigle, Villamont, Yverdon – Nord vaudois) und «Baulmes – Vuiteboeuf (secteur paroissial)». Laut eerv.ch («L'Église dans le territoire») ist Baulmes – Vuiteboeuf ein Sektor der Paroisse Baulmes – Rances; die Orte dort sind bei Baulmes – Rances eingerechnet. Damit gibt es 87 Einträge gegenüber offiziell 88. Die Zahl 88 auf vd.ch zählt den Sektor vermutlich mit. Der Rapport d'activités 2023 nannte noch 86.
- Die Gottesdienstorte stammen aus dem Lieux-Verzeichnis der EERV (627 Orte mit Koordinaten). Die Kategorie-Filter der Quelle sind lückenhaft (402 «Eglise», 36 «Salle», 187 ohne Kategorie). Deshalb wurde nach Namen gefiltert: aufgenommen sind Temples, Kirchen, Kapellen, Abbatiales, die Kathedrale und ökumenische Zentren. Weggelassen sind Säle, Cafés, Refuges, EMS und Spitäler, katholische und freikirchliche Gastorte, die Église Saint-Etienne Lausanne (Route d'Oron 10; nach meinem Wissen katholisch, aus der Quelle nicht eindeutig) und die Chapelle d'Arcangier (nur Abdankungen, gehört den Pompes funèbres). Doppelte Orte (gleiche Adresse oder weniger als 40 m Abstand) wurden zusammengelegt.
- Ohne Paroisse in der Quelle (nur mit Regions-Link): Die Broye-Orte (Payerne, Corcelles, Grandcour, Missy, Ressudens, Chevroux, Vers-chez-Perrin) sind der Paroisse Payerne – Corcelles – Ressudens zugeordnet. Nicht zuordenbar und weggelassen ist die Chapelle de la Maladière (Lausanne).
- Adresse jedes Eintrags = Hauptkirche (`adresseIstKirche: true`) mit Koordinaten aus der Quelle. Als Hauptkirche gilt die Kirche im ersten Ort des Paroisse-Namens; in unklaren Fällen wurde sie von Hand gesetzt (z. B. Temple de Bex für Les Avançons, Temple de Chailly für Chailly – La Cathédrale).
- Kontakte: Auf den Paroisse-Seiten der EERV stehen fast nur Pfarrpersonen und Ratsmitglieder, oft mit persönlichen E-Mails und Natel. Übernommen sind nur ausdrücklich als Sekretariat oder Paroisse bezeichnete Adressen und Nummern (55 E-Mails, 35 Telefonnummern). Persönliche Funktionsnummern der Pfarrpersonen (021 331 …) wurden bewusst weggelassen.
- Reform «Église 29»: Bis 2029 sollen die Paroisses auf 25–30 zusammengelegt werden, Kooperationen laufen ab 2026. Rechtlich hat sich Ende 2026 noch nichts geändert.

## Genf (ref-ge.json)

- 23 Paroisses aus «Paroisses et espaces» in 7 Régions, darunter die Deutschschweizer reformierte Kirchgemeinde (ref-genf.ch, Temple de la Madeleine). Dazu kommen COPH und COSMG, ökumenische Gemeinschaften, die die EPG unter «Paroisses» führt. Die offizielle Zahl ist 24. Die Differenz von 1 kommt wohl daher, dass COPH und COSMG unterschiedlich gezählt werden.
- Céligny – Terre Sainte steht in der EPG-Liste, gehört aber zur EERV und ist deshalb nur in ref-vd.json enthalten.
- Champagne und Bernex-Confignon haben seit 2026 eine gemeinsame Website «Paroisses de Champagne et Bernex-Confignon» (im Aufbau, intern als «Champagne-Bernex-Confignon» geführt). Weil die Website noch von zwei Paroisses spricht, bleiben sie hier getrennt. Eine Fusion ist zu prüfen.
- Die Espaces (Saint-Gervais, Fusterie, Madeleine, Montbrillant) sind keine Paroisses. Nur das Espace Saint-Gervais ist als `gottesdienstort` erfasst (monatliche Kantaten-Gottesdienste). Der Temple de la Fusterie ist bis 2028 geschlossen. Madeleine und Montbrillant stehen als Kirchen bei der deutschsprachigen Gemeinde bzw. bei Rive droite, COPH und COSMG.
- Die Chapelle des Cornillons (5 Communes) ist an die koptisch-orthodoxe Gemeinde vergeben und deshalb weggelassen.
- Mandement, Cologny, Vandœuvres, Gy und Meyrin-Village sind ohne Strasse erfasst, weil die Quelle keine nennt. Koordinaten sind nicht übernommen (die EPG-Agenda liefert zum Teil nur den Genfer Standardpunkt).
- Logo: Die EPG publiziert ihr Logo nur als Inline-SVG im Seitenkopf; die Farbe kommt aus dem CSS (`--primary: #687082`). Gespeichert als `logos/ref-ge.svg` mit dieser Füllfarbe.

## Neuenburg (ref-ne.json)

- 9 Paroisses, alle erfasst. Die frühere deutschsprachige Kirchgemeinde wurde 2011 aufgelöst. Seither gibt es in den Paroisses Neuchâtel und La Chaux-de-Fonds je eine «Communauté de langue allemande» mit eigenen Gottesdiensten. Beide sind mit `uebergeordnet` erfasst; für La Chaux-de-Fonds gibt es nur die Chapelle allemande als Ort, keine eigene Adresse.
- Die Gottesdienstorte stammen aus «Trouver un temple» (60 Gebäude). Ergänzt aus der Eigentümerliste der EREN sind die Chapelle allemande (La Chaux-de-Fonds) und die Chapelle d'Enges, zusammen 62. Die Quelle nennt nur Ortschaften, deshalb fehlen Strasse und PLZ (nicht ergänzt, um nichts zu erfinden). Die Communauté de Montmirail (Thielle) ist als Ort der Entre-deux-Lacs aufgenommen, so wie die EREN sie führt.
- Die Adresse ist die des Sekretariats (`adresseIstKirche: false`). Die einzelnen Paroisses decken grosse Gebiete mit vielen Temples ab; die Ortschaften stehen in `einzugsgebiet`.
- Das Logo ist im Original ein JPG (350×181) und wurde nach PNG umgewandelt.

## Freiburg (ref-fr.json)

- 16 Kirchgemeinden, identisch mit den 16 Flächen des offenen Datensatzes des Kantons. Die CKAN-Suche auf opendata.swiss führt auf den ArcGIS-Dienst; abgefragt wurden nur die Attribute.
- Ferenbalm: Die Kirche steht im Kanton Bern (`kanton: BE`). Kerzers und Murten umfassen ebenfalls Berner Gebiet (Murten mit Schlosskirche Münchenwiler). Überschneidungen mit der Berner Datei sind möglich und beim Zusammenführen zu prüfen.
- Wo die Kirchgemeinde-Website die Kirche nennt, ist die Adresse die der Kirche; sonst die des Sekretariats laut ref-fr.ch (Châtel-St-Denis, Estavayer, Môtier, St. Antoni und WFÜ ohne Angabe, ob Kirche). Sekretariatsadressen, die offenbar Privatadressen von Sekretärinnen sind (Meyriez, Ferenbalm), sind nicht als Adresse verwendet.
- Gottesdienstorte: Meist nennt die Quelle nur eine Kirche. Nicht vollständig geprüft sind weitere Predigtorte in grossen Paroisses (Estavayer feiert gelegentlich in katholischen Kirchen in Domdidier u. a.; Bulle und Fribourg nennen nur ihren Temple).

## Wallis (ref-vs.json)

- 10 Paroisses laut erev.ch. Die deutsche Seite (erkw.ch) führt «Siders / Sierre» und «Sitten» zweisprachig. Siders hat eine eigene Website und Pfarrperson und ist als deutschsprachige Gemeinde mit `uebergeordnet: Paroisse protestante de Sierre` zusätzlich erfasst.
- Leukerbad: Die Website (leukerbad.erkw.ch) hat beim Abruf nicht geantwortet. Die Angaben stammen aus der EREV-Liste; dort steht nur ein Postfach, deshalb ohne Strasse.
- Die Gottesdienstorte sind nur teilweise bekannt (Martigny, Saxon, Verbier, Chapelle des Arolles, Le Bouveret, Sion, Sierre, Monthey, Visp). Die Touristen-Gottesdienstorte im Oberwallis (tourismus.erkw.ch, z. B. Zermatt, Saas-Fee) und weitere Kapellen in Crans-Montana, 2 Rives und Haut-Lac fehlen. Das ist eine Lücke zum Nachholen.
- Logo: Das Site-Logo von erev.ch ist nur 93×43 px gross; verwendet ist deshalb das quadratische EREV-Zeichen (512 px, `cropped-cropped-Logo_EREV.png`).

## Tessin (ref-ti.json)

- 3 Comunità regionali (CERB, CERL, CERS), so wie die CERT sich gliedert, alle erfasst, mit 8 Predigtorten.
- Die Kirche Locarno-Monti wurde am 8. 11. 2026 an die mazedonisch-orthodoxe Kirche übergeben und ist deshalb nicht erfasst.
- Die CERL hat zwei Zweige: Muralto (vorwiegend Italienisch, Centro Evangelico) und Ascona (vorwiegend Deutsch, Casa Olanda). Sie sind nicht als eigene Einträge aufgeteilt, weil die Quelle sie als eine Chiesa führt.

## Allgemein

- Personendaten: Es sind keine Personennamen und keine persönlichen E-Mail-Adressen oder Mobilnummern übernommen. Übernommen sind nur Sekretariats-, Paroisse- und Info-Adressen und -Nummern.
- PLZ für Gottesdienstorte stehen nur dort, wo die Quelle sie nennt (in NE und VS meist nicht). Koordinaten gibt es nur für die Waadt.
- Logos: `frontend/public/logos/ref-vd.svg`, `ref-ge.svg`, `ref-ne.png`, `ref-fr.svg`, `ref-vs.png`, `ref-ti.png`.
