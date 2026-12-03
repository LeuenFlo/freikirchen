import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { STATISCH } from '../core/api';
import { DETAIL_ZOOM, KartenStore, sprachenVon } from '../core/karte-store';
import { VerbandStore } from '../core/stores';
import { datumLabel, distanz, kurz, naechster, tageBis } from '../core/zeit';
import { ICON } from '../ui/icons';
import type { Gemeinde, Gottesdienst } from '../core/models';
import { spracheName } from '../ui/filter';
import { VerbandLogo } from '../ui/verband-logo';

type Ansicht = 'gemeinden' | 'gottesdienste';
const MAX_ZEILEN = 80;

/** Panel-Inhalt neben/unter der Karte: alle Freikirchen im Kartenausschnitt, als Liste oder Gottesdienstplan. */
@Component({
  selector: 'kf-uebersicht',
  imports: [RouterLink, VerbandLogo],
  template: `
  <div class="panel-kopf">
    <h1 class="panel-titel" tabindex="-1">
      @if (s.laedt()) { Freikirchen werden geladen … }
      @else if (s.bezug()?.art === 'suchort') { Freikirchen rund um {{ ortName() }} }
      @else if (s.standortImBild()) { Freikirchen in deiner Nähe }
      @else { {{ liste().length }} {{ liste().length === 1 ? 'Freikirche' : 'Freikirchen' }} {{ ganzeSchweiz() ? 'in der Schweiz' : 'im Kartenausschnitt' }} }
    </h1>
    @if (einstieg()) {
      <button type="button" class="btn primary naehe" [disabled]="s.ortet()" (click)="s.ortung()">
        <svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon.locate"></path></svg>{{ s.ortet() ? 'Standort wird ermittelt …' : 'In meiner Nähe suchen' }}
      </button>
      <a class="info-link" routerLink="/kriterien">Welche Gemeinden zeigt die Karte?</a>
    } @else {
      <p class="panel-unter">{{ untertitel() }}</p>
    }
  </div>

  @if (s.fehler(); as f) {
    <div class="alert" role="alert">{{ f }}<button type="button" class="btn ghost sm" (click)="s.ladeBasis()">Nochmals versuchen</button></div>
  } @else if (!s.laedt() && !liste().length) {
    <div class="empty">
      <strong>Hier ist keine Freikirche {{ s.filterAktiv() ? 'mit diesen Filtern ' : '' }}erfasst.</strong>
      <span class="muted">Verschiebe die Karte oder zoome heraus.</span>
      @if (s.filterAktiv()) { <div class="btnrow"><button type="button" class="btn primary sm" (click)="s.filterZuruecksetzen()">Filter zurücksetzen</button></div> }
    </div>
  } @else if (!s.laedt()) {
    <div class="seg zwei" role="tablist" aria-label="Ansicht">
      <button type="button" role="tab" [attr.aria-selected]="ansicht() === 'gemeinden'" [attr.aria-pressed]="ansicht() === 'gemeinden'" (click)="ansicht.set('gemeinden')">Gemeinden</button>
      <button type="button" role="tab" [attr.aria-selected]="ansicht() === 'gottesdienste'" [attr.aria-pressed]="ansicht() === 'gottesdienste'" (click)="ansicht.set('gottesdienste')">Gottesdienste</button>
    </div>

    @if (ansicht() === 'gemeinden') {
      <ul class="rows">
        @for (g of sichtbar(); track g.id) {
          <li><a class="row" [routerLink]="['/gemeinde', g.id]" [class.hover]="s.hover() === g.id"
                 (mouseenter)="s.zeigeHover(g.id)" (mouseleave)="s.zeigeHover(null)" (focus)="s.zeigeHover(g.id)" (blur)="s.zeigeHover(null)">
            <kf-logo [slug]="g.verbandSlug" />
            <span class="rm"><span class="rt">{{ g.name }}</span><span class="rs">{{ zeile(g) }}</span></span>
            @if (mitDistanz() && g.distanzKm != null) { <span class="weit">{{ dist(g.distanzKm) }}</span> }
          </a></li>
        }
      </ul>
      @if (liste().length > sichtbar().length) {
        <p class="foot">… und {{ liste().length - sichtbar().length }} weitere. Zoome in die Karte hinein oder nutze die Filter.</p>
      }
    } @else {
      @for (gr of gruppen(); track gr.diff) {
        <h2 class="day-h">{{ gr.label }}</h2>
        <ul class="rows">
          @for (e of gr.eintraege; track e.g.id + e.d.zeit) {
            <li><a class="row" [routerLink]="['/gemeinde', e.g.id]" (mouseenter)="s.zeigeHover(e.g.id)" (mouseleave)="s.zeigeHover(null)">
              <span class="time">{{ e.d.zeit }}</span>
              <span class="rm"><span class="rt">{{ e.g.name }}</span><span class="rs">{{ e.d.hinweis ? e.d.hinweis + ' · ' : '' }}{{ e.g.adresse.ort ?? e.g.verband ?? 'Freikirche' }}{{ mitDistanz() && e.g.distanzKm != null ? ' · ' + dist(e.g.distanzKm) : '' }}</span></span>
              <kf-logo [slug]="e.g.verbandSlug" />
            </a></li>
          }
        </ul>
      }
      <p class="foot">Bei {{ ohneZeiten() }} von {{ liste().length }} Gemeinden sind noch keine Gottesdienstzeiten erfasst. Frag am besten direkt nach.</p>
    }
  }

  <p class="foot quellen"><a routerLink="/kriterien">Welche Gemeinden sind hier – und welche nicht?</a><br>Standorte aus den Gemeindelisten der Freikirchen-Verbände{{ v.stand() ? ' (Stand ' + v.stand() + ')' : '' }},
    ergänzt mit Daten © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap-Mitwirkende</a> (ODbL)
    und der <a href="https://opendata.swiss/de/dataset/religionslandkarte" target="_blank" rel="noopener">Religionslandkarte Kanton Bern</a>.
    Ortssuche: geo.admin.ch. Logos © der jeweiligen Verbände.</p>`,
})
export class Uebersicht {
  protected s = inject(KartenStore);
  protected v = inject(VerbandStore);
  protected icon = ICON;
  protected dist = distanz;
  protected ansicht = signal<Ansicht>('gemeinden');

  protected liste = this.s.imAusschnitt;
  protected sichtbar = computed(() => this.liste().slice(0, MAX_ZEILEN));
  protected ganzeSchweiz = computed(() => (this.s.ausschnitt()?.zoom ?? 0) <= 8.5);
  protected ohneZeiten = computed(() => this.liste().filter((g) => !g.gottesdienste.length).length);
  /** Distanzen zeigen, wenn sie sich auf den eigenen Standort oder den gesuchten Ort beziehen (nicht auf die Kartenmitte). */
  protected mitDistanz = computed(() => { const a = this.s.bezug()?.art; return a === 'standort' || a === 'suchort'; });
  /** «Zürich (ZH)» → «Zürich», «8400 Winterthur» → «Winterthur» */
  protected ortName = computed(() => (this.s.suchort()?.label ?? '').replace(/\s*\([A-Z]{2}\)$/, '').replace(/^\d{4}\s+/, ''));
  /** Noch kein Standort und die Karte zeigt (fast) das ganze Land: zuerst die Ortung anbieten. */
  protected einstieg = computed(() => !this.s.laedt() && !this.s.standort() && (this.s.ausschnitt()?.zoom ?? 0) < 10.5);
  protected untertitel = computed(() => {
    const z = this.s.ausschnitt()?.zoom ?? 0, n = this.liste().length;
    if (this.s.laedt()) return '';
    if (this.s.bezug()?.art === 'suchort' || this.s.standortImBild()) return `${n} im Kartenausschnitt, die nächste zuerst.`;
    if (this.s.standort()) return 'Sortiert nach Entfernung von deinem Standort.';
    if (!STATISCH && z < DETAIL_ZOOM) return 'Zoome hinein – dann erscheinen auch unabhängige Gemeinden aus OpenStreetMap.';
    return 'Sortiert nach Nähe zur Kartenmitte.';
  });

  protected gruppen = computed(() => {
    const eintraege: { g: Gemeinde; d: Gottesdienst; diff: number }[] = [];
    for (const g of this.liste().slice(0, 300)) for (const d of g.gottesdienste) eintraege.push({ g, d, diff: tageBis(d) });
    const nachTag = new Map<number, typeof eintraege>();
    for (const e of eintraege) nachTag.set(e.diff, [...(nachTag.get(e.diff) ?? []), e]);
    return [...nachTag.entries()].sort((a, b) => a[0] - b[0]).map(([diff, l]) => ({
      diff, label: datumLabel(diff),
      eintraege: l.sort((a, b) => a.d.zeit.localeCompare(b.d.zeit)).slice(0, 40),
    }));
  });

  protected zeile(g: Gemeinde) {
    // Kurz halten (schmale Bildschirme): Der Verband steht meist schon im Namen und im Logo.
    const n = naechster(g.gottesdienste);
    const kurzname = this.v.finde(g.verbandSlug)?.kurzname ?? g.verband;
    const teile: string[] = [];
    if (kurzname && !g.name.toLowerCase().includes(kurzname.toLowerCase())) teile.push(kurzname);
    if (g.adresse.ort && !g.name.includes(g.adresse.ort)) teile.push(g.adresse.ort);
    if (n) teile.push(kurz(n));
    const sp = sprachenVon(g).filter((x) => x !== 'de');
    if (sp.length) teile.push(sp.map(spracheName).join('/'));
    return teile.join(' · ') || g.adresse.strasse || g.adresse.ort || kurzname || 'Freikirche';
  }
}
