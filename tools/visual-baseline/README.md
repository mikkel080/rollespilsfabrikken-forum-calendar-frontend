# Visual baseline (Phase 0.5 / 2.6)

Playwright screenshot suite: every route for guest/member/moderator/admin plus every dialog, the editor and
preview, dropdowns and the mobile sidebar, at desktop (1280×800) and mobile (Pixel 7) sizes. Parity means
**pixel-identical** (`maxDiffPixels: 0`). Masked on purpose: relative times, creation dates, editor cursor,
and uuids echoed on error pages. The browser clock is frozen at 2030-01-06 12:00 Copenhagen time, so event-form
defaults, the current month, and "Kommende begivenheder" are deterministic. Verified: two runs against the legacy app
are 103/103 identical.

## Preconditions
1. Backend running on :8000 with the data from the API snapshot scenario:
   `bash tools/api-snapshot/reset.sh && (cd tools/api-snapshot && node snapshot.mjs)` in the backend repo.
   Run the screenshots the **same day** (home-page relevance ordering depends on post age in days).
2. Frontend dev server on :8080 (dev mode; it calls the API at http://localhost:8000).
   Legacy Vue 2 app: `git worktree add --detach <dir> master`, then
   `docker run -d --name rfab-legacy-frontend -p 8080:8080 -v <dir>:/app -v rfab-legacy-nm:/app/node_modules -w /app node:16 sh -c "npm ci && npm run serve"`.

## Commands
```bash
npm install && npx playwright install chromium
npm run baseline   # record screenshots/ from the LEGACY app (only ever against legacy)
npm run compare    # check the current app against them; diffs land in playwright-report/
```
`screenshots/` is gitignored (about 100 PNGs). It can always be regenerated from the legacy stack.
Since 2026-11-29 the baseline is recorded from the legacy frontend against the **Laravel 13 backend**, so backend
fixes (B1, B8, B9, S1) are already in it and any difference is caused by the frontend.
Expected, approved frontend differences: math rendering (decision 3: `$…$` is plain text now), editor preview (decision 4).

Tests start at most every `PACE_MS` (default 10 s, the legacy app's natural pace). The API allows 60 requests per
minute for the app and the suite together, and a rate-limited page shows a spinner instead of content.
When an approved change shifts a page (math on the Markdown test post adds ~35 px), the rest of that page can't be compared
pixel-for-pixel against the old baseline (fractional shifts change anti-aliasing). `node diff-bands.mjs` shows which rows differ.
To verify the rest exactly: remove the changed content from the local test data, record a variant baseline from the legacy app
with `SNAPSHOT_DIR=screenshots-nomath npx playwright test -g '<names>' --update-snapshots`, compare the new app with the same
`SNAPSHOT_DIR`, then restore the data. (Done 2026-11-29 for the 8 Markdown-post scenarios: identical, dev server and production bundle.)

To check the **production bundle** instead of the dev server, build it against the local API and serve it on :8080:
`VITE_API_BASE_URL=http://localhost:8000 npx vite build --outDir <dir>` then `npx vite preview --outDir <dir> --port 8080`.
