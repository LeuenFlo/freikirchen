import { Component, computed, inject, input, signal } from '@angular/core';
import { VerbandStore } from '../core/stores';

/** Logo eines Freikirchen-Verbands; ohne Logo ein Kürzel auf der Verbandsfarbe, ohne Verband ein neutrales Zeichen. */
@Component({
  selector: 'kf-logo',
  host: { class: 'logo', '[class.gross]': 'gross()', '[class.hell]': 'v()?.logoHell', '[style.--vf]': 'v()?.farbe', 'aria-hidden': 'true' },
  template: `
    @if (v(); as v) {
      @if (v.logo && !fehler()) { <img [src]="'logos/' + v.logo" alt="" loading="lazy" (error)="fehler.set(true)"> }
      @else { <span class="kz">{{ kuerzel(v.kurzname) }}</span> }
    } @else {
      <svg viewBox="0 0 24 24"><path d="M12 4v16M7 9h10"></path></svg>
    }`,
})
export class VerbandLogo {
  readonly slug = input<string | undefined>();
  readonly gross = input(false);
  private store = inject(VerbandStore);
  protected v = computed(() => this.store.finde(this.slug()));
  protected fehler = signal(false);
  protected kuerzel(n: string) { return n.replace(/[^A-Za-zÄÖÜäöü]/g, '').slice(0, 3).toUpperCase(); }
}

/** HTML für einen Kartenmarker (Leaflet divIcon) – dieselbe Darstellung wie kf-logo. */
export function logoMarkerHtml(v: { logo?: string; logoHell?: boolean; farbe: string; kurzname: string } | undefined): string {
  if (!v) return '<span class="pin ohne"><svg viewBox="0 0 24 24"><path d="M12 4v16M7 9h10"></path></svg></span>';
  const inhalt = v.logo
    ? `<img src="logos/${encodeURI(v.logo)}" alt="">`
    : `<span class="kz">${v.kurzname.replace(/[^A-Za-zÄÖÜäöü]/g, '').slice(0, 3).toUpperCase()}</span>`;
  return `<span class="pin${v.logoHell ? ' hell' : ''}" style="--vf:${v.farbe}">${inhalt}</span>`;
}
