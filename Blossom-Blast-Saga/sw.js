/**
 * Service Worker for Bloom Blast — enables offline play via PWA.
 * Caches all game assets on first load for subsequent offline access.
 */

const CACHE_NAME = 'bloom-blast-v1';

const PRECACHE_URLS = [
  './',
  './index.html',
  './src/main.js',
  './src/config.js',
  './src/core/EventBus.js',
  './src/core/GameLoop.js',
  './src/core/SceneManager.js',
  './src/core/SaveManager.js',
  './src/scenes/MenuScene.js',
  './src/scenes/LevelIntroScene.js',
  './src/scenes/GameplayScene.js',
  './src/scenes/LevelCompleteScene.js',
  './src/puzzle/Tile.js',
  './src/puzzle/Board.js',
  './src/puzzle/MatchDetector.js',
  './src/puzzle/BloomMeter.js',
  './src/puzzle/ChainBonus.js',
  './src/puzzle/PowerUp.js',
  './src/seasons/SeasonManager.js',
  './src/seasons/SpringRules.js',
  './src/render/Renderer.js',
  './src/render/BoardRenderer.js',
  './src/render/UIRenderer.js',
  './src/render/ParticleSystem.js',
  './src/render/Tween.js',
  './src/audio/Synth.js',
  './src/audio/AudioManager.js',
  './src/input/InputManager.js',
  './src/data/levels.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_URLS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((names) => {
      return Promise.all(
        names.filter((n) => n !== CACHE_NAME).map((n) => caches.delete(n))
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => {
      return cached || fetch(event.request);
    })
  );
});
