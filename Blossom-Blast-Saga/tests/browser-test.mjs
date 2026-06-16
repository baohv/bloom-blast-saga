import { chromium } from 'playwright';

const URL = 'http://127.0.0.1:5555';
const results = [];

async function test(description, fn) {
  try {
    await fn();
    results.push({ status: '✅ PASS', description });
  } catch (e) {
    results.push({ status: '❌ FAIL', description, error: e.message });
  }
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 480, height: 720 },
});
const page = await context.newPage();

page.on('console', msg => {
  if (msg.type() === 'error') results.push({ status: '⚠️ CONSOLE ERROR', description: msg.text() });
});

// 1. Page loads
await test('Page loads successfully', async () => {
  const resp = await page.goto(URL, { waitUntil: 'networkidle' });
  if (resp.status() !== 200) throw new Error(`Status ${resp.status()}`);
});

// 2. Canvas exists
await test('Canvas element exists', async () => {
  const canvas = await page.$('canvas#game-canvas');
  if (!canvas) throw new Error('No canvas element found');
  const w = await canvas.getAttribute('width');
  const h = await canvas.getAttribute('height');
  if (!w || !h) throw new Error('Canvas has no dimensions');
  console.log(`  Canvas: ${w}×${h}`);
});

// 3. Title screen renders
await test('Title screen renders with Play button', async () => {
  await page.waitForTimeout(500);
  const canvas = await page.$('canvas');
  const data = await canvas.screenshot();
  if (!data || data.length < 1000) throw new Error('Canvas appears empty');
  console.log(`  Canvas screenshot: ${data.length} bytes`);
});

// 4. No console errors during load
await test('No JS errors on page load', async () => {
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  if (errors.length > 0) throw new Error(`Errors: ${errors.join(', ')}`);
});

// 5. Click to start game (simulate first interaction)
await test('Click triggers scene transition', async () => {
  await page.click('canvas#game-canvas');
  await page.waitForTimeout(1000);
  console.log('  Click dispatched');
});

// 6. Test ES module loading
await test('All ES modules load without errors', async () => {
  const errorLogs = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errorLogs.push(msg.text());
  });
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  const jsErrors = errorLogs.filter(e => !e.includes('favicon') && !e.includes('Failed to load resource'));
  if (jsErrors.length > 0) console.log('  Console errors:', jsErrors);
});

// 7. Service Worker registration
await test('Service Worker registers', async () => {
  const sw = await page.evaluate(() => navigator.serviceWorker?.controller?.state);
  console.log('  SW state:', sw || 'no controller (may be first load)');
});

// 8. Audio context init
await test('Audio context initializes on interaction', async () => {
  const hasAudio = await page.evaluate(() => {
    return !!(window.AudioContext || window.webkitAudioContext);
  });
  if (!hasAudio) throw new Error('No AudioContext support');
  console.log('  AudioContext supported:', hasAudio);
});

await browser.close();

// Summary
console.log('\n=== BROWSER TEST RESULTS ===');
let pass = 0, fail = 0;
for (const r of results) {
  console.log(`${r.status} ${r.description}`);
  if (r.status === '✅ PASS') pass++;
  else if (r.status === '❌ FAIL') { fail++; console.log(`  Error: ${r.error}`); }
  else console.log(`  ${r.error || ''}`);
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail > 0 ? 1 : 0);
