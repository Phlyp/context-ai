import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

const root = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// Chrome-Extension (Manifest V3): zwei HTML-Seiten + Service Worker.
// public/manifest.json und public/icons werden unverändert nach dist/ kopiert.
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        sidepanel: root('sidepanel.html'),
        home: root('home.html'),
        background: root('src/background.ts'),
      },
      output: {
        // Der Service Worker braucht einen festen Namen, weil manifest.json darauf verweist.
        entryFileNames: (chunk) => (chunk.name === 'background' ? 'background.js' : 'assets/[name]-[hash].js'),
        manualChunks: (id) => (id.includes('node_modules') ? 'vendor' : undefined),
      },
    },
  },
});
