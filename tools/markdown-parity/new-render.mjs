// Renders a corpus with the app's renderer (src/markdown.js).
//   node new-render.mjs <corpus.json> <out.json>
import fs from 'node:fs';
import renderMarkdown from '../../src/markdown.js';

const [corpusPath, outPath] = process.argv.slice(2);
const corpus = JSON.parse(fs.readFileSync(corpusPath, 'utf8'));
const out = corpus.map((item) => {
  try {
    return { id: item.id, html: renderMarkdown(item.src) };
  } catch (err) {
    return { id: item.id, error: String(err && err.message) };
  }
});
fs.writeFileSync(outPath, JSON.stringify(out));
console.log(`new: rendered ${out.length} items`);
