/*
 * Output adjustments so markdown-it 15 (+ current plugins) renders what users saw with the legacy
 * markdown-it 6.1.1 pipeline from vue-markdown 2.2.4. Each one was found by tools/markdown-parity.
 * Differences that are not restored (all edge cases, listed in tools/markdown-parity/README.md)
 * come from the newer CommonMark spec.
 */

// markdown-it 6.1.1 / markdown-it-footnote 2.0.0 render rules.
function footnoteOpen(tokens, idx, options, env, slf) {
  const id = slf.rules.footnote_anchor_name(tokens, idx, options, env, slf);
  return `<li id="fn${id}"  class="footnote-item">`;
}

// Legacy showed [1] for every reference to footnote 1, not [1:1] for the second one.
function footnoteCaption(tokens, idx) {
  return `[${Number(tokens[idx].meta.id + 1)}]`;
}

// Legacy back-link: ↩ without the U+FE0E text-presentation selector added in footnote 3.0.
function footnoteAnchor(tokens, idx, options, env, slf) {
  let id = slf.rules.footnote_anchor_name(tokens, idx, options, env, slf);
  if (tokens[idx].meta.subId > 0) {
    id += `:${tokens[idx].meta.subId}`;
  }
  return ` <a href="#fnref${id}" class="footnote-backref">↩</a>`;
}

// The typographer turned (p)/(P) into § until markdown-it 13 removed it.
function paragraphSign(state) {
  if (!state.md.options.typographer) return;

  state.tokens.forEach((blockToken) => {
    if (blockToken.type !== 'inline' || !/\(p\)/i.test(blockToken.content)) return;

    // Same traversal as markdown-it's own scoped replacements: text inside autolinks is left alone.
    let insideAutolink = 0;
    for (let i = blockToken.children.length - 1; i >= 0; i -= 1) {
      const token = blockToken.children[i];
      if (token.type === 'text' && !insideAutolink) {
        token.content = token.content.replace(/\(p\)/ig, '§');
      }
      if (token.type === 'link_open' && token.info === 'auto') insideAutolink -= 1;
      if (token.type === 'link_close' && token.info === 'auto') insideAutolink += 1;
    }
  });
}

// markdown-it 6.1.1 also treated U+2028 (line separator), U+0085 and U+2424 as line breaks; markdown-it 15
// only normalises \r\n and \r. Pasted text (e.g. from Word) can contain U+2028, so a list item after one
// would otherwise merge into the previous item. Same regex as 6.1.1, run before markdown-it's own rule.
const LEGACY_NEWLINES_RE = /\r[\n\u0085]?|[\u2424\u2028\u0085]/g;

function legacyNewlines(state) {
  // eslint-disable-next-line no-param-reassign
  state.src = state.src.replace(LEGACY_NEWLINES_RE, '\n');
}

export default function legacyCompat(md) {
  // linkify-it 1.x (legacy) linked www.example.dk and example.dk/path; markdown-it 15 turns that off.
  md.linkify.set({ fuzzyLink: true });

  md.core.ruler.before('normalize', 'legacy_newlines', legacyNewlines);
  md.core.ruler.after('replacements', 'legacy_paragraph_sign', paragraphSign);

  /* eslint-disable no-param-reassign */
  md.renderer.rules.footnote_open = footnoteOpen;
  md.renderer.rules.footnote_caption = footnoteCaption;
  md.renderer.rules.footnote_anchor = footnoteAnchor;
  /* eslint-enable no-param-reassign */
}
