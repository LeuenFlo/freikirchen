import { Location } from '@angular/common';
import { Component, ElementRef, afterNextRender, computed, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { istProfil, istSeite, link } from '../core/bereich';
import { KartenStore } from '../core/karte-store';
import { MerklisteStore } from '../core/stores';
import { FilterLeiste } from '../ui/filter';
import { ICON } from '../ui/icons';
import { Karte } from '../ui/karte';
import { Suche } from '../ui/suche';

type Stufe = 'klein' | 'halb' | 'voll';
const STUFEN: Stufe[] = ['klein', 'halb', 'voll'];
/** Sichtbare Höhe des eingeklappten Sheets (ohne Home-Indikator): Griff, Titel und eine Zeile. */
const KLEIN_PX = 124;
/** Schwebende Suche und Filter-Chips auf dem Smartphone (ohne Notch). */
const KOPF_PX = 116;
/** Bis hierhin reicht das ganz geöffnete Sheet: knapp unter das Suchfeld. */
const SUCHFELD_PX = 64;

interface Geste { x0: number; y0: number; h0: number; h: number; imInhalt: boolean; modus: 'offen' | 'sheet' | 'frei'; proben: { t: number; y: number }[] }

/**
 * Grundgerüst: Die Karte füllt den Bildschirm. Desktop: links ein Panel (Suche, Filter, Liste oder Profil).
 * Smartphone: Suche und Filter schweben oben, Liste und Profil liegen in einem Bottom-Sheet mit drei Stufen.
 * Das Sheet lässt sich an der ganzen Fläche ziehen (wie in Karten-Apps): eingeklappt und halb offen vergrössert
 * Wischen das Sheet, ganz offen scrollt der Inhalt – und am Anfang der Liste zieht Wischen nach unten es wieder zu.
 */
@Component({
  selector: 'kf-karten-seite',
  imports: [RouterOutlet, RouterLink, Karte, Suche, FilterLeiste],
  host: { class: 'shell', '[attr.data-stufe]': 'mobil() ? stufe() : null', '(window:resize)': 'groesse()' },
  template: `
  <header class="kopf" (focusin)="kopfFokus($event)">
    <div class="kopf-zeile">
      <a class="wordmark" [routerLink]="lk()">{{ store.info().titel }}</a>
      <a class="ibtn" [routerLink]="lk('kriterien')" aria-label="Was zeigt die Karte?" title="Was zeigt die Karte?">
        <svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon.info"></path></svg>
      </a>
      <a class="ibtn" [routerLink]="lk('gemerkt')" [attr.aria-label]="'Gemerkt' + (m.eintraege().length ? ', ' + m.eintraege().length : '')" title="Gemerkt">
        <svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon.mark"></path></svg>
        <span class="count">{{ m.eintraege().length || '' }}</span>
      </a>
    </div>
    <kf-suche />
    <kf-filter />
  </header>

  <kf-karte (hintergrund)="karteGetippt()" />

  <button type="button" class="fab" [class.bekannt]="!!store.standort()" [class.an]="store.standortImBild()" [class.sucht]="store.ortet()"
          [attr.aria-label]="store.ortet() ? 'Standort wird ermittelt' : store.info().Plural + ' in meiner Nähe zeigen'" title="Mein Standort" (click)="store.ortung()">
    <svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon.locate"></path></svg>
  </button>

  @if (store.laedtDetails() > 0) { <div class="lade-hinweis" role="status">Weitere {{ store.bereich() === 'frei' ? 'Gemeinden' : 'Kirchen' }} werden geladen …</div> }

  <aside class="panel" #panel [attr.aria-label]="store.info().Plural">
    <button type="button" class="griff" (click)="griffTipp()" (pointerdown)="mausStart($event)"
            [attr.aria-label]="stufe() === 'voll' ? 'Liste verkleinern' : 'Liste vergrössern'"><span class="grab" aria-hidden="true"></span></button>
    <div class="panel-inhalt" #inhalt (focusin)="inhaltFokus($event)"><router-outlet /></div>
  </aside>
  <span class="rand-probe" #probe aria-hidden="true"></span>`,
})
export class KartenSeite {
  protected store = inject(KartenStore);
  protected m = inject(MerklisteStore);
  private router = inject(Router);
  private ort = inject(Location);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected icon = ICON;
  private panel = viewChild<ElementRef<HTMLElement>>('panel');
  private inhalt = viewChild<ElementRef<HTMLElement>>('inhalt');
  private probe = viewChild<ElementRef<HTMLElement>>('probe');
  protected lk(seite?: string) { return link(this.store.bereich(), ...(seite ? [seite] : [])); }

  /** Bottom-Sheet statt Seitenpanel: schmale Fenster und Smartphones im Hochformat (dieselbe Abfrage steht in styles.css). */
  private mq = matchMedia('(max-width: 899px) and (orientation: portrait), (max-width: 599px)');
  protected mobil = signal(this.mq.matches);
  protected stufe = signal<Stufe>('klein');
  private fensterHoehe = signal(innerHeight);
  /** Sichere Ränder des Geräts (Notch, Home-Indikator), gemessen an einem unsichtbaren Element. */
  private raender = signal({ oben: 0, unten: 0 });
  private geste: Geste | null = null;
  private gezogen = false;

  private stufenHoehe = computed(() => {
    const h = this.fensterHoehe(), r = this.raender();
    const voll = Math.max(260, h - r.oben - SUCHFELD_PX);
    const klein = KLEIN_PX + r.unten;
    return { klein, halb: Math.max(klein + 60, Math.min(Math.round(h * 0.5), voll - 40)), voll } as Record<Stufe, number>;
  });

  constructor() {
    this.mq.addEventListener('change', (e) => this.mobil.set(e.matches));

    // Was Suche und Sheet verdecken, darf die Karte beim Zentrieren nicht nutzen (Desktop: Panel liegt daneben).
    effect(() => {
      const h = this.stufenHoehe();
      this.store.verdeckt.set(this.mobil()
        ? { oben: KOPF_PX + this.raender().oben, unten: Math.min(h[this.stufe()], h.halb) }
        : { oben: 0, unten: 0 });
    });

    // Sheet-Stufe anwenden. Bewegt wird per transform (flüssig auf dem iPhone), nicht über die Höhe.
    effect(() => {
      const panel = this.panel()?.nativeElement, h = this.stufenHoehe(), s = this.stufe();
      if (!panel) return;
      if (!this.mobil()) {
        panel.style.height = panel.style.transform = '';
        document.documentElement.style.removeProperty('--sheet');
        return;
      }
      panel.style.height = `${h.voll}px`;
      this.setzeSheet(h[s]);
      // Nur ganz offen scrollt der Inhalt; sonst beginnt er immer oben.
      if (s !== 'voll') this.inhalt()?.nativeElement.scrollTo(0, 0);
    });

    // Nach der Ortung oder der Wahl eines Orts: Liste der nächsten Gemeinden zeigen (halbe Höhe, Karte bleibt sichtbar).
    effect(() => {
      if (!this.store.standort() && !this.store.suchort()) return;
      untracked(() => { if (!istProfil(this.ort.path())) this.stufe.set('halb'); });
    });

    this.router.events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd), takeUntilDestroyed()).subscribe((e) => {
      this.inhalt()?.nativeElement.scrollTo(0, 0);
      const url = e.urlAfterRedirects;
      // Profil geöffnet: Sheet auf halbe Höhe, damit Karte und Infos sichtbar sind
      if (istProfil(url)) this.stufe.set('halb');
      else if (istSeite(url, 'gemerkt') && this.stufe() === 'klein') this.stufe.set('halb');
      // Text zum Lesen: ganz öffnen
      else if (istSeite(url, 'kriterien')) this.stufe.set('voll');
    });

    afterNextRender(() => {
      this.groesse();
      const panel = this.panel()!.nativeElement;
      // Nicht passiv: Nur so lässt sich das Scrollen unterdrücken, solange das Sheet gezogen wird.
      panel.addEventListener('touchstart', (e) => { if (e.touches.length === 1) this.gesteStart(e.touches[0].clientX, e.touches[0].clientY, e.target); else this.geste = null; }, { passive: true });
      panel.addEventListener('touchmove', (e) => { if (this.geste && this.gesteBewegung(e.touches[0].clientX, e.touches[0].clientY) && e.cancelable) e.preventDefault(); }, { passive: false });
      panel.addEventListener('touchend', () => this.gesteEnde());
      panel.addEventListener('touchcancel', () => this.gesteEnde());
      visualViewport?.addEventListener('resize', () => this.groesse());
      // iOS zeigt :active-Zustände (Tipp-Rückmeldung) nur, wenn ein Touch-Listener am Dokument hängt.
      document.addEventListener('touchstart', () => { /* nur für :active */ }, { passive: true });

      // Standort schon früher freigegeben: direkt bei den Gemeinden in der Nähe starten (nicht bei Direktlinks).
      if (!istProfil(this.ort.path()) && !istSeite(this.ort.path(), 'gemerkt')) {
        navigator.permissions?.query({ name: 'geolocation' })
          .then((p) => { if (p.state === 'granted') this.store.ortung({ leise: true }); })
          .catch(() => { /* Browser ohne Permissions-API: Ortung nur auf Knopfdruck */ });
      }
    });
  }

  protected groesse() {
    this.fensterHoehe.set(innerHeight);
    const probe = this.probe()?.nativeElement;
    if (probe) {
      const cs = getComputedStyle(probe);
      const oben = parseFloat(cs.paddingTop) || 0, unten = parseFloat(cs.paddingBottom) || 0;
      if (oben !== this.raender().oben || unten !== this.raender().unten) this.raender.set({ oben, unten });
    }
    // Sichtbare Höhe ohne Bildschirmtastatur – begrenzt die Trefferliste der Suche.
    document.documentElement.style.setProperty('--sicht', `${Math.round(visualViewport?.height ?? innerHeight)}px`);
  }

  private setzeSheet(sichtbar: number) {
    const h = this.stufenHoehe();
    const panel = this.panel()?.nativeElement;
    if (panel) panel.style.transform = `translate3d(0, ${Math.round(h.voll - sichtbar)}px, 0)`;
    // Knöpfe und Quellenangabe auf der Karte wandern bis zur halben Höhe mit.
    document.documentElement.style.setProperty('--sheet', `${Math.round(Math.min(sichtbar, h.halb))}px`);
  }

  protected karteGetippt() {
    (document.activeElement as HTMLElement | null)?.blur?.();
    if (!this.mobil()) return;
    if (istProfil(this.router.url)) this.router.navigate(this.lk());
    this.stufe.set('klein');
  }

  /** Suche angetippt: Sheet einklappen, damit Treffer und Karte Platz haben. */
  protected kopfFokus(e: FocusEvent) {
    if (this.mobil() && (e.target as HTMLElement).tagName === 'INPUT') this.stufe.set('klein');
  }

  /** Tastatur/Screenreader: Liegt das fokussierte Element unter dem sichtbaren Teil, Sheet ganz öffnen. */
  protected inhaltFokus(e: FocusEvent) {
    if (!this.mobil() || this.stufe() === 'voll' || this.geste) return;
    const el = e.target as HTMLElement;
    if (!el.matches(':focus-visible')) return;
    if (el.getBoundingClientRect().bottom > innerHeight - 8) this.stufe.set('voll');
  }

  protected griffTipp() {
    if (this.gezogen) { this.gezogen = false; return; }
    this.stufe.update((s) => (s === 'klein' ? 'halb' : s === 'halb' ? 'voll' : 'halb'));
  }

  // --- Ziehen des Sheets: folgt dem Finger, rastet bei der nächsten Stufe ein (mit Schwung) ---
  private gesteStart(x: number, y: number, ziel: EventTarget | null) {
    if (!this.mobil()) return;
    this.geste = {
      x0: x, y0: y, h0: this.stufenHoehe()[this.stufe()], h: this.stufenHoehe()[this.stufe()],
      imInhalt: !!this.inhalt()?.nativeElement.contains(ziel as Node), modus: 'offen', proben: [{ t: performance.now(), y }],
    };
  }

  /** Liefert true, solange das Sheet dem Finger folgt (dann darf der Browser nicht scrollen). */
  private gesteBewegung(x: number, y: number): boolean {
    const g = this.geste;
    if (!g) return false;
    const dy = g.y0 - y, dx = x - g.x0; // dy positiv = nach oben
    if (g.modus === 'offen') {
      // Ganz offen gehört die Geste der Liste – ausser sie steht am Anfang und es wird nach unten gezogen.
      // Das muss schon bei der ersten Bewegung feststehen, sonst beginnt der Browser (Safari) zu scrollen.
      const listeScrollt = this.stufe() === 'voll' && g.imInhalt;
      const amAnfang = (this.inhalt()?.nativeElement.scrollTop ?? 0) <= 0;
      if (listeScrollt && amAnfang && dy < 0 && Math.abs(dy) >= Math.abs(dx)) g.modus = 'sheet';
      else if (Math.abs(dy) < 8 && Math.abs(dx) < 8) return false;
      else if (Math.abs(dx) > Math.abs(dy)) g.modus = 'frei';
      else g.modus = listeScrollt ? 'frei' : 'sheet';
      if (g.modus === 'sheet') { this.host.nativeElement.classList.add('zieht'); g.y0 = y; g.proben = [{ t: performance.now(), y }]; return true; }
    }
    if (g.modus !== 'sheet') return false;
    const h = this.stufenHoehe();
    // Unter der kleinsten Stufe gibt das Sheet nur noch zäh nach.
    const roh = g.h0 + dy;
    g.h = Math.min(h.voll, roh < h.klein ? h.klein - (h.klein - roh) * 0.35 : roh);
    this.setzeSheet(g.h);
    const jetzt = performance.now();
    g.proben.push({ t: jetzt, y });
    while (g.proben.length > 2 && jetzt - g.proben[0].t > 120) g.proben.shift();
    return true;
  }

  private gesteEnde() {
    const g = this.geste;
    this.geste = null;
    if (!g || g.modus !== 'sheet') return;
    this.host.nativeElement.classList.remove('zieht');
    const a = g.proben[0], b = g.proben[g.proben.length - 1];
    const tempo = b.t > a.t ? (a.y - b.y) / (b.t - a.t) : 0; // px/ms, positiv = nach oben
    const h = this.stufenHoehe();
    let ziel: Stufe;
    if (Math.abs(tempo) > 0.4) {
      // Schwung: zur nächsten Stufe in Wischrichtung
      ziel = tempo > 0
        ? STUFEN.find((s) => h[s] > g.h + 4) ?? 'voll'
        : [...STUFEN].reverse().find((s) => h[s] < g.h - 4) ?? 'klein';
    } else {
      // Langsam losgelassen: die Stufe, die der (leicht weitergedachten) Position am nächsten liegt
      const p = g.h + tempo * 300;
      ziel = STUFEN.reduce((x, y) => (Math.abs(h[y] - p) < Math.abs(h[x] - p) ? y : x));
    }
    if (ziel === this.stufe()) this.setzeSheet(h[ziel]); else this.stufe.set(ziel);
  }

  /** Maus (schmales Desktop-Fenster): Ziehen am Griff. Touch läuft über die Touch-Ereignisse oben. */
  protected mausStart(e: PointerEvent) {
    if (e.pointerType !== 'mouse' || !this.mobil()) return;
    const el = e.currentTarget as HTMLElement;
    el.setPointerCapture(e.pointerId);
    this.gesteStart(e.clientX, e.clientY, el);
    const move = (ev: PointerEvent) => { if (this.gesteBewegung(ev.clientX, ev.clientY)) this.gezogen = true; };
    const up = () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      this.gesteEnde();
      // Der Klick nach dem Ziehen soll die Stufe nicht nochmals wechseln
      setTimeout(() => (this.gezogen = false), 50);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  }
}
