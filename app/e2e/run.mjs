// Device-matrix end-to-end test for the web build.
//   npx expo export --platform web && npm run test:e2e
// Needs Playwright: `npm i -D playwright && npx playwright install chromium` (not a dependency of the app).
// Every device profile runs in Chromium at that device's viewport, pixel ratio and touch settings.
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');

const DIST = new URL('../dist/', import.meta.url).pathname;
const OUT = new URL('./out/', import.meta.url).pathname;
const ONLY = process.env.DEVICES?.split(',');
const DEVICES = [
  'iPhone SE', 'iPhone SE (3rd gen)', 'iPhone 13 Mini', 'iPhone 15', 'iPhone 15 Pro Max',
  'Galaxy S9+', 'Moto G4', 'Galaxy S8', 'Galaxy S24', 'Pixel 7', 'Galaxy A55',
  'Galaxy Z Fold cover', 'Galaxy Tab S9', 'iPad Mini',
].filter(d => !ONLY || ONLY.includes(d));
const custom = { 'Galaxy Z Fold cover': { viewport: { width: 344, height: 882 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } };

const L = {
  en: { start: 'Get started', cont: 'Continue', accept: 'I understand', notNow: 'Not now', add: '+ Add medication', save: 'Save',
    log: 'Log dose', logged: /Logged at/, least: /Least recently used/, effect: 'Nausea', trial: 'Start free trial', tabLog: 'Log',
    tabCalc: 'Calculator', tabProg: 'Progress', tabSet: 'Settings', pro: 'Vialog Pro', everyN: 'Every N days', vial: 'Track vial / pen inventory',
    left: n => `${n} doses left`, hist: /Semaglutide · 0.5 mg/, preset: 'Semaglutide', youPro: /You're Pro/ },
  es: { start: 'Empezar', cont: 'Continuar', accept: 'Entendido', notNow: 'Ahora no', add: '+ Agregar medicamento', save: 'Guardar',
    log: 'Registrar dosis', logged: /Registrada a las/, least: /Menos usada recientemente/, effect: 'Náusea', trial: 'Empezar prueba gratis', tabLog: 'Registro',
    tabCalc: 'Calculadora', tabProg: 'Progreso', tabSet: 'Ajustes', pro: 'Vialog Pro', everyN: 'Cada N días', vial: 'Controlar inventario del vial / pluma',
    left: n => `${n} dosis restantes`, hist: /Semaglutida · 0.5 mg/, preset: 'Semaglutida', youPro: /Eres Pro/ },
};

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json', '.ttf': 'font/ttf' };
const server = createServer(async (req, res) => {
  let p = join(DIST, decodeURIComponent(req.url.split('?')[0]));
  if (!existsSync(p) || p.endsWith('/')) p = join(DIST, 'index.html');
  res.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' });
  res.end(await readFile(p));
}).listen(0);
const BASE = `http://localhost:${server.address().port}/`;

// Elements that stick out of the screen, and text cut off inside its box.
const audit = () => {
  const W = innerWidth, out = [], clip = [];
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || +cs.opacity === 0) continue;
    const label = (el.innerText || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 40);
    if (r.right > W + 1 || r.left < -1) out.push(label);
    if (el.tagName === 'INPUT' && el.value && el.scrollWidth > el.clientWidth + 2) clip.push('input: ' + el.value);
    const leaf = el.children.length === 0 && el.innerText?.trim();
    if (leaf && el.tagName !== 'INPUT' && el.tagName !== 'TEXTAREA' && el.scrollWidth > el.clientWidth + 2) clip.push(label);
  }
  return { offscreen: [...new Set(out)].slice(0, 6), clipped: [...new Set(clip)].slice(0, 6), docOverflow: document.documentElement.scrollWidth > W + 1 };
};
// The element must be fully inside the visible viewport (no scrolling needed).
const inView = async (loc, page) => {
  const b = await loc.boundingBox(); const v = page.viewportSize();
  return !!b && b.y >= 0 && b.y + b.height <= v.height + 1 && b.x >= 0 && b.x + b.width <= v.width + 1;
};

const results = [];
const browser = await chromium.launch();
for (const name of DEVICES) {
  const { defaultBrowserType, ...desc } = devices[name] || custom[name];
  for (const lang of ['en', 'es']) {
    const t = L[lang]; const dir = join(OUT, name.replace(/\W+/g, '_')); await mkdir(dir, { recursive: true });
    const res = { device: name, lang, viewport: `${desc.viewport.width}x${desc.viewport.height}`, failures: [], layout: {} };
    const fail = m => res.failures.push(m);
    const check = (cond, m) => { if (!cond) fail(m); };
    const ctx = await browser.newContext({ ...desc, deviceScaleFactor: 1, locale: lang === 'es' ? 'es-MX' : 'en-US' });
    const page = await ctx.newPage();
    const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
    page.on('dialog', d => d.accept());
    const tap = async (loc, label) => { try { await loc.first().scrollIntoViewIfNeeded({ timeout: 3000 }); await loc.first().click({ timeout: 3000 }); } catch { fail(`could not tap: ${label}`); } };
    const shot = async (n) => {
      await page.waitForTimeout(700); res.layout[n] = await page.evaluate(audit);
      await page.screenshot({ path: join(dir, `${lang}-${n}.png`) });
    };
    try {
      // ---------- full user flow on a fresh install ----------
      await page.goto(BASE); await page.waitForTimeout(1200);
      if (lang === 'es') await tap(page.getByText('Español', { exact: true }), 'Español chip');
      await shot('onboarding-1');
      for (let i = 0; i < 4; i++) {
        const btn = page.getByText(i === 0 ? t.start : t.cont, { exact: true });
        check(await inView(btn, page), `onboarding step ${i + 1}: button not visible without scrolling`);
        await tap(btn, `onboarding ${i + 1}`); await page.waitForTimeout(250);
        if (i < 3) await shot(`onboarding-${i + 2}`);
      }
      check(await inView(page.getByText(t.accept, { exact: true }), page), 'disclaimer: accept button not visible');
      await shot('disclaimer');
      await tap(page.getByText(t.accept, { exact: true }), 'accept'); await page.waitForTimeout(800);
      check(await page.getByText(t.pro).count() > 0, 'paywall not shown after onboarding');
      check(await inView(page.getByText(t.notNow), page), 'paywall: close button not visible');
      check(await inView(page.getByText(t.trial, { exact: true }), page), 'paywall: purchase button not visible without scrolling');
      await shot('paywall');
      await tap(page.getByText(t.notNow), 'close paywall'); await page.waitForTimeout(600);
      await shot('today-empty');

      // add first medication
      await tap(page.getByText(t.add), 'add medication'); await page.waitForTimeout(600);
      check(await inView(page.getByText(t.save, { exact: true }), page), 'medication form: Save not visible');
      await shot('medication-form');
      await tap(page.getByText(t.preset, { exact: true }), 'preset chip');
      await page.getByPlaceholder('0', { exact: true }).fill('0.5');
      await tap(page.getByText(t.save, { exact: true }), 'save medication'); await page.waitForTimeout(600);

      // log a dose with site, side effect, hunger
      await tap(page.getByText(t.log, { exact: true }), 'log dose'); await page.waitForTimeout(600);
      check(await inView(page.getByText(t.save, { exact: true }), page), 'dose form: Save not visible');
      await shot('dose-form');
      await tap(page.getByText(t.least), 'least recent site');
      await tap(page.getByText(t.effect, { exact: true }), 'side effect');
      await tap(page.getByText('3', { exact: true }), 'hunger 3');
      await tap(page.getByText(t.save, { exact: true }), 'save dose'); await page.waitForTimeout(600);
      check(await page.getByText(t.logged).count() === 1, 'dose not shown as logged on Today');
      await shot('today-logged');

      // free limit -> paywall -> simulated purchase
      await tap(page.getByText(t.add), 'add 2nd medication'); await page.waitForTimeout(700);
      check(await page.getByText(t.pro).count() > 0, 'free limit did not open paywall');
      await tap(page.getByText(t.trial), 'start trial'); await page.waitForTimeout(700);

      // second medication: every 2 days with vial inventory (Pro)
      await tap(page.getByText(t.add), 'add 2nd medication (pro)'); await page.waitForTimeout(600);
      await page.getByPlaceholder(lang === 'es' ? 'p. ej. Semaglutida, Tirzepatida, B12…' : 'e.g. Semaglutide, Tirzepatide, B12…').fill('Test B');
      await page.getByPlaceholder('0', { exact: true }).fill('2');
      await tap(page.getByText(t.everyN, { exact: true }), 'every N');
      const vialSwitch = page.getByRole('switch').nth(1);
      await vialSwitch.scrollIntoViewIfNeeded(); await vialSwitch.click(); await page.waitForTimeout(300);
      const vialInput = page.locator('input').filter({ hasNot: page.locator('[placeholder]') });
      await page.getByText(/Total in vial|Total en el vial/).scrollIntoViewIfNeeded();
      const inputs = page.locator('input[inputmode="decimal"]');
      await inputs.nth(1).fill('10'); // total in vial
      await tap(page.getByText(t.save, { exact: true }), 'save med B'); await page.waitForTimeout(600);
      await tap(page.getByText(t.log, { exact: true }).last(), 'log med B');
      await page.waitForTimeout(500);
      await tap(page.getByText(t.save, { exact: true }), 'save dose B'); await page.waitForTimeout(600);
      check(await page.getByText(new RegExp(t.left(4))).count() === 1, 'vial did not decrease to 4 doses left');

      // history + delete restores vial
      await tap(page.getByText(t.tabLog, { exact: true }), 'Log tab'); await page.waitForTimeout(500);
      check(await page.getByText(t.hist).count() === 1, 'history missing first dose');
      await shot('history');
      const entry = page.getByText(/Test B · 2 mg/);
      const b = await entry.boundingBox();
      if (b) { await page.mouse.move(b.x + 5, b.y + 5); await page.mouse.down(); await page.waitForTimeout(700); await page.mouse.up(); await page.waitForTimeout(500); }
      check(await page.getByText(/Test B · 2 mg/).count() === 0, 'long-press delete did not remove entry');
      await tap(page.getByText(lang === 'es' ? 'Hoy' : 'Today', { exact: true }), 'Today tab'); await page.waitForTimeout(400);
      check(await page.getByText(new RegExp(t.left(5))).count() === 1, 'deleting a dose did not restore the vial');

      // calculator
      await tap(page.getByText(t.tabCalc, { exact: true }), 'Calc tab'); await page.waitForTimeout(400);
      await page.getByPlaceholder('10', { exact: true }).fill('5');
      await page.getByPlaceholder('2', { exact: true }).fill('2');
      await page.locator('input').nth(2).fill('0.25'); await page.waitForTimeout(300);
      check(await page.getByText('10', { exact: true }).count() >= 1, 'calculator result wrong (expected 10 units)');
      await shot('calculator');

      // progress: add weight
      await tap(page.getByText(t.tabProg, { exact: true }), 'Progress tab'); await page.waitForTimeout(400);
      await page.locator('input').first().fill('80'); await tap(page.getByText('+', { exact: true }), 'add weight');
      await shot('progress');

      // settings: shows Pro
      await tap(page.getByText(t.tabSet, { exact: true }), 'Settings tab'); await page.waitForTimeout(400);
      check(await page.getByText(t.youPro).count() === 1, 'settings does not show Pro after purchase');
      await shot('settings');

      // persistence
      await page.reload(); await page.waitForTimeout(1500);
      await tap(page.getByText(lang === 'es' ? 'Hoy' : 'Today', { exact: true }), 'Today tab after reload');
      check(await page.getByText(t.logged).count() >= 1, 'data not persisted after reload');

      // ---------- populated screens (sample data) ----------
      for (const [n, qs] of [['demo-today', ''], ['demo-log', '&tab=log'], ['demo-progress', '&tab=progress'], ['demo-dose', '&modal=dose'], ['demo-paywall', '&modal=paywall']]) {
        await page.goto(`${BASE}?demo=1&pro=1&lang=${lang}${qs}`); await page.waitForTimeout(1300);
        await page.reload(); await page.waitForTimeout(1300);
        await shot(n);
      }
      // tab bar: all tabs on screen
      const tabs = await page.getByRole('tab').all();
      for (const tb of tabs) if (!(await inView(tb, page))) fail('tab bar item off screen');
    } catch (e) { fail('crash: ' + e.message.split('\n')[0]); }
    for (const [n, a] of Object.entries(res.layout)) {
      if (a.docOverflow) fail(`${n}: page wider than screen`);
      if (a.offscreen.length) fail(`${n}: off-screen: ${a.offscreen.join(' | ')}`);
      if (a.clipped.length) fail(`${n}: clipped text: ${a.clipped.join(' | ')}`);
    }
    if (errors.length) fail('console errors: ' + [...new Set(errors)].slice(0, 3).join(' | '));
    results.push(res); await ctx.close();
    console.log(`${res.failures.length ? '✗' : '✓'} ${name.padEnd(20)} ${lang} ${res.viewport.padEnd(9)} ${res.failures.length ? res.failures.join('\n      ') : ''}`);
  }
}
await browser.close(); server.close();
await writeFile(join(OUT, 'report.json'), JSON.stringify(results, null, 2));
const bad = results.filter(r => r.failures.length).length;
console.log(`\n${results.length - bad}/${results.length} device×language runs passed. Screenshots: e2e/out/`);
process.exit(bad ? 1 : 0);
