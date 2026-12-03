/**
 * Baut das Freikirchen-Verzeichnis aus den Rohdaten der Verbände.
 *
 *   data/verzeichnis-quellen/<verband>.json   Rohdaten pro Verband (von den Verbands-Websites erfasst)
 *   ../frontend/public/logos/<verband>.*       Verbandslogos
 *   → data/freikirchen-schweiz.json            von der App geladen
 *   → data/freikirchen-schweiz.csv             zum Ansehen in Excel (Semikolon, UTF-8)
 *
 * Fehlende Koordinaten werden über geo.admin.ch geokodiert (Cache: data/verzeichnis-quellen/geocache.json).
 * Aufruf: npm run verzeichnis
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { config } from '../src/config';
import { distanzKm, trefferPasst } from '../src/geo';
import { parseServiceTimes } from '../src/gottesdienste';
import type { Verband } from '../src/types';
import type { Verzeichnis, VerzeichnisEintrag } from '../src/verzeichnis';

const pfad = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const QUELLEN = pfad('../data/verzeichnis-quellen/');
const LOGOS = pfad('../../frontend/public/logos/');
const CACHE_DATEI = QUELLEN + 'geocache.json';

interface RohVerband {
  slug: string; name: string; kurzname: string; website: string; farbe?: string;
  standortListeUrl?: string; logoHell?: boolean; bemerkung?: string;
}
interface RohGemeinde {
  name: string; strasse?: string; plz?: string; ort?: string; kanton?: string; lat?: number; lon?: number;
  website?: string; email?: string; telefon?: string; gottesdienste?: string; sprache?: string; quelleUrl?: string;
}

const leer = (s: unknown) => (typeof s === 'string' && s.trim() ? s.trim() : undefined);
const inSchweiz = (lat: number, lon: number) => lat >= 45.7 && lat <= 47.9 && lon >= 5.8 && lon <= 10.6;

/** "So 10:00; Sa 18:00" (deutsch) → "Su 10:00; Sa 18:00" (OSM-Format, das gottesdienste.ts liest). */
export function gottesdiensteNachOsm(roh: string | undefined): string | undefined {
  const s = leer(roh);
  if (!s) return undefined;
  const tage: Record<string, string> = { Mo: 'Mo', Di: 'Tu', Mi: 'We', Do: 'Th', Fr: 'Fr', Sa: 'Sa', So: 'Su' };
  const osm = s.replace(/\b(Mo|Di|Mi|Do|Fr|Sa|So)\b/g, (t) => tage[t]).replace(/(\d{1,2})\.(\d{2})/g, '$1:$2');
  return parseServiceTimes(osm).length ? osm : s;
}

// --- Geokodierung (geo.admin.ch) ---
type Treffer = { lat: number; lon: number; genau: boolean } | null;
const cache: Record<string, Treffer> = existsSync(CACHE_DATEI) ? JSON.parse(readFileSync(CACHE_DATEI, 'utf8')) : {};

async function suche(text: string, origins: string, limit = 3): Promise<{ lat: number; lon: number; origin: string; label: string }[]> {
  const url = `${config.geoAdminUrl}?type=locations&limit=${limit}&sr=4326&origins=${origins}&searchText=${encodeURIComponent(text)}`;
  const res = await fetch(url, { headers: { 'User-Agent': config.userAgent } });
  if (!res.ok) throw new Error(`geo.admin.ch ${res.status}`);
  const j = (await res.json()) as { results?: { attrs: { lat: number; lon: number; origin: string; label: string } }[] };
  return (j.results ?? []).map((r) => r.attrs);
}

async function geokodieren(g: RohGemeinde): Promise<Treffer> {
  const strasse = leer(g.strasse), plz = leer(g.plz), ort = leer(g.ort);
  const schluessel = [strasse, plz, ort].join('|');
  if (schluessel in cache) return cache[schluessel];
  let t: Treffer = null;
  if (strasse && (plz || ort)) {
    // Abgekürzte Strassen («Seminarstr. 37») findet die Suche schlechter; Biel schreibt «Jakob-Strasse» statt «Jakobstrasse».
    const text = strasse.replace(/str\.(?=\s|\d|$)/i, 'strasse');
    for (const variante of new Set([text, text.replace(/([a-zäöü])strasse\b/i, '$1-Strasse')])) {
      // Nur übernehmen, wenn PLZ bzw. Ort passen (sonst ist es oft dieselbe Strasse in einem anderen Ort) und Strasse/Hausnummer stimmen.
      const treffer = (await suche(`${variante} ${plz ?? ''} ${ort ?? ''}`, 'address', 10)).filter((x) => (plz ? x.label.includes(plz) : !ort || x.label.toLowerCase().includes(ort.toLowerCase())));
      const r = treffer.find((x) => trefferPasst(variante, x.label)) ?? treffer.find((x) => trefferPasst(variante, x.label, true));
      if (r) { t = { lat: r.lat, lon: r.lon, genau: true }; break; }
    }
  }
  if (!t && (plz || ort)) {
    const r = (await suche(`${plz ?? ''} ${ort ?? ''}`.trim(), 'zipcode,gg25'))[0];
    if (r) t = { lat: r.lat, lon: r.lon, genau: false };
  }
  if (!t && ort) {
    // Weiler ohne eigene PLZ (z. B. Les Ecorcheresses): Ortsnamen im swisstopo-Namenbuch suchen
    const r = (await suche(ort, 'gazetteer'))[0];
    if (r) t = { lat: r.lat, lon: r.lon, genau: false };
  }
  cache[schluessel] = t;
  await new Promise((r) => setTimeout(r, 120)); // geo.admin.ch schonen
  return t;
}

// --- Aufbau ---
const id = (slug: string, g: RohGemeinde) =>
  `fk-${slug}-` + createHash('sha1').update([g.name, g.plz, g.strasse].map((x) => (x ?? '').toLowerCase().trim()).join('|')).digest('hex').slice(0, 8);

const normName = (n: string) => n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

async function main() {
  const logos = existsSync(LOGOS) ? readdirSync(LOGOS) : [];
  const verbaende: Verband[] = [];
  const gemeinden: VerzeichnisEintrag[] = [];
  const probleme: string[] = [];

  for (const datei of readdirSync(QUELLEN).filter((f) => f.endsWith('.json') && f !== 'geocache.json').sort()) {
    const roh = JSON.parse(readFileSync(QUELLEN + datei, 'utf8')) as { verband: RohVerband; gemeinden: RohGemeinde[] };
    const v = roh.verband;
    const logo = logos.find((l) => l.replace(/\.[a-z]+$/, '') === v.slug);
    let anzahl = 0;
    for (const g of roh.gemeinden) {
      let lat = g.lat, lon = g.lon, genau = lat != null && lon != null;
      if (genau && !inSchweiz(lat!, lon!)) { probleme.push(`${v.slug}: ${g.name} ausserhalb der Schweiz – übersprungen`); continue; }
      if (!genau) {
        const t = await geokodieren(g);
        if (!t) { probleme.push(`${v.slug}: ${g.name} (${g.plz ?? ''} ${g.ort ?? ''}) nicht geokodierbar – übersprungen`); continue; }
        ({ lat, lon, genau } = t);
      }
      gemeinden.push({
        id: id(v.slug, g), verband: v.slug, name: g.name.trim(),
        lat: Math.round(lat! * 1e6) / 1e6, lon: Math.round(lon! * 1e6) / 1e6, lageGenau: genau,
        strasse: leer(g.strasse), plz: leer(g.plz), ort: leer(g.ort), kanton: leer(g.kanton),
        // Manche Verbände verlinken statt einer Gemeinde-Website nur ihre Standortliste.
        website: leer(g.website) === leer(v.standortListeUrl) ? undefined : leer(g.website), email: leer(g.email), telefon: leer(g.telefon),
        gottesdienste: gottesdiensteNachOsm(g.gottesdienste), sprache: leer(g.sprache), quelleUrl: leer(g.quelleUrl),
      });
      anzahl++;
    }
    verbaende.push({
      slug: v.slug, name: v.name, kurzname: v.kurzname, website: v.website, logo, logoHell: v.logoHell || undefined,
      farbe: v.farbe ?? '#13836F', standortListeUrl: v.standortListeUrl, anzahl,
    });
  }

  // Dubletten über Verbände hinweg. Rang 0 = Verband/Bewegung, Rang 1 = kantonaler Dachverband (FCELT, AVEE: führt
  // Gemeinden, die auch bei ihrem Bundesverband stehen), Rang 2/3 = Dachverband mit Einzelmitgliedern (RES, SEA),
  // Rang 4 = einzeln geprüfte Gemeinden ohne Verband («weitere»).
  // Steht dieselbe Gemeinde in zwei Listen, gilt der Eintrag mit dem tieferen Rang. Gleiche ID (doppelt erfasst)
  // wird ebenfalls entfernt. Bei gleichem Rang wird nichts entfernt, nur gemeldet.
  const RANG: Record<string, number> = { fcelt: 1, avee: 1, res: 2, sea: 3, weitere: 4 };
  const rang = (slug: string) => RANG[slug] ?? 0;
  const host = (u?: string) => { try { return new URL(u!).hostname.replace(/^www\./, '').toLowerCase(); } catch { return ''; } };
  // Hosts, die viele Gemeinden teilen (soziale Medien, Baukästen, Verbandsseiten), sagen nichts über Gleichheit.
  const SAMMELHOST = /(^|\.)(facebook|instagram|youtube|linktr|google|churchcenter|wixsite|webself|wordpress|jimdofree|jimdosite|weebly|site123)\./;
  const verbandsHosts = new Set(verbaende.map((v) => host(v.website)).filter(Boolean));
  const eigenerHost = (g: VerzeichnisEintrag) => { const h = host(g.website); return h && !SAMMELHOST.test(h + '.') && !verbandsHosts.has(h) ? h : ''; };
  const ALLGEMEIN = new Set(['kirche', 'freikirche', 'gemeinde', 'evangelische', 'evangelisch', 'christliche', 'church', 'eglise', 'chiesa', 'evangelica',
    'evangelique', 'cristiana', 'chretienne', 'zentrum', 'centre', 'centro', 'gemeinschaft', 'communaute', 'paroisse', 'poste', 'libre', 'reveil']);
  const teile = (g: VerzeichnisEintrag) => { const o = new Set(normName(g.ort ?? '').split(' ')); return normName(g.name).split(' ').filter((w) => w.length >= 4 && !ALLGEMEIN.has(w) && !o.has(w)); };
  // Kürzel wie «CEP» stehen für die Anfangsbuchstaben eines ausgeschriebenen Namens («Comunità Evangelica Pentecostale»).
  const kuerzelPasst = (a: VerzeichnisEintrag, b: VerzeichnisEintrag) => {
    const initialen = normName(b.name).split(' ').map((w) => w[0]).join('');
    return normName(a.name).split(' ').some((w) => w.length >= 2 && w.length <= 5 && initialen.includes(w));
  };
  // Dieselbe Gemeinde: gleicher Name, gleiche eigene Website oder gleiches Gebäude mit gemeinsamem Namensteil.
  // Die Lage allein genügt nie – im selben Gebäude sind oft zwei Gemeinden zu Gast.
  const gleicheGemeinde = (a: VerzeichnisEintrag, b: VerzeichnisEintrag): boolean => {
    const d = distanzKm(a.lat, a.lon, b.lat, b.lon);
    if (d > 20) return false;
    if (normName(a.name) === normName(b.name)) return true;
    const ha = eigenerHost(a);
    if (ha && ha === eigenerHost(b)) return true;
    // Gleiches Gebäude: beide Lagen genau und < 100 m, oder dieselbe Adresse (auch wenn sie nicht genau geokodiert werden konnte).
    const gleicheAdresse = !!a.strasse && !!b.strasse && normName(a.strasse) === normName(b.strasse) && (a.plz === b.plz || normName(a.ort ?? '') === normName(b.ort ?? ''));
    if (!(gleicheAdresse || (a.lageGenau && b.lageGenau && d < 0.1))) return false;
    return teile(a).some((w) => teile(b).includes(w)) || kuerzelPasst(a, b) || kuerzelPasst(b, a);
  };
  const weg = new Set<number>();
  const ids = new Set<string>();
  gemeinden.forEach((a, i) => {
    if (ids.has(a.id)) { weg.add(i); return; }
    ids.add(a.id);
    const ra = rang(a.verband);
    if (!ra) return;
    const andere = gemeinden.find((b) => rang(b.verband) < ra && gleicheGemeinde(a, b));
    if (andere) { weg.add(i); probleme.push(`${a.verband}: ${a.name} = ${andere.name} (${andere.verband}) – dort geführt`); }
  });
  gemeinden.forEach((a, i) => {
    if (weg.has(i)) return;
    const b = gemeinden.find((x, j) => j > i && !weg.has(j) && x.verband !== a.verband && rang(x.verband) === rang(a.verband) && gleicheGemeinde(a, x));
    if (b) probleme.push(`evtl. doppelt: ${a.name} (${a.verband}) / ${b.name} (${b.verband})`);
  });
  const final = gemeinden.filter((_, i) => !weg.has(i));
  for (const v of verbaende) v.anzahl = final.filter((g) => g.verband === v.slug).length;
  verbaende.sort((a, b) => b.anzahl - a.anzahl);

  const vz: Verzeichnis = { stand: new Date().toISOString().slice(0, 10), verbaende, gemeinden: final };
  writeFileSync(pfad('../data/freikirchen-schweiz.json'), JSON.stringify(vz, null, 1) + '\n');
  writeFileSync(CACHE_DATEI, JSON.stringify(cache, null, 1) + '\n');

  const spalten = ['verband', 'name', 'strasse', 'plz', 'ort', 'kanton', 'lat', 'lon', 'lageGenau', 'website', 'email', 'telefon', 'gottesdienste', 'sprache', 'quelleUrl', 'id'] as const;
  const zelle = (x: unknown) => { const s = x == null ? '' : String(x); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const kurz = Object.fromEntries(verbaende.map((v) => [v.slug, v.kurzname]));
  const csv = [spalten.join(';'), ...final.map((g) => spalten.map((s) => zelle(s === 'verband' ? kurz[g.verband] : g[s])).join(';'))].join('\r\n');
  writeFileSync(pfad('../data/freikirchen-schweiz.csv'), '﻿' + csv + '\r\n');

  console.log(`Verzeichnis: ${final.length} Gemeinden aus ${verbaende.length} Verbänden`);
  for (const v of verbaende) console.log(`  ${v.kurzname.padEnd(28)} ${String(v.anzahl).padStart(4)}  Logo: ${v.logo ?? '–'}`);
  console.log(`  ungefähre Lage (nur Ort): ${final.filter((g) => !g.lageGenau).length}, mit Gottesdienstzeiten: ${final.filter((g) => parseServiceTimes(g.gottesdienste).length).length}`);
  if (probleme.length) console.log('Hinweise:\n  ' + probleme.join('\n  '));
}

await main();
