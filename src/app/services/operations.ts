import type {Affiliation} from '../shared/affiliations';
import { inject, Injectable, signal } from '@angular/core';
import { AuthService } from './auth/auth.service';
export const states = ['Operativa', 'En tránsito', 'En alerta', 'Inactiva'];
interface Troop {
  id: string;
  name: string;
  type: string;
  color: string;
  affiliation: Affiliation;
  status: number;
  coordinates: { x: number; y: number };
}
export type Unit = Omit<Troop, 'coordinates'> & Troop['coordinates'];
interface Change {
  time: string;
  operator: string;
  unit: string;
  detail: string;
}
function fromApi({ coordinates, ...fields }: Troop): Unit {
  return { ...fields, ...coordinates };
}
@Injectable()
export class Operations {
  readonly auth = inject(AuthService);
  readonly units = signal<Unit[]>([]);
  readonly events = signal<Change[]>([]);
  readonly error = signal('');
  readonly loading = signal(false);
  async load(activity = false) {
    this.loading.set(true);
    this.error.set('');
    try {
      if (activity) this.events.set(await this.auth.request<Change[]>('/troops/events'));
      else {
        const troops = await this.auth.request<Troop[]>('/troops');
        const valid = troops.filter(
          ({ coordinates: c }) =>
            Number.isFinite(c?.x) &&
            Number.isFinite(c?.y) &&
            Math.abs(c.x) <= 180 &&
            Math.abs(c.y) <= 85.0511,
        );
        if (valid.length !== troops.length)
          this.error.set('Hay unidades con coordenadas antiguas. Revisa los datos en PostgreSQL.');
        this.units.set(valid.map(fromApi));
      }
    } catch {
      this.error.set('No se pudieron cargar los datos del servidor.');
    } finally {
      this.loading.set(false);
    }
  }
  async remove(id: string) {
    await this.auth.request('/troops/' + id, 'DELETE');
    this.units.update((units) => units.filter((u) => u.id !== id));
  }
  async create({ x, y, id, ...fields }: Unit) {
    const saved = fromApi(
      await this.auth.request<Troop>('/troops', 'POST', { ...fields, coordinates: { x, y } }),
    );
    this.units.update((units) => [...units, saved]);
    return saved;
  }
  async update({ id, x, y, ...fields }: Unit) {
    const saved = fromApi(
      await this.auth.request<Troop>('/troops/' + id, 'PUT', { ...fields, coordinates: { x, y } }),
    );
    this.units.update((units) => units.map((u) => (u.id === id ? saved : u)));
    return saved;
  }
}
