/**
 * Screenshot parity suite.
 *
 * Preconditions (see README.md): backend reset + API snapshot scenario run (it creates the data
 * shown here), frontend dev server on APP_URL, API on API_URL.
 * Test names are the screenshot file names: never rename them once a baseline exists.
 */
import { test, expect, request as apiRequest } from '@playwright/test';

const API = process.env.API_URL ?? 'http://localhost:8000';
// Passwords as left by the API snapshot scenario (backend tools/api-snapshot/snapshot.mjs).
const CREDENTIALS = {
  member: ['mette@example.test', 'Nyt-kodeord-1'],
  mod: ['mads@example.test', 'Hemmelig-123'],
  admin: ['admin@rollespilsfabrikken.dk', 'Admin-Snapshot-1'],
};

const ctx = { tokens: {}, ids: {} };

test.beforeAll(async () => {
  const api = await apiRequest.newContext({ baseURL: API, extraHTTPHeaders: { Accept: 'application/json' } });
  for (const [actor, [email, password]] of Object.entries(CREDENTIALS)) {
    const res = await api.post('/api/auth/login', { data: { email, password, remember_me: 0 } });
    expect(res.status(), `login ${actor}`).toBe(200);
    ctx.tokens[actor] = (await res.json()).access_token;
  }
  const get = async (path) => (await api.get(path, { headers: { Authorization: `Bearer ${ctx.tokens.member}` } })).json();
  const forums = (await get('/api/forum?items=15')).data.forums;
  const andet = forums.find((f) => f.name === 'Andet');
  const posts = (await get(`/api/forum/${andet.id}/post?items=20`)).data.posts;
  ctx.ids.postMd = posts.find((p) => p.title.startsWith('Markdown-prøve')).id;
  ctx.ids.postPlain = posts.find((p) => p.title === 'Almindeligt opslag').id;
  const comments = (await get(`/api/forum/${andet.id}/post/${ctx.ids.postMd}/comment?items=100`)).data.comments;
  ctx.ids.commentC1 = comments.find((c) => c.body.startsWith('Første kommentar')).id;
  const calendars = (await get('/api/calendar?items=15')).data.calendars;
  ctx.ids.lokale = calendars.find((c) => c.name === 'Lokalebooking').id;
  const events = (await get('/api/events?start=2030-01-01T00:00:00.000Z&end=2030-02-01T00:00:00.000Z')).data;
  const weekly = events.find((e) => e.title === 'Ugentlig (serie)');
  ctx.ids.eventWeekly = weekly.id;
  ctx.ids.eventWeeklyDate = weekly.start;
  await api.dispose();
});

// The API allows 60 requests per minute (throttle:60,1), shared by the app and this suite. A fast frontend
// runs into it, and a rate-limited page (stuck spinner) is not a rendering difference. So tests start at most
// every PACE_MS, which is about the legacy app's natural pace. Module state resets when a worker restarts
// after a failure, hence the full wait before the first test of a worker.
const PACE_MS = Number(process.env.PACE_MS ?? 10_000);
let lastTestStart = Date.now();
test.beforeEach(async () => {
  const wait = lastTestStart + PACE_MS - Date.now();
  if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
  lastTestStart = Date.now();
});

// Things that legitimately differ between runs: relative/creation times, blinking editor cursor.
const MASKS = [
  '.date', '.post-edited', '.comment-edited', '.misc-info',
  '.CodeMirror-cursors', '.CodeMirror-cursor',
  // Error pages echo the requested uuid, which changes with every data reset.
  '.attempted-comment', '.attempted-event',
  // Event viewer: "Oprettet <date> kl. <time>" is the creation time of the data run.
  '.fields .field:nth-child(3) p',
];

async function settle(page) {
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  // Wait out spinners/skeletons and the 0.1s route fade.
  await page.locator('.spinner-wrapper, .skeleton-line, .shimmer').first().waitFor({ state: 'detached', timeout: 15_000 }).catch(() => {});
  await page.waitForTimeout(400);
}

// The browser clock is frozen so "now"-based UI (event form defaults, current month, upcoming events
// on the home page) is deterministic. Sunday before the scenario's January 2030 events.
const FROZEN_NOW = new Date('2030-01-06T12:00:00+01:00');

async function open(page, actor, hashPath) {
  await page.clock.setFixedTime(FROZEN_NOW);
  if (actor !== 'guest') {
    await page.addInitScript((t) => window.localStorage.setItem('authToken', t), ctx.tokens[actor]);
  }
  await page.goto(`/#${hashPath}`);
  await settle(page);
}

async function shot(page, name, extraMasks = []) {
  // Clicks may have scrolled the window; full-page captures of a scrolled page tear the fixed header.
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(100);
  const mask = [...MASKS, ...extraMasks].map((sel) => page.locator(sel));
  await expect(page).toHaveScreenshot(`${name}.png`, { fullPage: true, mask });
}

const dialog = (page) => page.locator('.dg-container, .dg-main-content').first();
const t = (strings, ...keys) => strings.reduce((acc, s, i) => acc + s + (i < keys.length ? ctx.ids[keys[i]] : ''), '');

// ---------------------------------------------------------------- pages
const PAGES = [
  // [name, actor, path builder]
  ['guest-home', 'guest', () => '/'],
  ['guest-login', 'guest', () => '/login'],
  ['guest-signup', 'guest', () => '/opret-bruger'],
  ['guest-confirm-email-missing-token', 'guest', () => '/bekraeft-email'],
  ['guest-confirm-email-bad-token', 'guest', () => '/bekraeft-email?token=findes-ikke'],
  ['guest-reset-password-missing-token', 'guest', () => '/nulstil-password'],
  ['guest-reset-password-bad-token', 'guest', () => '/nulstil-password?token=findes-ikke'],
  ['guest-protected-redirect', 'guest', () => '/forum'],
  ['member-home', 'member', () => '/'],
  ['member-forum-all', 'member', () => '/forum'],
  ['member-forum-andet', 'member', () => '/forum/andet'],
  ['member-post-markdown', 'member', () => t`/forum/andet/opslag/${'postMd'}`],
  ['member-post-plain', 'member', () => t`/forum/andet/opslag/${'postPlain'}`],
  ['member-post-missing', 'member', () => '/forum/andet/opslag/00000000-0000-4000-8000-000000000000'],
  ['member-comment-page', 'member', () => t`/forum/andet/opslag/${'postMd'}/kommentar/${'commentC1'}`],
  ['member-calendar-now', 'member', () => '/kalender'],
  ['member-calendar-2030-01', 'member', () => '/kalender?year=2030&month=1'],
  ['member-calendar-2030-02', 'member', () => '/kalender?year=2030&month=2'],
  ['member-event', 'member', () => t`/kalender/${'lokale'}/begivenhed/${'eventWeekly'}?date=${'eventWeeklyDate'}`],
  ['member-event-create', 'member', () => '/kalender/ny-begivenhed'],
  ['member-post-create', 'member', () => '/nyt-opslag'],
  ['member-post-create-preselected', 'member', () => '/nyt-opslag?forum=andet'],
  ['member-profile', 'member', () => '/profil'],
  ['member-markdown-guide', 'member', () => '/markdown-guide'],
  ['member-not-found', 'member', () => '/findes-ikke'],
  ['mod-post-markdown', 'mod', () => t`/forum/andet/opslag/${'postMd'}`],
  ['admin-forum-all', 'admin', () => '/forum'],
  ['admin-calendar-2030-01', 'admin', () => '/kalender?year=2030&month=1'],
  ['admin-users', 'admin', () => '/admin/brugere'],
  ['admin-roles', 'admin', () => '/admin/roller'],
  ['admin-forums-calendars', 'admin', () => '/admin/forum-kalender'],
  ['admin-comment-page', 'admin', () => t`/forum/andet/opslag/${'postMd'}/kommentar/${'commentC1'}`],
];

for (const [name, actor, path] of PAGES) {
  test(name, async ({ page }) => {
    await open(page, actor, path());
    await shot(page, name);
  });
}

// A direct load of /forum/<unknown> races the forum-list request (B12 in CLAUDE.md): it may or
// may not show an error dialog. Navigate in-app instead (forums already loaded), which is deterministic.
test('member-forum-unknown', async ({ page }) => {
  await open(page, 'member', '/forum');
  await page.goto('/#/forum/findes-ikke');
  await settle(page);
  await shot(page, 'member-forum-unknown');
});

// ---------------------------------------------------------------- interactions
test('guest-login-forgot-password-prompt', async ({ page }) => {
  await open(page, 'guest', '/login');
  await page.getByRole('button', { name: 'Glemt password?' }).click();
  await dialog(page).waitFor();
  await shot(page, 'guest-login-forgot-password-prompt');
});

test('guest-login-invalid', async ({ page }) => {
  await open(page, 'guest', '/login');
  await page.locator('#form-email').fill('mette@example.test');
  await page.locator('#form-password').fill('forkert');
  await page.locator('input[type=submit]').click();
  await page.locator('.login-error').waitFor();
  await shot(page, 'guest-login-invalid');
});

test('guest-signup-validation', async ({ page }) => {
  await open(page, 'guest', '/opret-bruger');
  await page.locator('input[type=submit]').click();
  await shot(page, 'guest-signup-validation');
});

test('member-post-delete-confirm', async ({ page }) => {
  await open(page, 'member', t`/forum/andet/opslag/${'postMd'}`);
  await page.getByRole('button', { name: 'Slet opslag' }).click();
  await dialog(page).waitFor();
  await shot(page, 'member-post-delete-confirm');
});

test('member-post-share-alert', async ({ page }) => {
  await open(page, 'member', t`/forum/andet/opslag/${'postMd'}`);
  await page.locator('.post-info-and-buttons').getByRole('button', { name: 'Del' }).click();
  await dialog(page).waitFor();
  await shot(page, 'member-post-share-alert', ['.share-prompt']);
});

test('member-post-edit', async ({ page }) => {
  await open(page, 'member', t`/forum/andet/opslag/${'postMd'}`);
  await page.getByRole('button', { name: 'Redigér opslag' }).click();
  await page.locator('.post-updater .CodeMirror').waitFor();
  await settle(page);
  await shot(page, 'member-post-edit');
});

test('member-comment-editor-and-preview', async ({ page }) => {
  await open(page, 'member', t`/forum/andet/opslag/${'postMd'}`);
  await page.getByRole('button', { name: 'Skriv kommentar' }).click();
  const editor = page.locator('.comment-creator .CodeMirror').first();
  await editor.waitFor();
  await shot(page, 'member-comment-editor-empty');
  await editor.click();
  await page.keyboard.type('**Fed** og *kursiv*\nNy linje\n\n- punkt');
  await shot(page, 'member-comment-editor-typed');
  await page.locator('.comment-creator').getByTitle('Forhåndsvisning').click();
  await page.waitForTimeout(300);
  await shot(page, 'member-comment-editor-preview');
});

test('member-file-upload-dialog', async ({ page }) => {
  await open(page, 'member', t`/forum/andet/opslag/${'postMd'}`);
  await page.getByRole('button', { name: 'Skriv kommentar' }).click();
  await page.locator('.comment-creator').getByTitle('Upload filer').click();
  await dialog(page).waitFor();
  await shot(page, 'member-file-upload-dialog');
});

test('member-comment-reply-and-share', async ({ page }) => {
  await open(page, 'member', t`/forum/andet/opslag/${'postMd'}`);
  const first = page.locator('.comment-section > .comment').first();
  await first.getByRole('button', { name: 'Skriv svar' }).first().click();
  await first.locator('.CodeMirror').first().waitFor();
  await shot(page, 'member-comment-reply-open');
  await first.locator('.comment-buttons').first().getByRole('button', { name: 'Del' }).click();
  await dialog(page).waitFor();
  await shot(page, 'member-comment-share-alert', ['.dg-content a']);
});

test('member-event-edit-dialog', async ({ page }) => {
  await open(page, 'member', t`/kalender/${'lokale'}/begivenhed/${'eventWeekly'}?date=${'eventWeeklyDate'}`);
  await page.locator('.action-buttons').getByRole('button', { name: 'Redigér' }).click();
  await dialog(page).waitFor();
  await settle(page);
  await shot(page, 'member-event-edit-dialog');
});

test('member-event-delete-dialog', async ({ page }) => {
  await open(page, 'member', t`/kalender/${'lokale'}/begivenhed/${'eventWeekly'}?date=${'eventWeeklyDate'}`);
  await page.locator('.action-buttons').getByRole('button', { name: 'Slet' }).click();
  await dialog(page).waitFor();
  await shot(page, 'member-event-delete-dialog');
});

test('member-event-create-lokalebooking', async ({ page }) => {
  await open(page, 'member', '/kalender/ny-begivenhed');
  await page.locator('.multiselect').first().click();
  await shot(page, 'member-event-create-calendar-dropdown');
  await page.locator('.multiselect__option', { hasText: 'Lokalebooking' }).first().click();
  await page.waitForTimeout(200);
  await shot(page, 'member-event-create-lokalebooking', ['input[type=date]', 'input[type=time]']);
});

test('member-post-create-dropdown-and-validation', async ({ page }) => {
  await open(page, 'member', '/nyt-opslag');
  await page.locator('.multiselect').first().click();
  await shot(page, 'member-post-create-dropdown');
  await page.keyboard.press('Escape');
  await page.locator('input.form-submit').click();
  await shot(page, 'member-post-create-validation');
});

test('admin-role-editor-dialog', async ({ page }) => {
  await open(page, 'admin', '/admin/roller');
  await page.getByRole('button', { name: 'Opret ny rolle' }).click();
  await dialog(page).waitFor();
  await shot(page, 'admin-role-editor-dialog');
});

test('admin-role-expanded', async ({ page }) => {
  await open(page, 'admin', '/admin/roller');
  await page.locator('.role-btn', { hasText: 'Moderator Andet' }).click();
  await page.locator('.category-btn', { hasText: 'Forum' }).first().click();
  await page.locator('.collapsible-forum .category-btn').first().click();
  await shot(page, 'admin-role-expanded');
});

test('admin-forum-editor-dialog', async ({ page }) => {
  await open(page, 'admin', '/admin/forum-kalender');
  await page.getByRole('button', { name: 'Opret nyt forum' }).click();
  await dialog(page).waitFor();
  await shot(page, 'admin-forum-editor-dialog');
});

test('admin-forum-item-expanded', async ({ page }) => {
  await open(page, 'admin', '/admin/forum-kalender');
  await page.locator('.ent-btn', { hasText: 'Andet' }).click();
  await shot(page, 'admin-forum-item-expanded');
});

test('admin-users-role-picker-and-ban', async ({ page }) => {
  await open(page, 'admin', '/admin/brugere');
  const mette = page.locator('li.user', { hasText: 'Medlem Mette' });
  await mette.locator('.add-role').click();
  await dialog(page).waitFor();
  await shot(page, 'admin-users-role-picker', ['.date']);
  await page.locator('.dg-btn--cancel').click();
  await dialog(page).waitFor({ state: 'detached' });
  await mette.getByText('Ban', { exact: true }).click();
  await dialog(page).waitFor();
  await shot(page, 'admin-users-ban-confirm', ['.date']);
});

test('mobile-sidebar-open', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'mobile only');
  await open(page, 'member', '/forum');
  await page.locator('.open-sidebar-button').click();
  await page.waitForTimeout(500);
  await shot(page, 'mobile-sidebar-open');
});
