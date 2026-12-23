// Subsets the site's fonts (Open Sans and Satisfy, Apache-2.0; Paytone One, OFL) to Latin and writes WOFF2 next to them: npm run fonts. The TTFs stay as the source.
import { readFileSync, writeFileSync } from 'node:fs';
import subsetFont from 'subset-font';

const latin = [
  [0x20, 0x7e], // Basic Latin
  [0xa0, 0xff], // Latin-1
  [0x2010, 0x2027], // dashes, quotes, bullet, ellipsis
  [0x2190, 0x2193], // arrows
  [0x20ac, 0x20ac], // euro
];
const text = latin.map(([a, b]) => String.fromCodePoint(...Array.from({ length: b - a + 1 }, (_, i) => a + i))).join('') + '≡';

for (const name of ['OpenSans-Light', 'OpenSans-Regular', 'OpenSans-Bold', 'PaytoneOne-Regular', 'Satisfy-Regular']) {
  const src = `src/assets/fonts/${name}.ttf`;
  const out = await subsetFont(readFileSync(src), text, { targetFormat: 'woff2' });
  writeFileSync(`src/assets/fonts/${name}.woff2`, out);
  console.log(`${name}.woff2: ${(out.length / 1024).toFixed(1)} KB`);
}
