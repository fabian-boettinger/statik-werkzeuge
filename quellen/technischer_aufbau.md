---

## Technischer Aufbau

*Dieser Abschnitt richtet sich an Entwickler. Für die Nutzung der Werkzeuge ist er nicht nötig.*

Jedes Werkzeug ist eine einzelne HTML-Datei mit eingebettetem JavaScript, ohne Build-Schritt und ohne externe Bibliotheken (Ausnahme: Kartenbibliothek Leaflet im Lastzonen-Werkzeug, lokal abgelegt). Veröffentlicht wird der Ordner unverändert über GitHub Pages.

| Pfad | Inhalt |
|---|---|
| `index.html` | Startseite, erzeugt aus `quellen/werkzeuge.json` mit `quellen/seite_bauen.py` |
| `tools/*.html` | die Werkzeuge |
| `tools/lastzonen/` | Lastzonen-Werkzeug mit Schriften (`fonts/`) und Leaflet (`vendor/`) |
| `assets/plankopf.js` | Kopf- und Fußzeile für den Ausdruck |
| `assets/formel.js` | einheitlicher Formelsatz: schreibt Indizes wie `f_c,0,k` tiefgestellt |
| `assets/sammlung.css` | gemeinsamer Fuß mit Haftungshinweis |
| `datenschutz.html` | Datenschutzhinweis für die ganze Sammlung |
| `screenshots/` | Vorschaubilder der Startseite |
| `quellen/` | Textquelle der Startseite, Build-Skripte und Daten des Lastzonen-Werkzeugs |

Startseite und README neu erzeugen: `python quellen/seite_bauen.py`

### Lastzonen-Werkzeug

`tools/lastzonen/index.html` wird erzeugt, nicht von Hand bearbeiten. Bausteine in `quellen/lastzonen/`:

| Datei | Inhalt |
|---|---|
| `page_head.html` | HTML-Gerüst und CSS der Seite |
| `app.js` | Logik: Namensabgleich, Regelauswahl, Lastformeln, Karte, Ortssuche |
| `zonen.json` | Zuordnungsregeln für Schnee, Wind und Erdbeben, erzeugt aus den DIBt-Tabellen |
| `build_zonen.py` | erzeugt `zonen.json` aus den DIBt-Excel-Dateien (benötigt `openpyxl`) |
| `assemble.py` | baut `tools/lastzonen/index.html` aus `page_head.html`, `zonen.json` und `app.js` |
| `test_lookup.js` | Stichproben der Zuordnung für ausgewählte Gemeinden |

Die DIBt-Excel-Dateien liegen nicht im Repository.

**Aktualisieren bei neuen DIBt-Tabellen**

1. Die drei Excel-Dateien von der [DIBt-Seite „Technische Baubestimmungen“](https://www.dibt.de/de/wir-bieten/technische-baubestimmungen) in einen Ordner außerhalb des Repositorys laden.
2. Den neuen Stand in `build_zonen.py` (Feld `stand`) eintragen und die Regeln erzeugen:
   `python quellen/lastzonen/build_zonen.py <ordner-mit-xlsx> quellen/lastzonen/zonen.json`
3. Stichproben prüfen und mit den Tabellen vergleichen:
   `node quellen/lastzonen/test_lookup.js quellen/lastzonen/app.js quellen/lastzonen/zonen.json`
4. Seite neu bauen: `python quellen/lastzonen/assemble.py`
5. `tools/lastzonen/index.html` im Browser öffnen und einige Standorte von Hand gegen die Tabellen prüfen.

`build_zonen.py` enthält von Hand gepflegte Sonderregeln und setzt den Blattaufbau der Tabellen voraus. Bei geänderten Tabellen ist das Skript zu prüfen.

### Datenquellen (Lastzonen)

- Zuordnung der Schneelastzonen nach Verwaltungsgrenzen, DIBt, Stand 07.02.2023
- Zuordnung der Windzonen nach Verwaltungsgrenzen, DIBt, Stand 02.06.2022
- Zuordnung der Erdbebenzonen und Untergrundklassen, DIBt, Stand 02.06.2022
- **Karte:** TopPlusOpen. Kartendarstellung: © [BKG](https://www.bkg.bund.de) (Jahr des Abrufs) [dl-de/by-2-0](https://www.govdata.de/dl-de/by-2-0), Datenquellen: <https://sgx.geodatenzentrum.de/web_public/gdz/datenquellen/datenquellen_topplusopen.html>
- **Ortssuche:** [Nominatim](https://nominatim.org). Daten © [OpenStreetMap](https://www.openstreetmap.org/copyright)-Mitwirkende, Open Database License (ODbL)
- **Geländehöhe:** [Open-Meteo.com](https://open-meteo.com/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); Höhenmodell Copernicus DEM GLO-90, © ESA/Copernicus

Die DIBt-Tabellen stehen unter <https://www.dibt.de/de/wir-bieten/technische-baubestimmungen>.

### Nutzungsbedingungen der Dienste (Lastzonen)

- **Nominatim** ([Usage Policy](https://operations.osmfoundation.org/policies/nominatim/)): höchstens 1 Anfrage pro Sekunde über alle Nutzer der Seite zusammen, kein Massenbetrieb, keine Suchvorschläge beim Tippen, gleiche Anfragen nicht wiederholen. Die Seite drosselt je Browser auf 1 Anfrage pro Sekunde und merkt sich Ergebnisse für die Sitzung.
- **Open-Meteo** ([Terms](https://open-meteo.com/en/terms)): kostenlos nur für nicht-kommerzielle Nutzung, unter 10 000 Abrufen pro Tag. Kommerzielle Nutzung erfordert einen bezahlten Zugang.
- **TopPlusOpen** ([BKG](https://gdz.bkg.bund.de/index.php/default/wmts-topplusopen-wmts-topplus-open.html)): Datenlizenz Deutschland – Namensnennung – Version 2.0, Quellenvermerk wie oben.

### Fremdkomponenten

Die folgenden Komponenten stammen von Dritten und stehen unter deren eigenen Lizenzen; die Lizenzdateien liegen im jeweiligen Ordner.

| Komponente | Version | Lizenz | Ordner |
|---|---|---|---|
| Leaflet | 1.9.4 | BSD 2-Clause, © Volodymyr Agafonkin | `tools/lastzonen/vendor/leaflet/` (`LICENSE`) |
| Source Sans 3 (Adobe) | Google Fonts v20, variabel, Teilsätze latin und latin-ext | SIL Open Font License 1.1 | `tools/lastzonen/fonts/source-sans-3/` (`OFL.txt`) |
| IBM Plex Mono (IBM) | Google Fonts v23, Schnitt 400, Teilsätze latin und latin-ext | SIL Open Font License 1.1 | `tools/lastzonen/fonts/ibm-plex-mono/` (`OFL.txt`) |
