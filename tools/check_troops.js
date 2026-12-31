#!/usr/bin/env node
/* Check the Train Troops part of the SvS Points Planner in a real browser against data/troops.json.
   Usage: node tools/check_troops.js [number of random players, default 40] [file to write the plans to]
   Every plan is added up again here: speedups, resources and owned troops may not be overspent, the points must match,
   and no more than 100 points of further troops may fit. The examples are worked out by hand.
   Exit code 0 = passed, 1 = problems found. */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.js': 'application/javascript' };
const LANGS = { en: 'English', ko: 'Korean', zh: 'Chinese', ja: 'Japanese', es: 'Spanish', pt: 'Portuguese', tr: 'Turkish', ar: 'Arabic', id: 'Indonesian', de: 'German', fr: 'French', it: 'Italian', ru: 'Russian' };
const RUNS = Number(process.argv[2]) || 40;
const problems = [];
const plans = [];
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/troops.json'), 'utf8'));
const svs = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/events.json'), 'utf8')).events.svsprep;
const KINDS = ['infantry', 'lancer', 'marksman'];
const RES = ['meat', 'wood', 'coal', 'iron'];
const SEATS = [0, 10, 15, 50, 75];
const EXTRA = [0, 0, 0, 200, 300];
const NONE = { speed: 0, cap: '', nowOn: false, nowSeat: 0, nowMob: false, nowAdv: false, seat: 0, mob: false, adv: false };

const server = http.createServer((req, res) => {
  const file = path.join(ROOT, path.normalize(decodeURIComponent(req.url.split('?')[0])).replace(/\/$/, '/index.html'));
  if (!file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  res.end(fs.readFileSync(file));
});

const topOf = camp => (/FC|^30/.test(camp.level) ? (camp.t11 ? 11 : 10) : data.camp.filter(l => l <= Number(camp.level)).length);
function speedOf(b) {
  const now = b.nowOn ? SEATS[b.nowSeat] + (b.nowMob ? 30 : 0) + (b.nowAdv ? 20 : 0) : 0;
  return Math.max(0, b.speed - now) + SEATS[b.seat] + (b.mob ? 30 : 0) + (b.adv ? 20 : 0);
}
/* One job for n troops, on its own: seconds, resources, points */
function bill(player, kind, from, to, n) {
  const camp = player.camps[kind];
  const cut = to === 11 ? 1 - camp.helios * 0.05 : 1;
  const low = from ? data.cost[kind][from - 1] : [0, 0, 0, 0];
  return {
    seconds: (data.seconds[to - 1] - (from ? data.seconds[from - 1] : 0)) * n / (1 + speedOf(player.bonus) / 100),
    res: data.cost[kind][to - 1].map((c, i) => Math.ceil(c * n * cut - 1e-6) - low[i] * n),
    points: (data.points[to - 1] - (from ? data.points[from - 1] : 0)) * n
  };
}

function check(name, player, mode, result) {
  const left = { seconds: player.have.min * 60, res: RES.map(r => player.have[r]) };
  const own = Object.fromEntries(KINDS.map(k => [k, { ...(player.camps[k] || {}).own }]));
  const maxTop = Math.max(...Object.values(player.camps).map(topOf));
  let points = 0;
  result.lines.forEach(line => {
    const [kind, from, to, n] = line.split('|').map((v, i) => (i ? Number(v) : v));
    const top = topOf(player.camps[kind]);
    if (from ? mode === 2 || to !== top : mode === 1 || to !== top || top !== maxTop) problems.push(`${name}: ${line} should not be in this plan`);
    const b = bill(player, kind, from, to, n);
    left.seconds -= b.seconds;
    b.res.forEach((v, i) => { left.res[i] -= v; });
    points += b.points;
    if (from) { own[kind][from] = (own[kind][from] || 0) - n; if (own[kind][from] < 0) problems.push(`${name}: ${line} promotes more than there are`); }
  });
  if (left.seconds < -1e-3 || left.res.some(v => v < 0)) problems.push(`${name}: spends too much: ${JSON.stringify(left)}`);
  points = Math.floor(points * (100 + 2 * player.valeria) / 100);
  /* Every camp of step 3 is in the list, or the reason it isn't. One day of speedups or 1M of a resource must really give less there. */
  const each = (kind, from, to, k) => { const b = bill(player, kind, from, to, 1e6); return Math.floor(b.points * (k === 'min' ? 86400 / b.seconds : 1e6 / b.res[RES.indexOf(k)]) * (100 + 2 * player.valeria) / 100 + 1e-6); };
  const used = new Set(result.lines.map(l => l.split('|')[0]));
  const out = result.lines.length ? Object.keys(player.camps).filter(k => !used.has(k)) : [];
  if (result.skip.map(s => s.split('|')[0]).join() !== KINDS.filter(k => out.includes(k)).join()) problems.push(`${name}: explains ${result.skip}, but ${out} is left out`);
  result.skip.forEach(s => {
    const [kind, k, x, y] = s.split('|');
    const top = topOf(player.camps[kind]);
    const hasOwn = Object.entries(own[kind]).some(([t, n]) => t < top && n > 0);
    if ((k === 'own') !== (mode === 1 && !hasOwn)) problems.push(`${name}: ${s} is the wrong reason`);
    if ((k === 'tier') !== (mode !== 1 && top < maxTop && (mode === 2 || !hasOwn))) problems.push(`${name}: ${s} is the wrong reason`);
    if (!x) return;
    const mine = Array.from({ length: top }, (_, from) => from).filter(from => (from ? mode !== 2 && own[kind][from] > 0 : mode !== 1 && top === maxTop)).map(from => each(kind, from, top, k));
    const theirs = result.lines.map(l => { const [a, from, to] = l.split('|'); return each(a, Number(from), Number(to), k); });
    if (Math.abs(Math.max(...mine) - x) > 1 || Math.abs(Math.min(...theirs) - y) > 1 || Number(x) >= Number(y)) problems.push(`${name}: ${s}, should be ${Math.max(...mine)} and ${Math.min(...theirs)}`);
  });
  if (points !== result.points) problems.push(`${name}: shows ${result.points} points, should be ${points}`);
  /* A minute of slack: the page counts whole minutes of speedups */
  Object.keys(player.camps).forEach(kind => {
    const top = topOf(player.camps[kind]);
    for (let from = 0; from < top; from += 1) {
      if (from ? mode === 2 || !(own[kind][from] > 0) : mode === 1 || top !== maxTop) continue;
      const n = Math.ceil(100 / bill(player, kind, from, top, 1).points); // a plan drops lines of a troop or two
      if (from && own[kind][from] < n) continue;
      const b = bill(player, kind, from, top, n);
      if (b.seconds + 60 <= left.seconds && b.res.every((v, i) => v + 1 <= left.res[i])) problems.push(`${name}: ${n} more ${kind} T${from}-T${top} still fit`);
    }
  });
}

const read = page => page.evaluate(() => {
  const number = (sel, key) => { const el = document.querySelector(sel); return el ? el.dataset[key] : null; };
  return {
    points: Number(document.getElementById('pl-points').dataset.points),
    lines: [...document.querySelectorAll('[data-tr-line]')].map(li => li.dataset.trLine),
    skip: [...document.querySelectorAll('[data-tr-skip]')].map(el => el.dataset.trSkip),
    stop: [...document.querySelectorAll('[data-tr-stop]')].map(el => el.dataset.trStop).join(' '),
    days: Number(number('[data-tr-days]', 'trDays')), idle: Number(number('[data-tr-idle]', 'trIdle')),
    text: document.getElementById('planner').innerText.replace(/[\u2066-\u2069]/g, '')
  };
});

async function enter(page, player) {
  await page.click('#planner .pl-steps [data-pl-go="1"]');
  await page.click('[data-pl-way="manual"]');
  await page.evaluate(({ have, bonus, valeria }) => {
    const set = (sel, value) => {
      const el = document.querySelector(sel);
      if (el.type === 'checkbox') el.checked = value; else el.value = value;
      ['input', 'change'].forEach(type => el.dispatchEvent(new Event(type, { bubbles: true })));
    };
    const general = Math.floor(have.min / 3);
    [['train', have.min - general], ['general', general]].forEach(([k, n]) => { set(`[data-pl-unit="${k}"]`, 'm'); set(`[data-pl-have="${k}"]`, n); });
    ['meat', 'wood', 'coal', 'iron'].forEach(k => { set(`[data-pl-unit="${k}"]`, 'K'); set(`[data-pl-have="${k}"]`, have[k] / 1000); });
    Object.keys(bonus).forEach(k => set(`[data-tr-bonus="${k}"]`, bonus[k]));
    set('[data-pl-bonus="valeria"]', valeria);
  }, player);
  await page.click('#planner .pl-steps [data-pl-go="2"]');
  await page.evaluate(camps => {
    const set = (sel, value) => {
      const el = document.querySelector(sel);
      if (!el) return;
      if (el.type === 'checkbox') el.checked = value; else el.value = value;
      ['input', 'change'].forEach(type => el.dispatchEvent(new Event(type, { bubbles: true })));
    };
    ['infantry', 'lancer', 'marksman'].forEach(kind => {
      const camp = camps[kind];
      set(`[data-tr-level="${kind}"]`, camp ? camp.level : '');
      if (!camp) return;
      set(`[data-tr-t11="${kind}"]`, camp.t11);
      set(`[data-tr-helios="${kind}"]`, camp.helios);
      for (let t = 1; t < 11; t += 1) set(`[data-tr-own="${kind}|${t}"]`, camp.own[t] || '');
    });
  }, player.camps);
  await page.click('#planner .pl-steps [data-pl-go="3"]');
}

function randomPlayer(random) {
  const pick = (a, b) => a + Math.floor(random() * (b - a + 1));
  const camps = {};
  KINDS.forEach(kind => {
    if (random() < 0.2) return;
    const level = random() < 0.3 ? String(pick(1, 29)) : random() < 0.5 ? 'FC10' : '30';
    const t11 = !/^\d$|^[12]\d$/.test(level) && random() < 0.5;
    const camp = { level, t11, helios: t11 ? pick(0, 10) : 0, own: {} };
    for (let t = 1; t < topOf(camp); t += 1) if (random() < 0.4) camp.own[t] = pick(1, 10 ** pick(1, 5));
    camps[kind] = camp;
  });
  const size = 10 ** (random() * 3);
  const bonus = { speed: pick(0, 30000) / 100, cap: random() < 0.6 ? pick(50, 3000) : '', nowOn: random() < 0.4, nowSeat: pick(0, 4), nowMob: random() < 0.5, nowAdv: random() < 0.5, seat: pick(0, 4), mob: random() < 0.5, adv: random() < 0.5 };
  return { camps, bonus, valeria: pick(0, 10), have: { min: pick(0, 800 * size), meat: pick(0, 3e6 * size), wood: pick(0, 3e6 * size), coal: pick(0, 6e5 * size), iron: pick(0, 15e4 * size) } };
}

async function main() {
  svs.scoring.filter(s => /^t1[01]$/.test(s.action)).forEach(s => {
    if (s.points !== data.points[s.action.slice(1) - 1] || s.stages.join() !== '4') problems.push(`${s.action}: data/events.json and data/troops.json differ`);
  });
  await new Promise(done => server.listen(0, done));
  const base = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch();
  const open = async () => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await context.route(url => !url.href.startsWith(base), route => route.abort());
    const page = await context.newPage();
    page.on('pageerror', error => problems.push(error.message));
    await page.goto(`${base}?tab=resources`);
    await page.waitForFunction(() => document.querySelector('#calc-mode option'));
    await page.evaluate(() => { if (!document.getElementById('lang-modal').classList.contains('hidden')) document.getElementById('lang-close-btn').click(); });
    await page.click('#pl-open');
    await page.waitForSelector('#planner .pl-choice');
    return page;
  };
  const page = await open();
  await page.click('[data-pl-goal="1"]');
  await page.click('[data-pl-way="manual"]');
  if (!await page.isVisible('#pl-train')) problems.push('Train Troops does not lead to What you have');

  const plenty = { min: 1e6, meat: 1e10, wood: 1e10, coal: 1e10, iron: 1e10 };
  const one = (camp, bonus, have, valeria = 0) => ({ camps: { infantry: { t11: false, helios: 0, own: {}, ...camp } }, bonus: { ...NONE, ...bonus }, have: { ...plenty, ...have }, valeria });
  const expect = async (name, player, mode, lines, points, more = {}) => {
    await enter(page, player);
    await page.click(`[data-tr-mode="${mode}"]`);
    const r = await read(page);
    if (r.lines.join() !== lines || r.points !== points) problems.push(`${name}: got ${r.lines.join()} and ${r.points} points, not ${lines} and ${points}`);
    Object.entries(more).forEach(([k, v]) => { if (k === 'text' ? !r.text.includes(v) : r[k] !== v) problems.push(`${name}: ${k} is ${k === 'text' ? r.text : r[k]}, not ${v}`); });
  };
  /* 1,000 T10 at 100% speed take 76,000 s = 1,266.7 minutes; on the other days those 1,267 minutes give 38,010 */
  await expect('train T10', one({ level: '30' }, { speed: 100 }, { min: 1267 }), 2, 'infantry|0|10|1000', 60000, { days: 38010, stop: 'min' });
  /* Exactly the resources of 1,000 T10, then one iron short */
  const exact = { meat: 2788000, wood: 2091000, coal: 488000, iron: 102000 };
  await expect('exact cost', one({ level: '30' }, { speed: 100 }, exact), 2, 'infantry|0|10|1000', 60000);
  await expect('one iron short', one({ level: '30' }, { speed: 100 }, { ...exact, iron: 101999 }), 2, 'infantry|0|10|999', 59940, { stop: 'iron' });
  /* WoSTools: 7,239 T9 in one batch at capacity 1,000; 21 s and 15 points each. 8,686 with the Minister's 200 */
  await expect('promote T9', one({ level: 'FC10', own: { 9: 8000 } }, { speed: 100, cap: 1000 }), 1, 'infantry|9|10|8000', 120000, { text: 'Batches: 2 (up to 7,239 each)', stop: 'troops' });
  await expect('Minister', one({ level: 'FC10', own: { 9: 8000 } }, { speed: 100, cap: 1000, seat: 3 }), 1, 'infantry|9|10|8000', 120000, { text: 'Batches: 1 (up to 8,686 each)' });
  /* Helios 10 halves T11: 1,000 cost 3,485,000 meat; from T10 it is 697,000 */
  await expect('T11 at half price', one({ level: 'FC10', t11: true, helios: 10 }, {}, { meat: 3485000 }), 2, 'infantry|0|11|1000', 75000);
  await expect('T10 to T11', one({ level: 'FC10', t11: true, helios: 10, own: { 10: 5000 } }, {}, { meat: 697000 }), 1, 'infantry|10|11|1000', 15000);
  /* 150% read as Minister with Mobilize running is 70%; with Advanced Training on top it is 90% */
  await expect('running buffs', one({ level: '30' }, { speed: 150, nowOn: true, nowSeat: 3, nowMob: true, adv: true }, { min: 8000 }), 2, 'infantry|0|10|6000', 360000, { text: '+90%' });
  /* No speed at all: T9 in 131 s give 20.6 points a minute, less than the 30 of the other days */
  await expect('slow camp', one({ level: '29' }, {}, { min: 1310 }), 2, 'infantry|0|9|600', 27000, { days: 39300, text: 'worth more on Day 1, Day 2, Day 5' });
  await expect('Valeria', one({ level: '30' }, { speed: 100 }, { min: 1267 }, 10), 2, 'infantry|0|10|1000', 72000, { days: 45612 });
  /* No speedups: one batch of 1,000 that finishes by itself, 42 h 14 m */
  await expect('no speedups', one({ level: '30' }, { cap: 1000 }, { min: 0 }), 2, '', 0, { idle: 60000, text: '1d 18h 14m' });
  /* Seen in the game: 1,491 T11 Marksmen at 289.70% take 19:07:48 (1,147.8 minutes) and 520,359 iron */
  const seen = have => ({ camps: { marksman: { level: 'FC9', t11: true, helios: 0, own: {} } }, bonus: { ...NONE, speed: 289.7, cap: 1491 }, have: { ...plenty, ...have }, valeria: 0 });
  await expect('the game\'s batch', seen({ min: 1148, iron: 520359 }), 2, 'marksman|0|11|1491', 111825, { text: 'Batches: 1' });
  await expect('the game\'s batch by itself', seen({ min: 0 }), 2, '', 0, { idle: 111825, text: '19h 8m' });
  /* Three equal camps share the work */
  const camp = { level: 'FC10', t11: false, helios: 0, own: {} };
  await enter(page, { camps: { infantry: camp, lancer: camp, marksman: camp }, bonus: { ...NONE, speed: 52 }, have: { ...plenty, min: 5000 }, valeria: 0 });
  await page.click('[data-tr-mode="0"]');
  const shared = (await read(page)).lines.map(l => Number(l.split('|')[3]));
  if (shared.length !== 3 || Math.max(...shared) - Math.min(...shared) > 3 || shared.reduce((a, b) => a + b) !== 3000) problems.push(`three camps: ${shared}`);

  /* What was typed is still there after a reload, and the building plan still opens */
  await enter(page, one({ level: 'FC10', t11: true, helios: 4, own: { 10: 1234, 3: 77 } }, { speed: 100, cap: 900, seat: 3, mob: true }));
  await page.reload();
  await page.waitForFunction(() => document.querySelector('#calc-mode option'));
  await page.click('#pl-open');
  await page.click('[data-pl-goal="1"]');
  await page.click('.pl-steps [data-pl-go="2"]');
  const kept = await page.evaluate(() => ['[data-tr-level="infantry"]', '[data-tr-helios="infantry"]', '[data-tr-own="infantry|10"]', '[data-tr-own="infantry|3"]'].map(s => document.querySelector(s).value).join(' ') + document.querySelector('#tr-t11-infantry').checked);
  if (kept !== 'FC10 4 1234 77true') problems.push(`after a reload: ${kept}`);

  /* A camp without T11 is skipped for new troops whenever T11 is unlocked in another camp, even when resources are tight. */
  const high = { level: 'FC9', t11: true, helios: 0, own: {} };
  for (const level of ['FC8', 'FC10']) {
    await enter(page, { camps: { infantry: high, lancer: { ...high, level, t11: false }, marksman: high }, bonus: { ...NONE, speed: 100, cap: 1000 }, have: { min: 126000, meat: 6.88e8, wood: 6.75e8, coal: 1.36e8, iron: 3.3e7 }, valeria: 9 });
    await page.click('[data-tr-mode="0"]');
    const r = await read(page);
    if (r.skip.join() !== 'lancer|tier' || !r.text.includes('trains T10') || !r.text.includes('highest unlocked tier (T11)') || r.lines.some(l => !l.includes('|0|11|'))) problems.push(`left-out camp: ${r.skip} ${r.lines}`);
  }

  /* "No troops to promote" hides the boxes, ignores what was typed, survives a reload, and gives the numbers back */
  const own = { level: 'FC10', own: { 9: 8000 } };
  await enter(page, one(own, { speed: 100 }, { min: 1267 }));
  await page.click('[data-tr-mode="1"]');
  await page.click('.pl-steps [data-pl-go="2"]');
  await page.click('#tr-none');
  if (await page.$('[data-tr-own]')) problems.push('no troops to promote: the boxes are still there');
  await page.reload();
  await page.waitForFunction(() => document.querySelector('#calc-mode option'));
  await page.click('#pl-open');
  await page.click('[data-pl-goal="1"]');
  await page.click('.pl-steps [data-pl-go="3"]');
  const none = await read(page);
  if (none.lines.join() !== 'infantry|0|10|1000' || none.points !== 60000 || await page.$('[data-tr-mode="1"]')) problems.push(`no troops to promote: ${none.lines.join()}, ${none.points} points`);
  await page.click('.pl-steps [data-pl-go="2"]');
  await page.click('#tr-none');
  if (await page.inputValue('[data-tr-own="infantry|9"]') !== '8000') problems.push('no troops to promote: the typed number is lost');
  await page.click('.pl-steps [data-pl-go="3"]');
  await page.click('[data-tr-mode="1"]');
  if ((await read(page)).lines.join() !== 'infantry|9|10|7240') problems.push(`promoting again: ${(await read(page)).lines.join()}`);

  let seed = 2931;
  const random = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
  for (let n = 0; n < RUNS; n += 1) {
    const player = randomPlayer(random);
    await enter(page, player);
    for (const mode of [0, 1, 2]) {
      if (!Object.keys(player.camps).length) continue;
      await page.click(`[data-tr-mode="${mode}"]`);
      const result = await read(page);
      check(`player ${n + 1} mode ${mode} ${JSON.stringify(player)}`, player, mode, result);
      plans.push({ player, mode, points: result.points });
    }
  }
  if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(plans));

  /* Wording and layout in every language, on a phone and a small phone */
  const all = { level: 'FC10', t11: true, helios: 10, own: { 10: 12000, 9: 45000, 8: 3000, 4: 100 } };
  const full = { camps: { infantry: all, lancer: all, marksman: { ...all, t11: false } }, bonus: { speed: 185.5, cap: 2100, nowOn: true, nowSeat: 4, nowMob: true, nowAdv: true, seat: 4, mob: true, adv: true }, valeria: 10, have: { min: 90000, meat: 9.3e8, wood: 9.3e8, coal: 2e8, iron: 7e7 } };
  full.camps.lancer = { ...all, level: '30', t11: false, own: {} }; // left out of the plan, so its reason is on screen too
  await enter(page, full);
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    for (const lang of Object.keys(LANGS)) {
      await page.evaluate(n => {
        document.getElementById('btn-lang-picker').click();
        [...document.querySelectorAll('.lang-option-card')].find(c => c.querySelector('.lang-sub').textContent === n).click();
      }, LANGS[lang]);
      for (const view of ['0', '1', '2', '3', 'm1', 'm2', 'm0', 'none', '3']) {
        if (view === 'none') { await page.click('.pl-steps [data-pl-go="2"]'); await page.click('#tr-none'); }
        else await page.click(view[0] === 'm' ? `[data-tr-mode="${view[1]}"]` : `.pl-steps [data-pl-go="${view}"]`);
        if (view === '1') await page.click('.pl-where summary');
        const bad = await page.evaluate(() => {
          const box = document.getElementById('planner');
          const hit = box.innerText.match(/undefined|\[object|NaN|Infinity|\{[a-z]\}/);
          const wide = [...box.querySelectorAll('*')].find(el => el.getBoundingClientRect().right > innerWidth + 1 || el.getBoundingClientRect().left < -1);
          const cut = [...box.querySelectorAll('button, label, .pl-level')].find(el => el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline');
          return [document.documentElement.lang, hit && `shows "${hit[0]}"`, wide && `${wide.className || wide.tagName} leaves the screen`, cut && `"${cut.innerText}" does not fit`].filter(Boolean);
        });
        if (bad[0] !== lang || bad.length > 1) problems.push(`${lang} ${width}px view ${view}: ${bad.join(', ')}`);
      }
      await page.click('.pl-steps [data-pl-go="2"]');
      await page.click('#tr-none');
    }
  }
  await browser.close();
  server.close();
  [...new Set(problems)].slice(0, 25).forEach(p => console.log('PROBLEM:', p));
  console.log(`${RUNS} random players, ${plans.length} plans added up again, ${Object.keys(LANGS).length} languages: ${problems.length} problems`);
  process.exit(problems.length ? 1 : 0);
}

main().catch(error => { console.error(error); process.exit(1); });
