import { Component, OnDestroy, computed, effect, inject, input, signal, untracked, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { istLandeskirche, link, traegerArt } from '../core/bereich';
import { KartenStore } from '../core/karte-store';
import { Api, fehlertext } from '../core/api';
import { MerklisteStore, Toast, VerbandStore } from '../core/stores';
import { initialen } from '../core/konfession';
import { datumLabel, distanz, distanzKm, naechster, tageBis, tagName, weg } from '../core/zeit';
import type { Gemeinde } from '../core/models';
import { KontaktSheet } from '../ui/kontakt-sheet';
import { ICON } from '../ui/icons';
import { VerbandLogo } from '../ui/verband-logo';
import { spracheName } from '../ui/filter';

@Component({
  selector: 'kf-gemeinde',
  imports: [RouterLink, KontaktSheet, VerbandLogo],
  template: `
  <div class="profil-kopf">
    <a class="ibtn zurueck" [routerLink]="lk()" aria-label="Zurück zur Liste" title="Zurück zur Liste">
      <svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon.back"></path></svg>
    </a>
    <h1 class="profil-name" tabindex="-1">{{ g()?.name ?? (fehler() ? 'Nicht gefunden' : '') }}</h1>
    @if (g(); as g) {
      <button type="button" class="ibtn save" [attr.aria-pressed]="m.ist(g.id)" [attr.aria-label]="m.ist(g.id) ? 'Nicht mehr merken' : 'Merken'" [title]="m.ist(g.id) ? 'Gemerkt' : 'Merken'" (click)="merken(g)">
        <svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon.mark"></path></svg>
      </button>
    }
  </div>
  @if (g(); as g) {
  <section class="profil">
    <div class="profil-wo">
      <kf-logo [slug]="g.verbandSlug" />
      <p><span class="vb">{{ g.traeger && g.traeger.name !== g.name ? g.traeger.name : (vb()?.kurzname ?? g.verband ?? i().einzahl) }}</span>
        @if (adresse() || g.adresse.ort) { <span>{{ adresse() || g.adresse.ort }}</span> }
        @if (km() != null) { <span class="nah">{{ dist(km()) }} von dir · {{ wegText(km()) }}</span> }</p>
    </div>
    @if (g.quelle === 'testdaten') { <span class="badge-test">Testdaten</span> }

    <div class="aktionen">
      @if (g.ansprechperson?.nimmtNachrichten) {
        <button type="button" class="akt haupt" (click)="kontakt().oeffnen()"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon.msg"></path></svg>Schreiben</button>
      }
      <a class="akt" [class.haupt]="!g.ansprechperson?.nimmtNachrichten" [href]="route()" target="_blank" rel="noopener"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon.route"></path></svg>Route</a>
      @if (g.kontakt.telefon) { <a class="akt" [href]="'tel:' + tel(g.kontakt.telefon)"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon.phone"></path></svg>Anrufen</a> }
      @if (g.kontakt.website) { <a class="akt" [href]="g.kontakt.website" target="_blank" rel="noopener"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon.globe"></path></svg>Website</a> }
      <button type="button" class="akt" (click)="teilen(g)"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon.share"></path></svg>Teilen</button>
    </div>
    @if (g.beschreibung) { <p class="desc">{{ g.beschreibung }}</p> }
    @if (g.gebaeude === 'kapelle') { <p class="desc muted">Kapelle – hier finden Gottesdienste oft nur selten oder zu besonderen Anlässen statt.</p> }

    @if (naechsterGd(); as n) {
      <div class="next">
        <span class="l">Nächster Gottesdienst</span>
        <span class="d">{{ tagLabel(n) }}</span>
        <span class="t">{{ n.zeit }}</span>
        @if (n.hinweis) { <span class="n">{{ n.hinweis }}</span> }
        @if (weitere().length) {
          <ul class="also">@for (o of weitere(); track o.tag + o.zeit) { <li><b>{{ tagName(o.tag) }} {{ o.zeit }}</b>{{ o.hinweis ? ' ' + o.hinweis : '' }}</li> }</ul>
        }
      </div>
    } @else {
      <div class="next">
        <span class="l">Gottesdienste</span>
        <span class="d">Noch keine Zeiten erfasst.</span>
        @if (g.gottesdiensteRoh) { <span class="n">Angabe {{ g.quelle === 'openstreetmap' ? 'in OpenStreetMap' : 'der Quelle' }}: {{ g.gottesdiensteRoh }}</span> }
        @if (landeskirche() && g.kontakt.website) {
          <span class="n">Die aktuellen Gottesdienste stehen auf der <a [href]="g.kontakt.website" target="_blank" rel="noopener">Website {{ g.traeger?.art === 'pfarrei' || (!g.traeger && i().id === 'kath') ? 'der Pfarrei' : g.traeger?.art === 'mission' ? 'der Mission' : 'der Kirchgemeinde' }}</a>.</span>
        } @else {
          <span class="n">Frag am besten direkt bei der {{ landeskirche() ? (i().id === 'kath' ? 'Pfarrei' : 'Kirchgemeinde') : 'Gemeinde' }} nach.</span>
        }
      </div>
    }

    @if (g.ansprechperson; as p) {
      <section class="person" aria-labelledby="h-p">
        <h2 id="h-p">Deine Ansprechperson</h2>
        <div class="who"><span class="av" aria-hidden="true">{{ ini(p.name) }}</span><div><div class="name">{{ p.name }}</div><div class="role">{{ p.rolle }}</div></div></div>
        @if (p.nachricht) { <q>{{ p.nachricht }}</q> }
        <div class="btnrow">
          @if (p.nimmtNachrichten) { <button type="button" class="btn primary sm" (click)="kontakt().oeffnen()">Schreiben</button> }
          @if (p.telefon) { <a class="btn ghost sm" [href]="'tel:' + tel(p.telefon)"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon.phone"></path></svg>Anrufen</a> }
        </div>
        <span class="note">Von der Gemeinde selbst eingetragen und mit Einverständnis veröffentlicht.</span>
      </section>
    }

    <dl class="facts">
      @if (g.traeger; as t) {
        <div><dt>{{ art() }}</dt><dd>{{ t.name }}@if (t.uebergeordnet) {<br><span class="muted">{{ t.uebergeordnet }}</span>}</dd></div>
      }
      @if (g.kontakt.telefon) { <div><dt>Telefon</dt><dd><a [href]="'tel:' + tel(g.kontakt.telefon)">{{ g.kontakt.telefon }}</a></dd></div> }
      @if (g.kontakt.email) { <div><dt>E-Mail</dt><dd><a [href]="'mailto:' + g.kontakt.email">{{ g.kontakt.email }}</a></dd></div> }
      @if (adresse()) { <div><dt>Adresse</dt><dd>{{ adresse() }}@if (g.lageUngefaehr) {<br><span class="muted">Auf der Karte nur ungefähr (Ortsmitte) eingetragen.</span>}</dd></div> }
      @if (sprachen()) { <div><dt>Sprache</dt><dd>{{ sprachen() }}</dd></div> }
      @if (vb(); as v) { <div><dt>{{ i().verband }}</dt><dd>{{ v.name }}<br><a [href]="v.website" target="_blank" rel="noopener">{{ i().verbandWebsite }}</a></dd></div> }
      @if (g.rollstuhl) { <div><dt>Zugang</dt><dd>{{ g.rollstuhl === 'ja' ? 'Rollstuhlgängig' : g.rollstuhl === 'teilweise' ? 'Teilweise rollstuhlgängig' : 'Nicht rollstuhlgängig' }}</dd></div> }
    </dl>

    <p class="trust"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon.shield"></path></svg>
      <span>@if (landeskirche()) {
        @if (g.verzeichnis; as vz) { {{ art() }} aus dem Verzeichnis von {{ vz.verband }} (@if (vz.quelleUrl) {<a [href]="vz.quelleUrl" target="_blank" rel="noopener">Quelle</a>, }Stand {{ vz.stand }}). }
        @else { Keiner {{ i().id === 'kath' ? 'Pfarrei' : 'Kirchgemeinde' }} zugeordnet – Angaben nur aus offenen Daten. }
        @if (g.quelle === 'religionslandkarte-be') { Kirche: <a href="https://opendata.swiss/de/dataset/religionslandkarte" target="_blank" rel="noopener">Religionslandkarte Kanton Bern</a> (Amt für Geoinformation). }
        @else if (g.quelle === 'openstreetmap') { Kirchengebäude: © OpenStreetMap-Mitwirkende (ODbL){{ g.ergaenztDurch ? ', ergänzt durch die Religionslandkarte Kanton Bern' : '' }}. }
        @else if (g.quelle === 'landeskirchen' && g.lageUngefaehr) { Die genaue Lage der Kirche ist nicht bekannt. }
        @if (g.selbstgepflegt) { Ergänzt durch die Gemeinde. }
      } @else {
      @if (g.verzeichnis; as vz) { @if (vz.ohneVerband) { Angaben von der Website der Gemeinde (@if (vz.quelleUrl) {<a [href]="vz.quelleUrl" target="_blank" rel="noopener">Quelle</a>, }geprüft am {{ vz.stand }}). } @else { Standort aus der Gemeindeliste von {{ vz.verband }} (@if (vz.quelleUrl) {<a [href]="vz.quelleUrl" target="_blank" rel="noopener">Quelle</a>, }Stand {{ vz.stand }}). } }
      @if (g.quelle === 'religionslandkarte-be') { Daten: <a href="https://opendata.swiss/de/dataset/religionslandkarte" target="_blank" rel="noopener">Religionslandkarte Kanton Bern</a> (Amt für Geoinformation){{ g.selbstgepflegt ? ', ergänzt durch die Gemeinde' : '' }}. }
      @else if (g.quelle !== 'verzeichnis') { Daten © OpenStreetMap-Mitwirkende (ODbL){{ g.ergaenztDurch ? ', ergänzt durch die Religionslandkarte Kanton Bern' : '' }}{{ g.selbstgepflegt ? ', ergänzt durch die Gemeinde' : '' }}. }
      @if (!g.verzeichnis && g.quelle !== 'testdaten') { Steht in keiner Verbandsliste und ist nicht einzeln geprüft. }
      }
      @if (g.osmUrl) { <a [href]="g.osmUrl" target="_blank" rel="noopener">Eintrag auf OpenStreetMap ansehen oder verbessern</a> }
      <br><a [routerLink]="lk('kriterien')">{{ landeskirche() ? 'Woher stammen diese Angaben?' : 'Warum steht diese Gemeinde hier?' }}</a></span></p>
  </section>
  <kf-kontakt-sheet [gemeinde]="g" />
  } @else if (fehler()) {
    <section class="profil"><div class="alert" role="alert">{{ fehler() }}</div></section>
  } @else {
    <section class="profil"><p class="muted" role="status">Gemeinde wird geladen …</p></section>
  }`,
})
export class GemeindeSeite implements OnDestroy {
  readonly id = input.required<string>();
  private karte = inject(KartenStore);
  private router = inject(Router);
  protected m = inject(MerklisteStore);
  private api = inject(Api);
  private toast = inject(Toast);
  private verbaende = inject(VerbandStore);
  protected icon = ICON;
  protected kontakt = viewChild.required(KontaktSheet);
  private geladen = signal<Gemeinde | null>(null);
  /** Aus dem Kartenzustand (wird beim Nachladen mit OSM-Daten aktuell gehalten), sonst einzeln geladen. */
  protected g = computed(() => this.karte.finde(this.id()) ?? this.geladen());
  protected fehler = signal<string | null>(null);

  protected vb = computed(() => this.verbaende.finde(this.g()?.verbandSlug));
  protected i = this.karte.info;
  protected landeskirche = computed(() => istLandeskirche(this.karte.bereich()));
  protected art = computed(() => traegerArt(this.g()?.traeger, this.karte.bereich()));
  protected lk(seite?: string) { return link(this.karte.bereich(), ...(seite ? [seite] : [])); }
  protected sprachen = computed(() => {
    const sp = (this.g()?.sprache ?? '').split(',').map((x) => x.trim()).filter(Boolean);
    return sp.length && !(sp.length === 1 && sp[0] === 'de') ? sp.map(spracheName).join(', ') : '';
  });
  protected naechsterGd = computed(() => naechster(this.g()?.gottesdienste ?? []));
  protected weitere = computed(() => (this.g()?.gottesdienste ?? []).filter((x) => x !== this.naechsterGd()));
  protected km = computed(() => { const g = this.g(), o = this.karte.standort(); return g && o ? distanzKm(o.lat, o.lon, g.lat, g.lon) : undefined; });
  protected adresse = computed(() => { const a = this.g()?.adresse; return a ? [a.strasse, [a.plz, a.ort].filter(Boolean).join(' ')].filter(Boolean).join(', ') : ''; });
  /** Route in der Karten-App des Geräts: Apple Karten (iPhone/iPad), sonst die gewählte Karten-App (Android) oder OpenStreetMap. */
  protected route = computed(() => {
    const g = this.g();
    if (!g) return '#';
    // Nur die Ortsmitte bekannt: lieber die Adresse übergeben als einen ungefähren Punkt
    const ziel = g.lageUngefaehr && this.adresse() ? this.adresse() : `${g.lat},${g.lon}`;
    const ua = navigator.userAgent;
    if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return `https://maps.apple.com/?daddr=${encodeURIComponent(ziel)}`;
    if (/Android/.test(ua)) return `geo:${g.lat},${g.lon}?q=${encodeURIComponent(g.lageUngefaehr && this.adresse() ? this.adresse() : `${g.lat},${g.lon}(${g.name})`)}`;
    const von = this.karte.standort();
    return `https://www.openstreetmap.org/directions?route=${von ? `${von.lat}%2C${von.lon}` : ''}%3B${g.lat}%2C${g.lon}`;
  });

  constructor() {
    effect(() => {
      this.id();
      untracked(() => {
        this.fehler.set(null);
        this.geladen.set(null);
      });
    });
    // Nicht im Kartenzustand (z. B. OSM-Gemeinde per Direktlink): nach dem Laden des Verzeichnisses einzeln nachfragen
    effect(() => {
      if (this.karte.laedt() || this.g() || this.fehler()) return;
      const id = this.id();
      untracked(() => this.api.gemeinde(id, this.karte.bereich()).subscribe({ next: (g) => this.geladen.set(g), error: (e) => this.fehler.set(fehlertext(e)) }));
    });
    // Auf der Karte hervorheben und ins Bild holen (einmal pro Gemeinde)
    let fokussiert: string | null = null;
    effect(() => {
      const g = this.g();
      if (!g) return;
      untracked(() => {
        this.karte.auswahl.set(g.id);
        if (fokussiert === this.id()) return;
        fokussiert = this.id();
        const zoom = this.karte.ausschnitt()?.zoom ?? 0;
        this.karte.zeige(g.lat, g.lon, zoom < 13 ? 15 : undefined);
      });
    });
  }

  ngOnDestroy() { this.karte.auswahl.set(null); }
  protected schliessen() { this.router.navigate(this.lk()); }

  protected tagLabel(n: { tag: Parameters<typeof tageBis>[0]['tag']; zeit: string }) { return datumLabel(tageBis(n)); }
  protected tagName = tagName;
  protected dist = distanz;
  protected wegText = weg;
  protected ini = initialen;
  protected tel(t: string) { return t.replace(/[^\d+]/g, ''); }
  /** Teilen-Dialog des Geräts (iPhone: Nachrichten, WhatsApp, …); ohne diesen wird der Link kopiert. */
  protected async teilen(g: Gemeinde) {
    const daten = { title: g.name, text: `${g.name} – ${this.i().titel}`, url: location.href };
    try {
      if (navigator.share) await navigator.share(daten);
      else { await navigator.clipboard.writeText(daten.url); this.toast.zeige('Link kopiert.'); }
    } catch { /* abgebrochen */ }
  }
  protected merken(g: Gemeinde) { this.toast.zeige(this.m.umschalten(g, this.karte.bereich()) ? `Gemerkt: ${g.name}` : `Nicht mehr gemerkt: ${g.name}`); }
}
