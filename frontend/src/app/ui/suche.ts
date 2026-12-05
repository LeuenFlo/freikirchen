import { NgTemplateOutlet } from '@angular/common';
import { Component, ElementRef, computed, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { Subject, catchError, debounceTime, distinctUntilChanged, of, switchMap } from 'rxjs';
import { Api } from '../core/api';
import { istProfil, link } from '../core/bereich';
import { KartenStore } from '../core/karte-store';
import type { Gemeinde, Ort } from '../core/models';
import { MerklisteStore } from '../core/stores';
import { ICON } from './icons';
import { VerbandLogo } from './verband-logo';

/** Gemeinde («Zürich (ZH)») oder Postleitzahl («8400 Winterthur») – im Unterschied zu einer Adresse. */
const ORTSCHAFT = /\([A-Z]{2}\)$|^\d{4} /;
const normal = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/**
 * Ein Suchfeld für Kirchen (nach Name, lokal) und Orte (geo.admin.ch). Leer angetippt bietet es «In meiner Nähe» an.
 * Auf dem Smartphone sitzt rechts die Merkliste (auf dem Desktop steht sie in der Kopfzeile).
 */
@Component({
  selector: 'kf-suche',
  imports: [VerbandLogo, RouterLink, NgTemplateOutlet],
  host: { '(keydown.escape)': 'schliessen()', '(focusout)': 'fokusWeg($event)' },
  template: `
  <div class="suchfeld" role="search">
    <svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"></circle><path d="M16 16l4.5 4.5"></path></svg>
    <input #feld type="search" placeholder="Ort, PLZ oder Kirche suchen" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"
           enterkeyhint="search" aria-label="Ort, PLZ oder Kirche suchen"
           role="combobox" [attr.aria-expanded]="offen()" aria-controls="such-treffer"
           [value]="text()" (input)="tippen($any($event.target).value)" (focus)="offen.set(true)" (keydown.enter)="ersterTreffer()">
    @if (text()) { <button type="button" class="ibtn klein" aria-label="Suche leeren" (click)="leeren()"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg></button> }
    <a class="ibtn klein nur-mobil" [routerLink]="gemerktLink()" [attr.aria-label]="'Gemerkt' + (m.eintraege().length ? ', ' + m.eintraege().length : '')">
      <svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon.mark"></path></svg>
      @if (m.eintraege().length) { <span class="count">{{ m.eintraege().length }}</span> }
    </a>
  </div>
  @if (offen() && (naehe() || kirchen().length || orte().length)) {
    <ng-template #ortZeile let-o>
      <li role="option" aria-selected="false"><button type="button" (click)="waehleOrt(o)">
        <span class="logo alle"><svg class="i" viewBox="0 0 24 24"><path [attr.d]="icon.pin"></path></svg></span><span class="rm"><span class="rt">{{ o.label }}</span></span>
      </button></li>
    </ng-template>
    <ul id="such-treffer" class="such-treffer" role="listbox" (mousedown)="$event.preventDefault()">
      @if (naehe()) {
        <li role="option" aria-selected="false"><button type="button" (click)="inDerNaehe()">
          <span class="logo alle blau"><svg class="i" viewBox="0 0 24 24"><path [attr.d]="icon.locate"></path></svg></span><span class="rm"><span class="rt">In meiner Nähe</span><span class="rs">{{ store.info().Plural }} rund um deinen Standort</span></span>
        </button></li>
      }
      @for (o of orteOben(); track $index) { <ng-container [ngTemplateOutlet]="ortZeile" [ngTemplateOutletContext]="{ $implicit: o }" /> }
      @for (g of kirchen(); track g.id) {
        <li role="option" aria-selected="false"><button type="button" (click)="waehleKirche(g)">
          <kf-logo [slug]="g.verbandSlug" /><span class="rm"><span class="rt">{{ g.name }}</span><span class="rs">{{ g.traeger && g.traeger.name !== g.name ? g.traeger.name : (g.verband ?? store.info().einzahl) }}{{ g.adresse.ort ? ', ' + g.adresse.ort : '' }}</span></span>
        </button></li>
      }
      @for (o of orteUnten(); track $index) { <ng-container [ngTemplateOutlet]="ortZeile" [ngTemplateOutletContext]="{ $implicit: o }" /> }
    </ul>
  }`,
})
export class Suche {
  protected store = inject(KartenStore);
  protected m = inject(MerklisteStore);
  private api = inject(Api);
  private router = inject(Router);
  private host = inject(ElementRef<HTMLElement>);
  protected icon = ICON;
  private feld = viewChild.required<ElementRef<HTMLInputElement>>('feld');
  protected text = signal('');
  protected offen = signal(false);
  protected orte = signal<Ort[]>([]);
  private suche$ = new Subject<string>();
  private ortGewaehlt = false;

  /** Leeres Feld: den Standort als ersten Vorschlag anbieten. */
  protected naehe = computed(() => this.text().trim().length < 2);
  protected gemerktLink = computed(() => link(this.store.bereich(), 'gemerkt'));

  protected kirchen = computed(() => {
    const q = normal(this.text().trim());
    if (q.length < 2) return [];
    const teile = q.split(/\s+/);
    return this.store.alle()
      .filter((g) => { const t = normal(`${g.name} ${g.verband ?? ''} ${g.adresse.ort ?? ''} ${g.traeger?.name ?? ''}`); return teile.every((x) => t.includes(x)); })
      .sort((a, b) => Number(!normal(a.name).startsWith(teile[0])) - Number(!normal(b.name).startsWith(teile[0])) || a.name.localeCompare(b.name, 'de'))
      .slice(0, 5);
  });
  /**
   * Wer einen Ort tippt, will dorthin: Orte, die mit der Eingabe beginnen («Zürich», «8400 Winterthur»), stehen zuoberst –
   * auf dem Smartphone bleibt über der Tastatur nur Platz für wenige Zeilen. Danach Kirchen, dann übrige Adressen.
   */
  protected orteOben = computed(() => {
    const q = normal(this.text().trim());
    return q.length < 2 ? [] : this.orte().filter((o) => ORTSCHAFT.test(o.label) && normal(o.label).includes(q)).slice(0, 3);
  });
  protected orteUnten = computed(() => {
    const oben = new Set(this.orteOben());
    return this.orte().filter((o) => !oben.has(o)).slice(0, Math.max(1, 6 - oben.size - this.kirchen().length));
  });

  constructor() {
    // Bezugsort aufgehoben (z. B. durch die Ortung): Sein Name soll nicht im Suchfeld stehen bleiben.
    effect(() => { if (!this.store.suchort()) untracked(() => { if (this.ortGewaehlt) { this.ortGewaehlt = false; this.text.set(''); this.orte.set([]); } }); });
    this.suche$.pipe(
      debounceTime(250), distinctUntilChanged(),
      switchMap((q) => q.trim().length < 2 ? of([]) : this.api.orte(q.trim()).pipe(catchError(() => of([])))),
      takeUntilDestroyed(),
    ).subscribe((o) => {
      // geo.admin.ch liefert denselben Ort teils mehrfach (z. B. mehrere Adressen); nur einmal zeigen
      const gesehen = new Set<string>();
      this.orte.set(o.filter((x) => !gesehen.has(x.label) && gesehen.add(x.label)));
    });
  }

  protected tippen(v: string) { this.ortGewaehlt = false; this.text.set(v); this.offen.set(true); this.suche$.next(v); }
  protected leeren() { this.text.set(''); this.orte.set([]); this.ortGewaehlt = false; this.store.suchort.set(null); this.feld().nativeElement.focus(); }
  protected schliessen() { this.offen.set(false); }
  protected fokusWeg(e: FocusEvent) { if (!this.host.nativeElement.contains(e.relatedTarget as Node)) this.offen.set(false); }
  protected ersterTreffer() { const o = this.orteOben()[0] ?? (this.kirchen().length ? undefined : this.orteUnten()[0]), k = this.kirchen()[0]; if (o) this.waehleOrt(o); else if (k) this.waehleKirche(k); }

  /** Auswahl getroffen: Treffer schliessen und die Bildschirmtastatur einfahren. */
  private fertig(text: string) { this.offen.set(false); this.text.set(text); this.feld().nativeElement.blur(); }

  protected inDerNaehe() { this.fertig(''); this.store.ortung(); }

  protected waehleKirche(g: Gemeinde) {
    this.fertig(g.name);
    this.store.zeige(g.lat, g.lon, 16);
    this.router.navigate(link(this.store.bereich(), 'gemeinde', g.id));
  }
  protected waehleOrt(o: Ort) {
    this.fertig(o.label);
    this.ortGewaehlt = true;
    this.store.zeigeOrt(o);
    if (istProfil(this.router.url)) this.router.navigate(link(this.store.bereich()));
  }
}
