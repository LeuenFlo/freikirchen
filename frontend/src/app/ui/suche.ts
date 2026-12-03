import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { Subject, catchError, debounceTime, distinctUntilChanged, of, switchMap } from 'rxjs';
import { Api } from '../core/api';
import { KartenStore } from '../core/karte-store';
import type { Gemeinde, Ort } from '../core/models';
import { ICON } from './icons';
import { VerbandLogo } from './verband-logo';

const normal = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/** Ein Suchfeld für Kirchen (nach Name, lokal) und Orte (geo.admin.ch), mit «Mein Standort». */
@Component({
  selector: 'kf-suche',
  imports: [VerbandLogo],
  host: { '(keydown.escape)': 'schliessen()', '(focusout)': 'fokusWeg($event)' },
  template: `
  <div class="suchfeld" role="search">
    <svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"></circle><path d="M16 16l4.5 4.5"></path></svg>
    <input #feld type="search" placeholder="Ort, PLZ oder Kirche suchen" autocomplete="off" aria-label="Ort, PLZ oder Kirche suchen"
           role="combobox" [attr.aria-expanded]="offen()" aria-controls="such-treffer"
           [value]="text()" (input)="tippen($any($event.target).value)" (focus)="offen.set(true)" (keydown.enter)="ersterTreffer()">
    @if (text()) { <button type="button" class="ibtn klein" aria-label="Suche leeren" (click)="leeren()"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg></button> }
    <button type="button" class="ibtn klein" [class.an]="!!store.standort()" [attr.aria-label]="ortet() ? 'Standort wird ermittelt' : 'Mein Standort'" title="Mein Standort" (click)="standort()">
      <svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon.locate"></path></svg>
    </button>
  </div>
  @if (meldung(); as m) { <p class="such-meldung" role="alert">{{ m }}</p> }
  @if (offen() && (kirchen().length || orte().length)) {
    <ul id="such-treffer" class="such-treffer" role="listbox">
      @for (g of kirchen(); track g.id) {
        <li role="option" aria-selected="false"><button type="button" (click)="waehleKirche(g)">
          <kf-logo [slug]="g.verbandSlug" /><span class="rm"><span class="rt">{{ g.name }}</span><span class="rs">{{ g.verband ?? 'Freikirche' }}{{ g.adresse.ort ? ', ' + g.adresse.ort : '' }}</span></span>
        </button></li>
      }
      @for (o of orte(); track $index) {
        <li role="option" aria-selected="false"><button type="button" (click)="waehleOrt(o)">
          <span class="logo alle"><svg class="i" viewBox="0 0 24 24"><path [attr.d]="icon.pin"></path></svg></span><span class="rm"><span class="rt">{{ o.label }}</span></span>
        </button></li>
      }
    </ul>
  }`,
})
export class Suche {
  protected store = inject(KartenStore);
  private api = inject(Api);
  private router = inject(Router);
  private host = inject(ElementRef<HTMLElement>);
  protected icon = ICON;
  private feld = viewChild.required<ElementRef<HTMLInputElement>>('feld');
  protected text = signal('');
  protected offen = signal(false);
  protected orte = signal<Ort[]>([]);
  protected meldung = signal<string | null>(null);
  protected ortet = signal(false);
  private suche$ = new Subject<string>();

  protected kirchen = computed(() => {
    const q = normal(this.text().trim());
    if (q.length < 2) return [];
    const teile = q.split(/\s+/);
    return this.store.alle()
      .filter((g) => { const t = normal(`${g.name} ${g.verband ?? ''} ${g.adresse.ort ?? ''}`); return teile.every((x) => t.includes(x)); })
      .sort((a, b) => Number(!normal(a.name).startsWith(teile[0])) - Number(!normal(b.name).startsWith(teile[0])) || a.name.localeCompare(b.name, 'de'))
      .slice(0, 5);
  });

  constructor() {
    this.suche$.pipe(
      debounceTime(250), distinctUntilChanged(),
      switchMap((q) => q.trim().length < 2 ? of([]) : this.api.orte(q.trim()).pipe(catchError(() => of([])))),
      takeUntilDestroyed(),
    ).subscribe((o) => {
      // geo.admin.ch liefert denselben Ort teils mehrfach (z. B. mehrere Adressen); nur einmal zeigen
      const gesehen = new Set<string>();
      this.orte.set(o.filter((x) => !gesehen.has(x.label) && gesehen.add(x.label)).slice(0, this.kirchen().length >= 3 ? 3 : 5));
    });
  }

  protected tippen(v: string) { this.text.set(v); this.offen.set(true); this.meldung.set(null); this.suche$.next(v); }
  protected leeren() { this.text.set(''); this.orte.set([]); this.feld().nativeElement.focus(); }
  protected schliessen() { this.offen.set(false); }
  protected fokusWeg(e: FocusEvent) { if (!this.host.nativeElement.contains(e.relatedTarget as Node)) this.offen.set(false); }
  protected ersterTreffer() { const k = this.kirchen()[0], o = this.orte()[0]; if (k) this.waehleKirche(k); else if (o) this.waehleOrt(o); }

  protected waehleKirche(g: Gemeinde) {
    this.offen.set(false); this.text.set(g.name);
    this.store.zeige(g.lat, g.lon, 16);
    this.router.navigate(['/gemeinde', g.id]);
  }
  protected waehleOrt(o: Ort) {
    this.offen.set(false); this.text.set(o.label);
    this.store.zeige(o.lat, o.lon, 13);
    if (this.router.url.startsWith('/gemeinde')) this.router.navigate(['/']);
  }

  protected standort() {
    if (!('geolocation' in navigator)) { this.meldung.set('Dein Browser kann den Standort nicht ermitteln.'); return; }
    this.ortet.set(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        this.ortet.set(false);
        const { latitude: lat, longitude: lon } = p.coords;
        if (lat < 45.7 || lat > 47.9 || lon < 5.8 || lon > 10.6) { this.meldung.set('Freikirche finden funktioniert zurzeit nur in der Schweiz.'); return; }
        this.store.standort.set({ lat, lon });
        this.store.zeige(lat, lon, 14);
      },
      () => { this.ortet.set(false); this.meldung.set('Der Standort ist nicht freigegeben. Suche stattdessen nach einem Ort.'); },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 },
    );
  }
}
