/*
 * Builds the corpus: the Markdown guide, the hand-written cases, every block of the guide on its own,
 * and optionally the CommonMark spec examples and/or a JSON list of real post/comment bodies.
 *   node build-corpus.mjs <out.json> [--spec spec.json] [--bodies bodies.json]
 * bodies.json: an array of strings (e.g. exported from the production DB, which never leaves your machine).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cases from './cases.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const outPath = args[0];
const opt = (name) => {
  const i = args.indexOf(name);
  return i !== -1 ? args[i + 1] : null;
};

const corpus = [];
const guide = fs.readFileSync(path.join(here, '../../src/assets/markdownGuide.md'), 'utf8');
corpus.push({ id: 'guide:full', src: guide });
guide.split(/\r?\n---\r?\n/).forEach((part, i) => corpus.push({ id: `guide:${i}`, src: part }));
cases.forEach((src, i) => corpus.push({ id: `case:${i}`, src }));

const specPath = opt('--spec');
if (specPath) {
  JSON.parse(fs.readFileSync(specPath, 'utf8')).forEach((ex) => {
    corpus.push({ id: `spec:${ex.example}:${ex.section}`, src: ex.markdown });
  });
}

const bodiesPath = opt('--bodies');
if (bodiesPath) {
  JSON.parse(fs.readFileSync(bodiesPath, 'utf8')).forEach((src, i) => {
    corpus.push({ id: `body:${i}`, src: String(src ?? '') });
  });
}

fs.writeFileSync(outPath, JSON.stringify(corpus));
console.log(`corpus: ${corpus.length} items -> ${outPath}`);
