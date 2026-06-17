import { defineConfig } from 'vite';
import { copyFileSync, existsSync, mkdirSync, readdirSync } from 'fs';
import { join } from 'path';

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
  plugins: [{
    name: 'copy-static',
    closeBundle() {
      // Copy root-level static files
      ['sw.js', 'manifest.json'].forEach(f => {
        if (existsSync(f)) copyFileSync(f, 'dist/' + f);
      });
      // Copy SVG images
      const imgDir = 'assets/images';
      if (existsSync(imgDir)) {
        mkdirSync('dist/' + imgDir, { recursive: true });
        readdirSync(imgDir).forEach(f => {
          if (f.endsWith('.svg')) copyFileSync(join(imgDir, f), join('dist', imgDir, f));
        });
      }
    }
  }],
  server: {
    port: 5173,
    open: true,
  },
});
