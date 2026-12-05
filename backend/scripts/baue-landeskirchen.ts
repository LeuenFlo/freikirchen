/**
 * Baut das Landeskirchen-Verzeichnis aus den Rohdaten der Kantonalkirchen, Bistümer und der Christkatholischen Kirche.
 *
 *   data/landeskirchen-quellen/<datei>.json   Rohdaten (von den offiziellen Websites erfasst, siehe QUELLEN.md dort)
 *   ../frontend/public/logos/<slug>.*         Logos der Kantonalkirchen/Bistümer
 *   → data/landeskirchen-schweiz.json         von der App geladen
 *   → data/landeskirchen-schweiz.csv          zum Ansehen in Excel (Semikolon, UTF-8)
 *
 * Eine Datei enthält entweder ein vollständiges Verbandsobjekt oder nur dessen Slug (mehrere Dateien eines Bistums);
 * einzelne Einträge können mit `verband` auf einen anderen Verband zeigen (z. B. die Missionen).
 * Fehlende Koordinaten werden über geo.admin.ch geokodiert (Cache: data/landeskirchen-quellen/geocache.json).
 * Aufruf: npm run landeskirchen
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { distanzKm } from '../src/geo';
import { parseServiceTimes } from '../src/gottesdienste';
import type { LkEinheit, LkKirche, LkVerzeichnis } from '../src/landeskirchen';
import type { Landeskirche, Traeger, Verband } from '../src/types';
import { gottesdiensteNachOsm } from './gottesdienstzeiten';
import { Geokodierer } from './geokodieren';

const pfad = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const QUELLEN = pfad('../data/landeskirchen-quellen/');
const LOGOS = pfad('../../frontend/public/logos/');
const geo = new Geokodierer(QUELLEN + 'geocache.json');

interface RohVerband {
  slug: string; konfession: Landeskirche; name: string; kurzname: string; kuerzel?: string; website: string; farbe?: string;
  standortListeUrl?: string; bemerkung?: string;
}
interface RohKirche { name: string; strasse?: string; plz?: string; ort?: string; lat?: number; lon?: number }
interface RohEinheit {
  name: string; art?: string; verband?: string; uebergeordnet?: string;
  strasse?: string; plz?: string | number; ort?: string; kanton?: string; adresseIstKirche?: boolean; lat?: number; lon?: number;
  website?: string; email?: string; telefon?: string; gottesdienste?: string; sprache?: string;
  einzugsgebiet?: string[]; kirchen?: RohKirche[]; quelleUrl?: string;
}

const ARTEN = new Set<Traeger['art']>(['kirchgemeinde', 'pfarrei', 'mission', 'gottesdienstort']);
const leer = (s: unknown) => (typeof s === 'string' && s.trim() ? s.trim().replace(/\s+/g, ' ') : typeof s === 'number' ? String(s) : undefined);
const inSchweiz = (lat: number, lon: number) => lat >= 45.7 && lat <= 47.9 && lon >= 5.8 && lon <= 10.6;
const rund = (x: number) => Math.round(x * 1e6) / 1e6;
const hash = (...teile: (string | undefined)[]) => createHash('sha1').update(teile.map((x) => (x ?? '').toLowerCase().trim()).join('|')).digest('hex');

/** Persönliche E-Mail-Adressen (vorname.nachname@) gehören nicht ins Verzeichnis – nur Büro-/Funktionsadressen. */
const FUNKTION = /^(eerv|epg|eren|erev|info|sekretariat|sekretariate|secretariat|secretariato|segreteria|pfarramt|pfarrei|parrocchia|paroisse|kirchgemeinde|kirche|kanzlei|verwaltung|office|kontakt|contact|admin|empfang|mail|post|cure|curia|missione|mision|missao|misija|parish|pastoral|seelsorge|pfarrhaus|cath|ref|kath|eglise|chiesa|evang|reformiert|katholisch|gemeinde|kg|rkk|pr|sr|ep|up)/i;
/**
 * «vorname.nachname@» ist persönlich; «st.anna@», «bruderklaus.bern@» oder «vully.avenches@» sind Funktionsadressen:
 * Ein Teil, der im Namen, Ort oder in der Website der Einheit vorkommt (Patrozinium, Ort), oder ein Funktionswort genügt.
 */
function bueroEmail(e: string | undefined, kontext: string, melde: (s: string) => void): string | undefined {
  if (!e) return undefined;
  const lokal = e.split('@')[0] ?? '';
  const flach = (x: string) => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '');
  const bekannt = flach(kontext + ' ' + (e.split('@')[1] ?? ''));
  const teile = lokal.split(/[._-]/).filter(Boolean);
  const funktion = (t: string) => FUNKTION.test(t) || t.length <= 2 || (t.length >= 3 && bekannt.includes(flach(t)));
  if (/^[a-zäöüéèàç]+[._-][a-zäöüéèàç]+$/i.test(lokal) && !teile.some(funktion)) {
    melde(`persönlich wirkende E-Mail weggelassen: ${e}`);
    return undefined;
  }
  return e;
}
/** Mobilnummern gehören meist Einzelpersonen – weglassen. */
function bueroTelefon(t: string | undefined, melde: (s: string) => void): string | undefined {
  if (!t) return undefined;
  if (/^(\+41\s?|0041\s?|0)7[5-9]/.test(t.replace(/[\s()]/g, '').replace(/^\+41/, '+41'))) { melde(`Mobilnummer weggelassen: ${t}`); return undefined; }
  return t;
}

async function lage(g: { strasse?: string; plz?: string; ort?: string; lat?: number; lon?: number }, melde: (s: string) => void) {
  if (typeof g.lat === 'number' && typeof g.lon === 'number') {
    if (inSchweiz(g.lat, g.lon)) return { lat: g.lat, lon: g.lon, genau: true };
    melde('Koordinaten ausserhalb der Schweiz – geokodiert');
  }
  return geo.geokodieren({ strasse: g.strasse, plz: g.plz, ort: g.ort });
}

async function main() {
  const logos = existsSync(LOGOS) ? readdirSync(LOGOS) : [];
  const dateien = readdirSync(QUELLEN).filter((f) => f.endsWith('.json') && f !== 'geocache.json').sort();
  const probleme: string[] = [];
  const roh = dateien.flatMap((f) => {
    try { return [{ datei: f, ...(JSON.parse(readFileSync(QUELLEN + f, 'utf8')) as { verband: RohVerband | string; gemeinden: RohEinheit[] }) }]; }
    catch (e) { probleme.push(`${f}: nicht lesbar (${(e as Error).message}) – übersprungen`); return []; }
  });

  // Verbände: vollständige Objekte sammeln
  const verbandRoh = new Map<string, RohVerband>();
  for (const r of roh) if (typeof r.verband === 'object') {
    if (verbandRoh.has(r.verband.slug)) probleme.push(`${r.datei}: Verband ${r.verband.slug} doppelt definiert – erste Definition gilt`);
    else verbandRoh.set(r.verband.slug, r.verband);
  }

  const einheiten: LkEinheit[] = [];
  /** Einheiten ohne bekannte Lage – brauchen noch einen Standort (data/landeskirchen-ohne-lage.csv). */
  const ohneLage: string[] = [];
  const ohneLageJe = new Map<string, number>();
  for (const r of roh) {
    const standard = typeof r.verband === 'string' ? r.verband : r.verband.slug;
    for (const g of r.gemeinden ?? []) {
      const melde = (s: string) => probleme.push(`${r.datei}: ${g.name} – ${s}`);
      const slug = g.verband ?? standard;
      const v = verbandRoh.get(slug);
      if (!v) { melde(`unbekannter Verband ${slug} – übersprungen`); continue; }
      const name = leer(g.name);
      if (!name) { probleme.push(`${r.datei}: Eintrag ohne Namen – übersprungen`); continue; }
      const art = (ARTEN.has(g.art as Traeger['art']) ? g.art : v.konfession === 'ref' || v.konfession === 'christkath' ? 'kirchgemeinde' : 'pfarrei') as Traeger['art'];
      const strasse = leer(g.strasse), plz = leer(g.plz), ort = leer(g.ort);
      let t = await lage({ strasse, plz, ort, lat: g.lat, lon: g.lon }, melde);
      const kirchen: LkKirche[] = [];
      const id = `lk-${slug}-` + hash(name, plz, strasse).slice(0, 8);
      for (const k of g.kirchen ?? []) {
        const kname = leer(k.name);
        if (!kname) continue;
        const ks = leer(k.strasse), kp = leer(k.plz), ko = leer(k.ort);
        // Ohne eigene Adresse: im Ort der Einheit (ungefähr)
        const kt = await lage(ks || kp || ko ? { strasse: ks, plz: kp, ort: ko, lat: k.lat, lon: k.lon } : { plz, ort, lat: k.lat, lon: k.lon }, (s) => melde(`Kirche ${kname}: ${s}`));
        if (!kt) { melde(`Kirche ${kname} nicht geokodierbar – weggelassen`); continue; }
        const kid = `${id}-` + hash(kname, ko, ks).slice(0, 6);
        if (kirchen.some((x) => x.id === kid)) continue;
        kirchen.push({ id: kid, name: kname, lat: rund(kt.lat), lon: rund(kt.lon), lageGenau: kt.genau, strasse: ks, plz: kp, ort: ko ?? (ks || kp ? undefined : ort) });
      }
      // Ohne geokodierbare Adresse: Lage der ersten genannten Kirche
      if (!t && kirchen.length) t = { lat: kirchen[0].lat, lon: kirchen[0].lon, genau: false };
      if (!t) {
        melde(`(${plz ?? ''} ${ort ?? ''}) nicht geokodierbar – übersprungen`);
        ohneLageJe.set(slug, (ohneLageJe.get(slug) ?? 0) + 1);
        ohneLage.push([v.konfession, slug, name, strasse ?? '', plz ?? '', ort ?? '', leer(g.website) ?? ''].map((x) => (/[;"]/.test(x) ? `"${x.replace(/"/g, '""')}"` : x)).join(';'));
        continue;
      }
      einheiten.push({
        id, verband: slug, konfession: v.konfession, art, name, uebergeordnet: leer(g.uebergeordnet),
        lat: rund(t.lat), lon: rund(t.lon), lageGenau: t.genau,
        adresseIstKirche: typeof g.adresseIstKirche === 'boolean' ? g.adresseIstKirche : undefined,
        strasse, plz, ort, kanton: leer(g.kanton),
        website: leer(g.website), email: bueroEmail(leer(g.email), [name, ort, g.uebergeordnet, leer(g.website), ...(g.einzugsgebiet ?? [])].filter(Boolean).join(' '), melde), telefon: bueroTelefon(leer(g.telefon), melde),
        gottesdienste: gottesdiensteNachOsm(g.gottesdienste), sprache: leer(g.sprache)?.toLowerCase().replace(/\s/g, ''),
        einzugsgebiet: g.einzugsgebiet?.map(leer).filter((x): x is string => !!x),
        kirchen: kirchen.length ? kirchen : undefined,
        quelleUrl: leer(g.quelleUrl),
      });
    }
  }

  // Dubletten: gleiche ID (doppelt erfasst) entfernen; gleicher Name im selben Ort in zwei Dateien melden.
  const ids = new Set<string>();
  const final = einheiten.filter((e) => { if (ids.has(e.id)) { probleme.push(`doppelt erfasst: ${e.name} (${e.verband})`); return false; } ids.add(e.id); return true; });
  const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  for (let i = 0; i < final.length; i++) for (let j = i + 1; j < final.length; j++) {
    const a = final[i], b = final[j];
    if (a.konfession === b.konfession && norm(a.name) === norm(b.name) && distanzKm(a.lat, a.lon, b.lat, b.lon) < 3) probleme.push(`evtl. doppelt: ${a.name} (${a.verband}) / ${b.name} (${b.verband})`);
  }

  // Dieselbe Einheit in zwei Dateien (Grenzfälle über Kantone, Missionen in Pfarreilisten): nah beieinander und
  // gleicher unterscheidender Namensteil. Nur melden – entscheiden muss ein Mensch (siehe QUELLEN.md).
  const teil = (n: string) => norm(n).split(' ').filter((w) => w.length >= 4 && !/^(reformierte|katholische|kirchgemeinde|pfarrei|paroisse|parrocchia|kirche|eglise|chiesa|evangelisch|reformee|catholique|cattolica|mission|missione|saint|sankt|sainte)$/.test(w));
  for (let i = 0; i < final.length; i++) for (let j = i + 1; j < final.length; j++) {
    const a = final[i], b = final[j];
    if (a.konfession !== b.konfession || a.verband === b.verband && a.quelleUrl === b.quelleUrl) continue;
    if (norm(a.name) === norm(b.name) || distanzKm(a.lat, a.lon, b.lat, b.lon) > 0.3) continue;
    const ta = teil(a.name), tb = teil(b.name);
    if (ta.some((w) => tb.includes(w)) && a.art === b.art) probleme.push(`evtl. doppelt (nah): ${a.name} (${a.verband}, ${a.ort ?? ''}) / ${b.name} (${b.verband}, ${b.ort ?? ''})`);
  }

  const verbaende: Verband[] = [...verbandRoh.values()].map((v) => ({
    slug: v.slug, konfession: v.konfession, name: v.name, kurzname: v.kurzname, kuerzel: v.kuerzel, website: v.website,
    logo: logos.find((l) => l.replace(/\.[a-z]+$/, '') === v.slug), farbe: v.farbe ?? '#3F7DD1', standortListeUrl: v.standortListeUrl,
    anzahl: final.filter((e) => e.verband === v.slug).length,
    ...(ohneLageJe.get(v.slug) ? { ohneLage: ohneLageJe.get(v.slug) } : {}),
  })).sort((a, b) => a.konfession!.localeCompare(b.konfession!) || b.anzahl - a.anzahl);

  const vz: LkVerzeichnis = { stand: new Date().toISOString().slice(0, 10), verbaende, einheiten: final };
  writeFileSync(pfad('../data/landeskirchen-schweiz.json'), JSON.stringify(vz, null, 1) + '\n');
  geo.speichern();

  const spalten = ['konfession', 'verband', 'art', 'name', 'uebergeordnet', 'strasse', 'plz', 'ort', 'kanton', 'lat', 'lon', 'lageGenau', 'adresseIstKirche',
    'website', 'email', 'telefon', 'gottesdienste', 'sprache', 'einzugsgebiet', 'kirchen', 'quelleUrl', 'id'] as const;
  const zelle = (x: unknown) => { const s = x == null ? '' : Array.isArray(x) ? x.map((k) => (typeof k === 'string' ? k : (k as LkKirche).name)).join(', ') : String(x); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const kurz = Object.fromEntries(verbaende.map((v) => [v.slug, v.kurzname]));
  const csv = [spalten.join(';'), ...final.map((g) => spalten.map((s) => zelle(s === 'verband' ? kurz[g.verband] : g[s])).join(';'))].join('\r\n');
  writeFileSync(pfad('../data/landeskirchen-schweiz.csv'), '﻿' + csv + '\r\n');

  writeFileSync(pfad('../data/landeskirchen-ohne-lage.csv'), '\ufeff' + ['konfession;verband;name;strasse;plz;ort;website', ...ohneLage].join('\r\n') + '\r\n');
  if (ohneLage.length) console.log(`${ohneLage.length} Einheiten ohne Lage – siehe data/landeskirchen-ohne-lage.csv`);
  const nKirchen = final.reduce((n, e) => n + (e.kirchen?.length ?? 0), 0);
  console.log(`Landeskirchen-Verzeichnis: ${final.length} Einheiten (${nKirchen} genannte Kirchen) aus ${verbaende.length} Verbänden`);
  for (const k of ['ref', 'kath', 'christkath'] as const) console.log(`  ${k}: ${final.filter((e) => e.konfession === k).length}`);
  for (const v of verbaende) console.log(`  ${v.konfession!.padEnd(10)} ${v.kurzname.padEnd(30)} ${String(v.anzahl).padStart(4)}  Logo: ${v.logo ?? '–'}`);
  console.log(`  ungefähre Lage (nur Ort): ${final.filter((g) => !g.lageGenau).length}, mit Website: ${final.filter((g) => g.website).length}, `
    + `mit Gottesdienstzeiten: ${final.filter((g) => parseServiceTimes(g.gottesdienste).length).length}`);
  if (probleme.length) console.log('Hinweise:\n  ' + probleme.join('\n  '));
}

await main();
