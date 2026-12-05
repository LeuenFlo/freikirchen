# Bericht kath-basel-a – Bistum Basel: Luzern, Zug, Aargau

Stand 5. Dezember 2026. Logo: `frontend/public/logos/bistum-basel.svg` (Signet von bistum-basel.ch, Farbe #E30613).

| Verband/Gebiet | Quelle (Link) | Einträge | offizielle Zahl (mit Beleg-Link) | Lage aus Quelle | Kirchen-Unterliste | GD-Zeiten | Bemerkung |
|---|---|---|---|---|---|---|---|
| Bistum Basel – Kanton Luzern (`kath-basel-lu.json`, mit vollem Verbandsobjekt) | [Pfarreiverzeichnis Bistum](https://www.bistum-basel.ch/ueber-uns/struktur/pfarreien-1), [lukath Pfarreien](https://www.lukath.ch/ueber-uns/organisation/landeskirche/pfarreien), Pastoralraum-Websites | 103 (99 Pfarreien + 4 Gottesdienstorte) | 98 Pfarreien ([lukath.ch](https://www.lukath.ch/ueber-uns/organisation/landeskirche/pfarreien)) + Stiftspfarrei Beromünster (nur Bistum) = 99; 24 Pastoralräume ([lukath](https://www.lukath.ch/ueber-uns/organisation/landeskirche/die-pastoralraeume-im-kanton-luzern)) | keine Koordinaten; 5 Einträge mit Kirchenadresse | 42 Pfarreien (52 Kirchen) | 3 Pfarreien + 3 Gottesdienstorte | inkl. Meierskappel (Pastoralraum Zugersee Südwest, ZG) |
| Bistum Basel – Kanton Zug (`kath-basel-zg.json`) | Bistumsverzeichnis, [zgkath.ch](https://www.zgkath.ch/ueber-uns), Pfarrei-Websites | 21 (16 Pfarreien + 5 Gottesdienstorte) | «17 Pfarreien (mit Meierskappel)» in 10 Kirchgemeinden ([zgkath.ch/ueber-uns](https://www.zgkath.ch/ueber-uns)) → 16 + Meierskappel in LU-Datei | Baar mit Koordinaten der Pfarreiseite; 4 mit Kirchenadresse | 15 Pfarreien (37 Kirchen) | 9 Pfarreien + 4 Gottesdienstorte | vollständig angereichert |
| Bistum Basel – Kanton Aargau (`kath-basel-ag.json`) | Bistumsverzeichnis, [kathaargau.ch Kirche vor Ort](https://www.kathaargau.ch/ueber-uns/kirche-vor-ort/), Pastoralraum-Websites | 109 Pfarreien | 92 Kirchgemeinden, 26 (nummeriert, 24 bestehende) Pastoralräume ([kathaargau.ch](https://www.kathaargau.ch/ueber-uns/kirche-vor-ort/)); Pfarreiliste dort 110 (Baden und Ennetbaden getrennt, ohne Kienberg SO) | keine Koordinaten; 9 mit Kirchenadresse | 55 Pfarreien (97 Kirchen) | 8 Pfarreien | Anreicherung unvollständig (siehe unten) |

## Vorgehen
- Basis: Pfarreiverzeichnis des Bistums (alle Kantone auf einer Seite, mit Pfarramtsadresse, Telefon, E-Mail, Website) + Pastoralraumseiten des Bistums (Zuordnung `uebergeordnet`). Abgleich mit Landeskirchen (lukath.ch, zgkath.ch, kathaargau.ch) und dem ArcGIS-Layer der Bistumskarte (svc.geo.lu.ch …/WKBISTUM_COL_V1_MP, 471 Pfarrei-Polygone; LU 98, ZG 16, AG 110).
- Die «Bistumskarte»-Koordinaten der Bistumsliste sind Polygon-Ausschnitte, keine Kirchenstandorte – deshalb nicht als lat/lon übernommen.
- Open Data «Pfarreien Bistum Basel»: auf opendata.swiss/CKAN nicht vorhanden (package_show → Not Found; Suche nach Name/Identifier/Organisation buwd-rawi ohne Treffer). Gefunden nur: Stadt Luzern «Einteilung katholische Pfarreien» (10 Stadtpfarreien, Polygone mit Website – deckt sich mit Bistum) und die genannte Bistumskarte des Kantons Luzern.
- Namen: «Pfarrei <Patrozinium> <Ort>» aus der Bistumsliste; Eigenbezeichnungen der Pfarreien übernommen, wo belegt (Aesch-Mosen, Buchs-Rohr, Lengnau-Freienwil, Wislikofen-Rümikon, Berikon-Friedlisberg, Rudolfstetten-Bergdietikon, Hermetschwil-Staffeln, Heilige Familie Gerliswil, St. Jakob Cham …).
- Kirchen-Unterlisten nur aus offiziellen Pfarrei-/Pastoralraumseiten; Kapellen nur mit belegten regelmässigen Gottesdiensten. Einzelne kirchen-Einträge tragen eigene `gottesdienste` und (Baar) `lat`/`lon` aus der Quelle.

## Lücken, Fusionen, Unsicherheiten
- **Aargau nur teilweise angereichert** (Ausgabenlimit): ohne Website-/Kirchen-Anreicherung, nur Bistumsdaten: AG 02 Aargau Süd, AG 03 Aargau West, AG 05 Aargauer Limmattal (ausser Baden-Ennetbaden), AG 17 Mittleres Fricktal, AG 18 Möhlinbach, AG 19 Kaiseraugst/Rheinfelden, AG 20 Oberes Fricktal, AG 21 Region Laufenburg, AG 22 Oberes Freiamt, AG 23 Muri. Klöster/Wallfahrtsorte im Aargau (Kloster Fahr, Gnadenthal …) nicht erfasst; Hermetschwil (Klosterkirche = Pfarrkirche) und Jonental (als Kirche der Pfarrei Jonen) sind über die Pfarreien abgedeckt.
- **Luzern teilweise angereichert**: ohne Anreicherung LU 16–26 (Malters bis Luzerner Hinterland, inkl. Stadt Luzern) und Baldeggersee (prbs.ch ist reine JavaScript-Seite). Diese Pfarreien haben die vollständigen Bistumsdaten (Pfarramtsadresse, Telefon, E-Mail, Website), aber keine Kirchenliste.
- Baden-Ennetbaden: heute eine Pfarrei (Pfarreiwebsite «Pfarrei Baden-Ennetbaden», zuständig für Baden-Zentrum, Ennetbaden, Kappelerhof) – wie Bistumsliste; kathaargau.ch und Geo-Layer führen noch zwei.
- Kienberg (SO) gehört zum Pastoralraum AG 20 Oberes Fricktal, steht aber im Solothurner Teil der Bistumsliste → nicht hier (kath-basel-b).
- Langnau und Richenthal: Bistum und lukath-Liste führen zwei Pfarreien (gemeinsames Pfarramt), die lukath-Pastoralraumseite spricht von «Langnau-Richenthal» – zwei Einträge belassen.
- Luzern St. Anton und St. Michael: zwei Pfarreien mit gemeinsamem Sekretariat (beide Listen, Stadt-Luzern-OGD).
- Kriens: eine Pfarrei für die ganze Stadt (kath-kriens.ch), weitere Kirchen als `kirchen`.
- Seepfarreien: Kirchgemeinden Greppen, Weggis, Vitznau fusionieren per 1.1.2027; die drei Pfarreien bleiben.
- Zug: ZG 04 (Cham-Hünenberg) existiert nicht mehr, Cham/Hünenberg/Allenwinden gehören zu Zug Lorze (Geo-Layer veraltet). Unterägeri und Menzingen ändern GD-Zeiten per 1.1.2027 (Stand Dezember 2026 erfasst).
- AG 19 «(Kaiseraugst, Rheinfelden)» ist in Klammern = kein errichteter Pastoralraum; `uebergeordnet` dort leer (Geo-Layer nennt «Unteres Fricktal»).
- Weggelassene persönliche E-Mails der Bistumsliste: Dietwil, Oberrüti, Wölflinswil-Oberhof (ohne Ersatz), Rudolfstetten (ersetzt durch Pfarramtsadresse), Stift Beromünster (Hotmail). Spreitenbach: nur Faxnummer in der Quelle → kein Telefon.
- Abweichende Pfarramtsadressen gegenüber der Bistumsliste nach Pfarreiseite korrigiert (z. B. Lunkhofen Chileweg 3, Neudorf, Pfeffikon, Rickenbach, Schwarzenbach); Horw: Hauptadresse jetzt Pfarrkirche (Kirchweg), Pfarramt laut Website Zumhofstrasse 2.
- 403 auf unsere Kennung (nicht umgangen): kath-dottikon.ch, kloster-frauenthal.ch (Kloster Frauenthal deshalb nicht erfasst).
- Nicht als Gottesdienstort erfasst: Kloster Eschenbach (seit 2024 keine öffentlichen Gottesdienste), Missionshaus Steinhausen, Lassalle-Haus, Kapellen nur für Hochzeiten/Anlässe.
- Gottesdienstorte erfasst: LU – Heiligkreuz (Hasle), Gormund (Neudorf), Kloster Baldegg, Hergiswald; ZG – Kloster Heiligkreuz Cham, Kloster Gubel, Mutterhauskirche Menzingen, Kapuzinerkirche St. Anna Zug (Seligpreisungen), Kloster Maria Opferung Zug.
- Missionen bewusst weggelassen (anderer Agent); Missionsgottesdienste in Pfarrkirchen nicht in `gottesdienste`.
