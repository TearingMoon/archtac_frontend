import * as L from 'leaflet';
import {
  Component,
  ChangeDetectorRef,
  ElementRef,
  viewChild,
  inject,
  input,
  output,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideLayers, LucidePlus, LucideMinus, LucideLocateFixed, LucideX } from '@lucide/angular';
import { Unit } from '../../../services/operations';
import { Place } from '../../../services/geocoder';
import { UnitSymbol } from '../../../shared/components/unit-symbol/unit-symbol';
@Component({
  selector: 'app-map-canvas',
  imports: [
    FormsModule,
    UnitSymbol,
    LucideLayers,
    LucidePlus,
    LucideMinus,
    LucideLocateFixed,
    LucideX,
  ],
  templateUrl: './map-canvas.html',
})
export class MapCanvas {
  readonly units = input.required<Unit[]>();
  readonly selected = input<Unit>();
  readonly placing = input(false);
  readonly zoomTo = output<Unit>();
  readonly choose = output<Unit>();
  readonly createAt = output<{ x: number; y: number }>();
  readonly picked = output<{ x: number; y: number }>();
  readonly dismiss = output<void>();
  layers = false;
  light = false;
  zoom = 6;
  center = '';
  tileError = false;
  destination?: Place;
  map!: L.Map;
  private surface = viewChild.required<ElementRef<HTMLElement>>('surface');
  private cd = inject(ChangeDetectorRef);

  private pin?: L.Marker;
  ngAfterViewInit() {
    const map = (this.map = L.map(this.surface().nativeElement, {
      zoomControl: false,
      doubleClickZoom: false,
      zoomAnimation: false,
      minZoom: 1,
      maxZoom: 19,
      worldCopyJump: true,
    }));
    map.attributionControl.setPrefix(false);
    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);
    tiles.on('tileerror', () => {
      this.tileError = true;
      this.cd.markForCheck();
    });
    tiles.on('tileload', () => {
      this.tileError = false;
      this.cd.markForCheck();
    });
    map.on('move resize', () => {
      const c = map.getCenter().wrap();
      this.center = c.lat.toFixed(4) + '° / ' + c.lng.toFixed(4) + '°';
      this.zoom = map.getZoom();
      this.cd.markForCheck();
    });
    map.on('dblclick', (e: L.LeafletMouseEvent) => {
      if (!this.placing()) this.createAt.emit(this.coordinates(e.latlng));
    });
    map.on('click', (e: L.LeafletMouseEvent) => {
      this.focusSurface();
      this.layers = false;
      if (this.placing()) {
        this.picked.emit(this.coordinates(e.latlng));
      } else this.dismiss.emit();
      this.cd.markForCheck();
    });
    map.setView([40, -4], 5);

    this.cd.detectChanges();
  }
  ngOnDestroy() {
    this.map?.remove();
  }
  overview(units = this.units()) {
    if (!units.length) return;
    this.map.fitBounds(
      units.map((u) => [u.y, u.x] as L.LatLngTuple),
      { paddingTopLeft: [48, 82], paddingBottomRight: [52, 120], maxZoom: 14, animate: false },
    );
  }
  point(u: Unit) {
    if (!this.map) return { x: 0, y: 0 };
    const lng = u.x + 360 * Math.round((this.map.getCenter().lng - u.x) / 360);
    return this.map.latLngToContainerPoint([u.y, lng]);
  }

  clearPin() {
    this.pin?.remove();
    this.destination = undefined;
    this.cd.markForCheck();
  }

  coordinates(location = this.map.getCenter()) {
    const p = location.wrap();
    return { x: +p.lng.toFixed(5), y: Math.min(85.0511, Math.max(-85.0511, +p.lat.toFixed(5))) };
  }
  focusSurface() {
    this.surface().nativeElement.focus({ preventScroll: true });
  }
  focus(u: Unit) {
    this.clearPin();
    this.layers = false;
    this.map.setView([u.y, u.x], Math.max(15, this.map.getZoom()), { animate: false });
    this.cd.markForCheck();
  }
  show(place: Place) {
    this.clearPin();
    this.destination = place;
    this.cd.markForCheck();

    const [south, north, west, east] = place.boundingbox.map(Number);
    const street = place.class === 'highway' || place.addresstype === 'road';
    const maxZoom = street ? 18 : ['city', 'town'].includes(place.addresstype) ? 14 : 17;
    this.map.fitBounds(
      [
        [south, west],
        [north, east],
      ],
      { paddingTopLeft: [40, 88], paddingBottomRight: [58, 95], maxZoom, animate: false },
    );
    this.pin = L.marker([+place.lat, +place.lon], {
      interactive: false,
      keyboard: false,
      icon: L.divIcon({ className: 'target-pin', iconSize: [18, 18] }),
    }).addTo(this.map);
  }
}
