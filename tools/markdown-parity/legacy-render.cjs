/*
 * Renders a corpus with the legacy pipeline: markdown-it 6.1.1 + plugins exactly as
 * vue-markdown 2.2.4 set them up, with the props every call site used
 * (:breaks="true" :html="false" :emoji="false"; other props at their defaults).
 *
 * Runs inside the legacy frontend container (node_modules from the master branch):
 *   node legacy-render.cjs <corpus.json> <out.json> [--with-katex]
 *
 * KaTeX is left out by default: decision 3 drops it, so math is an accepted difference and
 * leaving it out keeps the comparison about everything else.
 */
const fs = require('fs');
const { createRequire } = require('module');

const appRequire = createRequire(process.env.LEGACY_APP_DIR || '/app/');
const MarkdownIt = appRequire('markdown-it');

const [corpusPath, outPath, ...flags] = process.argv.slice(2);
const withKatex = flags.includes('--with-katex');

function makeMd() {
  // Same order as VueMarkdown.js render().
  let md = new MarkdownIt()
    .use(appRequire('markdown-it-sub'))
    .use(appRequire('markdown-it-sup'))
    .use(appRequire('markdown-it-footnote'))
    .use(appRequire('markdown-it-deflist'))
    .use(appRequire('markdown-it-abbr'))
    .use(appRequire('markdown-it-ins'))
    .use(appRequire('markdown-it-mark'));
  if (withKatex) {
    md = md.use(appRequire('markdown-it-katex'), { throwOnError: false, errorColor: ' #cc0000' });
  }
  md = md.use(appRequire('markdown-it-task-lists'), { enabled: true });

  md.set({
    html: false,
    xhtmlOut: true,
    breaks: true,
    linkify: true,
    typographer: true,
    langPrefix: 'language-',
    quotes: '“”‘’',
  });
  md.renderer.rules.table_open = () => '<table class="table">\n';
  const defaultLinkRenderer = md.renderer.rules.link_open
    || ((tokens, idx, options, env, self) => self.renderToken(tokens, idx, options));
  md.renderer.rules.link_open = (tokens, idx, options, env, self) => (
    defaultLinkRenderer(tokens, idx, options, env, self)
  );
  return md;
}

const corpus = JSON.parse(fs.readFileSync(corpusPath, 'utf8'));
const out = corpus.map((item) => {
  // vue-markdown created a fresh markdown-it per render, so state never leaks between items.
  try {
    return { id: item.id, html: makeMd().render(item.src) };
  } catch (err) {
    return { id: item.id, error: String(err && err.message) };
  }
});
fs.writeFileSync(outPath, JSON.stringify(out));
console.log(`legacy: rendered ${out.length} items${withKatex ? ' (with KaTeX)' : ''}`);
