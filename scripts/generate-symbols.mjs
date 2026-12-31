import ms from 'milsymbol';
import { writeFileSync, mkdirSync } from 'node:fs';
const directory = new URL('../public/symbols/', import.meta.url);
mkdirSync(directory, { recursive: true });
ms.setStandard('APP6');
// APP-6 present ground units, grouped by standard identity.
for (const [identity, prefix, fillColor] of [
  ['F', '', '#80E0FF'],
  ['H', 'hostile-', '#FF8080'],
  ['N', 'neutral-', '#AAFFAA'],
  ['U', 'unknown-', '#FFFF80'],
]) {
  for (const code of ['UCI', 'UCA', 'UCF', 'UCR', 'USM', 'USS', 'U']) {
    const sidc = 'S' + identity + 'GP' + code.padEnd(11, '-');
    const symbol = new ms.Symbol(sidc, {
      size: 36,
      fillColor,
      strokeWidth: 5,
    });
    if (!symbol.isValid()) throw new Error('Invalid APP-6 SIDC ' + sidc);
    writeFileSync(new URL(prefix + code + '.svg', directory), symbol.asSVG());
  }
}
