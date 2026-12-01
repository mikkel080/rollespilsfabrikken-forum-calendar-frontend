# Rollespilsfabrikken's Forum and Calendar frontend

Vue 3 + Vite single-page app. Needs Node.js 22.12 or newer (Node 24 LTS recommended).

## Using Docker
The repository provides a simple Dockerfile (Node 24) that can be used to run the app. On
Windows, use the following command with Powershell in the project root to build
the image:
```powershell
docker build . -t rfab
```
Then interact with the app using the base command:
```powershell
docker run --rm -it -v ${pwd}:/app -p 8080:8080 rfab <command>
```
Substitute `<command>` with the appropriate command (`npm install`,
`npm run dev`, etc.)

## Project setup
```
npm install
```

### Compiles and hot-reloads for development
```
npm run dev
```
The dev server runs on http://localhost:8080 and talks to the backend on http://localhost:8000
(see `src/api/constants.js`). `npm run serve` is an alias.

### Compiles and minifies for production
```
node bumpVersion.js
npm run build
```
`bumpVersion.js` writes the version shown in the footer. The build ends up in `dist/`.
For a deployment you don't build here by hand: the backend's `tools/release/build-release.sh` builds this repo
(Node 24, `bumpVersion.js`, `npm run build`), puts `dist/*` into the backend's `public/` and generates
`welcome.blade.php` from `dist/index.html`. See the backend README and `docs/CUTOVER.md`.
`VITE_API_BASE_URL` (optional, at build time) points a build at another backend, e.g. a staging site.

### Lints files
```
npm run lint
```

## Third-party code kept in this repository
- `src/plugins/dialog/`: a Vue 3 port of vuejs-dialog 1.4.1 (MIT), with its original stylesheet.
- `src/components/vendor/MarkdownEditor.vue`: a Vue 3 port of the v-markdown-editor fork the app used
  (github:KongBorup/v-markdown-editor, MIT), with its original stylesheet (includes CodeMirror 5's).
- `src/components/vendor/vue-multiselect.min.css`: vue-multiselect 2.1.6's stylesheet (MIT).
- `vendor-src/`: the untouched originals and their licences.

## Parity tooling
- `tools/visual-baseline/`: pixel comparison against screenshots of the old Vue 2 app.
- `tools/markdown-parity/`: compares the Markdown renderer's HTML with the old one's.
