// Compares legacy and new renders of the same corpus.
//   node compare.mjs <corpus.json> <legacy.json> <new.json> [--show N] [--only <id-prefix>]
// Exit code 1 when anything differs.
import fs from 'node:fs';

const args = process.argv.slice(2);
const [corpusPath, legacyPath, newPath] = args;
const showIdx = args.indexOf('--show');
const show = showIdx !== -1 ? Number(args[showIdx + 1]) : 20;
const onlyIdx = args.indexOf('--only');
const only = onlyIdx !== -1 ? args[onlyIdx + 1] : null;

const corpus = JSON.parse(fs.readFileSync(corpusPath, 'utf8'));
const legacy = new Map(JSON.parse(fs.readFileSync(legacyPath, 'utf8')).map((r) => [r.id, r]));
const fresh = new Map(JSON.parse(fs.readFileSync(newPath, 'utf8')).map((r) => [r.id, r]));

const diffs = [];
const perGroup = {};
for (const item of corpus) {
  if (only && !item.id.startsWith(only)) continue;
  const group = item.id.split(':')[0];
  perGroup[group] = perGroup[group] || { total: 0, diff: 0 };
  perGroup[group].total += 1;
  const a = legacy.get(item.id);
  const b = fresh.get(item.id);
  const av = a && (a.error ? `ERROR ${a.error}` : a.html);
  const bv = b && (b.error ? `ERROR ${b.error}` : b.html);
  if (av !== bv) {
    perGroup[group].diff += 1;
    diffs.push({ id: item.id, src: item.src, legacy: av, new: bv });
  }
}

for (const d of diffs.slice(0, show)) {
  console.log(`\n=== ${d.id}`);
  console.log(`--- src\n${d.src}`);
  console.log(`--- legacy\n${d.legacy}`);
  console.log(`--- new\n${d.new}`);
}
console.log('\nSummary (differing / total):');
for (const [group, s] of Object.entries(perGroup)) {
  console.log(`  ${group.padEnd(12)} ${String(s.diff).padStart(4)} / ${s.total}`);
}
const outIdx = args.indexOf('--out');
if (outIdx !== -1) fs.writeFileSync(args[outIdx + 1], JSON.stringify(diffs, null, 2));
process.exit(diffs.length ? 1 : 0);
