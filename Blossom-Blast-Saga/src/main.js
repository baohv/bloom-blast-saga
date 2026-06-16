/**
 * Main entry point for Blossom Blast Saga.
 *
 * Wires together the Renderer, SceneManager, InputManager, and AudioManager.
 * Sets up responsive canvas sizing, the game loop, resize handling, and
 * scene transitions.
 *
 * Audio initialisation is deferred until the first user interaction (click /
 * touch) to satisfy browser autoplay policies.
 *
 * @module main
 */

import { bus } from './core/EventBus.js';
import { GameLoop } from './core/GameLoop.js';
import { SceneManager } from './core/SceneManager.js';
import Renderer from './render/Renderer.js';
import { audio } from './audio/AudioManager.js';

import { MenuScene } from './scenes/MenuScene.js';
import { LevelIntroScene } from './scenes/LevelIntroScene.js';
import { GameplayScene } from './scenes/GameplayScene.js';
import { LevelCompleteScene } from './scenes/LevelCompleteScene.js';
import { getNextUnplayedLevel } from './data/levels.js';
import { generateEndlessLevel, generateDailyChallenge, isEndlessLevel } from './data/procedural.js';
import { save } from './core/SaveManager.js';

// ---------------------------------------------------------------------------
// Bootstrap
// ---------------------------------------------------------------------------

const canvas = document.getElementById('game-canvas');
if (!canvas) {
  throw new Error('[main] No canvas element found with id "game-canvas".');
}

/** @type {CanvasRenderingContext2D} */
const ctx = canvas.getContext('2d');

// ── Canvas Sizing ───────────────────────────────────────────────────

const BASE_W = 480;
const BASE_H = 720;

/**
 * Set canvas dimensions to fill the viewport while maintaining aspect ratio.
 */
function resizeCanvas() {
  const ratio = BASE_W / BASE_H;
  let w = window.innerWidth;
  let h = window.innerHeight;

  if (w / h > ratio) {
    w = h * ratio;
  } else {
    h = w / ratio;
  }

  canvas.width = BASE_W;
  canvas.height = BASE_H;
  canvas.style.width = `${Math.floor(w)}px`;
  canvas.style.height = `${Math.floor(h)}px`;
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// ── Core Instances ──────────────────────────────────────────────────

const renderer = new Renderer(canvas);
const sceneManager = new SceneManager();

// ── Scenes ─────────────────────────────────────────────────────────

const menuScene = new MenuScene();
const levelIntroScene = new LevelIntroScene();
const gameplayScene = new GameplayScene();
const levelCompleteScene = new LevelCompleteScene();

sceneManager.add('menu', menuScene);
sceneManager.add('levelIntro', levelIntroScene);
sceneManager.add('gameplay', gameplayScene);
sceneManager.add('levelComplete', levelCompleteScene);

// ── Game State (bridged to renderer each frame) ─────────────────────

/**
 * Composite state object passed to the Renderer every frame.
 * Each active scene updates its own slice.
 */
const gameState = {
  scene: 'menu',
  score: 0,
  movesRemaining: 0,
  bloomFill: 0,
  bloomCapacity: 20,
  stars: 0,
  level: 1,
  buttons: [],
  animState: {},
};

// ── Game Loop ───────────────────────────────────────────────────────

const loop = new GameLoop({
  /**
   * @param {number} dt Delta time in milliseconds.
   */
  update(dt) {
    sceneManager.update(dt);

    // Merge active scene state into the renderer's game state
    const active = sceneManager.current;
    if (active && active.state) {
      Object.assign(gameState, active.state);
    }
  },

  render() {
    // 1. Renderer draws background + board tiles + UI + particles
    renderer.render(gameState);
    // 2. Active scene draws scene-specific overlays on top (bloom, win, lose)
    if (sceneManager.current && typeof sceneManager.current.render === 'function') {
      sceneManager.current.render(ctx);
    }
  },
});

// ── Scene Transitions ───────────────────────────────────────────────

/** Reference to the last-used level data for retry. */
let lastLevelData = null;

bus.on('start-game', () => {
  audio.play('click');

  // Determine the first unplayed level
  const progress = save.getProgress();
  const nextLevel = getNextUnplayedLevel(progress);
  lastLevelData = nextLevel;
  bus.emit('start-level', nextLevel);
});

bus.on('daily-challenge', () => {
  audio.play('click');
  const level = generateDailyChallenge();
  lastLevelData = level;
  bus.emit('start-level', level);
});

bus.on('start-level', (levelData) => {
  audio.play('click');
  lastLevelData = levelData;

  // Reset gameState so stale score/moves don't flash before gameplay.enter()
  gameState.score = 0;
  gameState.movesRemaining = levelData.moves;
  gameState.bloomFill = 0;
  gameState.stars = 0;

  // Build objective string
  let objective = '';
  if (levelData.targetType === 'score') {
    objective = `Reach ${levelData.targetValue.toLocaleString()} pts`;
  } else if (levelData.targetType === 'clearFlowers') {
    const flowerName = levelData.targetFlower || 'flowers';
    objective = `Clear ${levelData.targetValue} ${flowerName}`;
  }

  // Set season on the renderer
  renderer.setSeason(levelData.season || 'spring');

  // Switch to level intro
  sceneManager.switch('levelIntro');
  levelIntroScene.enter({
    level: levelData.id,
    objective,
    season: levelData.season || 'spring',
  });
});

bus.on('intro-complete', () => {
  // Enter gameplay
  sceneManager.switch('gameplay');
  gameplayScene.enter({
    levelData: lastLevelData,
    renderer,
    canvasWidth: BASE_W,
    canvas,
  });
});

bus.on('level-complete', (result) => {
  const { level, score, stars, won } = result;

  // Save progress if won (skip for daily challenges and endless)
  if (won && level > 0 && !isEndlessLevel(level)) {
    save.setLevelStars(level, stars);
    const coinReward = stars * 5;
    save.addCoins(coinReward);
  }

  sceneManager.switch('levelComplete');
  levelCompleteScene.enter({
    level,
    score,
    stars,
    won,
  });
});

bus.on('go-to-menu', () => {
  audio.play('click');
  sceneManager.switch('menu');
  menuScene.enter();
});

bus.on('play-sound', (type) => {
  audio.play(type);
  // For chain sounds, pass the detail through
  if (typeof type === 'object' && type.name) {
    audio.play(type.name, type.detail);
  }
});

bus.on('board-bloom', () => {
  renderer.board.triggerBloomEffect();
});

// ── Canvas Click Relay ──────────────────────────────────────────────

/**
 * Relay canvas click/tap events to the active scene via the EventBus.
 * Coordinates are converted to canvas-space.
 */
canvas.addEventListener('click', (event) => {
  // Audio init on first interaction
  audio.initOnInteraction();

  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const x = (event.clientX - rect.left) * scaleX;
  const y = (event.clientY - rect.top) * scaleY;

  bus.emit('canvas-click', { x, y });
});

// ── Start ───────────────────────────────────────────────────────────

// Start in the menu scene
sceneManager.switch('menu');
menuScene.enter();

// Begin the game loop
loop.start();
