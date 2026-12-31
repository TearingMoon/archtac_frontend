import { Injectable } from '@angular/core';

export interface Place {
  display_name: string;
  lat: string;
  lon: string;
  boundingbox: [string, string, string, string];
  addresstype: string;
  class: string;
}
@Injectable({ providedIn: 'root' })
export class Geocoder {
  private cache = new Map<string, Place[]>();
  private last = 0;
  private endpoint = 'https://nominatim.openstreetmap.org/search';
  async search(query: string): Promise<Place[]> {
    const key = query.trim().toLowerCase();
    const cached = this.cache.get(key);
    if (cached) return cached;
    if (Date.now() - this.last < 1100)
      throw new Error('Espera un segundo antes de buscar de nuevo.');
    this.last = Date.now();
    const params = new URLSearchParams({
      q: key,
      format: 'jsonv2',
      limit: '6',
      'accept-language': 'es',
    });
    const response = await fetch(this.endpoint + '?' + params, {
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error('Servicio de búsqueda no disponible.');
    const places: Place[] = await response.json();
    this.cache.set(key, places);
    return places;
  }
}
