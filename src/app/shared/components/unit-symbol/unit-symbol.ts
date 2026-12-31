import { affiliations, Affiliation } from '../../affiliations';
import { Component, input, computed } from '@angular/core';
const codes = new Map([
  ['infanteria', 'UCI'],
  ['blindados', 'UCA'],
  ['artilleria', 'UCF'],
  ['reconocimiento', 'UCR'],
  ['sanidad', 'USM'],
  ['logistica', 'USS'],
]);
@Component({
  selector: 'app-unit-symbol',
  template: '<img class="w-full h-auto" [src]="source()" [alt]="label()" draggable="false">',
  host: { class: 'block w-[var(--symbol-size,32px)] flex-none' },
})
export class UnitSymbol {
  readonly affiliation = input<Affiliation>('friendly');
  readonly label = computed(
    () => this.type() + ' ' + affiliations[this.affiliation()].toLowerCase(),
  );
  readonly type = input.required<string>();
  readonly source = computed(() => {
    const name = this.type().trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
    return (
      'symbols/' +
      (this.affiliation() === 'friendly' ? '' : this.affiliation() + '-') +
      (codes.get(name) ?? 'U') +
      '.svg'
    );
  });
}
