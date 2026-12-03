import { Component, ElementRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { KartenStore } from '../core/karte-store';
import { MerklisteStore } from '../core/stores';
import { FilterLeiste } from '../ui/filter';
import { ICON } from '../ui/icons';
import { Karte } from '../ui/karte';
import { Suche } from '../ui/suche';

type Stufe = 'klein' | 'halb' | 'voll';
const KLEIN_PX = 132;

/**
 * Grundgerüst: Die Karte füllt den Bildschirm. Desktop: links ein Panel (Suche, Filter, Liste oder Profil).
 * Smartphone: Suche und Filter schweben oben, Liste und Profil liegen in einem Bottom-Sheet mit drei Stufen.
 */
@Component({
  selector: 'kf-karten-seite',
  imports: [RouterOutlet, RouterLink, Karte, Suche, FilterLeiste],
  host: { class: 'shell', '[attr.data-stufe]': 'mobil() ? stufe() : null', '(window:resize)': 'groesse()' },
  template: `
  <header class="kopf">
    <div class="kopf-zeile">
      <a class="wordmark" routerLink="/">Freikirche finden</a>
      <a class="ibtn" routerLink="/gemerkt" [attr.aria-label]="'Gemerkt' + (m.eintraege().length ? ', ' + m.eintraege().length : '')" title="Gemerkt">
        <svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon.mark"></path></svg>
        <span class="count">{{ m.eintraege().length || '' }}</span>
      </a>
    </div>
    <kf-suche />
    <kf-filter />
  </header>

  <kf-karte (hintergrund)="karteGetippt()" />

  @if (store.laedtDetails() > 0) { <div class="lade-hinweis" role="status">Weitere Gemeinden werden geladen …</div> }

  <aside class="panel" #panel [style.height.px]="mobil() ? hoehe() : null" [class.zieht]="zieht()" aria-label="Gemeinden">
    <div class="griff" (pointerdown)="ziehStart($event)" (click)="griffTipp()">
      <span class="grab" aria-hidden="true"></span>
      <span class="sr">{{ stufe() === 'voll' ? 'Liste verkleinern' : 'Liste vergrössern' }}</span>
    </div>
    <div class="panel-inhalt" #inhalt><router-outlet /></div>
  </aside>`,
})
export class KartenSeite {
  protected store = inject(KartenStore);
  protected m = inject(MerklisteStore);
  private router = inject(Router);
  protected icon = ICON;
  private inhalt = viewChild.required<ElementRef<HTMLElement>>('inhalt');

  private mq = matchMedia('(max-width: 899px)');
  protected mobil = signal(this.mq.matches);
  protected stufe = signal<Stufe>('klein');
  private fensterHoehe = signal(innerHeight);
  protected zieht = signal(false);
  private ziehHoehe = signal<number | null>(null);

  private stufenHoehe = computed(() => {
    const h = this.fensterHoehe();
    return { klein: KLEIN_PX, halb: Math.round(h * 0.48), voll: h - 72 } as Record<Stufe, number>;
  });
  protected hoehe = computed(() => this.ziehHoehe() ?? this.stufenHoehe()[this.stufe()]);

  constructor() {
    this.mq.addEventListener('change', (e) => this.mobil.set(e.matches));
    // Was das Sheet verdeckt, darf die Karte beim Zentrieren nicht nutzen (Desktop: Panel liegt daneben).
    effect(() => this.store.verdeckt.set({ unten: this.mobil() ? Math.min(this.stufenHoehe()[this.stufe()], this.stufenHoehe().halb) : 0 }));
    this.router.events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd), takeUntilDestroyed()).subscribe((e) => {
      this.inhalt().nativeElement.scrollTo(0, 0);
      // Profil geöffnet: Sheet auf halbe Höhe, damit Karte und Infos sichtbar sind
      if (e.urlAfterRedirects.startsWith('/gemeinde') && this.stufe() === 'klein') this.stufe.set('halb');
      if (e.urlAfterRedirects.startsWith('/gemerkt') && this.stufe() === 'klein') this.stufe.set('halb');
    });
  }

  protected groesse() { this.fensterHoehe.set(innerHeight); }

  protected karteGetippt() {
    if (!this.mobil()) return;
    if (this.router.url.startsWith('/gemeinde')) this.router.navigate(['/']);
    this.stufe.set('klein');
  }

  protected griffTipp() {
    if (this.zieht()) return;
    this.stufe.update((s) => (s === 'klein' ? 'halb' : s === 'halb' ? 'voll' : 'halb'));
  }

  // --- Ziehen des Sheets: folgt dem Finger, rastet bei der nächsten Stufe ein (mit Schwung) ---
  protected ziehStart(e: PointerEvent) {
    if (!this.mobil()) return;
    const startY = e.clientY, startH = this.hoehe(), startT = performance.now();
    let bewegt = false;
    const el = e.currentTarget as HTMLElement;
    el.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => {
      const dy = startY - ev.clientY;
      if (!bewegt && Math.abs(dy) < 6) return;
      bewegt = true;
      this.zieht.set(true);
      const h = this.stufenHoehe();
      this.ziehHoehe.set(Math.max(h.klein - 40, Math.min(h.voll, startH + dy)));
    };
    const up = (ev: PointerEvent) => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      if (!bewegt) return;
      const tempo = (startY - ev.clientY) / Math.max(1, performance.now() - startT); // px/ms, positiv = nach oben
      const ziel = (this.ziehHoehe() ?? startH) + tempo * 250;
      const h = this.stufenHoehe();
      const naechste = (Object.keys(h) as Stufe[]).reduce((a, b) => (Math.abs(h[b] - ziel) < Math.abs(h[a] - ziel) ? b : a));
      this.stufe.set(naechste);
      this.ziehHoehe.set(null);
      // Klick-Ereignis nach dem Ziehen unterdrücken
      setTimeout(() => this.zieht.set(false));
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  }
}
