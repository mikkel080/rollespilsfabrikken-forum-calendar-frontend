/*
 * For screenshots that differ in height (e.g. the approved math change on the Markdown post pushes
 * everything below it down), reports the band that really differs:
 * rows identical from the top (top-aligned) and from the bottom (bottom-aligned), and what is left in between.
 *   node diff-bands.mjs [test-results dir]
 * Uses Chromium (already installed for the suite) to decode the PNGs, so no extra dependencies.
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const dir = process.argv[2] ?? 'test-results';
const pairs = [];
for (const sub of fs.readdirSync(dir)) {
  if (!fs.statSync(path.join(dir, sub)).isDirectory()) continue;
  const files = fs.readdirSync(path.join(dir, sub));
  const expected = files.find((f) => f.endsWith('-expected.png'));
  const actual = files.find((f) => f.endsWith('-actual.png'));
  if (expected && actual) pairs.push({ name: sub, expected: path.join(dir, sub, expected), actual: path.join(dir, sub, actual) });
}

const browser = await chromium.launch();
const page = await browser.newPage();
for (const p of pairs) {
  const toDataUrl = (f) => `data:image/png;base64,${fs.readFileSync(f).toString('base64')}`;
  const result = await page.evaluate(async ([e, a]) => {
    const load = (src) => new Promise((resolve) => { const img = new Image(); img.onload = () => resolve(img); img.src = src; });
    const pixels = (img) => {
      const c = document.createElement('canvas');
      c.width = img.width; c.height = img.height;
      const g = c.getContext('2d');
      g.drawImage(img, 0, 0);
      return { w: img.width, h: img.height, d: g.getImageData(0, 0, img.width, img.height).data };
    };
    const E = pixels(await load(e));
    const A = pixels(await load(a));
    if (E.w !== A.w) return { error: `width ${E.w} vs ${A.w}` };
    const rowEq = (ye, ya) => {
      const rowBytes = E.w * 4;
      const oe = ye * rowBytes; const oa = ya * rowBytes;
      for (let i = 0; i < rowBytes; i += 1) if (E.d[oe + i] !== A.d[oa + i]) return false;
      return true;
    };
    let top = 0;
    while (top < Math.min(E.h, A.h) && rowEq(top, top)) top += 1;
    let bottom = 0;
    while (bottom < Math.min(E.h, A.h) - top && rowEq(E.h - 1 - bottom, A.h - 1 - bottom)) bottom += 1;
    // Inside the band: which expected rows have no identical counterpart at the same offset as the bottom part?
    const shift = A.h - E.h;
    const shiftedMismatch = [];
    for (let y = top; y < E.h - bottom; y += 1) {
      const ya = y + shift;
      if (ya < 0 || ya >= A.h || !rowEq(y, ya)) {
        const last = shiftedMismatch[shiftedMismatch.length - 1];
        if (last && last[1] === y) last[1] = y + 1; else shiftedMismatch.push([y, y + 1]);
      }
    }
    return {
      expectedH: E.h, actualH: A.h, identicalTopRows: top, identicalBottomRows: bottom,
      expectedBand: [top, E.h - bottom], actualBand: [top, A.h - bottom], shiftedMismatch,
    };
  }, [toDataUrl(p.expected), toDataUrl(p.actual)]);
  const r = result;
  if (r.error) { console.log(`${p.name}: ${r.error}`); continue; }
  const same = r.identicalTopRows === Math.min(r.expectedH, r.actualH) && r.expectedH === r.actualH;
  console.log(`${p.name.padEnd(58)} h ${r.expectedH}->${r.actualH}  ${same ? 'IDENTICAL'
    : `differs only in rows expected ${r.expectedBand[0]}-${r.expectedBand[1]} / actual ${r.actualBand[0]}-${r.actualBand[1]}`}`);
  if (!same && r.shiftedMismatch.length) {
    console.log(`    expected rows not matching when shifted by ${r.actualH - r.expectedH}: ${r.shiftedMismatch.map(([a, b]) => `${a}-${b}`).join(', ')}`);
  }
}
await browser.close();
