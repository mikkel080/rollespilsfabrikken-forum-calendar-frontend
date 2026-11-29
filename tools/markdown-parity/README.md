# Markdown parity check

Compares the HTML that posts and comments render to:

- **legacy**: markdown-it 6.1.1 with the plugins and options vue-markdown 2.2.4 used in the Vue 2 app
  (`legacy-render.cjs`, run inside the legacy frontend container, which has the old `node_modules`).
- **new**: `src/markdown.js` (markdown-it 15 + `src/markdownLegacyCompat.js`).

```bash
# Legacy frontend container running (see tools/visual-baseline/README.md), then from the repo root:
curl -sSfL -o /tmp/spec.json https://spec.commonmark.org/0.31.2/spec.json   # optional
bash tools/markdown-parity/run.sh /tmp/mdp --spec /tmp/spec.json --show 20
```

The corpus is the Markdown guide (whole and per section), `cases.mjs` (hand-written cases for every
plugin, the typographer, linkify and plausible forum input), and optionally the CommonMark spec examples
and real post/comment bodies.

## Running it on the real posts and comments

Do this on your own machine with the production DB dump loaded locally. The bodies never leave it.

```bash
# Load the dump into a scratch database in the local MySQL container, e.g. rfab_prodcopy, then:
docker exec rfab-db mysql -uroot -p<password> -N --raw -e \
  "SELECT JSON_ARRAYAGG(body) FROM (SELECT body FROM rfab_prodcopy.posts UNION ALL SELECT body FROM rfab_prodcopy.comments) t" \
  > /tmp/bodies.json
bash tools/markdown-parity/run.sh /tmp/mdp --bodies /tmp/bodies.json --only body --show 50
```

Every `body:N` that differs is a post or comment that would look different after the upgrade.

## Status (2026-11-29)

Restored in `markdownLegacyCompat.js` (would otherwise have been visible):

- Links without `http://` (`www.example.dk`, `example.dk/side`) are linked again (linkify `fuzzyLink`).
- `(p)` becomes `§` again (typographer).
- Footnotes: repeated references show `[1]` (not `[1:1]`), back-links are `↩` without the emoji variation selector.

Not restored (corpus: guide 0/14, cases 7/116, CommonMark spec 47/652 differ). All of these come from the
CommonMark spec changing between 0.25 (markdown-it 6) and 0.31 (markdown-it 15). Restoring them would mean
keeping the old parser, which has known ReDoS vulnerabilities:

- Same look, different HTML: `***x***` nests `<em><strong>` instead of `<strong><em>`; indented code blocks
  end with a newline; a header-only table has no empty `<tbody>`.
- Different look, edge cases only:
  - a line starting with a number other than 1 (`24. december`) right after a text line no longer starts a numbered list;
  - a lone `*` or `1.` right after a text line no longer makes an empty list;
  - two blank lines no longer end a list;
  - inline code keeps leading/trailing and repeated spaces (`` ` a ` ``);
  - a few broken emphasis combinations (`**a*b***`) now render as intended;
  - links: `<...>` destinations with spaces and nested parentheses now work, Unicode case folding in references;
  - `|` inside inline code in a table now splits the cell (GFM);
  - smart quotes now also apply inside escaped HTML text (`<a href="x">` shows curly quotes) and not after `\'`;
  - tabs in list items/code blocks, `#\tFoo` is now a heading, `&#87654321;` stays literal.

Run the check on the production bodies before cutover to see whether any real content is affected.
