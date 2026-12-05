import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { BEREICHE, BEREICH_LISTE, istLandeskirche, istProfil, link } from '../core/bereich';
import { KartenStore, sprachenVon } from '../core/karte-store';
import type { Bereich } from '../core/models';
import { VerbandStore } from '../core/stores';
import { ICON } from './icons';
import { VerbandLogo } from './verband-logo';

export const SPRACHEN: Record<string, string> = {
  de: 'Deutsch', fr: 'Französisch', it: 'Italienisch', rm: 'Rätoromanisch', en: 'Englisch', es: 'Spanisch', pt: 'Portugiesisch',
  ta: 'Tamilisch', ti: 'Tigrinya', ar: 'Arabisch', fa: 'Persisch', ro: 'Rumänisch', ru: 'Russisch', uk: 'Ukrainisch',
  ko: 'Koreanisch', zh: 'Chinesisch', sr: 'Serbisch', tr: 'Türkisch', sq: 'Albanisch', hr: 'Kroatisch', pl: 'Polnisch',
  sl: 'Slowenisch', hu: 'Ungarisch', sk: 'Slowakisch', cs: 'Tschechisch', tl: 'Philippinisch', vi: 'Vietnamesisch',
  ml: 'Malayalam', am: 'Amharisch', gez: 'Ge’ez', la: 'Latein', nl: 'Niederländisch', lt: 'Litauisch', bs: 'Bosnisch',
  syc: 'Aramäisch', ln: 'Lingala', sw: 'Swahili', hy: 'Armenisch', ka: 'Georgisch', id: 'Indonesisch', ja: 'Japanisch',
};
export const spracheName = (s: string) => SPRACHEN[s] ?? s.toUpperCase();

/**
 * Filter-Chips mit Auswahldialogen: Bereich (Freikirchen / Landeskirchen), Verband bzw. Kantonalkirche/Bistum,
 * Sprache, Gottesdienstzeiten und – bei den Landeskirchen – Kapellen. Wirken auf Karte und Liste.
 */
@Component({
  selector: 'kf-filter',
  imports: [VerbandLogo],
  template: `
  <div class="chips filter-chips" role="group" aria-label="Filter">
    <button type="button" class="chip bereich" [style.--bf]="s.info().farbe" (click)="dlgBereich.showModal()" [attr.aria-label]="'Konfession: ' + s.info().kurz + ' – ändern'">
      {{ s.info().kurz }}<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon.down"></path></svg>
    </button>
    @if (verbandsListe().length > 1) {
      <button type="button" class="chip" [attr.aria-pressed]="f().verbaende.length > 0" (click)="dlgVerband.showModal()">
        {{ verbandText() }}<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon.down"></path></svg>
      </button>
    }
    <button type="button" class="chip" [attr.aria-pressed]="!!f().sprache" (click)="dlgSprache.showModal()">
      {{ f().sprache ? name(f().sprache!) : 'Sprache' }}<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon.down"></path></svg>
    </button>
    <button type="button" class="chip" [attr.aria-pressed]="f().nurMitZeiten" (click)="s.setzeFilter({ nurMitZeiten: !f().nurMitZeiten })">Mit Gottesdienstzeiten</button>
    @if (landeskirche() && anzahlKapellen()) {
      <button type="button" class="chip" [attr.aria-pressed]="f().kapellen" (click)="s.setzeFilter({ kapellen: !f().kapellen })" title="Kapellen zeigen (dort finden Gottesdienste oft nur selten statt)">Auch Kapellen</button>
    }
    @if (s.filterAktiv()) { <button type="button" class="chip leise" (click)="s.filterZuruecksetzen()">Zurücksetzen</button> }
  </div>

  <dialog class="sheet" #dlgBereich aria-labelledby="bw-titel" (click)="hintergrund($event, dlgBereich)">
    <div class="sh">
      <span class="grab" aria-hidden="true"></span>
      <h2 id="bw-titel">Welche Kirchen?</h2>
      <div class="opts">
        @for (b of bereiche; track b.id) {
          <button type="button" class="opt bereich-opt" [attr.aria-pressed]="s.bereich() === b.id" (click)="wechsle(b.id, dlgBereich)">
            <span class="punkt" [style.background]="b.farbe" aria-hidden="true"></span>
            <span class="rm"><span class="rt">{{ b.kurz }}</span><span class="rs">{{ b.beschreibung }}</span></span>
          </button>
        }
      </div>
      <p class="muted" style="margin:0;font-size:14px">Karte, Standort und Merkliste bleiben beim Wechsel erhalten.</p>
    </div>
  </dialog>

  <dialog class="sheet" #dlgVerband aria-labelledby="vb-titel" (click)="hintergrund($event, dlgVerband)">
    <div class="sh">
      <span class="grab" aria-hidden="true"></span>
      <h2 id="vb-titel">{{ s.info().verbaende }}</h2>
      <p class="muted" style="margin:-6px 0 0">Zeige nur {{ s.info().plural }} der gewählten {{ s.info().verbaende }}. Ohne Auswahl siehst du alle.</p>
      <ul class="rows wahl">
        @for (v of verbandsListe(); track v.slug) {
          <li><label class="row">
            <input type="checkbox" [checked]="f().verbaende.includes(v.slug)" (change)="umschalten(v.slug)">
            <kf-logo [slug]="v.slug === 'ohne' ? undefined : v.slug" />
            <span class="rm"><span class="rt">{{ v.titel }}</span><span class="rs">{{ v.anzahl }} {{ v.anzahl === 1 ? einzahlKurz() : mehrzahlKurz() }}</span></span>
          </label></li>
        }
      </ul>
      <div class="ende">
        <button type="button" class="btn ghost" (click)="s.setzeFilter({ verbaende: [] })">Alle zeigen</button>
        <button type="button" class="btn primary" (click)="dlgVerband.close()">Fertig</button>
      </div>
    </div>
  </dialog>

  <dialog class="sheet" #dlgSprache aria-labelledby="sp-titel" (click)="hintergrund($event, dlgSprache)">
    <div class="sh">
      <span class="grab" aria-hidden="true"></span>
      <h2 id="sp-titel">Sprache des Gottesdienstes</h2>
      <div class="opts">
        <button type="button" class="opt" [attr.aria-pressed]="!f().sprache" (click)="sprache(null, dlgSprache)">Alle Sprachen</button>
        @for (sp of sprachen(); track sp.code) {
          <button type="button" class="opt" [attr.aria-pressed]="f().sprache === sp.code" (click)="sprache(sp.code, dlgSprache)">{{ name(sp.code) }}<span class="meta" style="margin-left:auto">{{ sp.anzahl }}</span></button>
        }
      </div>
      <p class="muted" style="margin:0;font-size:14px">Die Sprache ist nicht bei allen {{ landeskirche() ? 'Kirchen' : 'Gemeinden' }} erfasst; ohne Angabe gilt Deutsch.</p>
    </div>
  </dialog>`,
})
export class FilterLeiste {
  protected s = inject(KartenStore);
  private vb = inject(VerbandStore);
  private router = inject(Router);
  protected icon = ICON;
  protected f = this.s.filter;
  protected name = spracheName;
  protected bereiche = BEREICH_LISTE.map((b) => BEREICHE[b]);
  protected landeskirche = computed(() => istLandeskirche(this.s.bereich()));
  protected einzahlKurz = computed(() => (this.landeskirche() ? 'Kirche' : 'Gemeinde'));
  protected mehrzahlKurz = computed(() => (this.landeskirche() ? 'Kirchen' : 'Gemeinden'));
  protected anzahlKapellen = computed(() => this.s.alle().filter((g) => g.gebaeude === 'kapelle').length);

  protected verbandsListe = computed(() => {
    const anzahl = new Map<string, number>();
    // Kapellen zählen nur mit, wenn sie gezeigt werden
    for (const g of this.s.alle()) if (this.f().kapellen || g.gebaeude !== 'kapelle') anzahl.set(g.verbandSlug ?? 'ohne', (anzahl.get(g.verbandSlug ?? 'ohne') ?? 0) + 1);
    const liste = this.vb.von(this.s.bereich()).map((v) => ({ slug: v.slug, titel: v.name, anzahl: anzahl.get(v.slug) ?? 0 }))
      .filter((v) => v.anzahl > 0)
      .sort((a, b) => b.anzahl - a.anzahl || a.titel.localeCompare(b.titel, 'de'));
    if (anzahl.get('ohne')) liste.push({ slug: 'ohne', titel: this.ohneTitel(), anzahl: anzahl.get('ohne')! });
    return liste;
  });

  private ohneTitel() {
    const b = this.s.bereich();
    if (b === 'frei') return 'Weitere Freikirchen (ohne Verband)';
    return b === 'kath' ? 'Keiner Pfarrei zugeordnet' : 'Keiner Kirchgemeinde zugeordnet';
  }

  protected sprachen = computed(() => {
    const anzahl = new Map<string, number>();
    for (const g of this.s.alle()) for (const sp of sprachenVon(g)) anzahl.set(sp, (anzahl.get(sp) ?? 0) + 1);
    return [...anzahl.entries()].map(([code, n]) => ({ code, anzahl: n })).sort((a, b) => b.anzahl - a.anzahl);
  });

  protected verbandText = computed(() => {
    const v = this.f().verbaende;
    if (!v.length) return this.s.info().verband;
    if (v.length === 1) return v[0] === 'ohne' ? 'Ohne Zuordnung' : this.vb.finde(v[0])?.kurzname ?? v[0];
    return `${v.length} ${this.s.info().verbaende}`;
  });

  /** Bereich wechseln: im Profil zurück zur Liste (die Kirche gehört zum alten Bereich), sonst dieselbe Seite im neuen Bereich. */
  protected wechsle(b: Bereich, dlg: HTMLDialogElement) {
    dlg.close();
    if (b === this.s.bereich()) return;
    const url = this.router.url.split('?')[0];
    const seite = istProfil(url) ? [] : (/\/(kriterien|gemerkt)$/.exec(url)?.[1] ? [/\/(kriterien|gemerkt)$/.exec(url)![1]] : []);
    this.router.navigate(link(b, ...seite));
  }

  protected umschalten(slug: string) {
    const v = this.f().verbaende;
    this.s.setzeFilter({ verbaende: v.includes(slug) ? v.filter((x) => x !== slug) : [...v, slug] });
  }
  protected sprache(code: string | null, dlg: HTMLDialogElement) { this.s.setzeFilter({ sprache: code }); dlg.close(); }
  protected hintergrund(e: MouseEvent, dlg: HTMLDialogElement) { if (e.target === dlg) dlg.close(); }
}
