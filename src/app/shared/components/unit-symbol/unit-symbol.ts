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
  template: '<img [src]="source()" [alt]="label()" draggable="false">',
  styles: [
    ':host{display:block;width:var(--symbol-size,32px);flex:none}img{width:100%;height:auto}',
  ],
})
export class UnitSymbol {
  readonly affiliation = input<'friendly' | 'hostile'>('friendly');
  readonly label = computed(
    () => this.type() + (this.affiliation() === 'hostile' ? ' enemiga' : ' aliada'),
  );
  readonly type = input.required<string>();
  readonly source = computed(() => {
    const name = this.type().trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
    return (
      'symbols/' +
      (this.affiliation() === 'hostile' ? 'hostile-' : '') +
      (codes.get(name) ?? 'U') +
      '.svg'
    );
  });
}
