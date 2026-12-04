import { defineConfig } from 'vite';

// base relativa: funciona em qualquer subcaminho (GitHub Pages, Vercel, Netlify…)
export default defineConfig({
  base: './',
  build: {
    target: 'es2020',
    modulePreload: { polyfill: false },
    assetsInlineLimit: 0,
    reportCompressedSize: true,
  },
});
