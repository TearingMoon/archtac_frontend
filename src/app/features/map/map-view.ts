import { ConfirmDelete } from '../../shared/components/confirm-delete';
import { Component, inject, viewChild, ChangeDetectorRef, DestroyRef } from '@angular/core';
import { LucideUsers } from '@lucide/angular';
import { Operations, Unit } from '../../services/operations';
import { Place } from '../../services/geocoder';
import { MapCanvas } from './map-canvas/map-canvas';
import { MapSearch } from './map-search/map-search';
import { UnitList } from './unit-list/unit-list';
import { UnitDetail } from './unit-detail/unit-detail';
import { UnitEditor } from './unit-editor/unit-editor';
@Component({
  host: { '(document:keydown.escape)': 'escape()' },
  providers: [Operations],
  imports: [ConfirmDelete, MapCanvas, MapSearch, UnitList, UnitDetail, UnitEditor, LucideUsers],
  templateUrl: './map-view.html',
})
export class MapView {
  readonly ops = inject(Operations);
  private cd = inject(ChangeDetectorRef);
  private lifecycle = inject(DestroyRef);
  private canvas = viewChild.required(MapCanvas);
  readonly search = viewChild.required(MapSearch);
  filter = -1;
  affiliation = '';
  deleting?: Unit;
  private initialDraft?: Unit;
  escape() {
    if (this.deleting || this.saving) return;
    if (this.placing) {
      this.placing = false;
      return;
    }
    if (this.draft) {
      const initial = this.initialDraft;
      if (
        this.draft.id ||
        (initial &&
          (Object.keys(initial) as (keyof Unit)[]).every(
            (key) => this.draft?.[key] === initial[key],
          ))
      ) {
        this.draft = undefined;
        this.canvas().focusSurface();
      }
      return;
    }
    this.list = false;
    this.search().clearSearch();
  }
  typeToSearch(event: KeyboardEvent) {
    if (
      this.draft ||
      this.deleting ||
      event.defaultPrevented ||
      event.isComposing ||
      event.altKey ||
      event.metaKey ||
      event.ctrlKey ||
      !/[\p{L}\p{N}]/u.test(event.key) ||
      event.key.length !== 1
    )
      return;
    event.preventDefault();
    this.search().startTyping(event.key);
  }
  create(point = this.canvas().coordinates()) {
    if (this.draft || this.deleting) return;
    this.search().clearSearch();
    this.list = false;
    this.saveError = '';
    this.draft = {
      id: '',
      name: '',
      type: 'Infantería',
      color: '#a9c7d6',
      affiliation: 'friendly',
      status: 0,
      ...point,
    };
    this.initialDraft = { ...this.draft };
  }
  async remove(target: Unit) {
    if (this.saving) return;
    this.saving = true;
    try {
      await this.ops.remove(target.id);
      this.selected = this.deleting = undefined;
    } catch {
      this.saveError = 'No se pudo eliminar la unidad.';
    } finally {
      this.saving = false;
      this.cd.markForCheck();
    }
  }
  list = false;
  placing = false;
  selected?: Unit;
  draft?: Unit;
  ngOnInit() {
    void this.load();
  }
  async load() {
    await this.ops.load();
    if (this.lifecycle.destroyed) return;
    this.selected = this.visible[0];
    this.canvas().overview(this.visible);
    this.cd.markForCheck();
  }
  get visible() {
    return this.ops
      .units()
      .filter(
        (u) =>
          (!this.affiliation || u.affiliation === this.affiliation) &&
          (this.filter === -1 || u.status === this.filter),
      );
  }

  select(u: Unit) {
    this.search().clearSearch();
    this.selected = u;
    this.list = false;
    if (this.filter !== u.status) this.filter = -1;
    if (this.affiliation !== u.affiliation) this.affiliation = '';
    this.canvas().clearPin();
  }
  locate(u: Unit) {
    this.select(u);
    this.canvas().focus(u);
  }
  show(place: Place) {
    this.selected = undefined;
    this.list = false;
    this.canvas().show(place);
  }
  position(point: { x: number; y: number }) {
    if (this.draft) Object.assign(this.draft, point);
    this.placing = false;
  }
  saving = false;
  saveError = '';
  async save(u: Unit) {
    if (this.saving) return;
    this.saving = true;
    this.saveError = '';
    try {
      u = u.id ? await this.ops.update(u) : await this.ops.create(u);
      if (this.lifecycle.destroyed) return;

      this.filter = -1;
      this.select(u);
      this.draft = undefined;
    } catch {
      this.saveError = 'No se pudo guardar la unidad. Revisa tu conexión y tus permisos.';
    } finally {
      this.saving = false;
      this.cd.markForCheck();
    }
  }
}
