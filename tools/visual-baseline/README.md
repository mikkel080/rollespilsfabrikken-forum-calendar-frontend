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
Expected, approved differences after the upgrade: the shared-comment page for non-superusers (B1 fix),
math rendering (decision 3), editor preview (decision 4).
