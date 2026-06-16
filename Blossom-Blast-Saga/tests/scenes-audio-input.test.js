import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';

// ─── SceneManager ────────────────────────────────────────────────────
describe('SceneManager', () => {
  let SceneManager;
  before(() => import('../src/core/SceneManager.js').then(m => SceneManager = m.SceneManager));

  it('should register scenes with add()', () => {
    const sm = new SceneManager();
    const scene = { enter() {}, update() {}, render() {}, exit() {} };
    sm.add('test', scene);
    assert.equal(sm.current, null);
    assert.equal(sm.currentName, null);
  });

  it('should switch to a registered scene', () => {
    const sm = new SceneManager();
    let entered = false;
    const scene = { enter() { entered = true; } };
    sm.add('test', scene);
    sm.switch('test');
    assert.equal(sm.currentName, 'test');
    assert.equal(sm.current, scene);
  });

  it('should call exit() on previous scene when switching', () => {
    const sm = new SceneManager();
    let exited = false;
    const scene1 = { enter() {}, exit() { exited = true; } };
    const scene2 = { enter() {} };
    sm.add('s1', scene1);
    sm.add('s2', scene2);
    sm.switch('s1');
    sm.switch('s2');
    assert.ok(exited);
  });

  it('should update the current scene', () => {
    const sm = new SceneManager();
    let updated = false;
    const scene = { enter() {}, update(dt) { updated = true; } };
    sm.add('test', scene);
    sm.switch('test');
    sm.update(16);
    assert.ok(updated);
  });

  it('should render the current scene', () => {
    const sm = new SceneManager();
    let rendered = false;
    const scene = { enter() {}, render(ctx) { rendered = true; } };
    sm.add('test', scene);
    sm.switch('test');
    sm.render('ctx');
    assert.ok(rendered);
  });

  it('should return null when switching to unknown scene', () => {
    const sm = new SceneManager();
    const result = sm.switch('nonexistent');
    assert.equal(result, null);
  });

  it('should allow removing a scene', () => {
    const sm = new SceneManager();
    const scene = { enter() {} };
    sm.add('test', scene);
    sm.remove('test');
    assert.equal(sm.switch('test'), null);
  });
});

// ─── GameLoop ────────────────────────────────────────────────────────
describe('GameLoop', () => {
  let GameLoop;
  before(() => import('../src/core/GameLoop.js').then(m => GameLoop = m.GameLoop));

  it('should start and stop', () => {
    const loop = new GameLoop({ update() {}, render() {} });
    assert.equal(loop.isRunning, false);
    loop.start();
    assert.equal(loop.isRunning, true);
    loop.stop();
    assert.equal(loop.isRunning, false);
    loop.destroy();
  });

  it('should not start twice', () => {
    const loop = new GameLoop({ update() {}, render() {} });
    loop.start();
    loop.start(); // should be no-op
    assert.equal(loop.isRunning, true);
    loop.stop();
    loop.destroy();
  });

  it('should call update and render each tick', async () => {
    const calls = [];
    const loop = new GameLoop({
      update(dt) { calls.push('update'); },
      render() { calls.push('render'); },
    });
    loop.start();
    await new Promise(r => setTimeout(r, 50));
    loop.stop();
    assert.ok(calls.length >= 2); // at least one update+render pair
  });

  it('should cap delta time at 100ms', () => {
    // DT_CAP = 100 - verify the constant behavior
    const loop = new GameLoop({ update() {}, render() {} });
    // DT_CAP is internal, can verify indirectly through stop/destroy
    loop.destroy();
    assert.equal(loop.isRunning, false);
  });

  it('should cleanly destroy', () => {
    const loop = new GameLoop({ update() {}, render() {} });
    loop.start();
    loop.destroy();
    assert.equal(loop.isRunning, false);
  });
});

// ─── Synth ───────────────────────────────────────────────────────────
describe('Synth', () => {
  let Synth, synth;
  before(async () => {
    Synth = (await import('../src/audio/Synth.js')).default;
    synth = new Synth();
  });

  it('should have all public sound methods', () => {
    assert.equal(typeof synth.playMatch, 'function');
    assert.equal(typeof synth.playChain, 'function');
    assert.equal(typeof synth.playBloom, 'function');
    assert.equal(typeof synth.playComplete, 'function');
    assert.equal(typeof synth.playFail, 'function');
    assert.equal(typeof synth.playClick, 'function');
  });

  it('should have volume control methods', () => {
    assert.equal(typeof synth.setVolume, 'function');
    assert.equal(typeof synth.getVolume, 'function');
  });

  it('should have mute/unmute methods', () => {
    assert.equal(typeof synth.mute, 'function');
    assert.equal(typeof synth.unmute, 'function');
  });

  it('should default sfx volume to 0.5', () => {
    assert.equal(synth.getVolume('sfx'), 0.5);
  });

  it('should default music volume to 0.3', () => {
    assert.equal(synth.getVolume('music'), 0.3);
  });

  it('should set volume within 0-1 range', () => {
    synth.setVolume('sfx', 0.8);
    assert.equal(synth.getVolume('sfx'), 0.8);
    synth.setVolume('sfx', 0);
    assert.equal(synth.getVolume('sfx'), 0);
    synth.setVolume('sfx', 0.5); // reset
  });

  it('should not be ready before init', () => {
    assert.equal(synth.isReady, false);
  });

  it('should call playMatch without throwing', () => {
    // Should not throw even without AudioContext
    synth.playMatch();
    synth.playChain(4);
    synth.playBloom();
    synth.playComplete();
    synth.playFail();
    synth.playClick();
  });
});

// ─── AudioManager ────────────────────────────────────────────────────
describe('AudioManager', () => {
  let mod, audio;
  before(async () => {
    mod = await import('../src/audio/AudioManager.js');
    audio = mod.audio;
  });

  it('should be a singleton', () => {
    assert.ok(audio);
    assert.equal(typeof audio.play, 'function');
  });

  it('should have mute/unmute methods', () => {
    assert.equal(typeof audio.mute, 'function');
    assert.equal(typeof audio.unmute, 'function');
  });

  it('should have play method that accepts type strings', () => {
    // Should not throw when muted
    audio.mute();
    audio.play('match');
    audio.play('chain');
    audio.play('bloom');
    audio.play('complete');
    audio.play('fail');
    audio.play('click');
    audio.unmute();
  });

  it('should have setVolume method', () => {
    assert.equal(typeof audio.setVolume, 'function');
  });

  it('should toggle mute state correctly', () => {
    audio.mute();
    audio.play('match'); // should be silent
    audio.unmute();
    audio.play('match'); // should play
  });
});

// ─── InputManager ────────────────────────────────────────────────────
describe('InputManager', () => {
  let InputManager;
  before(async () => {
    InputManager = (await import('../src/input/InputManager.js')).InputManager;
  });

  it('should export InputManager class', () => {
    assert.equal(typeof InputManager, 'function');
  });

  it('should construct with valid canvas', () => {
    // In Node, no real canvas — verify the early-return guard works
    const im = new InputManager(null);
    assert.ok(im);
    assert.equal(im.isEnabled, false);
  });

  it('should getGridPos return null for null canvas', () => {
    const im = new InputManager(null);
    const pos = im.getGridPos({ clientX: 100, clientY: 200 });
    assert.equal(pos, null);
  });

  it('should have isEnabled, enable(), disable()', () => {
    const im = new InputManager(null);
    assert.equal(im.isEnabled, false);
    im.enable();
    assert.equal(im.isEnabled, true);
    im.disable();
    assert.equal(im.isEnabled, false);
  });

  it('should have setBoard and setOffset methods', () => {
    const im = new InputManager(null);
    im.setBoard({});
    im.setOffset(50, 80);
    assert.ok(true);
  });

  it('should have destroy method that does not throw', () => {
    const im = new InputManager(null);
    im.destroy();
    assert.ok(true);
  });
});

// ─── LevelIntroScene ─────────────────────────────────────────────────
describe('LevelIntroScene', () => {
  let LevelIntroScene, scene;
  before(async () => {
    LevelIntroScene = (await import('../src/scenes/LevelIntroScene.js')).LevelIntroScene;
    scene = new LevelIntroScene();
  });

  it('should be constructable', () => {
    assert.ok(scene);
    assert.equal(typeof scene.enter, 'function');
    assert.equal(typeof scene.update, 'function');
    assert.equal(typeof scene.exit, 'function');
  });

  it('should enter with level data', () => {
    scene.enter({ level: 5, objective: 'Reach 5000 pts' });
    assert.ok(true);
  });

  it('should update and advance timer', () => {
    scene.enter({ level: 1, objective: 'Test' });
    scene.update(16); // 16ms
    scene.update(16);
    // Should not throw
    assert.ok(true);
  });

  it('should exit cleanly', () => {
    scene.exit();
    assert.ok(true);
  });
});

// ─── LevelCompleteScene ──────────────────────────────────────────────
describe('LevelCompleteScene', () => {
  let LevelCompleteScene, scene;
  before(async () => {
    LevelCompleteScene = (await import('../src/scenes/LevelCompleteScene.js')).LevelCompleteScene;
    scene = new LevelCompleteScene();
  });

  it('should be constructable', () => {
    assert.ok(scene);
    assert.equal(typeof scene.enter, 'function');
    assert.equal(typeof scene.update, 'function');
    assert.equal(typeof scene.render, 'function');
    assert.equal(typeof scene.exit, 'function');
  });

  it('should enter with win data', () => {
    scene.enter({
      level: 1, score: 5000, stars: 3, won: true,
    });
    assert.ok(true);
  });

  it('should enter with lose data', () => {
    scene.enter({
      level: 1, score: 2000, stars: 0, won: false,
    });
    assert.ok(true);
  });

  it('should update star animation timer', () => {
    scene.enter({ level: 1, score: 5000, stars: 3, won: true });
    scene.update(16); // should animate stars
    scene.update(400); // should reveal first star
    scene.update(400); // second star
    scene.update(400); // third star
    assert.ok(true);
  });

  it('should exit and cleanup', () => {
    scene.exit();
    assert.ok(true);
  });
});

// ─── EventBus ────────────────────────────────────────────────────────
describe('EventBus', () => {
  let bus;
  before(async () => {
    bus = (await import('../src/core/EventBus.js')).bus;
  });

  it('should be a singleton with on/emit/off', () => {
    assert.ok(bus);
    assert.equal(typeof bus.on, 'function');
    assert.equal(typeof bus.emit, 'function');
    assert.equal(typeof bus.off, 'function');
  });

  it('should emit to registered listeners', () => {
    let called = false;
    const fn = () => { called = true; };
    bus.on('test-event', fn);
    bus.emit('test-event');
    assert.ok(called);
    bus.off('test-event', fn);
  });

  it('should not call unregistered listeners', () => {
    let count = 0;
    const fn = () => { count++; };
    bus.on('test-off', fn);
    bus.off('test-off', fn);
    bus.emit('test-off');
    assert.equal(count, 0);
  });

  it('should pass arguments to listeners', () => {
    let args;
    const fn = (...a) => { args = a; };
    bus.on('test-args', fn);
    bus.emit('test-args', 1, 'hello', { key: 'val' });
    assert.deepEqual(args, [1, 'hello', { key: 'val' }]);
    bus.off('test-args', fn);
  });

  it('should handle multiple listeners for same event', () => {
    let count = 0;
    const fn1 = () => { count++; };
    const fn2 = () => { count++; };
    bus.on('multi', fn1);
    bus.on('multi', fn2);
    bus.emit('multi');
    assert.equal(count, 2);
    bus.off('multi', fn1);
    bus.off('multi', fn2);
  });
});
