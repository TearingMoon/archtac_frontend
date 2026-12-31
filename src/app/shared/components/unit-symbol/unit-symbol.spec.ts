import { TestBed } from '@angular/core/testing';
import { UnitSymbol } from './unit-symbol';

it('elige el símbolo APP-6 por tipo y utiliza el genérico como alternativa', () => {
  const fixture = TestBed.createComponent(UnitSymbol);
  for (const [type, code] of Object.entries({
    Infantería: 'UCI',
    Blindados: 'UCA',
    Artillería: 'UCF',
    Reconocimiento: 'UCR',
    Sanidad: 'USM',
    Logística: 'USS',
    Otra: 'U',
  })) {
    fixture.componentRef.setInput('type', type);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('img').getAttribute('src')).toBe(
      'symbols/' + code + '.svg',
    );
  }
});
