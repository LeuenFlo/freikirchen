# Bericht ref-mitte-b – reformierte Kirchgemeinden AG, BL, BS, LU, ZG, SZ, UR, OW, NW

Stand: Dezember 2026. Alle Angaben von offiziellen Websites der Kantonalkirchen bzw. Kirchgemeinden; Wikipedia nur für den Abgleich.

| Verband/Gebiet | Quelle (Link) | Einträge | offizielle Zahl (mit Beleg-Link) | Lage aus Quelle | Kirchen-Unterliste | GD-Zeiten | Bemerkung |
|---|---|---|---|---|---|---|---|
| ref-ag – Ref. Landeskirche Aargau | [ref-ag.ch/kirchgemeinden-a-z](https://www.ref-ag.ch/kirchgemeinden-a-z) (JSON-Endpunkt `entry-overview/get-list-items`) | 75 | 74 Kirchgemeinden ([Jahresbericht 2023 mit Gemeindestatistik](https://www.ref-ag.ch/synode/2024/04_01-Jahresbericht-2023.-Jahresberichte_inkl.Gemeindestatistik.pdf): «die 74 Aargauer Kirchgemeinden»), dazu die Église réformée de langue française en Argovie | nein (Adressen) | 75/75 (aus Standortangaben + ref-kirchen-ag.ch) | nein | 74 KG (inkl. 2 Kirchgenossenschaften) + EFA |
| ref-bl – Ev.-ref. Kirche Basel-Landschaft | [refbl.ch/…/kirchgemeinden](https://refbl.ch/de/kirche/unsere-kirche/kirchgemeinden) | 31 | 31 («31 Einträge wurden gefunden», gleiche Seite); Wikipedia 35 (Stand 2023) | nein | 3/31 | nein | E-Mails im Verzeichnis verschleiert (Zeichen +1), entschlüsselt |
| ref-bs – Ev.-ref. Kirche Basel-Stadt | [erk-bs.ch/kirchgemeinden](https://www.erk-bs.ch/kirchgemeinden) | 13 | 7 Kirchgemeinden (gleiche Seite: «besteht aus sieben Kirchgemeinden») + italienischsprachige Chiesa | nein | 13/13 | 4 | Untereinheiten mit eigener Kirche einzeln (siehe unten) |
| ref-lu – Ref. Kirche Kanton Luzern | [reflu.ch](https://www.reflu.ch/) (Teilseiten je Gemeinde) | 17 | 10 Kirchgemeinden, davon Luzern mit 8 Teilkirchgemeinden ([Visitationsbericht 2024](https://reflu.ch/landeskirche/05%20Service/03%20Downloads/02%20Synodalrat/Visitationsberichte/Ref_Kirche_KtLU_Visitationsbericht_2024_Web.pdf), S. 6–9) | nein | 16/17 | nein | 9 KG + 8 Teilkirchgemeinden |
| ref-zg – Ref. Kirche Kanton Zug | [ref-zug.ch/…/kirchenbezirke](https://www.ref-zug.ch/unsere-kirche/kirchenbezirke) | 7 | 1 Kirchgemeinde mit 7 Bezirken ([Reformed Church of Zug](https://www.ref-zug.ch/unsere-kirche/reformed-church-of-zug): «a single parish consisting of seven districts») | nein | 7/7 | nein | Bezirke als Einträge |
| ref-sz – Ev.-ref. Kantonalkirche Schwyz | [ref-sz.ch/portrait/kirchgemeinden](https://www.ref-sz.ch/portrait/kirchgemeinden) | 6 | 6 (gleiche Seite) | nein | 4/6 | 2 | Kontakte von den KG-Websites |
| ref-ur – Ev.-Ref. Landeskirche Uri | [ref-uri.ch](https://ref-uri.ch/gottesdienste-andachten/) | 1 | 1 (Landeskirche = einzige Kirchgemeinde, Menü «Kirchgemeinde») | nein | 1/1 (4 Kirchen) | nein (wechselnd) | Kirchen Altdorf, Erstfeld, Andermatt, Göschenen |
| ref-ow – VERKOW Obwalden | [refow.ch/h/infos/kirchengemeinde](https://www.refow.ch/h/infos/kirchengemeinde/) | 2 | 2 (Obwalden und Engelberg, gleiche Seite) | nein | 2/2 | nein | Verband VERKOW |
| ref-nw – Ev.-Ref. Kirche Nidwalden | [nw-ref.ch](https://www.nw-ref.ch/ueber-uns/gesamtkirche) | 3 | 1 Kirchgemeinde mit 3 Gemeindekreisen (Menü «Über uns» auf nw-ref.ch) | nein | 3/3 | nein | Gemeindekreise als Einträge |

Total: 155 Einträge in 9 Dateien. Logos: alle 9 unter `frontend/public/logos/ref-*.svg|png`.

## Aargau (ref-ag.json)
- 74 Kirchgemeinden exakt wie Gemeindestatistik 2023 und heutiges A–Z-Verzeichnis; seit 2023 keine vollzogene Fusion. Laufende Zusammenschlussprozesse (Jahresbericht 2025): Spreitenbach/Wettingen, Ober-/Unterentfelden, Möhlin/Wegenstettertal, Muhen/Rued/Schöftland/Kölliken, Koblenz/Döttingen-Klingnau.
- Kirchgenossenschaften Kaiserstuhl-Fisibach und Schneisingen-Siglistorf: Strasse weggelassen (vermutlich Privatadressen von Vorstandsmitgliedern), ebenso deren persönliche E-Mail/Natel. Schneisingen-Siglistorf feiert in der Kirche Wehntal (Niederweningen ZH), Website = kirche-wehntal.ch.
- Église réformée de langue française en Argovie (EFA, eglise-argovie.ch): Verein, von der Landeskirche mandatiert, mit Delegierten in der Synode (Protokoll 19.11.2025). Adresse c/o Landeskirche (Stritengässli 10), Gottesdienstorte Baden (Temple Oelrainstrasse 23, Chapelle), Buchs (Kirchgemeindehaus), Aarau (Bullingerhaus). Kontaktpersonen/Privatadressen weggelassen.
- Persönliche E-Mails weggelassen bei Döttingen-Klingnau, Kölliken, Leerau, Safenwil; Uerkheim: Mobilnummer durch Festnetz des Pfarramts (kguerkheim.ch) ersetzt.
- Kirchen: aus «Adresse und Standort/weitere Adressen» (reine Kirchgemeindehäuser, Heime und Säle weggelassen) und den Kirchenportraits auf ref-kirchen-ag.ch. Viele Kirchen nur mit Strasse ohne Hausnummer; Google-Maps-Links der Quelle teils falsch, daher keine Koordinaten übernommen.
- Das «Adressverzeichnis der Landeskirche» (Adressbroschüre 2026) ist auf der Website verlinkt, liefert aber 404.

## Basel-Landschaft (ref-bl.json)
- 31 = aktueller Stand. Differenz zu 35 (Wikipedia 2023): Fusion Schafmatt-Wisenberg per 1.1.2025 (Rothenfluh, Oltingen-Wenslingen-Anwil, Rünenberg-Kilchberg-Zeglingen → 1, Synodebeschluss), Langenbruck-Waldenburg-St. Peter (Langenbruck + Waldenburg-St. Peter); die vierte Differenz vermutlich Sissach-Wintersingen (nicht separat belegt).
- Läufelfingen, Reigoldswil-Titterten, Bretzwil-Lauwil: Adresse/Kontakt ergänzt von der eigenen Website; Läufelfingen ohne Strasse (Website nennt keine Büroadresse). Laufental: einzige E-Mail persönlich → weggelassen. Einige Sekretariatsnummern sind Mobilnummern, aber ohne Personennamen als offizielle Sekretariatsnummer publiziert → übernommen.
- Kirchen-Unterliste nur für 3 KG (Quelle nennt keine Kirchen); die übrigen 28 KG brauchen den OSM-Abgleich. Keine fremdsprachige reformierte Gemeinde in BL gefunden.

## Basel-Stadt (ref-bs.json)
- Einträge: Münstergemeinde → Münster, Gellertkirche, St. Jakob (laut Münster-Website «drei selbständige Kirchen … aktive Gemeinden»); Gundeldingen-Bruderholz → Gemeindekreise Zwingli und Titus; Riehen-Bettingen → Gemeindekreise Riehen-Dorf, Kornfeld-Andreas, Bettingen; Basel West («eine Gemeinde, drei Standorte»), Thomas und Kleinbasel je als ein Eintrag mit Kirchen-Unterliste; Eglise française (So 10:00, St-Léonard); Chiesa evangelica di lingua italiana (Waldenser, So 10:00 Niklauskapelle).
- Nicht aufgenommen: Offene Kirche Elisabethen (ökumenische Citykirche), Gastgemeinden im Münster (Anglican Church, ungarische protestantische Gemeinde).
- E-Mails auf den Kirchenweb-Seiten meist nur per Formular → fehlen. Kirchenadressen Kleinbasel (Theodor, Matthäus, Kleinhüningen) nicht in der Quelle.
- Logo: Signet (180 px), die Wortbildmarke gibt es nur in 286×107 px.

## Luzern (ref-lu.json)
- 9 selbständige KG + 8 Teilkirchgemeinden der KG Luzern (uebergeordnet gesetzt); die Gesamtkirchgemeinde Luzern selbst nicht als Eintrag. Horw und Meggen-Adligenswil-Udligenswil waren 2015 noch Teilkirchgemeinden und sind heute eigenständig (Visitationsbericht 2024).
- Reiden: Quelle nennt keine Kirche → ohne Unterliste. Willisau-Hüswil: nur Postfach, daher Adresse Pfarramt/Kirchenzentrum Adlermatte 14.
- Keine fremdsprachige reformierte Gemeinde gefunden (nicht vertieft gesucht).
- Logo: nur Negativ-Variante «sw_neg» auf der Website (Wortteil «reformierte» weiss, auf hellem Grund unsichtbar) – Ersatz durch Positivlogo empfohlen, falls erhältlich.

## Zug (ref-zg.json)
- 7 Bezirke; Bezirk Zug Menzingen Walchwil mit 4 Gottesdienstorten. Sekretariats-E-Mails meist persönlich (vorname.nachname@ref-zug.ch) → nur Funktionsadressen Ägeri und Steinhausen übernommen. «Reformed Church of Zug» = englische Infoseite, keine Gemeinde.

## Schwyz (ref-sz.json)
- 6 KG. Brunnen-Schwyz und Einsiedeln ohne E-Mail (nur persönliche bzw. keine). Höfe ohne Kirchen-Unterliste (Quelle: «von Wollerau und Pfäffikon aus betreut», ohne Kirchennamen). Logo nur 408×93 px.

## Uri, Obwalden, Nidwalden
- UR: eine Kirchgemeinde; Kirchenadressen fehlen in der Quelle.
- OW: zwei Kirchgemeinden (Obwalden alter Kantonsteil mit Kirchen Sarnen, Alpnach, Giswil; Engelberg); Verbandsobjekt = VERKOW, Logo = Signet «ERKO» der KG Obwalden. Giswil: Hausnummer 12 vs. 13 auf zwei Seiten (12 übernommen).
- NW: eine Kirchgemeinde mit 3 Gemeindekreisen; Kirchen mit Adressen (Stans, Stansstad «Oeki», Buochs, Hergiswil) plus Bergkapelle Wirzweli.

## Allgemein
- Gottesdienstzeiten nur, wo regelmässig und in der Quelle genannt (BS, SZ). Koordinaten nirgends übernommen.
- Bewusst weggelassen: Fachstellen, Spital-/Heimseelsorge, Kirchgemeindehäuser ohne Gottesdiensthinweis, Personennamen, persönliche E-Mails/Natelnummern.
