import ms from 'milsymbol';
import { writeFileSync, mkdirSync } from 'node:fs';
const directory = new URL('../public/symbols/', import.meta.url);
mkdirSync(directory, { recursive: true });
ms.setStandard('APP6');
// APP-6 present ground units. F = friendly, H = hostile.
for (const hostile of [false, true]) {
  for (const code of ['UCI', 'UCA', 'UCF', 'UCR', 'USM', 'USS', 'U']) {
    const sidc = (hostile ? 'SHGP' : 'SFGP') + code.padEnd(11, '-');
    const symbol = new ms.Symbol(sidc, {
      size: 36,
      fillColor: hostile ? '#e4a39c' : '#a9c7d6',
      strokeWidth: 5,
    });
    if (!symbol.isValid()) throw new Error('Invalid APP-6 SIDC ' + sidc);
    writeFileSync(new URL((hostile ? 'hostile-' : '') + code + '.svg', directory), symbol.asSVG());
  }
}
