import { Component, computed, inject, input, signal } from '@angular/core';
import { KartenStore } from '../core/karte-store';
import { VerbandStore } from '../core/stores';

/** Kürzel für Pins ohne Logo: eigenes Kürzel des Verbands, sonst die ersten Buchstaben des Kurznamens. */
export const kuerzelVon = (v: { kuerzel?: string; kurzname: string }) => v.kuerzel ?? v.kurzname.replace(/[^A-Za-zÄÖÜäöü]/g, '').slice(0, 3).toUpperCase();

/**
 * Logo eines Verbands (Freikirchen-Verband, Kantonalkirche, Bistum); ohne Logo ein Kürzel auf der Verbandsfarbe,
 * ohne Verband ein neutrales Zeichen in der Farbe des Bereichs.
 */
@Component({
  selector: 'kf-logo',
  host: { class: 'logo', '[class.gross]': 'gross()', '[class.hell]': 'v()?.logoHell', '[style.--vf]': 'v()?.farbe ?? karte.info().farbe', 'aria-hidden': 'true' },
  template: `
    @if (v(); as v) {
      @if (v.logo && !fehler()) { <img [src]="'logos/' + v.logo" alt="" loading="lazy" (error)="fehler.set(true)"> }
      @else { <span class="kz">{{ kuerzel(v) }}</span> }
    } @else {
      <svg viewBox="0 0 24 24"><path d="M12 4v16M7 9h10"></path></svg>
    }`,
})
export class VerbandLogo {
  readonly slug = input<string | undefined>();
  readonly gross = input(false);
  private store = inject(VerbandStore);
  protected karte = inject(KartenStore);
  protected v = computed(() => this.store.finde(this.slug()));
  protected fehler = signal(false);
  protected kuerzel = kuerzelVon;
}

/** HTML für einen Kartenmarker (Leaflet divIcon) – dieselbe Darstellung wie kf-logo. */
export function logoMarkerHtml(v: { logo?: string; logoHell?: boolean; farbe: string; kurzname: string; kuerzel?: string } | undefined, ohneFarbe: string): string {
  if (!v) return `<span class="pin ohne" style="--vf:${ohneFarbe}"><svg viewBox="0 0 24 24"><path d="M12 4v16M7 9h10"></path></svg></span>`;
  const inhalt = v.logo
    ? `<img src="logos/${encodeURI(v.logo)}" alt="">`
    : `<span class="kz">${kuerzelVon(v).replace(/[<>&"]/g, '')}</span>`;
  return `<span class="pin${v.logoHell ? ' hell' : ''}" style="--vf:${v.farbe}">${inhalt}</span>`;
}
