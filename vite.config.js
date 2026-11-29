import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    // Same port as the Vue CLI dev server; the backend's local CORS config allows it.
    port: 8080,
    strictPort: true,
    host: true,
  },
  preview: {
    port: 8080,
  },
  build: {
    // Vue CLI had productionSourceMap: false.
    sourcemap: false,
    // One bundle, like before (no lazy routes); CodeMirror and markdown-it make up most of it.
    chunkSizeWarningLimit: 1000,
  },
});
