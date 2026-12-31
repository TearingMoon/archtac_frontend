import { ElementRef, viewChild, Component, inject, ChangeDetectorRef, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideSearch } from '@lucide/angular';
import { Operations, Unit } from '../../../services/operations';
import { Geocoder, Place } from '../../../services/geocoder';
@Component({
  selector: 'app-map-search',
  imports: [FormsModule, LucideSearch],
  templateUrl: './map-search.html',
})
export class MapSearch {
  readonly unit = output<Unit>();
  readonly place = output<Place>();
  private ops = inject(Operations);
  private cd = inject(ChangeDetectorRef);
  private field = viewChild.required<ElementRef<HTMLInputElement>>('field');
  startTyping(key: string) {
    this.resetResults();
    this.query += key;
    this.field().nativeElement.focus({ preventScroll: true });
    this.cd.markForCheck();
  }
  query = '';
  private request = 0;
  private geo = inject(Geocoder);
  results: Place[] = [];

  message = '';
  pending = false;

  ngOnDestroy() {
    this.request++;
  }
  get matches() {
    const q = this.query.trim().toLowerCase();
    return q
      ? this.ops.units().filter((u) => (u.name + ' ' + u.type).toLowerCase().includes(q))
      : [];
  }
  clearSearch() {
    this.resetResults();
    this.query = '';
    this.cd.markForCheck();
  }
  resetResults() {
    this.request++;
    this.results = [];
    this.pending = false;
    this.message = '';
  }

  async search() {
    if (!this.query.trim() || this.pending) return;
    if (this.matches.length === 1) {
      this.unit.emit(this.matches[0]);
      return;
    }
    this.resetResults();
    const request = this.request;
    this.pending = true;
    try {
      const found = await this.geo.search(this.query);
      if (request !== this.request) return;
      if (!found.length) this.message = 'Sin resultados geográficos';
      else {
        this.place.emit(found[0]);
        if (found.length > 1) this.results = found;
        else this.clearSearch();
      }
    } catch {
      if (request === this.request)
        this.message = 'No se pudo consultar el mapa. Vuelve a intentarlo en unos segundos.';
    } finally {
      if (request === this.request) {
        this.pending = false;
        this.cd.markForCheck();
      }
    }
  }
}
