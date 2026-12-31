#!/usr/bin/env node
/* Plays every combination of the team show (see "The team assembles" in index.html) at three widths without drawing it,
   then checks on the real page when it comes and goes.
   Usage: node tools/check_team.js            (needs Playwright)
   Exit code 0 = passed, 1 = problems found. */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.json': 'application/json', '.js': 'application/javascript', '.png': 'image/png', '.webp': 'image/webp' };
const problems = [];
const expect = (ok, what) => { if (!ok) problems.push(what); };

const server = http.createServer((req, res) => {
  const file = path.join(ROOT, path.normalize(decodeURIComponent(req.url.split('?')[0])).replace(/\/$/, '/index.html'));
  if (!file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
  let data = fs.readFileSync(file);
  /* A way in for this check, because the page keeps its script to itself */
  if (file.endsWith('mascots.js')) data = data.toString().replace('  let show = null;', '  let show = null; window.inside = code => eval(code);');
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  res.end(data);
});

async function open(browser, { width = 390, saved = {}, address = '/', ...options } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 780 }, ...options });
  await context.addInitScript(all => {
    if (localStorage.getItem('check')) return;
    localStorage.setItem('check', '1');
    Object.entries(all).forEach(([k, v]) => localStorage.setItem(k, v));
  }, { wos_resource_event_stacker_lang_v1: 'en', ...saved });
  const page = await context.newPage();
  page.on('pageerror', error => problems.push(`${width}px ${address}: ${error.message}`));
  await page.goto(`http://localhost:${server.address().port}${address}`);
  await page.waitForSelector('.mascot', { state: 'attached' });
  return page;
}
const comes = (page, timeout) => page.waitForSelector('.team-stage', { state: 'attached', timeout }).then(() => true, () => false);

async function everyShow(browser, width) {
  const page = await open(browser, { width });
  const found = await page.evaluate(() => {
    const bad = [];
    const met = new Set();
    window.inside('showBackdrop = () => {}; showForeground = () => {}; showPuff = () => {}; poseMascot = () => {}; showScenery = S => { S.flakes = []; };');
    const all = window.inside('MASCOTS');
    const parts = window.inside('SHOW_PARTS');
    let seed = 1;
    for (const gather of parts.gather) for (const moment of parts.moment) for (const lineup of parts.lineup) for (const leave of parts.leave) {
      seed += 1;
      const name = `${gather}, ${moment}, ${lineup}, ${leave}, seed ${seed}`;
      if (!window.inside('startShow')({ seed, gather, moment, lineup, leave, leader: all[seed % all.length].id })) { bad.push(`${name}: did not start`); continue; }
      const S = window.inside('show');
      cancelAnimationFrame(S.frame);
      S.plan.team.forEach(m => met.add(m.id));
      if (new Set(S.plan.team).size !== S.plan.team.length) bad.push(`${name}: someone came twice`);
      const last = new Map();
      let posed = false;
      while (window.inside('showStep')(S, 1 / 30)) {
        S.cast.forEach(a => {
          const was = last.get(a);
          if (![a.x, a.y, a.z, a.turn].every(Number.isFinite)) bad.push(`${name}: ${a.who.id} is nowhere`);
          if (was && a.seen > 0.5 && was[2] > 0.5 && Math.hypot(a.x - was[0], a.y - was[1]) > 45) bad.push(`${name}: ${a.who.id} jumped at ${S.t.toFixed(1)} s`);
          last.set(a, [a.x, a.y, a.seen]);
        });
        if (S.call && !posed && S.t > S.call + 0.6) {
          posed = true;
          S.cast.forEach(a => {
            if (a.seen < 1 || a.moves.length || (!a.on && Math.abs(a.x - a.home[0]) > 1)) bad.push(`${name}: ${a.who.id} is not in place`);
            if (Math.abs(a.x) + 39 > S.wide / 2 + 8) bad.push(`${name}: ${a.who.id} is cut off`);
          });
        }
        if (S.ending) S.cast.filter(a => a.seen > 0.5 && Math.abs(a.x) < S.wide / 2 + 20 && a.y < 200).forEach(a => bad.push(`${name}: ${a.who.id} was still there at the end`));
      }
      if (!posed) bad.push(`${name}: no pose`);
      if (S.t > 25) bad.push(`${name}: took ${S.t.toFixed(1)} s`);
      window.inside('endShow')();
    }
    all.filter(m => !met.has(m.id)).forEach(m => bad.push(`${m.id} never came`));
    return [...new Set(bad)];
  });
  problems.push(...found.map(what => `${width}px, ${what}`));
  await page.context().close();
}

async function onThePage(browser) {
  const day = await (async () => { const p = await open(browser); const d = await p.evaluate(() => window.inside('today()')); await p.context().close(); return d; })();
  const luck = lucky => ({ wos_assemble_v1: JSON.stringify({ day, lucky }) });
  await Promise.all([
    (async () => {
      const page = await open(browser, { saved: luck(true) });
      expect(await comes(page, 9000), 'a lucky visitor did not see it');
      await page.waitForSelector('.team-stage', { state: 'detached', timeout: 40000 });
      expect(await page.waitForSelector('.mascot:not(.hidden)', { timeout: 6000 }).then(() => true, () => false), 'the mascot did not come back to the page');
      await page.reload();
      expect(!await comes(page, 6000), 'it came twice on one day');
    })(),
    (async () => {
      const page = await open(browser, { saved: luck(false) });
      expect(!await comes(page, 6000), 'it came without luck');
      const taps = async () => { for (let i = 0; i < 5; i += 1) await page.click('.masthead .eyebrow'); };
      await taps();
      expect(await comes(page, 1500), 'five taps did not call it');
      await page.waitForTimeout(1000);
      await page.click('.team-close');
      expect(await page.waitForSelector('.team-stage', { state: 'detached', timeout: 2000 }).then(() => true, () => false), 'the ✕ did not end it');
      await page.waitForSelector('.mascot:not(.hidden)');
      await page.click('#btn-guests');
      await page.click('#guest-mascot');
      await page.waitForTimeout(2500);
      await taps();
      expect(!await comes(page, 1200), 'it came although the mascots were sent home');
    })(),
    (async () => {
      const page = await open(browser, { saved: luck(true), reducedMotion: 'reduce', address: '/?assemble' });
      expect(!await comes(page, 6000), 'it came although the visitor asked for less motion');
    })(),
    (async () => {
      const page = await open(browser, { saved: luck(false), address: '/?assemble' });
      expect(await comes(page, 6000), '?assemble did not show it');
    })()
  ]);
}

(async () => {
  await new Promise(done => server.listen(0, done));
  const browser = await chromium.launch();
  await Promise.all([320, 390, 1280].map(width => everyShow(browser, width)).concat(onThePage(browser)));
  await browser.close();
  server.close();
  console.log(problems.length ? problems.join('\n') : 'The team show passed.');
  process.exit(problems.length ? 1 : 0);
})().catch(error => { console.error(error); process.exit(1); });
