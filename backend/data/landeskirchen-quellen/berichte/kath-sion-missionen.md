# Bericht kath-sion-missionen

Stand: 5. Dezember 2026. Alle Abrufe mit der Kennung «KircheFinden-Prototyp/0.1». Es wurden keine Personennamen, keine persönlichen E-Mail-Adressen und keine Mobilnummern von Einzelpersonen übernommen.

| Verband/Gebiet | Quelle (Link) | Einträge | offizielle Zahl (mit Beleg-Link) | Lage aus Quelle | Kirchen-Unterliste | GD-Zeiten | Bemerkung |
|---|---|---|---|---|---|---|---|
| Bistum Sitten / Diocèse de Sion (`kath-sion.json`, slug `diocese-sion`) | [diocese-sion.ch/paroisses](https://diocese-sion.ch/paroisses), dazu die Websites der Sektoren und [cath-vd.ch](https://www.cath-vd.ch/paroisses/up-decanat-daigle/) für den Waadtländer Chablais | 155 (150 Pfarreien + 5 Gottesdienstorte) | 150 Pfarreien ([diocese-sion.ch/paroisses](https://diocese-sion.ch/paroisses): «regroupe 150 paroisses»; [Organisation](https://diocese-sion.ch/le-diocese/organisation-du-diocese): «10 décanats … et 150 paroisses»; Annuario Pontificio 2024: 150) | nein (nur Adressen) | bei 5 Pfarreien (Sektor St-Maurice, Lavey) | nur bei den 5 Klöstern/Hospizen | 66 deutsch-, 84 französischsprachige Pfarreien, davon 7 im Kanton Waadt |
| Territorialabtei Saint-Maurice (`kath-st-maurice.json`, slug `abbaye-st-maurice`) | [abbaye-stmaurice.ch](https://www.abbaye-stmaurice.ch/fr/communaute-des-chanoines/activites-de-la-communaute-225), [secteur-stmaurice.ch](https://www.secteur-stmaurice.ch/nos-eglises) | 8 (4 Pfarreien + 4 Gottesdienstorte) | 4 Pfarreien laut Abtei (Chorherren sind Pfarrer in Saint-Maurice, Vernayaz, Salvan und Finhaut); 5 «pastoral centres» bei [GCatholic](https://gcatholic.org/dioceses/diocese/zmau0.htm), weil Mex separat gezählt wird | nein | ja | Basilika, Vérolliez, Kapuziner, Salvan, Vernayaz | – |
| Anderssprachige katholische Missionen der ganzen Schweiz (`kath-missionen.json`, Datei-Verband `bistum-basel`, jeder Eintrag mit eigenem `verband`) | [migratio.ch](https://www.migratio.ch/migrationspastoral/anderssprachige-gemeinschaften-und-katholische-ostkirchen/) und die Koordinationen (siehe unten), Listen der Kantonalkirchen und Bistümer ([zhkath](https://www.zhkath.ch/engagement/migrantenseelsorge-und-integration), [kathbern](https://www.kathbern.ch/ueber-uns/anderssprachige-gemeinschaften), [Bistum St. Gallen](https://www.bistum-stgallen.ch/seelsorge/seelsorge-in-verschiedenen-sprachen/), [cath-vd](https://www.cath-vd.ch/autres-communautes-linguistiques/), [eglisecatholique-ge](https://www.eglisecatholique-ge.ch/messes-paroisses/paroisses/), [rkk-bs](https://www.rkk-bs.ch/), [Migrantenseelsorge Luzern](https://www.migrantenseelsorge-luzern.ch/missionen/unsere-missionen/), kathaargau, kathbl, kath-tg, cath-fr, cath-ne, jurapastoral) | 137 Missionen mit 427 Gottesdienstorten | keine Gesamtzahl veröffentlicht (migratio-Jahresberichte 2020–2025 ohne Zahlen je Sprache); Teilzahlen siehe unten | nein | bei den meisten Missionen | teilweise (wöchentliche Zeiten; monatliche Rhythmen bei es/pt im OSM-Stil, z. B. `So[1,3] 09:30`) | Missionen mit Gottesdiensten in mehreren Bistümern sind ein Eintrag mit `kirchen`; `verband` richtet sich nach dem Sitz |

## Bistum Sitten

- **Grundlage**: die Pfarreiliste des Bistums mit 154 Karten. 4 davon gehören zur Territorialabtei (Saint-Maurice, Salvan, Vernayaz, Finhaut) und stehen in `kath-st-maurice.json`. Es bleiben genau 150, also die offizielle Zahl.
- **Gegenprobe**: Der Service diocésain de la jeunesse nennt für den französischsprachigen Teil «18 secteurs + décanat d'Aigle, 85 paroisses du diocèse de Sion et 5 paroisses du territoire abbatial». Erfasst sind 84 französischsprachige Pfarreien. Die Differenz von 1 erklärt sich vermutlich durch Sammeleinträge in der Liste:
  - «Paroisses de Sierre» (Sierre mit den Rektoraten Noës und Muraz)
  - «Pfarreien St. Niklaus»
  - «Paroisse d'Outre-Rhône (Collonges et Dorénaz)»
- **Ältere Zahlen**: Wikipedia nennt noch 157 Pfarreien (2013: 158). Seither wurden Pfarreien fusioniert, zum Beispiel im Goms zu den Pfarreien Goms und Obergoms, und Visp mit Eyholz und Baltschieder («Pfarrei Visp-Eyholz-Baltschieder»).
- **Nicht im Bistum**:
  - Saint-Gingolph VS gehört zum Bistum Annecy und fehlt deshalb.
  - Villeneuve VD gehört zum Bistum Lausanne, Genf und Freiburg.
- **Waadtländer Chablais**: Aigle, Bex, Roche, Ollon, Villars-Gryon, Leysin-Les Ormonts und Lavey-Morcles. Adressen und E-Mails stammen von den aktuellen cath-vd.ch-Seiten (E-Mail-Domain `@cath-vd.ch`, in der Bistumsliste steht fälschlich `@cath-vs.ch`).
- **`uebergeordnet`**: Die Bistumsliste nennt keine Sektoren. Zugeordnet habe ich nur, wo die Website der Pfarrei einen Sektor oder eine Seelsorgeregion mit Namen nennt, zum Beispiel «Secteur des Deux-Rives», «Secteur pastoral Noble et Louable Contrée», «Pfarreien Region Leuk» oder «Seelsorgeregion Untergoms». So haben 110 von 150 Pfarreien eine Zuordnung.
  - Ohne Zuordnung sind vor allem kleinere Oberwalliser Pfarreien (Visp, Raron, Stalden, Saastal, Goms, Mörel-Aletsch, Leukerbad/Turtmann) sowie Chalais/Vercorin, Granges/Grône, Savièse und Trient. Ihre Websites nennen keinen Namen einer Seelsorgeeinheit.
  - seelsorgeregionzermatt.ch liefert «403 Cloudflare». Ich habe das nicht umgangen und den Namen aus der Domain übernommen.
- **Adressen**: «La Cure», «Pfarrhaus», «kath. Pfarramt», Postfächer und Ähnliches stehen nicht in `strasse`. Deshalb haben 57 Einträge nur PLZ und Ort. Alle Adressen sind Pfarramt/Cure, also `adresseIstKirche: false`; bei Waadtländer Pfarrei-Adressen, wo das unklar ist, fehlt das Feld.
- **Websites**: Tote Links habe ich durch die Bistumsseite der Pfarrei ersetzt: Eggerberg, Embd, Lalden, Fiesch, Stalden, Ernen, Ausserberg, Niedergesteln, Grächen und Obergoms. Wenn möglich steht https. Anniviers zieht von paroissanniviers.ch (Cloudflare-Fehler) auf paroisses-anniviers.ch um.
- **E-Mails weggelassen** (Personenkürzel nicht auszuschliessen oder ungültig): `pfa.mar@…` (Ausserberg), `rtk@…` (Termen) und die ungültige Angabe bei Grimisuat.
- **Gottesdienstorte** (`art: gottesdienstort`), nur mit belegtem regelmässigem öffentlichem Gottesdienst:
  - Monastère de Géronde (Sierre)
  - Communauté des Béatitudes (Venthône)
  - Bernardines de Collombey
  - Hospiz Grosser St. Bernhard
  - Simplon-Hospiz
  - Bewusst weggelassen, weil keine regelmässigen öffentlichen Messzeiten belegt sind: Abbaye St-Benoît (Le Bouveret, Wix-Seite ohne Angaben), Longeborgne, Valère, Foyer de Charité Bex (nur für Retraitanten), La Pelouse, Ursulinen Brig/Sitten, Schönstatt Brig und Fraternité Eucharistein (Epinassey, Gebiet der Abtei).
- **Kirchen-Unterlisten**: Für die Pfarreien im Wallis habe ich keine erfasst; die Bistumsliste nennt keine. Das wäre ein Nacharbeitspunkt über die Sektor-Websites.
- **Logo**: offizielles SVG von diocese-sion.ch nach `frontend/public/logos/diocese-sion.svg`. Hauptfarbe #005173, Akzent #FE9D2B.

## Territorialabtei Saint-Maurice

- **Territorium**: seit 1993 das Kloster, die Pfarrei Saint-Sigismond (Saint-Maurice mit Mex und Epinassey), Vernayaz, Salvan und Finhaut.
- **Zum Bistum Sitten gehören** die anderen Pfarreien des Secteur de St-Maurice (Evionnaz, Outre-Rhône, Massongex, Vérossaz, Lavey-Morcles). Sie werden zwar von Chorherren betreut, stehen aber in `kath-sion.json`.
- **Gottesdienstorte**:
  - Abteibasilika: So 10:00 und 19:30, Werktage wechselnd laut Wochenanzeiger.
  - Chapelle de Vérolliez: Mi 06:30, Sa 09:00, zusätzlich So 15:00 von November bis April.
  - Notre-Dame du Scex: Messen nur Mai–Oktober, So 15:00 und Di 08:00. Deshalb ohne `gottesdienste`.
  - Kapuzinerkloster: Mo–Sa 07:30, So 08:00.
- **Logo**: Die Website hat nur weisse (Stapel-/Quer-)Versionen und eine schwarze Querversion. Übernommen ist die offizielle weisse Stapelversion mit `logoHell: true` und der Abteifarbe #BA1B00 als Hintergrund. **Wichtig für die Integration**: Ohne Unterstützung von `logoHell` wäre das Logo unsichtbar. Die schwarze Querversion steht als Alternative in `verband.bemerkung`.

## Missionen (kath-missionen.json)

Je Sprache, mit offizieller Zahl, soweit gefunden:

- **Italienisch (`it`, 46)**:
  - Erfasst sind 45 Missionen plus die dreisprachige Missione Cattolica Glarus (`it,pt,es`). Die spanische Doppelung «Misión Católica … Glarus» habe ich entfernt (gleiche Telefonnummer).
  - **Offizielle Zahlen**: «nostre 40 missioni» (Nationalkoordinator im März 2026, [Osservatore Romano auf lemissioni.ch](https://www.lemissioni.ch/wp-content/uploads/sites/6/2026/03/osservatore_romano_todeschini.pdf)), 45 laut [SPI-Kirchenstatistik](https://kirchenstatistik.spi-sg.ch/die-schweizer-bistuemer/), 46 Orte auf der Liste von lemissioni.ch.
  - **Warum mehr als 40**: Die Kantonalkirchen führen einzelne Einheiten, die die Koordination wohl zusammenzählt.
    - Zürich hat 7 Missionen.
    - Neuenburg ist in Montagnes und Littoral getrennt.
    - Die Waadt führt die «comunità» Renens, Morges, Nyon, Vevey, Montreux und Yverdon einzeln.
  - **Nachgeführte Änderungen**:
    - Brugg, Wettingen und Wohlen sind seit 1.1.2025 in Pastoralräume eingegliedert (steht in `uebergeordnet`).
    - Thun heisst jetzt «Comunità Italiana Bern Oberland».
  - **Unsicher, ob sie noch bestehen**: Sierre, Innerschwyz, Chur–Domat/Ems und St. Moritz (nur Angaben von lemissioni.ch).
  - Tessin und Italienischbünden sind nicht drin, weil Italienisch dort Landessprache ist.
- **Spanisch (`es`, 16)**:
  - 13 Missionen. Das deckt sich mit «En Suiza tenemos 13 parroquias» ([kathbern.ch/mcle](https://www.kathbern.ch/mcle/)) und mit der Adressliste von [catolicosensuiza.ch](https://catolicosensuiza.ch/).
  - Dazu 4 «Comunidades de lengua española» der Waadtländer Pastoraleinheiten (Morges, Nyon, Renens, Vevey), die cath-vd als eigene Gemeinschaften führt.
  - Zürich ist seit 2016 eine einzige Mission.
  - Der Eintrag Glarus der nationalen Liste ist die dreisprachige Missione Cattolica Glarus. Sie steht unter Italienisch.
  - Im Tessin, in Neuenburg, im Wallis, in Solothurn und in Graubünden habe ich keine spanische Mission gefunden.
- **Portugiesisch (`pt`, 12)**: keine offizielle Gesamtzahl gefunden. Lausanne hat 11 Gemeinden und Wallis 9 Orte, beide als `kirchen` erfasst.
- **Kroatisch (`hr`, 12)**: entspricht genau der offiziellen Zahl «Danas u Švicarskoj djeluje 12 HKM» ([hkm-movis.ch](https://hkm-movis.ch)). hkm-stgallen.ch ist gekapert (Casino-Werbung) und wurde nicht verwendet.
- **Polnisch (`pl`, 17)**: Ośrodki von [polskamisja.ch](http://www.polskamisja.ch). Zusammengelegt sind Zug mit Luzern, Villeneuve mit Lausanne und Winterthur mit Zürich; St. Gallen, Weinfelden und Eschlikon bilden die «Katholische Mission Ostschweiz». Dazu kommen die Messen im Tessin. Eine offizielle Gesamtzahl gibt es nicht.
- **Albanisch (`sq`, 3)**: Luzern, Aarau und Sirnach, entsprechend [kishakatolike.org](https://kishakatolike.org/en/misionet).
- **Ungarisch (`hu`, 3)**: Zürich, Basel und Genf.
- **Ukrainisch griechisch-katholisch (`uk`, 4)**: Zürich, Bern, Lausanne und Münsterlingen (Sitz der Seelsorgestelle in Konstanz).
- **Slowenisch, slowakisch, tschechisch (`sl`/`sk`/`cs`)**: je 1 Mission für die ganze Schweiz. Die Slowakenmission sitzt jetzt in Freiburg.
- **Tamilisch (`ta`, 1)**: eine Mission für die ganze Schweiz, Sitz Zürich. Die 26 Gottesdienstorte stammen aus dem Monatsplan von srctamil.ch (JSON-Schnittstelle, Nov./Dez. 2026), ohne Zeiten, weil diese monatlich wechseln.
- **Vietnamesisch (`vi`, 1)**: eine Mission, Sitz jetzt Hägendorf SO (zhkath nennt noch Obergösgen). 18 Gottesdienstorte aus dem Gottesdienstplan 2026. Schaan FL liegt nicht in der Schweiz und fehlt deshalb.
- **Englisch (`en`, 7)**: Zürich (St. Anton), Basel (St. Joseph), Bern (Bruder Klaus), Luzern (St. Peter), St. Gallen, Lausanne und Genf. Nicht gefunden: katholische englischsprachige Gemeinschaften in Zug, im Tessin, in Freiburg, Neuenburg und im Wallis. Die Treffer dort sind anglikanisch.
- **Französisch in der Deutschschweiz (`fr`, 1)**: Mission catholique de langue française de Zurich.
  - Die französischsprachigen Pfarreien Sacré-Cœur Basel und «Paroisse catholique de langue française de Berne et environs» sind Personalpfarreien. Sie stehen bereits in `kath-basel-bs.json` bzw. `kath-basel-be.json` und fehlen deshalb hier. Hinweis: In `kath-basel-be.json` ist die Berner Pfarrei offenbar doppelt erfasst. In den übrigen `kath-*.json` habe ich keine Missionen gefunden, die mit dieser Datei doppelt wären.
  - Biel/Bienne hat französischsprachige Territorialpfarreien.
- **Deutsch in der Romandie (`de`, 2)**: Pfarrei St. Michael Lausanne (ganzer Kanton Waadt) und die Communauté germanophone Genf (St-Boniface).
  - Die Personalpfarreien St. Theodul (Sitten) und Heilig Geist (Siders) stehen in `kath-sion.json`.
  - Nicht gefunden: eigene deutschsprachige Seelsorge in Neuenburg und im Tessin.
  - Deutschfreiburg hat Territorialpfarreien.
- **Philippinisch (`tl,en`, 2)**: Deutschschweiz (Sitz Steinhausen ZG; Oberwinterthur, Basel St. Anton und St. Joseph) und Suisse romande (Bussigny).
- **Weitere Sprachen und Riten**:
  - Koreanisch (Nyon)
  - Madagassisch (Saint-Sulpice VD)
  - Maronitisch (Genf, St-Boniface)
  - Chaldäisch (Montreux; Aramäisch/Französisch, `arc,fr`)
  - Syro-Malabarisch (eine Gemeinschaft für die Schweiz, Gottesdienstort Basel St. Anton; syromalabarswiss.com war nicht erreichbar)
  - Syro-Malankara (Köniz)
  - Eritreisch/Ge'ez (`ti`; Sitz Olten, Orte Wabern und Basel St. Clara)
- **Nicht gefunden oder bewusst weggelassen**:
  - chinesische Gemeinschaft
  - koreanische Seelsorge in Zürich (laut Bistum St. Gallen «derzeit in Abklärung»)
  - äthiopisch-katholische Gemeinschaft (in Bern nur äthiopisch-orthodox, nicht katholisch)
  - rumänisch griechisch-katholische und litauische Gemeinschaften
  - brasilianische, kapverdische und lateinamerikanische Gemeinschaften: Sie werden von den portugiesischen bzw. spanischen Missionen betreut.
  - die ASCO (Association Suisse des Chrétiens d'Orient), weil sie ein Verein ist und keine Mission
  - die Petrusbruderschaft und Messen im ausserordentlichen Ritus (keine Sprachmission)
  - Fahrenden-, Zirkus- und Asylseelsorge
- **Grenzen des Modells**: Nationale Missionen (Tamilisch, Vietnamesisch, Philippinisch, Slowenisch, Slowakisch, Tschechisch, Eritreisch) sind je ein Eintrag mit `kirchen` in mehreren Bistümern. `verband` richtet sich nach dem Sitz der Mission.
- **E-Mails**: Übernommen sind nur Funktionsadressen der Missionen, teils auf gmail/bluewin (z. B. `mci.jura@gmail.com`, `hkmticino@gmail.com`), weil die Mission selbst sie so angibt. Die Telefonnummer der maronitischen Pfarrei ist eine Mobilnummer, wird aber als Nummer der Pfarrei geführt.
- **Nicht systematisch abgeglichen**: die Listen von ZG, SZ, UR, GR, SH, SO, NE, FR, TI und VS für die kleinen Sprachgruppen. Die Listen von ZH, BE, BS, LU, SG, VD und GE sind abgeglichen.
