import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { STATISCH } from '../core/api';
import { BEREICHE, istLandeskirche, link } from '../core/bereich';
import { KartenStore } from '../core/karte-store';
import { VerbandStore } from '../core/stores';
import { ICON } from '../ui/icons';
import { VerbandLogo } from '../ui/verband-logo';

/** Sammellisten: RES- bzw. Allianz-Mitglieder ohne erfassten Verband (kein Verband im eigentlichen Sinn). */
const SAMMELLISTEN = new Set(['res', 'sea']);

/**
 * Transparenz: welche Gemeinden die Karte zeigt, auf welchem Weg sie hineinkommen und was fehlt.
 * Der Text muss beschreiben, was die Datenpipeline tatsächlich tut (siehe backend/data/verzeichnis-quellen/QUELLEN.md).
 */
@Component({
  selector: 'kf-kriterien',
  imports: [RouterLink, VerbandLogo],
  template: `
  <div class="profil-kopf"><a class="ibtn zurueck" [routerLink]="lk()" aria-label="Zurück zur Liste"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon.back"></path></svg></a><h1 class="profil-name" tabindex="-1">{{ landeskirche() ? 'Woher stammen die Kirchen?' : 'Welche Gemeinden sind hier?' }}</h1></div>
  @if (landeskirche()) {
  <section class="profil text">
    <p class="lead">Hier stehen die {{ i().pluralArtikel }} der Schweiz. Grundlage sind die offiziellen Verzeichnisse der {{ i().id === 'ref' ? 'Kantonalkirchen' : i().id === 'kath' ? 'Bistümer' : 'Christkatholischen Kirche' }} – wir urteilen nicht selbst. Im Profil jeder Kirche steht, woher ihre Angaben stammen.</p>

    <div class="abschnitt">
      <h2>{{ einheiten() }} @if (lkZahlen(); as z) { <span class="anz">{{ z.einheiten }}</span> }</h2>
      <p>@switch (i().id) {
        @case ('ref') { Alle Kirchgemeinden haben wir aus den Verzeichnissen der reformierten Kantonalkirchen übernommen – in grossen Kirchgemeinden wie Zürich oder Bern die Kirchenkreise bzw. die einzelnen Kirchgemeinden, dazu die fremdsprachigen Gemeinden (z. B. Église française). }
        @case ('kath') { Alle Pfarreien haben wir aus den Verzeichnissen der Bistümer, der kantonalen Landeskirchen und der Pastoralräume übernommen, dazu die anderssprachigen Missionen und Klöster oder Wallfahrtsorte mit regelmässigem öffentlichem Gottesdienst. }
        @default { Alle Kirchgemeinden der Christkatholischen Kirche der Schweiz mit ihren Kirchen und Gottesdienstorten stammen aus dem Verzeichnis der Kirche. }
      }</p>
      <p>Übernommen haben wir Name, Adresse, Website und die Kontakte von Sekretariat oder Pfarramt – keine Angaben zu einzelnen Personen.</p>
    </div>

    <div class="abschnitt">
      <h2>Die Kirchen @if (lkZahlen(); as z) { <span class="anz">{{ z.gebaeude }}</span> }</h2>
      <p>Die Kirchengebäude stammen aus OpenStreetMap, im Kanton Bern ergänzt mit der Religionslandkarte. Jede Kirche ordnen wir automatisch ihrer {{ i().id === 'kath' ? 'Pfarrei' : 'Kirchgemeinde' }} zu: über die Kirchen, die im Verzeichnis genannt sind, über den Namen (z. B. das Patrozinium) oder über den Ort. Das trifft fast immer zu, aber nicht immer.</p>
      @if (lkZahlen(); as z) {
        <ul>
          <li>{{ z.zugeordnet }} Kirchen mit {{ i().id === 'kath' ? 'Pfarrei' : 'Kirchgemeinde' }}</li>
          <li>{{ z.nurVerzeichnis }} Kirchen oder {{ einheiten() }}, die in OpenStreetMap fehlen – sie stehen an der Adresse aus dem Verzeichnis, manchmal nur ungefähr</li>
          @if (z.ohneLage) { <li>{{ z.ohneLage }} {{ einheiten() }} haben noch keinen Standort und fehlen deshalb vorläufig auf der Karte – ihre Kirchen erscheinen aus OpenStreetMap, aber noch ohne Zuordnung</li> }
          <li>{{ z.ohne }} Kirchen aus OpenStreetMap, die wir keiner {{ i().id === 'kath' ? 'Pfarrei' : 'Kirchgemeinde' }} zuordnen konnten</li>
        </ul>
      }
    </div>

    <div class="abschnitt">
      <h2>Kapellen @if (lkZahlen(); as z) { <span class="anz">{{ z.kapellen }}</span> }</h2>
      <p>Kapellen sind zunächst ausgeblendet, weil dort oft nur selten Gottesdienste stattfinden. Mit dem Filter «Auch Kapellen» erscheinen sie. Nennt eine {{ i().id === 'kath' ? 'Pfarrei' : 'Kirchgemeinde' }} eine Kapelle als Gottesdienstort, ist sie immer sichtbar.</p>
    </div>

    <div class="abschnitt">
      <h2>Nicht auf der Karte</h2>
      <ul>
        <li>Spital-, Heim-, Gefängnis- und Hochschulseelsorge, Fachstellen und Verwaltungen</li>
        <li>Kirchen, bei denen OpenStreetMap keine Konfession nennt und die keiner {{ i().id === 'kath' ? 'Pfarrei' : 'Kirchgemeinde' }} zugeordnet werden konnten</li>
        @if (i().id === 'ref') { <li>die Evangelisch-methodistische Kirche (Mitglied der Evangelisch-reformierten Kirche Schweiz) – sie steht bei den <a [routerLink]="lk(undefined, 'frei')">Freikirchen</a></li> }
        <li>andere Konfessionen: <a [routerLink]="lk(undefined, 'frei')">Freikirchen</a>@for (b of andere(); track b.id) {, <a [routerLink]="lk(undefined, b.id)">{{ b.kurz }}</a>}</li>
      </ul>
    </div>

    <div class="abschnitt">
      <h2>Gut zu wissen</h2>
      <ul>
        <li><strong>Gottesdienstzeiten fehlen meist.</strong> Sie wechseln oft zwischen den Kirchen einer {{ i().id === 'kath' ? 'Pfarrei oder eines Pastoralraums' : 'Kirchgemeinde' }}. Die aktuellen Zeiten stehen auf deren Website – sie ist in jedem Profil verlinkt.</li>
        <li><strong>Aktualität:</strong> Die Verzeichnisse übernehmen wir von Hand{{ v.standLandeskirchen() ? ' (Stand ' + datum(v.standLandeskirchen()) + ')' : '' }}, die Daten aus OpenStreetMap werden wöchentlich neu geladen. Fusionen von Kirchgemeinden und Pfarreien erscheinen erst nach der nächsten Übernahme.</li>
        <li><strong>Fehlt eine Kirche oder steht sie falsch?</strong> Du kannst sie in <a href="https://www.openstreetmap.org" target="_blank" rel="noopener">OpenStreetMap</a> als Kirche mit Religion und Konfession eintragen oder korrigieren – dann erscheint sie nach der nächsten Aktualisierung.</li>
      </ul>
    </div>

    @if (verbaende().length) {
      <div class="abschnitt">
        <h2>Die Verzeichnisse</h2>
        <p class="muted">Jedes Verzeichnis führt zu seiner Quelle.</p>
        <ul class="rows">
          @for (vb of verbaende(); track vb.slug) {
            <li><a class="row" [href]="vb.standortListeUrl ?? vb.website" target="_blank" rel="noopener">
              <kf-logo [slug]="vb.slug" />
              <span class="rm"><span class="rt">{{ vb.name }}</span><span class="rs">{{ vb.anzahl }} {{ vb.anzahl === 1 ? einheit() : einheiten() }}@if (vb.ohneLage) { · {{ vb.ohneLage }} noch ohne Standort }</span></span>
              <svg class="i chev" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon.chev"></path></svg>
            </a></li>
          }
        </ul>
      </div>
    }

    <p class="foot quellen">Quellen: Verzeichnisse der Kantonalkirchen, Bistümer und der Christkatholischen Kirche, Kirchengebäude aus Daten © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap-Mitwirkende</a> (ODbL),
      <a href="https://opendata.swiss/de/dataset/religionslandkarte" target="_blank" rel="noopener">Religionslandkarte Kanton Bern</a> (Amt für Geoinformation), im Kanton Jura © Géodonnées de la République et Canton du Jura («Paroisse et lieu de culte»).
      Ortssuche: geo.admin.ch. Logos © der jeweiligen Kirchen.</p>
  </section>
  } @else {
  <section class="profil text">
    <p class="lead">Wir urteilen nicht selbst über Gemeinden. Eine Gemeinde steht hier, weil ein freikirchlicher Verband oder ein evangelisches Netzwerk sie öffentlich als Mitglied führt@if (zahlen(); as z) { – das gilt für {{ z.anteilListen }} % der Einträge}. Wo das nicht so ist, sagen wir es: Im Profil jeder Gemeinde steht, woher ihr Eintrag stammt.</p>

    <div class="abschnitt">
      <h2>Mitglied eines Verbands oder Netzwerks @if (zahlen(); as z) { <span class="anz">{{ z.listen }}</span> }</h2>
      <p>Der grösste Teil stammt aus den Standortlisten, die die Verbände selbst veröffentlichen: den Mitgliedern des Dachverbands Freikirchen.ch, den Unionen des Réseau évangélique suisse (RES) in der Romandie und Bewegungen mit mehreren Standorten in der Schweiz, die keinem Dachverband angehören, etwa ICF oder Hillsong. Welche Bewegungen dazugehören, haben wir selbst entschieden.</p>
      <p>Dazu kommen Gemeinden ohne erfassten Verband, die Mitglied des RES oder einer Sektion der Schweizerischen Evangelischen Allianz (SEA) sind. Landeskirchliche Mitglieder und Werke der Allianz sind nicht dabei.</p>
    </div>

    <div class="abschnitt">
      <h2>Einzeln geprüft @if (zahlen(); as z) { <span class="anz">{{ z.geprueft }}</span> }</h2>
      <p>Einige Freikirchen stehen in keiner dieser Listen. Wir nehmen sie auf, wenn ihre eigene Website zeigt, dass</p>
      <ul>
        <li>regelmässig ein öffentlicher Gottesdienst in der Schweiz stattfindet,</li>
        <li>sie sich als Freikirche versteht oder ein evangelisches Bekenntnis hat und</li>
        <li>sie aktuell aktiv ist.</li>
      </ul>
      <p>Nicht aufgenommen werden Gemeinden ohne eigene Website (nur Facebook oder Instagram) und einzelne Bewegungen, die wir als umstritten einschätzen. Das ist ein Ermessensentscheid. Im Profil steht, wann wir die Gemeinde geprüft haben.</p>
    </div>

    <div class="abschnitt">
      <h2>Aus offenen Daten, nicht geprüft @if (zahlen(); as z) { <span class="anz">{{ z.offen }}</span> }</h2>
      <p>Weitere Standorte stammen aus OpenStreetMap und der Religionslandkarte des Kantons Bern. Sie werden automatisch anhand der Konfessionsangabe und des Namens als Freikirche erkannt und sind nicht einzeln geprüft. Im Profil steht das dabei.</p>
    </div>

    <div class="abschnitt">
      <h2>Nicht auf der Karte</h2>
      <ul>
        <li>Kirchgemeinden und Pfarreien der reformierten, der katholischen und der christkatholischen Kirche – sie haben eigene Karten: <a [routerLink]="lk(undefined, 'ref')">Reformiert</a>, <a [routerLink]="lk(undefined, 'kath')">Katholisch</a>, <a [routerLink]="lk(undefined, 'christkath')">Christkatholisch</a></li>
        <li>orthodoxe, anglikanische, lutherische und neuapostolische Kirchen</li>
        <li>Gemeinschaften ohne Bekenntnis zum dreieinigen Gott, z. B. Zeugen Jehovas, die Kirche Jesu Christi der Heiligen der Letzten Tage oder Christian Science</li>
        <li>Werke, Missionen und soziale Einrichtungen</li>
        <li>Netzwerke von Hausgemeinden ohne festen, öffentlich bekannten Treffpunkt und Standorte im Ausland</li>
      </ul>
    </div>

    <div class="abschnitt">
      <h2>Gut zu wissen</h2>
      <ul>
        <li><strong>Ein Eintrag ist keine Empfehlung.</strong> Wir prüfen weder die Lehre noch das Gemeindeleben oder die Leitung.</li>
        <li><strong>Gottesdienstzeiten ohne Gewähr.</strong> Besonders an Feiertagen und in den Ferien können sie abweichen. Frag im Zweifel bei der Gemeinde nach.</li>
        <li><strong>Aktualität:</strong> Die Verbandslisten übernehmen wir von Hand{{ v.stand() ? ' (Stand ' + datum(v.stand()) + ')' : '' }}, die Daten aus OpenStreetMap werden wöchentlich neu geladen.</li>
        <li><strong>Fehlt eine Gemeinde?</strong> Du kannst sie in <a href="https://www.openstreetmap.org" target="_blank" rel="noopener">OpenStreetMap</a> als Kirche mit Religion und Konfession eintragen – dann erscheint sie nach der nächsten Aktualisierung.</li>
      </ul>
    </div>

    @if (verbaende().length) {
      <div class="abschnitt">
        <h2>Die Listen</h2>
        <p class="muted">Jede Liste führt zu ihrer Quelle, der Website des Verbands oder Netzwerks.</p>
        <ul class="rows">
          @for (vb of verbaende(); track vb.slug) {
            <li><a class="row" [href]="vb.standortListeUrl ?? vb.website" target="_blank" rel="noopener">
              <kf-logo [slug]="vb.slug" />
              <span class="rm"><span class="rt">{{ vb.name }}</span><span class="rs">{{ vb.anzahl }} {{ vb.anzahl === 1 ? 'Gemeinde' : 'Gemeinden' }}</span></span>
              <svg class="i chev" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon.chev"></path></svg>
            </a></li>
          }
        </ul>
        @if (sammellisten().length) {
          <p class="muted">Sammellisten für Mitglieder ohne erfassten Verband:</p>
          <ul class="rows">
            @for (vb of sammellisten(); track vb.slug) {
              <li><a class="row" [href]="vb.standortListeUrl ?? vb.website" target="_blank" rel="noopener">
                <kf-logo [slug]="vb.slug" />
                <span class="rm"><span class="rt">{{ vb.name }}</span><span class="rs">{{ vb.anzahl }} {{ vb.anzahl === 1 ? 'Gemeinde' : 'Gemeinden' }}</span></span>
                <svg class="i chev" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icon.chev"></path></svg>
              </a></li>
            }
          </ul>
        }
      </div>
    }

    <p class="foot quellen">Quellen: Standortlisten der Verbände und Netzwerke, Daten © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap-Mitwirkende</a> (ODbL),
      <a href="https://opendata.swiss/de/dataset/religionslandkarte" target="_blank" rel="noopener">Religionslandkarte Kanton Bern</a> (Amt für Geoinformation).
      Ortssuche: geo.admin.ch. Logos © der jeweiligen Verbände.</p>
  </section>
  }`,
})
export class KriterienSeite {
  protected s = inject(KartenStore);
  protected v = inject(VerbandStore);
  protected icon = ICON;

  protected i = this.s.info;
  protected landeskirche = computed(() => istLandeskirche(this.s.bereich()));
  protected andere = computed(() => (['ref', 'kath', 'christkath'] as const).filter((b) => b !== this.s.bereich()).map((b) => BEREICHE[b]));
  protected einheit = computed(() => (this.s.bereich() === 'kath' ? 'Pfarrei' : 'Kirchgemeinde'));
  protected einheiten = computed(() => (this.s.bereich() === 'kath' ? 'Pfarreien und Missionen' : 'Kirchgemeinden'));
  protected lk(seite?: string, bereich = this.s.bereich()) { return link(bereich, ...(seite ? [seite] : [])); }

  protected verbaende = computed(() => this.v.von(this.s.bereich()).filter((x) => !SAMMELLISTEN.has(x.slug)));
  protected sammellisten = computed(() => this.v.von(this.s.bereich()).filter((x) => SAMMELLISTEN.has(x.slug)));

  /** Landeskirchen: Einheiten des Verzeichnisses und Herkunft der Kirchen (nur statisch vollständig, siehe `zahlen`). */
  protected lkZahlen = computed(() => {
    const alle = this.s.basis();
    if (!STATISCH || !alle.length || !this.landeskirche()) return null;
    const einheiten = this.verbaende().reduce((n, v) => n + v.anzahl, 0);
    let zugeordnet = 0, nurVerzeichnis = 0, ohne = 0, kapellen = 0;
    for (const g of alle) {
      if (g.gebaeude === 'kapelle') kapellen++;
      if (g.quelle === 'landeskirchen') nurVerzeichnis++;
      else if (g.traeger) zugeordnet++;
      else ohne++;
    }
    const ohneLage = this.verbaende().reduce((n, v) => n + (v.ohneLage ?? 0), 0);
    return { einheiten, gebaeude: alle.length, zugeordnet, nurVerzeichnis, ohne, kapellen, ohneLage };
  });

  /**
   * Anzahl Einträge je Weg. Nur in der veröffentlichten (statischen) Fassung: Dort enthalten die geladenen Daten
   * alle Gemeinden. Mit Backend lädt die Karte die OSM-Gemeinden erst beim Hineinzoomen – die Zahlen wären unvollständig.
   */
  protected zahlen = computed(() => {
    const alle = this.s.basis();
    if (!STATISCH || !alle.length) return null;
    let listen = 0, geprueft = 0, offen = 0;
    for (const g of alle) {
      if (!g.verzeichnis) offen++;
      else if (g.verzeichnis.ohneVerband) geprueft++;
      else listen++;
    }
    return { listen, geprueft, offen, anteilListen: Math.round((listen / alle.length) * 100) };
  });

  /** «2026-12-03» → «3.12.2026» */
  protected datum(iso: string) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    return m ? `${+m[3]}.${+m[2]}.${m[1]}` : iso;
  }
}
