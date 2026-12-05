import { Component, ElementRef, OnDestroy, afterNextRender, effect, inject, output, untracked, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import * as L from 'leaflet';
import { link } from '../core/bereich';
import { KartenStore } from '../core/karte-store';
import { lade, speichere } from '../core/speicher';
import { VerbandStore } from '../core/stores';
import type { Gemeinde } from '../core/models';
import { logoMarkerHtml } from './verband-logo';

const SCHWEIZ = L.latLngBounds([45.82, 5.95], [47.81, 10.49]);
/** Ab diesem Zoom wird nicht mehr gruppiert – jede Kirche hat ihr Logo. */
const OHNE_CLUSTER_ZOOM = 14;
const CLUSTER_PX = 58;

/**
 * Vollflächige Karte aller Kirchen des aktiven Bereichs. Herausgezoomt werden nahe Kirchen zu Gruppen mit Anzahl
 * zusammengefasst (Ring in den Verbandsfarben), hineingezoomt zeigt jede Kirche das Logo ihres Verbands
 * (Freikirchen-Verband, Kantonalkirche, Bistum).
 */
@Component({
  selector: 'kf-karte',
  host: { class: 'karte-flaeche' },
  template: `<div #el class="karte-el" role="region" [attr.aria-label]="'Karte: ' + store.info().Plural + '. Die Liste enthält dieselben Einträge.'"></div>`,
})
export class Karte implements OnDestroy {
  readonly hintergrund = output<void>();
  protected store = inject(KartenStore);
  private verbaende = inject(VerbandStore);
  private router = inject(Router);
  private el = viewChild.required<ElementRef<HTMLDivElement>>('el');
  private map?: L.Map;
  private ebene = L.layerGroup();
  private standortEbene = L.layerGroup();
  private suchortEbene = L.layerGroup();
  private pins = new Map<string, L.Marker>();

  constructor() {
    afterNextRender(() => {
      const map = this.map = L.map(this.el().nativeElement, { zoomControl: false, minZoom: 6, zoomSnap: 0.25, maxBounds: SCHWEIZ.pad(0.4), bounceAtZoomLimits: false });
      map.attributionControl.setPrefix(false);
      L.control.zoom({ position: 'topright' }).addTo(map);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>-Mitwirkende',
      }).addTo(map);
      this.ebene.addTo(map);
      this.suchortEbene.addTo(map);
      this.standortEbene.addTo(map);
      const ansicht = lade<{ lat: number; lon: number; zoom: number } | null>('kf-ansicht', null);
      if (ansicht) map.setView([ansicht.lat, ansicht.lon], ansicht.zoom);
      else this.ganzeSchweiz();
      map.on('moveend', () => this.bewegt());
      map.on('click', () => this.hintergrund.emit());
      // Die Kartenfläche ändert sich mit Panel/Sheet und Fenstergrösse.
      new ResizeObserver(() => map.invalidateSize({ pan: false })).observe(this.el().nativeElement);
      this.bewegt();
    });

    effect(() => { this.store.gefiltert(); this.verbaende.liste(); this.store.auswahl(); untracked(() => this.zeichnen()); });
    effect(() => { const h = this.store.hover(), a = this.store.auswahl(); untracked(() => this.markiere(h, a)); });
    effect(() => { const f = this.store.fokus(); if (f) untracked(() => (f.grenzen ? this.zeigeUmgebung(f.lat, f.lon, f.grenzen, f.zoom ?? 15.5) : this.fokussiere(f.lat, f.lon, f.zoom))); });
    effect(() => {
      const o = this.store.suchort();
      this.suchortEbene.clearLayers();
      if (o) L.marker([o.lat, o.lon], {
        icon: L.divIcon({ html: '<span class="suchpunkt"></span>', className: 'kf-pin', iconSize: [18, 18], iconAnchor: [9, 9] }),
        title: o.label, alt: o.label, interactive: false, keyboard: false, zIndexOffset: 2500,
      }).addTo(this.suchortEbene);
    });
    effect(() => {
      const s = this.store.standort();
      this.standortEbene.clearLayers();
      if (s) {
        // Ungenauigkeit als Kreis (nur wenn sie etwas aussagt), darauf der blaue Punkt
        if (s.genauM && s.genauM > 30 && s.genauM < 3000) L.circle([s.lat, s.lon], { radius: s.genauM, stroke: false, fillColor: '#2563EB', fillOpacity: 0.1, interactive: false }).addTo(this.standortEbene);
        L.marker([s.lat, s.lon], {
          icon: L.divIcon({ html: '<span class="ich"></span>', className: 'kf-pin', iconSize: [22, 22], iconAnchor: [11, 11] }),
          title: 'Dein Standort', alt: 'Dein Standort', interactive: false, keyboard: false, zIndexOffset: 3000,
        }).addTo(this.standortEbene);
      }
    });
  }

  /** Die ganze Schweiz im sichtbaren Teil (Smartphone: zwischen schwebender Suche und Sheet). */
  ganzeSchweiz() {
    const v = this.store.verdeckt();
    this.map?.fitBounds(SCHWEIZ, { paddingTopLeft: [8, v.oben + 16], paddingBottomRight: [8, v.unten + 16] });
  }

  private bewegt() {
    const map = this.map!;
    const b = map.getBounds(), c = map.getCenter(), z = map.getZoom();
    this.store.ausschnitt.set({ nord: b.getNorth(), sued: b.getSouth(), west: b.getWest(), ost: b.getEast(), zoom: z, lat: c.lat, lon: c.lng });
    speichere('kf-ansicht', { lat: +c.lat.toFixed(5), lon: +c.lng.toFixed(5), zoom: z });
    this.zeichnen();
  }

  private zeichnen() {
    const map = this.map;
    if (!map) return;
    this.ebene.clearLayers();
    this.pins.clear();
    const zoom = map.getZoom();
    const bereich = map.getBounds().pad(0.25);
    const auswahl = this.store.auswahl();
    const sichtbar = this.store.gefiltert().filter((g) => bereich.contains([g.lat, g.lon]) || g.id === auswahl);

    if (zoom >= OHNE_CLUSTER_ZOOM) {
      // Kirchen am (fast) gleichen Ort – z. B. zwei Sprachgruppen im selben Gebäude – kreisförmig auffächern
      const stapel: { x: number; y: number; liste: Gemeinde[] }[] = [];
      for (const g of sichtbar) {
        const p = map.latLngToContainerPoint([g.lat, g.lon]);
        const s = stapel.find((k) => Math.hypot(k.x - p.x, k.y - p.y) < 40);
        if (s) s.liste.push(g); else stapel.push({ x: p.x, y: p.y, liste: [g] });
      }
      for (const s of stapel) {
        const n = s.liste.length;
        s.liste.forEach((g, i) => {
          if (n === 1) { this.pin(g); return; }
          const winkel = -Math.PI / 2 + (2 * Math.PI * i) / n, r = 26 + n * 7;
          this.pin(g, [Math.round(Math.cos(winkel) * r * 1.3), Math.round(Math.sin(winkel) * r)]);
        });
      }
    } else {
      // Gruppieren nach Abstand (nicht nach starrem Raster), damit sich die Gruppen nicht überdecken:
      // Jede Kirche kommt zur ersten Gruppe, deren Mitte näher als CLUSTER_PX liegt (Suche über ein Hilfsraster).
      type Gruppe = { x: number; y: number; liste: Gemeinde[] };
      const gruppen: Gruppe[] = [];
      const raster = new Map<string, Gruppe[]>();
      for (const g of sichtbar) {
        if (g.id === auswahl) { this.pin(g); continue; }
        const p = map.latLngToContainerPoint([g.lat, g.lon]);
        const cx = Math.floor(p.x / CLUSTER_PX), cy = Math.floor(p.y / CLUSTER_PX);
        let ziel: Gruppe | undefined;
        for (let dx = -1; dx <= 1 && !ziel; dx++) for (let dy = -1; dy <= 1 && !ziel; dy++) {
          ziel = raster.get(`${cx + dx}:${cy + dy}`)?.find((k) => Math.hypot(k.x - p.x, k.y - p.y) < CLUSTER_PX);
        }
        if (ziel) { ziel.liste.push(g); continue; }
        const neu = { x: p.x, y: p.y, liste: [g] };
        gruppen.push(neu);
        raster.set(`${cx}:${cy}`, [...(raster.get(`${cx}:${cy}`) ?? []), neu]);
      }
      for (const k of gruppen) {
        if (k.liste.length === 1) this.pin(k.liste[0]);
        else this.gruppe(k.liste);
      }
    }
    this.markiere(this.store.hover(), auswahl);
  }

  /** Logo-Pin; versatz (px) verschiebt das Logo für aufgefächerte Stapel – die Lage zeigt dann ein Punkt. */
  private pin(g: Gemeinde, versatz?: [number, number]) {
    const v = this.verbaende.finde(g.verbandSlug);
    const [dx, dy] = versatz ?? [0, 0];
    const html = logoMarkerHtml(v, this.store.info().farbe);
    const icon = versatz
      ? L.divIcon({ html: html.replace('class="pin', 'class="pin gefaechert') + `<span class="pin-punkt" style="left:${26 - dx}px;top:${16 - dy}px"></span>`, className: 'kf-pin', iconSize: [52, 32], iconAnchor: [26 - dx, 16 - dy] })
      : L.divIcon({ html, className: 'kf-pin', iconSize: [52, 32], iconAnchor: [26, 39] });
    const m = L.marker([g.lat, g.lon], { icon, title: g.name, alt: g.name, keyboard: true, riseOnHover: true })
      .on('click', () => this.router.navigate(link(this.store.bereich(), 'gemeinde', g.id)))
      .on('mouseover', () => this.store.zeigeHover(g.id))
      .on('mouseout', () => this.store.zeigeHover(null))
      .addTo(this.ebene);
    this.pins.set(g.id, m);
  }

  private gruppe(gruppe: Gemeinde[]) {
    const map = this.map!;
    const lat = gruppe.reduce((s, g) => s + g.lat, 0) / gruppe.length;
    const lon = gruppe.reduce((s, g) => s + g.lon, 0) / gruppe.length;
    // Ring in den Farben der Verbände, anteilig zur Anzahl Kirchen
    const proFarbe = new Map<string, number>();
    const ohne = this.store.info().farbe;
    for (const g of gruppe) { const f = this.verbaende.finde(g.verbandSlug)?.farbe ?? ohne; proFarbe.set(f, (proFarbe.get(f) ?? 0) + 1); }
    let summe = 0;
    const stopps = [...proFarbe.entries()].sort((a, b) => b[1] - a[1]).map(([f, n]) => {
      const von = (summe / gruppe.length) * 360; summe += n;
      return `${f} ${von.toFixed(1)}deg ${((summe / gruppe.length) * 360).toFixed(1)}deg`;
    });
    const groesse = gruppe.length < 10 ? 38 : gruppe.length < 50 ? 46 : 56;
    const icon = L.divIcon({
      html: `<span class="gruppe" style="width:${groesse}px;height:${groesse}px;background:conic-gradient(${stopps.join(',')})"><span>${gruppe.length}</span></span>`,
      className: 'kf-pin', iconSize: [groesse, groesse], iconAnchor: [groesse / 2, groesse / 2],
    });
    const plural = this.store.info().Plural;
    L.marker([lat, lon], { icon, title: `${gruppe.length} ${plural} – hineinzoomen`, alt: `${gruppe.length} ${plural}`, keyboard: true })
      .on('click', () => {
        const b = L.latLngBounds(gruppe.map((g) => [g.lat, g.lon] as [number, number]));
        // Alle am gleichen Ort: direkt so weit hineinzoomen, dass die Logos erscheinen
        if (b.getNorthEast().distanceTo(b.getSouthWest()) < 30) map.setView(b.getCenter(), OHNE_CLUSTER_ZOOM + 1);
        else map.fitBounds(b, { paddingTopLeft: [50, 50 + this.store.verdeckt().oben], paddingBottomRight: [50, 50 + this.store.verdeckt().unten], maxZoom: OHNE_CLUSTER_ZOOM + 1 });
      })
      .addTo(this.ebene);
  }

  private markiere(hover: string | null, auswahl: string | null) {
    for (const [id, m] of this.pins) {
      const el = m.getElement();
      el?.classList.toggle('hover', id === hover);
      el?.classList.toggle('aktiv', id === auswahl);
      m.setZIndexOffset(id === auswahl ? 2000 : id === hover ? 1000 : 0);
    }
  }

  /** Zeigt einen Punkt im sichtbaren Teil der Karte (über dem Sheet). Bewegt die Karte nur, wenn nötig. */
  private fokussiere(lat: number, lon: number, zoom?: number) {
    const map = this.map;
    if (!map) { queueMicrotask(() => this.fokussiere(lat, lon, zoom)); return; }
    const z = zoom ?? map.getZoom();
    const { oben, unten } = this.store.verdeckt();
    const groesse = map.getSize();
    if (z === map.getZoom()) {
      const p = map.latLngToContainerPoint([lat, lon]);
      if (p.x > 40 && p.x < groesse.x - 40 && p.y > oben + 50 && p.y < groesse.y - unten - 30) return;
    }
    const ziel = map.unproject(map.project([lat, lon], z).add([0, (unten - oben) / 2]), z);
    map.flyTo(ziel, z, { duration: 0.6 });
  }

  /**
   * Eigener Standort in der Mitte des sichtbaren Teils, so weit herausgezoomt, dass die nächsten Freikirchen
   * rundherum Platz haben (jeder Punkt wird am Standort gespiegelt, damit der Standort die Mitte bleibt).
   */
  private zeigeUmgebung(lat: number, lon: number, punkte: [number, number][], maxZoom: number) {
    const map = this.map;
    if (!map) { queueMicrotask(() => this.zeigeUmgebung(lat, lon, punkte, maxZoom)); return; }
    if (!punkte.length) { this.fokussiere(lat, lon, 12); return; }
    const b = L.latLngBounds([[lat, lon]]);
    for (const [pLat, pLon] of punkte) { b.extend([pLat, pLon]); b.extend([2 * lat - pLat, 2 * lon - pLon]); }
    const { oben, unten } = this.store.verdeckt();
    map.flyToBounds(b, { paddingTopLeft: [36, oben + 44], paddingBottomRight: [36, unten + 28], maxZoom, duration: 0.8 });
  }

  ngOnDestroy() { this.map?.remove(); }
}
