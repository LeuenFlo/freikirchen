# Korrekturen an den Rohdaten (Landeskirchen-Verzeichnis)

Hier steht jede Änderung an den Rohdaten in `landeskirchen-quellen/*.json`, die nach der Erfassung von Hand gemacht wurde.
Korrekturen an einzelnen Angaben während der Erfassung (z. B. Fehler in einer Quelle) stehen in den Berichten unter `berichte/`.

## 5.12.2026 – Dubletten zwischen den Dateien

Dieselbe Kirchgemeinde bzw. Pfarrei stand in zwei Listen: bei Kirchgemeinden über die Kantonsgrenze und bei
Personalpfarreien bzw. anderssprachigen Gemeinden, die sowohl ein Bistum als auch die Missionsliste führt.
Regel: Der Eintrag bleibt dort, wo die Kirche steht bzw. wo die Angaben vollständiger sind (mit Gottesdienstorten).

| Entfernt aus | Eintrag | bleibt in | Grund |
|---|---|---|---|
| `ref-so.json` | Reformierte Kirchgemeinde Erlinsbach | `ref-ag.json` | eine Kirchgemeinde für Erlinsbach AG und SO; Kirche und Sekretariat in Erlinsbach AG |
| `ref-bejuso.json` | Reformierte Kirchgemeinde Kerzers | `ref-fr.json` | Kerzers liegt im Kanton Freiburg; beide Kantonalkirchen führen die Kirchgemeinde |
| `ref-fr.json` | Evangelisch-reformierte Kirchgemeinde Ferenbalm | `ref-bejuso.json` | Kirche im Kanton Bern; dort mit Koordinaten der Religionslandkarte |
| `ref-tg.json` | Evangelische Kirchgemeinde Burg | `ref-sh.json` | Kirche und Sekretariat in Stein am Rhein (Staatsvertrag SH/TG); dort mit Kirche und E-Mail |
| `kath-lgf-ge.json` | Paroisse maronite Saints Charbel et Nimatullah | `kath-missionen.json` | ostkirchliche Personalpfarrei; die Missionsliste führt sie mit Sprache |
| `kath-basel-bs.json` | Parrocchia San Pio X (Parrocchia cattolica italiana) | `kath-missionen.json` | italienische Personalpfarrei; die Missionsliste führt ihre beiden Gottesdienstorte |
| `kath-missionen.json` | Deutschsprachige Pfarrei St. Michael (Kanton Waadt) | `kath-lgf-vd.json` | im Annuaire des Bistums geführt |
| `kath-missionen.json` | Communauté catholique germanophone (Genf) | `kath-lgf-ge.json` | im Annuaire des Bistums geführt (St-Boniface) |
