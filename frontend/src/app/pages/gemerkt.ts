import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MerklisteStore } from '../core/stores';
import { VerbandLogo } from '../ui/verband-logo';
import { ICON } from '../ui/icons';

@Component({
  selector: 'kf-gemerkt',
  imports: [RouterLink, VerbandLogo],
  template: `
  <div class="profil-kopf"><a class="ibtn zurueck" routerLink="/" aria-label="Zurück zur Liste"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon.back"></path></svg><span>Liste</span></a></div>
  <section class="profil">
    <h1 class="profil-name" tabindex="-1">Gemerkt</h1>
    @if (m.eintraege().length) {
      <ul class="rows">
        @for (e of m.eintraege(); track e.id) {
          <li><a class="row" [routerLink]="['/gemeinde', e.id]">
            <kf-logo [slug]="e.verbandSlug" />
            <span class="rm"><span class="rt">{{ e.name }}</span><span class="rs">{{ e.verband ?? 'Freikirche' }}</span></span>
            <svg class="i chev" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon.chev"></path></svg>
          </a></li>
        }
      </ul>
      <p class="foot">Nur auf diesem Gerät gespeichert.</p>
    } @else {
      <div class="empty"><strong>Noch nichts gemerkt.</strong><span class="muted">Öffne eine Gemeinde auf der Karte und tippe auf das Lesezeichen.</span></div>
    }
  </section>`,
})
export class GemerktSeite {
  protected m = inject(MerklisteStore);
  protected icon = ICON;
}
