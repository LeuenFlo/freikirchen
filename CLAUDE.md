# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

"Freikirche finden" (formerly "Kirche finden") – prototype web app that shows **Swiss free churches (Freikirchen)** and their services near a location. UX is **map-first and location-first**: the whole app is a full-screen Leaflet map of all free churches; the user's own location (or a searched place) is the starting point – the map then shows that point with the nearest churches around it and the list is sorted by distance. Desktop and phones in landscape have a left panel (search, filters, list of the visible map area or the selected profile); phones in portrait have a floating search bar and a 3-step draggable bottom sheet. The design is **light only** (map tiles and federation logos are made for light backgrounds) – do not add a dark theme. The API filters to `konfession === 'frei'`; the other denominations still exist in the code (`konfession.ts`) but are not shown. Code, identifiers, UI text and docs are in **German (Swiss spelling, no ß)** – keep new code and text consistent with that. `konzept.md` / `konzept-doku.md` hold the product concept (neutrality, inclusion rules, privacy).

## Commands

Run from the repo root (Node.js 22+):

```bash
npm run install:alle        # install backend + frontend deps
npm run backend             # Fastify on http://127.0.0.1:3000, live OSM data (tsx watch)
npm run backend:testdaten   # same, but DATA_SOURCE=fixture – offline fake data, no Overpass calls
npm run frontend            # Angular dev server on http://localhost:4200, proxies /api → :3000
npm test                    # backend tests (node:test via tsx)
```

Backend only (`cd backend`):
- Single test file: `node --import tsx --test test/api.test.ts`
- Single test by name: `node --import tsx --test --test-name-pattern="Kontaktanfragen" test/*.test.ts`
- Typecheck: `npm run typecheck`
- Rebuild the Freikirchen directory: `npm run verzeichnis` (reads `data/verzeichnis-quellen/<verband>.json`, geocodes missing coordinates via geo.admin.ch with a cache in `geocache.json`, writes `data/freikirchen-schweiz.json` + `.csv` for Excel). Sources per Verband: `data/verzeichnis-quellen/QUELLEN.md`; manual fixes to raw data must be logged in `KORREKTUREN.md`
- Refresh Kanton Bern data: `npm run import:be` (downloads the GeoPackage, needs Node 22.13+ for `node:sqlite` and `unzip`; writes `data/religionslandkarte-be.json`)

Static hosting (GitHub Pages, no backend) – this is what users see at https://leuenflo.github.io/freikirchen/. **Every push to `main` builds and publishes the site** (plus a weekly run on Mondays that refreshes the OSM data), so treat a push to `main` as a release. `.github/workflows/pages.yml` runs the backend tests, then `npm --prefix backend run statisch -- ../frontend/public` (whole-Switzerland pipeline incl. one Overpass query → `public/daten/gemeinden.json` + `verbaende.json`, gitignored; `OSM_DATEI=<overpass.json>` reuses a saved response) and `ng build --configuration production,pages --base-href /<repo>/`. The `pages` configuration defines `STATISCHE_DATEN` → `STATISCH` in `core/api.ts`: data from those files, place search directly against geo.admin.ch, no cell loading, contact requests disabled. Keep URLs in the frontend relative (no leading `/`) so the sub-path works.

To run the frontend locally exactly like the published site (no backend needed):

```bash
npm --prefix backend run statisch -- ../frontend/public          # once; one Overpass query for all of Switzerland
cd frontend && npx ng serve --define STATISCHE_DATEN=true        # http://localhost:4200
```

Frontend (`cd frontend`): `npm run build`; Prettier config in `.prettierrc` (printWidth 100, single quotes). There are no frontend tests and no linter: `npx ng build` is the only check that covers the inline templates (`tsc` alone does not), and its production budget warns at 500 kB initial bundle (currently just below). Verify UI changes in a browser at phone width in portrait (bottom sheet, touch) **and** at desktop width (side panel) – the two layouts share components but not CSS.

## Architecture

**Backend** (`backend/src`, Fastify 5, ESM, run directly with tsx – no build step):
- `app.ts` – `buildApp()` defines all REST routes (`/api/gemeinden?verband=`, `/api/gemeinden/:id`, `/api/verzeichnis` (all directory entries for the overview map), `/api/verbaende`, `/api/orte`, `/api/kontaktanfragen`, `/api/health`) with JSON-schema validation (lat/lon are bounded to Switzerland; radius max 25 km). Pipeline per request: `quellen` (raw OSM elements) → `normalisieren.osmZuGemeinde` → `dubletten` → `religionslandkarte.zusammenfuehren` → `verzeichnis.mitVerzeichnis` → filter `frei` → `selbstpflege.mitSelbstpflege` → distance filter/sort. Response has `anzahlProVerband` (key = Verband slug or `ohne`).
- `verzeichnis.ts` – third source: Freikirchen directory compiled from the federations' own location lists (members of Freikirchen.ch, the unions of the Réseau évangélique suisse in the Romandie, further movements such as ICF/Action Biblique/Hillsong, plus two collective lists `res` and `sea` for congregations that are members of RES/SEA but of no listed Verband). `baue-verzeichnis.ts` ranks the lists (Verband < cantonal umbrella `fcelt`/`avee` < `res` < `sea`) and drops a congregation from the higher-ranked list when it is the same one (same name, same own website, or same building *and* a shared name part – never location alone). `SAMMELLISTE`/`FAMILIE` in `verzeichnis.ts` mirror this when matching OSM. Entries within 150 m of an OSM/RLK church (300 m if the same Verband is recognisable on both sides, 1 km if the name is identical too, 50 m if OSM says `ref`; up to 4 km with same Verband when `lageGenau: false`) enrich it (directory name, Verband and website win, `verzeichnis`/`verzeichnisId` set). **Never** match when the other side shows a different Verband (name/website) or has its own website on another domain with no shared name part – distance alone swapped congregations sharing a building (EMK/BewegungPlus Interlaken); the same Verband check guards `religionslandkarte.zusammenfuehren`. Extra OSM points of the same Verband ≤ 80 m from a matched entry are dropped; others become their own `Gemeinde` with id `fk-<verband>-<hash>` and `quelle: 'verzeichnis'`. Also recognises the Verband by name (`verbandSlugAusName`) so every free church gets a `verbandSlug` for its logo. Fixture mode loads `test/fixtures/verzeichnis-beispiel.json`; override with `VERZEICHNIS_DATEI`. Raw data per Verband contains no personal names/contacts (only congregation-level phone/email).
- `quellen.ts` – Overpass + geo.admin.ch clients. Overpass servers in `config.overpassUrls` are tried in order (default `overpass.osm.ch`, Swiss-only and fast, then `overpass-api.de`, which is often overloaded) with an in-memory promise cache (TTL 6 h). In fixture mode it reads `test/fixtures/overpass-beispiel.json` instead of calling Overpass. External failures throw `QuelleFehler` → HTTP 502.
- `konfession.ts` – maps OSM tags/names to `Konfession` (`ref|kath|frei|orth|weitere|unbekannt`) and derives the `verband`. This is where the inclusion rules live (non-trinitarian groups such as `jehovahs_witness`, `latter_day_saints` return `null` → excluded).
- `religionslandkarte.ts` – second source for Kanton Bern only (cantonal open data, attribution required). Entries within ~150 m of an OSM church with a compatible denomination enrich it (cantonal name/denomination win, `ergaenztDurch` set); unmatched entries become their own `Gemeinde` with id `be-<uuid>` and `quelle: 'religionslandkarte-be'`. Loaded only when `DATA_SOURCE=osm`. The import script keeps phone/email only for contacts marked «offiziell».
- `gottesdienste.ts` – parses OSM `service_times` (e.g. `Sa 18:00; Su[1,3] 09:30`).
- `selbstpflege.ts` – merges congregation-maintained data (contact person, description, service times) from `data/selbstpflege.json` keyed by OSM id (`node-123`, `way-…`). Fixture mode uses `data/selbstpflege.testdaten.json`; override with `SELBSTPFLEGE_DATEI`.
- `config.ts` reads env vars **at import time** (`DATA_SOURCE`, `PORT`, `HOST`, `OVERPASS_URL`, `USER_AGENT`, `CACHE_TTL_MIN`, …). Tests therefore set `process.env.DATA_SOURCE='fixture'` / `NODE_ENV='test'` *before* dynamically importing `../src/app` and use `app.inject()`.

**Frontend** (`frontend/src/app`, Angular 22, standalone components, Signals, zoneless, inline templates, lazy-loaded routes in `app.routes.ts`, component selector prefix `kf-`):
- `app.routes.ts` – `KartenSeite` (pages/karten-seite.ts) is the persistent shell: map + header (`ui/suche`, `ui/filter`) + locate button + panel/bottom sheet. Child routes render inside the panel: `''` → `pages/uebersicht` (list / service schedule of the visible area), `gemeinde/:id` → `pages/gemeinde`, `gemerkt`.
- Bottom sheet (portrait phones; the media query `(max-width: 899px) and (orientation: portrait), (max-width: 599px)` exists in both `karten-seite.ts` and `styles.css` – keep them in sync): the panel always has the height of the largest step and is moved with `transform` (set imperatively, not via bindings, so dragging stays smooth). Steps `klein`/`halb`/`voll`; touch gestures on the whole sheet: below `voll` a swipe resizes the sheet and the content does not scroll, at `voll` the content scrolls and a pull-down at scroll position 0 collapses it. The component publishes `--sheet` (visible sheet height, capped at `halb`; map buttons/attribution/toast sit above it) and `--sicht` (visual viewport height without the on-screen keyboard) on `<html>`, measures the safe-area insets via `.rand-probe`, and reports the covered map area to `KartenStore.verdeckt` so the map centres targets in the visible part.
- `core/karte-store.ts` – `KartenStore`, the single source of truth for map, list and profile: `basis` = all directory entries from `/api/verzeichnis` (no Overpass); at zoom ≥ `DETAIL_ZOOM` (13) it loads `/api/gemeinden` for fixed 0.1° grid cells (radius 7 km, so backend/Overpass caches hit) and merges them (`verzeichnisId` replaces the directory entry → no duplicates). Also holds filters (persisted in `kf-filter`), viewport (`ausschnitt`), selection/hover, `fokus` commands and `verdeckt` (px hidden by header/sheet, used when centring). Location: `ortung()` (Geolocation API; the position stays in memory only – never store or send it), `standort`, `suchort` (place picked in the search) and `bezug` (reference point for order and distances in the list: searched place while in view, else own location, else map centre). `zeigeUmgebung()` asks the map to centre on that point, zoomed so the nearest churches fit around it; it is re-run when filters change. `zeigeHover()` ignores hover on touch devices.
- `ui/karte.ts` – map: distance-based clustering below zoom 14 (bubble with a ring in Verband colours), logo pins (`ui/verband-logo.ts` → `logoMarkerHtml`) above, fan-out for churches at the same address, hover/selection highlighting synced with the list. Last viewport is stored in `kf-ansicht`. Note Leaflet's `.leaflet-marker-pane img {max-width:none !important}` – pin CSS overrides it.
- iPhone specifics live in `index.html` (viewport-fit=cover, light-only colour scheme, home-screen meta tags, `public/manifest.webmanifest`, icons in `public/icons/`) and `styles.css` (safe-area insets, no rubber-banding, `touch-action`, hover styles only inside `@media (hover:hover)`, inputs ≥ 16px so Safari does not zoom). There is no service worker. Route links open Apple Maps on iOS, a `geo:` URI on Android and OSM directions elsewhere (`pages/gemeinde.ts`).
- `core/stores.ts` – `MerklisteStore` (bookmarks, localStorage via `core/speicher.ts`), `VerbandStore` (`/api/verbaende`, logos/colours), `Toast`.
- `core/models.ts` mirrors `backend/src/types.ts` by hand – change both when the API shape changes. Logos live in `frontend/public/logos/<slug>.*` (© the federations – keep the credit line).

## Constraints to respect

- Contact requests (`POST /api/kontaktanfragen`) reveal religious interest (special category under Swiss DSG Art. 5 lit. c): require explicit consent, never store them and never log personal data. The prototype sends nothing.
- OSM data is ODbL – keep the visible attribution, and keep self-maintained data separate from OSM data. The Religionslandkarte needs a visible source credit wherever its data appears.
- Overpass usage policy requires an identifiable `USER_AGENT`; rely on the cache rather than adding extra Overpass queries.
