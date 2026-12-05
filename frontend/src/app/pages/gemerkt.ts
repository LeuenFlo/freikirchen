import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BEREICHE, link } from '../core/bereich';
import { KartenStore } from '../core/karte-store';
import { MerklisteStore, type Gemerkt } from '../core/stores';
import { VerbandLogo } from '../ui/verband-logo';
import { ICON } from '../ui/icons';

/** Merkliste aller Bereiche: Jeder Eintrag öffnet sich in seinem eigenen Bereich (Freikirchen, reformiert …). */
@Component({
  selector: 'kf-gemerkt',
  imports: [RouterLink, VerbandLogo],
  template: `
  <div class="profil-kopf"><a class="ibtn zurueck" [routerLink]="zurueck()" aria-label="Zurück zur Liste"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon.back"></path></svg></a><h1 class="profil-name" tabindex="-1">Gemerkt</h1></div>
  <section class="profil">
    @if (m.eintraege().length) {
      <ul class="rows">
        @for (e of m.eintraege(); track e.id) {
          <li><a class="row" [routerLink]="ziel(e)">
            <kf-logo [slug]="e.verbandSlug" />
            <span class="rm"><span class="rt">{{ e.name }}</span><span class="rs">{{ e.verband ?? einzahl(e) }}{{ e.bereich ? ' · ' + kurz(e) : '' }}</span></span>
            <svg class="i chev" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon.chev"></path></svg>
          </a></li>
        }
      </ul>
      <p class="foot">Nur auf diesem Gerät gespeichert.</p>
    } @else {
      <div class="empty"><strong>Noch nichts gemerkt.</strong><span class="muted">Öffne eine Kirche auf der Karte und tippe auf das Lesezeichen.</span></div>
    }
  </section>`,
})
export class GemerktSeite {
  protected m = inject(MerklisteStore);
  private karte = inject(KartenStore);
  protected icon = ICON;
  protected zurueck() { return link(this.karte.bereich()); }
  protected ziel(e: Gemerkt) { return link(e.bereich ?? 'frei', 'gemeinde', e.id); }
  protected einzahl(e: Gemerkt) { return BEREICHE[e.bereich ?? 'frei'].einzahl; }
  protected kurz(e: Gemerkt) { return BEREICHE[e.bereich ?? 'frei'].kurz; }
}
