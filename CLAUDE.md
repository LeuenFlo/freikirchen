# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

"Freikirche finden" (formerly "Kirche finden") – prototype web app that shows **Swiss free churches (Freikirchen)** and their services near a location. UX is **map-first**: the whole app is a full-screen Leaflet map of all free churches; desktop has a left panel (search, filters, list of the visible map area or the selected profile), mobile has a floating search bar and a 3-step draggable bottom sheet. The API filters to `konfession === 'frei'`; the other denominations still exist in the code (`konfession.ts`) but are not shown. Code, identifiers, UI text and docs are in **German (Swiss spelling, no ß)** – keep new code and text consistent with that. `konzept.md` / `konzept-doku.md` hold the product concept (neutrality, inclusion rules, privacy).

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

Static hosting (GitHub Pages, no backend): `.github/workflows/pages.yml` runs `npm --prefix backend run statisch -- ../frontend/public` (whole-Switzerland pipeline incl. one Overpass query → `public/daten/gemeinden.json` + `verbaende.json`, gitignored; `OSM_DATEI=<overpass.json>` reuses a saved response) and `ng build --configuration production,pages --base-href /<repo>/`. The `pages` configuration defines `STATISCHE_DATEN` → `STATISCH` in `core/api.ts`: data from those files, place search directly against geo.admin.ch, no cell loading, contact requests disabled. Keep URLs in the frontend relative (no leading `/`) so the sub-path works.

Frontend (`cd frontend`): `npm run build`; Prettier config in `.prettierrc` (printWidth 100, single quotes). There are no frontend tests.

## Architecture

**Backend** (`backend/src`, Fastify 5, ESM, run directly with tsx – no build step):
- `app.ts` – `buildApp()` defines all REST routes (`/api/gemeinden?verband=`, `/api/gemeinden/:id`, `/api/verzeichnis` (all directory entries for the overview map), `/api/verbaende`, `/api/orte`, `/api/kontaktanfragen`, `/api/health`) with JSON-schema validation (lat/lon are bounded to Switzerland; radius max 25 km). Pipeline per request: `quellen` (raw OSM elements) → `normalisieren.osmZuGemeinde` → `dubletten` → `religionslandkarte.zusammenfuehren` → `verzeichnis.mitVerzeichnis` → filter `frei` → `selbstpflege.mitSelbstpflege` → distance filter/sort. Response has `anzahlProVerband` (key = Verband slug or `ohne`).
- `verzeichnis.ts` – third source: Freikirchen directory compiled from the federations' own location lists (members of Freikirchen.ch + ICF). Entries within 150 m of an OSM/RLK church (300 m if the same Verband is recognisable on both sides, 50 m if OSM says `ref`; up to 4 km with same Verband when `lageGenau: false`) enrich it (directory name, Verband and website win, `verzeichnis`/`verzeichnisId` set). **Never** match when the other side shows a different Verband (name/website) or has its own website on another domain with no shared name part – distance alone swapped congregations sharing a building (EMK/BewegungPlus Interlaken); the same Verband check guards `religionslandkarte.zusammenfuehren`. Extra OSM points of the same Verband ≤ 80 m from a matched entry are dropped; others become their own `Gemeinde` with id `fk-<verband>-<hash>` and `quelle: 'verzeichnis'`. Also recognises the Verband by name (`verbandSlugAusName`) so every free church gets a `verbandSlug` for its logo. Fixture mode loads `test/fixtures/verzeichnis-beispiel.json`; override with `VERZEICHNIS_DATEI`. Raw data per Verband contains no personal names/contacts (only congregation-level phone/email).
- `quellen.ts` – Overpass + geo.admin.ch clients. Overpass servers in `config.overpassUrls` are tried in order (default `overpass.osm.ch`, Swiss-only and fast, then `overpass-api.de`, which is often overloaded) with an in-memory promise cache (TTL 6 h). In fixture mode it reads `test/fixtures/overpass-beispiel.json` instead of calling Overpass. External failures throw `QuelleFehler` → HTTP 502.
- `konfession.ts` – maps OSM tags/names to `Konfession` (`ref|kath|frei|orth|weitere|unbekannt`) and derives the `verband`. This is where the inclusion rules live (non-trinitarian groups such as `jehovahs_witness`, `latter_day_saints` return `null` → excluded).
- `religionslandkarte.ts` – second source for Kanton Bern only (cantonal open data, attribution required). Entries within ~150 m of an OSM church with a compatible denomination enrich it (cantonal name/denomination win, `ergaenztDurch` set); unmatched entries become their own `Gemeinde` with id `be-<uuid>` and `quelle: 'religionslandkarte-be'`. Loaded only when `DATA_SOURCE=osm`. The import script keeps phone/email only for contacts marked «offiziell».
- `gottesdienste.ts` – parses OSM `service_times` (e.g. `Sa 18:00; Su[1,3] 09:30`).
- `selbstpflege.ts` – merges congregation-maintained data (contact person, description, service times) from `data/selbstpflege.json` keyed by OSM id (`node-123`, `way-…`). Fixture mode uses `data/selbstpflege.testdaten.json`; override with `SELBSTPFLEGE_DATEI`.
- `config.ts` reads env vars **at import time** (`DATA_SOURCE`, `PORT`, `HOST`, `OVERPASS_URL`, `USER_AGENT`, `CACHE_TTL_MIN`, …). Tests therefore set `process.env.DATA_SOURCE='fixture'` / `NODE_ENV='test'` *before* dynamically importing `../src/app` and use `app.inject()`.

**Frontend** (`frontend/src/app`, Angular 22, standalone components, Signals, zoneless, inline templates, lazy-loaded routes in `app.routes.ts`, component selector prefix `kf-`):
- `app.routes.ts` – `KartenSeite` (pages/karten-seite.ts) is the persistent shell: map + header (`ui/suche`, `ui/filter`) + panel/bottom sheet (drag & snap logic lives here). Child routes render inside the panel: `''` → `pages/uebersicht` (list / service schedule of the visible area), `gemeinde/:id` → `pages/gemeinde`, `gemerkt`.
- `core/karte-store.ts` – `KartenStore`, the single source of truth for map, list and profile: `basis` = all directory entries from `/api/verzeichnis` (no Overpass); at zoom ≥ `DETAIL_ZOOM` (13) it loads `/api/gemeinden` for fixed 0.1° grid cells (radius 7 km, so backend/Overpass caches hit) and merges them (`verzeichnisId` replaces the directory entry → no duplicates). Also holds filters (persisted in `kf-filter`), viewport (`ausschnitt`), selection/hover, own location, `fokus` commands and `verdeckt` (px hidden by the sheet, used when centring).
- `ui/karte.ts` – map: distance-based clustering below zoom 14 (bubble with a ring in Verband colours), logo pins (`ui/verband-logo.ts` → `logoMarkerHtml`) above, fan-out for churches at the same address, hover/selection highlighting synced with the list. Last viewport is stored in `kf-ansicht`. Note Leaflet's `.leaflet-marker-pane img {max-width:none !important}` – pin CSS overrides it.
- `core/stores.ts` – `MerklisteStore` (bookmarks, localStorage via `core/speicher.ts`), `VerbandStore` (`/api/verbaende`, logos/colours), `Toast`.
- `core/models.ts` mirrors `backend/src/types.ts` by hand – change both when the API shape changes. Logos live in `frontend/public/logos/<slug>.*` (© the federations – keep the credit line).

## Constraints to respect

- Contact requests (`POST /api/kontaktanfragen`) reveal religious interest (special category under Swiss DSG Art. 5 lit. c): require explicit consent, never store them and never log personal data. The prototype sends nothing.
- OSM data is ODbL – keep the visible attribution, and keep self-maintained data separate from OSM data. The Religionslandkarte needs a visible source credit wherever its data appears.
- Overpass usage policy requires an identifiable `USER_AGENT`; rely on the cache rather than adding extra Overpass queries.
