/*
 * The one Markdown renderer used for posts, comments, the Markdown guide and the editor preview.
 *
 * Configured like vue-markdown 2.2.4 was at every call site in the Vue 2 app
 * (`:breaks="true" :html="false" :emoji="false"`, no TOC, no anchor attributes):
 * the same markdown-it options, the same plugins in the same order, and tables rendered
 * as <table class="table">. Differences on purpose:
 * - No KaTeX (decision 3 in CLAUDE.md): `$x$` stays plain text.
 * - markdown-it 15 instead of 6.1.1 (ReDoS fixes). See tools/markdown-parity for the
 *   output comparison against the legacy pipeline.
 */
import MarkdownIt from 'markdown-it';
import subscript from 'markdown-it-sub';
import superscript from 'markdown-it-sup';
import footnote from 'markdown-it-footnote';
import deflist from 'markdown-it-deflist';
import abbreviation from 'markdown-it-abbr';
import insert from 'markdown-it-ins';
import mark from 'markdown-it-mark';
import tasklists from 'markdown-it-task-lists';
// Explicit extension so tools/markdown-parity can import this file in plain Node.
import legacyCompat from './markdownLegacyCompat.js';

const md = new MarkdownIt()
  .use(subscript)
  .use(superscript)
  .use(footnote)
  .use(deflist)
  .use(abbreviation)
  .use(insert)
  .use(mark)
  .use(tasklists, { enabled: true });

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

legacyCompat(md);

export default function renderMarkdown(source) {
  return md.render(source == null ? '' : String(source));
}
