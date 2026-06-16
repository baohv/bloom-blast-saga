import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  base: './',
  build: {
    outDir: 'dist',
    target: 'es2020',
    rollupOptions: {
      input: './index.html',
    },
  },
  server: {
    port: 5173,
    open: true,
  },
});
