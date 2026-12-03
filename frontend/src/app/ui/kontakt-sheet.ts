import { Component, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { Api, fehlertext } from '../core/api';
import { Toast } from '../core/stores';
import type { Gemeinde } from '../core/models';

@Component({
  selector: 'kf-kontakt-sheet',
  template: `
  <dialog class="sheet" #dlg aria-labelledby="k-titel" (click)="hintergrund($event)">
    @if (gemeinde().ansprechperson; as p) {
    <form class="sh" (submit)="senden($event)" novalidate>
      <span class="grab" aria-hidden="true"></span>
      <h2 id="k-titel">An {{ p.name }}</h2>
      <p class="muted" style="margin:-6px 0 0">{{ p.rolle }}, {{ gemeinde().name }}. Sag kurz, wann du kommen möchtest – dann kann man dich am Eingang begrüssen.</p>
      <div class="field"><label for="k-name">Vorname</label><input id="k-name" type="text" autocomplete="given-name" [value]="vorname()" (input)="vorname.set($any($event.target).value)"></div>
      <div class="field"><label for="k-kontakt">E-Mail oder Telefon</label><input id="k-kontakt" type="text" autocomplete="email" [value]="kontakt()" (input)="kontakt.set($any($event.target).value)"></div>
      <div class="field"><label for="k-text">Nachricht</label><textarea id="k-text" [value]="text()" (input)="text.set($any($event.target).value)"></textarea></div>
      <label class="check"><input type="checkbox" [checked]="ok()" (change)="ok.set($any($event.target).checked)"><span>Meine Angaben dürfen an diese Person gehen. Kirche finden speichert sie nicht.</span></label>
      @if (fehler()) { <p class="err" role="alert">{{ fehler() }}</p> }
      <div class="ende">
        <button type="button" class="btn ghost" (click)="schliessen()">Abbrechen</button>
        <button type="submit" class="btn primary" [disabled]="sendet()">{{ sendet() ? 'Wird gesendet …' : 'Senden' }}</button>
      </div>
    </form>
    }
  </dialog>`,
})
export class KontaktSheet {
  readonly gemeinde = input.required<Gemeinde>();
  private api = inject(Api);
  private toast = inject(Toast);
  private dlg = viewChild.required<ElementRef<HTMLDialogElement>>('dlg');
  protected vorname = signal('');
  protected kontakt = signal('');
  protected text = signal('Hallo, ich würde gerne am Sonntag vorbeikommen.');
  protected ok = signal(false);
  protected fehler = signal<string | null>(null);
  protected sendet = signal(false);

  oeffnen() { this.fehler.set(null); this.ok.set(false); this.dlg().nativeElement.showModal(); }
  protected schliessen() { this.dlg().nativeElement.close(); }
  protected hintergrund(e: MouseEvent) { if (e.target === this.dlg().nativeElement) this.schliessen(); }

  protected senden(e: Event) {
    e.preventDefault();
    if (!this.vorname().trim() || this.kontakt().trim().length < 3) { this.fehler.set('Bitte gib deinen Vornamen und eine E-Mail-Adresse oder Telefonnummer an.'); return; }
    if (!this.ok()) { this.fehler.set('Bitte bestätige zuerst, dass deine Angaben weitergegeben werden dürfen.'); return; }
    this.sendet.set(true);
    this.api.kontakt({ gemeindeId: this.gemeinde().id, vorname: this.vorname().trim(), kontakt: this.kontakt().trim(), nachricht: this.text().trim() || 'Hallo', einwilligung: true })
      .subscribe({
        next: (r) => { this.sendet.set(false); this.schliessen(); this.toast.zeige(`Danke! ${r.hinweis}`); },
        error: (err) => { this.sendet.set(false); this.fehler.set(fehlertext(err)); },
      });
  }
}
