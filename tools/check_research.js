#!/usr/bin/env node
/* Check the Do Research part of the SvS Points Planner in a real browser against data/research.json.
   Usage: node tools/check_research.js [number of random players, default 45]
   Every plan is played again here, level by level: what a level needs must be there, nothing may be overspent, the points must match,
   and no further level may fit. The examples are worked out by hand.
   Exit code 0 = passed, 1 = problems found. */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp' };
const LANGS = { en: 'English', ko: 'Korean', zh: 'Chinese', ja: 'Japanese', es: 'Spanish', pt: 'Portuguese', tr: 'Turkish', ar: 'Arabic', id: 'Indonesian', de: 'German', fr: 'French', it: 'Italian', ru: 'Russian' };
const RUNS = Number(process.argv[2]) || 45;
const problems = [];
let played = 0;
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/research.json'), 'utf8'));
const node = Object.fromEntries(data.nodes.map(n => [n.id, n]));
const expert = Object.fromEntries(data.experts.map(e => [e.id, e]));
const RES = ['meat', 'wood', 'coal', 'iron', 'steel', 'fcs'];
const SEATS = [0, 10, 15];
const NONE = { speed: 0, nowOn: false, nowVp: 0, nowAdv: false, vp: 0, adv: false };

const server = http.createServer((req, res) => {
  const file = path.join(ROOT, path.normalize(decodeURIComponent(req.url.split('?')[0])).replace(/\/$/, '/index.html'));
  if (!file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  res.end(fs.readFileSync(file));
});

function speedOf(b) {
  const now = b.nowOn ? SEATS[b.nowVp] + (b.nowAdv ? 10 : 0) : 0;
  return Math.max(0, b.speed - now) + SEATS[b.vp] + (b.adv ? 10 : 0);
}
const minutes = (seconds, player) => Math.ceil(seconds / 60 / (1 + speedOf(player.bonus) / 100) - 1e-6);
const gateOf = (n, player) => (n.slot ? player.gate.wa : player.gate.rc) || 0;

/* One research level: what it costs, or why it can't be done */
function research(id, i, at, left, player) {
  const [res, seconds, , gate, needs] = node[id].levels[i];
  const lacks = needs.find(([b, lv]) => (at[b] || 0) < lv);
  if (lacks) return { no: `needs ${lacks}` };
  if (gate > gateOf(node[id], player)) return { no: `needs building ${gate}` };
  const cost = { min: minutes(seconds, player), ...Object.fromEntries(res.map((n, k) => [RES[k], n])) };
  const short = Object.keys(cost).find(k => cost[k] > left[k]);
  return short ? { no: `short of ${short}` } : { cost };
}
const bondOf = x => Math.floor((x.level - 1) / 10) + (x.level % 10 === 0 && x.advanced ? 1 : 0);
/* An expert as the plan starts: skills opened by the relationship are at least 1 and never above what it allows */
function stand(id, x) {
  const bond = bondOf(x);
  return { bond, skills: expert[id].skills.map((s, i) => { const cap = s.levels.filter(l => l[2] <= bond).length; return Math.min(cap, Math.max(cap ? 1 : 0, x.skills[i] || 0)); }) };
}
function skill(id, part, i, now, left, player) {
  const e = expert[id];
  if (part === 'r') {
    if (player.experts[id].level < 10 * (i + 1)) return { no: 'expert level too low' };
    return e.sigils[i] > left.sigils[id] ? { no: 'short of sigils' } : { sigil: e.sigils[i], book: 0, xp: 0 };
  }
  const [book, xp, bond, total] = e.skills[part].levels[i];
  if (bond > now[id].bond) return { no: 'relationship too low' };
  if (now[id].skills.reduce((a, b) => a + b, 0) < total) return { no: 'total skill level too low' };
  return book > left.book || xp > left.xp ? { no: 'short of books or learning' } : { sigil: 0, book, xp };
}

const withValeria = (n, player) => Math.floor(n * (100 + 2 * player.valeria) / 100);

function check(name, player, r, mode) {
  played += 1;
  const fail = text => problems.push(`${name}: ${text}`);
  const { have } = player;
  const parse = list => list.map(line => { const [id, from, to] = line.split(';'); return { id, from: +from, to: +to }; });
  if (player.kind !== 'ex') {
    const left = { ...have };
    const at = { ...player.at };
    const play = list => parse(list).forEach(({ id, from, to }) => {
      if ((at[id] || 0) !== from) fail(`${id} starts at ${from}, not ${at[id] || 0}`);
      for (let i = from; i < to; i += 1) {
        const step = research(id, i, at, left, player);
        if (step.no) { fail(`${id} ${i + 1}: ${step.no}`); return; }
        Object.keys(step.cost).forEach(k => { left[k] -= step.cost[k]; });
        at[id] = i + 1;
      }
    });
    const more = (kind, only) => data.nodes.filter(n => !!n.slot === (kind === 'wa') && (!only || only.includes(n.id))).forEach(n => {
      if ((at[n.id] || 0) < n.levels.length && research(n.id, at[n.id] || 0, at, left, player).cost) fail(`${n.id} ${(at[n.id] || 0) + 1} still fits`);
    });
    play(r.lines);
    more(player.kind, mode ? player.picks : null);
    if (r.rest) { play(r.rest); more('rc'); }
    /* The start tip: the shards of one more research and all speedups left */
    if (r.start) {
      const [id] = r.startOf;
      const row = node[id].levels[at[id] || 0];
      const points = withValeria((row[0][5] || 0) * 1000 + left.min * 30, player);
      if (points !== r.start) fail(`start tip says ${r.start}, should be ${points}`);
      if (row[0].some((n, k) => n > left[RES[k]])) fail(`start tip: ${id} can't be paid`);
    }
    const points = withValeria((have.fcs - left.fcs) * 1000 + (have.min - left.min) * 30, player);
    if (points !== r.points) fail(`shows ${r.points} points, should be ${points}`);
    return;
  }
  const left = { book: have.book, xp: have.xp + 60 * have.min, sigils: Object.fromEntries(Object.entries(player.experts).map(([id, x]) => [id, x.sigils])) };
  const now = Object.fromEntries(Object.entries(player.experts).map(([id, x]) => [id, stand(id, x)]));
  let sigils = 0;
  const touched = new Set();
  parse(r.lines).forEach(({ id, from, to }) => {
    const [e, part] = id.split('|');
    touched.add(e);
    const is = part === 'r' ? now[e].bond : now[e].skills[part];
    if (is !== from) fail(`${id} starts at ${from}, not ${is}`);
    for (let i = from; i < to; i += 1) {
      const step = skill(e, part, i, now, left, player);
      if (step.no) { fail(`${id} ${i + 1}: ${step.no}`); return; }
      left.book -= step.book;
      left.xp -= step.xp;
      left.sigils[e] -= step.sigil;
      sigils += step.sigil;
      if (part !== 'r') now[e].skills[part] = i + 1;
      else {
        now[e].bond = i + 1;
        expert[e].skills.forEach((s, k) => { if (s.levels[0][2] <= i + 1) now[e].skills[k] = Math.max(1, now[e].skills[k]); });
      }
    }
  });
  const used = Math.ceil(Math.max(0, 60 * have.min - left.xp) / 60);
  const points = withValeria(sigils * 6000 + (have.book - left.book) * 60 + used * 30, player);
  if (points !== r.points) fail(`shows ${r.points} points, should be ${points}`);
  Object.keys(player.experts).forEach(e => {
    ['r', 0, 1, 2, 3].forEach(part => {
      const i = part === 'r' ? now[e].bond : now[e].skills[part];
      const list = part === 'r' ? expert[e].sigils : expert[e].skills[part].levels;
      if (i < list.length && !skill(e, part, i, now, left, player).no) fail(`${e}|${part} ${i + 1} still fits`);
    });
    /* No expert may vanish without a word */
    if (!touched.has(e) && !r.why.some(w => w.startsWith(`${e}|`)) && !r.text.includes(`${expert[e].name}: `)) fail(`${e} is left out without a reason`);
  });
}

const read = page => page.evaluate(() => {
  const list = [...document.querySelectorAll('#planner .pl-list')].map(ol => [...ol.querySelectorAll('[data-rs-line]')].map(li => li.dataset.rsLine));
  const start = document.querySelector('[data-rs-start]');
  const head = [...document.querySelectorAll('#planner .pl-body > h3')].map(h => h.textContent);
  const also = document.getElementById('rs-also');
  const first = head.includes('Do this, in this order');
  return {
    points: Number(document.getElementById('pl-points').dataset.points),
    lines: first ? list[0] : [], rest: also && also.checked ? list[first ? 1 : 0] || [] : null,
    start: start ? Number(start.dataset.rsStart) : 0, startOf: start ? start.dataset.rsStartId.split('|') : [],
    why: [...document.querySelectorAll('[data-rs-short], [data-rs-lock]')].map(el => el.dataset.rsShort || el.dataset.rsLock),
    text: document.getElementById('planner').innerText.replace(/[\u2066-\u2069]/g, '')
  };
});

const set = (page, list) => page.evaluate(items => items.forEach(([sel, value]) => {
  const el = document.querySelector(sel);
  if (!el) throw new Error(`${sel} is missing`);
  if (el.type === 'checkbox') el.checked = value; else el.value = value;
  if (el.tagName === 'SELECT' && el.value !== String(value)) throw new Error(`${sel} has no ${value}`);
  ['input', 'change'].forEach(type => el.dispatchEvent(new Event(type, { bubbles: true })));
}), list);
const go = (page, step) => page.click(`#planner .pl-steps [data-pl-go="${step}"]`);

async function enter(page, player) {
  await go(page, 0);
  await page.click('[data-pl-goal="2"]');
  await page.click(`[data-rs-kind="${player.kind}"]`);
  await page.click('[data-pl-way="manual"]');
  const { have, kind } = player;
  const general = Math.floor(have.min / 3);
  const time = kind === 'ex' ? 'learn' : 'research';
  const items = [[`[data-pl-unit="${time}"]`, 'm'], [`[data-pl-have="${time}"]`, have.min - general], ['[data-pl-unit="general"]', 'm'], ['[data-pl-have="general"]', general]];
  if (kind === 'ex') items.push(['[data-pl-have="book"]', have.book], ['[data-pl-have="xp"]', have.xp]);
  else {
    RES.slice(0, 5).forEach(k => items.push([`[data-pl-unit="${k}"]`, 'K'], [`[data-pl-have="${k}"]`, have[k] / 1000]));
    if (kind === 'wa') items.push(['[data-pl-have="fcs"]', have.fcs]);
    Object.keys(player.bonus).forEach(k => items.push([`[data-rs-bonus="${k}"]`, player.bonus[k]]));
  }
  await set(page, [...items, ['[data-pl-bonus="valeria"]', player.valeria]]);
  /* The levels go in the way the page keeps them; `clicks` below checks the menus themselves */
  await page.evaluate(p => {
    const saved = JSON.parse(localStorage.getItem('wos_svs_planner_v1'));
    Object.assign(saved.research, { gate: p.gate, at: p.at, experts: p.experts, first: p.first || '', also: !!p.also, picks: { wa: [], rc: [], ex: [], [p.kind]: p.picks || [] } });
    localStorage.setItem('wos_svs_planner_v1', JSON.stringify(saved));
  }, player);
  await page.reload();
  await page.waitForFunction(() => document.querySelector('#calc-mode option'));
  await page.click('#pl-open');
  await page.click('[data-pl-goal="2"]');
  await go(page, 3);
}

function randomPlayer(random, n) {
  const pick = (a, b) => a + Math.floor(random() * (b - a + 1));
  const kind = ['wa', 'rc', 'ex'][n % 3];
  const gate = { wa: pick(1, 10), rc: pick(1, 30) };
  const at = {};
  /* Research done so far, one possible level at a time */
  const rich = { min: Infinity, ...Object.fromEntries(RES.map(k => [k, Infinity])) };
  const grow = (list, rounds) => {
    for (let k = 0; k < rounds; k += 1) {
      const { id, levels } = list[pick(0, list.length - 1)];
      if ((at[id] || 0) < levels.length && research(id, at[id] || 0, at, rich, { gate, bonus: NONE }).cost) at[id] = (at[id] || 0) + 1;
    }
  };
  if (kind === 'wa') grow(data.nodes.filter(x => x.slot), pick(0, 500));
  grow(data.nodes.filter(x => x.study), kind === 'ex' ? 0 : pick(0, 5000));
  const experts = {};
  if (kind === 'ex') {
    data.experts.forEach(e => {
      if (random() < 0.5 && Object.keys(experts).length) return;
      const level = random() < 0.5 ? 10 * pick(1, 10) : pick(1, 100);
      const x = { level, advanced: level % 10 === 0 && random() < 0.3, sigils: pick(0, 60), skills: [] };
      const now = { [e.id]: stand(e.id, x) };
      const much = { book: Infinity, xp: Infinity, sigils: {} };
      for (let k = 0; k < pick(0, 60); k += 1) { const s = pick(0, 3); const i = now[e.id].skills[s]; if (i && i < e.skills[s].levels.length && !skill(e.id, s, i, now, much, {}).no) now[e.id].skills[s] += 1; }
      experts[e.id] = { ...x, skills: now[e.id].skills };
    });
  }
  const size = 10 ** (random() * 3 - (kind === 'rc' ? 1 : 0));
  const bonus = { speed: pick(0, 15000) / 100, nowOn: random() < 0.4, nowVp: pick(0, 2), nowAdv: random() < 0.5, vp: pick(0, 2), adv: random() < 0.5 };
  const have = { min: pick(0, 3000 * size), meat: pick(0, 3e6 * size), wood: pick(0, 3e6 * size), coal: pick(0, 6e5 * size), iron: pick(0, 15e4 * size), steel: pick(0, 5e4 * size), fcs: kind === 'wa' ? pick(0, 60 * size) : 0, book: pick(0, 500 * size), xp: random() < 0.5 ? 0 : pick(0, 60000 * size) };
  const open = data.nodes.filter(x => !!x.slot === (kind === 'wa')).filter(x => (at[x.id] || 0) < x.levels.length);
  const picks = kind === 'wa' ? open.filter(() => random() < 0.2).map(x => x.id) : [];
  return { kind, gate, at, experts, bonus: kind === 'ex' ? NONE : bonus, valeria: pick(0, 10), have, picks, first: ['', 'infantry', 'lancer', 'marksman'][pick(0, 3)], also: kind === 'wa' && random() < 0.5 };
}

async function main() {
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

  /* ----- The way through: kind first, menus that keep each other right ----- */
  const clicks = async () => {
    const page = await open();
    await page.click('[data-pl-goal="2"]');
    if (!await page.isVisible('[data-rs-kind="wa"]') || !await page.isDisabled('.pl-foot .btn-green')) problems.push('Do Research does not ask for the kind first');
    await page.click('[data-rs-kind="wa"]');
    await page.click('[data-pl-way="manual"]');
    if (!await page.isVisible('#pl-fcs') || await page.$('#pl-fc')) problems.push('War Academy: wrong boxes');
    await go(page, 2);
    if (await page.$('[data-rs-level]')) problems.push('War Academy: levels are shown before the building level');
    await set(page, [['[data-rs-gate="wa"]', 9]]);
    const value = id => page.inputValue(`#rs-${id}`);
    /* Helios needs attack, defense and legion 12, and those need the rest */
    await page.click('[data-rs-helios="marksman-helios"]');
    const helios = [await value('marksman-helios'), await value('marksman-attack'), await value('marksman-legion'), await value('infantry-helios')].join();
    if (helios !== '1,12,12,0') problems.push(`Helios button: ${helios}`);
    await set(page, [['#rs-marksman-attack', 11]]);
    if (await value('marksman-helios') !== '0' || await value('marksman-legion') === '0') problems.push('Lower attack does not take Helios back');
    await page.click('[data-rs-helios="marksman-helios"]');
    /* Helios opens at FC 5, so a lower War Academy takes it back */
    await set(page, [['[data-rs-gate="wa"]', 4]]);
    if (await value('marksman-helios') !== '0' || !await page.isDisabled('#rs-marksman-helios')) problems.push('Helios stays with a War Academy below FC 5');
    await set(page, [['[data-rs-gate="wa"]', 9]]);
    await page.click('[data-rs-helios="marksman-helios"]');
    await page.reload();
    await page.waitForFunction(() => document.querySelector('#calc-mode option'));
    await page.click('#pl-open');
    await page.click('[data-pl-goal="2"]');
    await go(page, 2);
    if (await value('marksman-helios') !== '1') problems.push('Levels are gone after a reload');
    /* Research Center: "everything up to tier" fills no more than the building allows */
    await go(page, 0);
    await page.click('[data-rs-kind="rc"]');
    if (await page.$('#pl-fcs')) problems.push('Research Center: asks for shards');
    await go(page, 2);
    await set(page, [['[data-rs-gate="rc"]', 30], ['#rs-fill-battle', 3]]);
    const wrong = await page.evaluate(() => JSON.parse(localStorage.getItem('wos_svs_planner_v1')).research.at);
    data.nodes.filter(n => n.group === 'battle').forEach(n => { if (n.tier <= 3 && wrong[n.id] !== n.levels.length) problems.push(`Up to tier III: ${n.id} is at ${wrong[n.id]}`); });
    /* Experts: at level 40 the next relationship may wait; its fourth skill opens with it */
    await go(page, 0);
    await page.click('[data-rs-kind="ex"]');
    if (await page.$('#rs-speed') || !await page.isVisible('#pl-book')) problems.push('Experts: wrong boxes');
    await go(page, 2);
    await set(page, [['#rs-x-agnes', 40]]);
    if (!await page.isDisabled('#rs-s-agnes-3') || !await page.isVisible('#rs-sig-agnes')) problems.push('Expert 40: skill 4 is open or sigils are missing');
    await set(page, [['#rs-adv-agnes', true]]);
    if (await page.isDisabled('#rs-s-agnes-3') || await page.$('#rs-sig-agnes')) problems.push('Expert 40, advanced: skill 4 is shut or sigils are asked');
    /* Auto Mode asks only for the Speedup tab here, and the boxes no screenshot fills are there */
    await go(page, 1);
    await page.click('[data-pl-way="auto"]');
    if (await page.locator('.sh-screens li').count() !== 1 || !await page.isVisible('#pl-book') || await page.$('#pl-learn')) problems.push('Experts, Auto Mode: wrong screens or boxes');
    await page.context().close();
  };

  /* ----- Examples by hand ----- */
  const all = { min: 1e7, meat: 1e10, wood: 1e10, coal: 1e10, iron: 1e10, steel: 1e10, fcs: 1e5, book: 1e6, xp: 0 };
  const full = Object.fromEntries(data.nodes.map(n => [n.id, n.levels.length]));
  const type = (t, slots) => Object.fromEntries(Object.entries(slots).map(([s, lv]) => [`${t}-${s}`, lv]));
  const examples = async () => {
    const page = await open();
    const expect = async (name, player, lines, points, more = []) => {
      const p = { valeria: 0, at: {}, gate: {}, experts: {}, ...player, bonus: { ...NONE, ...player.bonus }, have: { ...all, ...player.have } };
      await enter(page, p);
      if (p.picks) await page.click('[data-rs-mode="1"]');
      const r = await read(page);
      check(name, p, r, p.picks ? 1 : 0);
      if (r.lines.join(' ') !== lines || r.points !== points) problems.push(`${name}: got ${r.lines.join(' ')} and ${r.points} points, not ${lines} and ${points}`);
      more.forEach(text => { if (!r.text.includes(text)) problems.push(`${name}: "${text}" is missing in ${r.text.slice(0, 3000)}`); });
      return r;
    };
    /* All done except Helios Training. Level 1 takes 180,000 s: 3,000 minutes, 1,500 at 100% speed. 102 shards. */
    const at = { ...full, 'infantry-training': 0 };
    const one = { min: 1500, fcs: 102, steel: 30000, meat: 2500000, wood: 2500000, coal: 500000, iron: 120000 };
    await expect('Helios Training 1', { kind: 'wa', gate: { wa: 9 }, at, bonus: { speed: 100 }, have: one }, 'infantry-training;0;1', 102 * 1000 + 1500 * 30);
    await expect('with Valeria 10', { kind: 'wa', gate: { wa: 9 }, at, bonus: { speed: 100 }, have: one, valeria: 10 }, 'infantry-training;0;1', 176400);
    /* One minute short: it can still be started */
    await expect('one minute short', { kind: 'wa', gate: { wa: 9 }, at, bonus: { speed: 100 }, have: { ...one, min: 1499 } }, '', 0, [`about ${(102000 + 1499 * 30).toLocaleString('en-US')} points`]);
    /* No speedups at all: starting it still spends the shards */
    await expect('no speedups', { kind: 'wa', gate: { wa: 9 }, at, have: { ...one, min: 0 } }, '', 0, ['about 102,000 points']);
    await expect('one shard short', { kind: 'wa', gate: { wa: 9 }, at, bonus: { speed: 100 }, have: { ...one, fcs: 101 } }, '', 0);
    /* 125% read with Vice President (10) and Research Advancement (10) running is 105%; both again for the plan make 125% */
    await expect('running buffs', { kind: 'wa', gate: { wa: 9 }, at, bonus: { speed: 125, nowOn: true, nowVp: 1, nowAdv: true, vp: 1, adv: true }, have: { ...one, min: 1334 } }, 'infantry-training;0;1', 102000 + 1334 * 30);
    /* All three Flame Squads first; level 1 takes 8 hours and 0, 16 and 16 shards */
    await expect('order', { kind: 'wa', gate: { wa: 1 }, have: { fcs: 32, min: 1440 } }, 'infantry-squad;0;1 lancer-squad;0;1 marksman-squad;0;1', 32000 + 1440 * 30);
    await expect('all done', { kind: 'wa', gate: { wa: 10 }, at: full }, '', 0);
    /* Leftover speedups go to the Research Center, whose first research takes 35 s: one minute */
    await enter(page, { kind: 'wa', valeria: 0, gate: { wa: 10, rc: 30 }, at: { ...full, 'weapons-prep-6': 0 }, experts: {}, bonus: NONE, have: { ...all, fcs: 0 }, also: true });
    const rest = await read(page);
    if (!rest.rest || !rest.rest[0] || !rest.rest[0].startsWith('weapons-prep-6;0;')) problems.push(`leftovers: ${rest.rest}`);
    /* Agnes 10 to Acquaintance 1: sigils only */
    const e = expert.agnes;
    await expect('sigils', { kind: 'ex', experts: { agnes: { level: 10, advanced: false, sigils: e.sigils[0], skills: [] } }, have: { min: 0, book: 0 } }, 'agnes|r;0;1', e.sigils[0] * 6000, ['Stranger']);
    await expect('one sigil short', { kind: 'ex', experts: { agnes: { level: 10, advanced: false, sigils: e.sigils[0] - 1, skills: [] } }, have: { min: 0, book: 0 } }, '', 0);
    /* Cyrille's first skill, level 2: 70 books and 3,600 XP, one hour */
    await expect('one skill level', { kind: 'ex', experts: { cyrille: { level: 5, advanced: false, sigils: 0, skills: [1] } }, have: { min: 60, book: 100 } }, 'cyrille|0;1;2', 70 * 60 + 60 * 30);
    /* The same with 1,800 XP in hand: half an hour less */
    await expect('XP in hand', { kind: 'ex', experts: { cyrille: { level: 5, advanced: false, sigils: 0, skills: [1] } }, have: { min: 30, book: 100, xp: 1800 } }, 'cyrille|0;1;2', 70 * 60 + 30 * 30);
    await page.context().close();
  };

  /* ----- Random players ----- */
  let seed = 2931;
  const random = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
  const players = Array.from({ length: RUNS }, (_, n) => randomPlayer(random, n));
  let slowest = 0;
  const lane = async (from, step) => {
    const page = await open();
    for (let n = from; n < RUNS; n += step) {
      const player = players[n];
      await enter(page, player);
      const name = `player ${n + 1} ${player.kind}`;
      check(name, player, await read(page), 0);
      slowest = Math.max(slowest, await page.evaluate(() => { const t = performance.now(); document.querySelector('[data-rs-mode="0"]').click(); return performance.now() - t; }));
      await page.click('[data-rs-mode="1"]');
      if (player.picks.length) check(`${name}, chosen ${player.picks}`, player, await read(page), 1);
    }
    await page.context().close();
  };

  /* ----- Wording and layout in every language, on a phone and a small phone ----- */
  const layout = async width => {
    const page = await open();
    const bonus = { speed: 185.5, nowOn: true, nowVp: 2, nowAdv: true, vp: 2, adv: true };
    const some = { ...type('infantry', { squad: 5, health: 12, lethality: 12, attack: 12, defense: 12, legion: 12, helios: 1, training: 4 }), ...type('lancer', { squad: 3, health: 2 }) };
    const rc = Object.fromEntries(data.nodes.filter(n => n.study && n.tier < 5).map(n => [n.id, n.levels.length]));
    const experts = Object.fromEntries(data.experts.map((e, i) => [e.id, { level: 10 * (i % 10 + 1), advanced: i % 3 === 0, sigils: i % 2 ? 60 : 2, skills: [3, 2] }]));
    const have = { min: 90000, meat: 9.3e8, wood: 9.3e8, coal: 2e8, iron: 7e7, steel: 3e7, fcs: 900, book: 3000, xp: 0 };
    await enter(page, { kind: 'ex', valeria: 10, gate: { wa: 9, rc: 30 }, at: { ...rc, ...some }, experts, bonus, have, also: true });
    for (const kind of ['rc', 'wa']) await enter(page, { kind, valeria: 10, gate: { wa: 9, rc: 30 }, at: { ...rc, ...some }, experts, bonus, have, also: true });
    await page.setViewportSize({ width, height: 844 });
    for (const lang of Object.keys(LANGS)) {
      await page.evaluate(n => {
        document.getElementById('btn-lang-picker').click();
        [...document.querySelectorAll('.lang-option-card')].find(c => c.querySelector('.lang-sub').textContent === n).click();
      }, LANGS[lang]);
      for (const kind of ['wa', 'rc', 'ex']) {
        await go(page, 0);
        for (const view of ['0', 'kind', '2', '3', 'm1', 'm0']) {
          if (view === 'kind') await page.click(`[data-rs-kind="${kind}"]`);
          else await page.click(view[0] === 'm' ? `[data-rs-mode="${view[1]}"]` : `.pl-steps [data-pl-go="${view}"]`);
          await page.evaluate(() => document.querySelectorAll('#planner details').forEach(d => { d.open = true; }));
          const bad = await page.evaluate(() => {
            const box = document.getElementById('planner');
            const hit = box.innerText.match(/undefined|\[object|NaN|Infinity|\{[a-z]\}/);
            const wide = [...box.querySelectorAll('*')].find(el => el.getBoundingClientRect().right > innerWidth + 1 || el.getBoundingClientRect().left < -1);
            const cut = [...box.querySelectorAll('button, label, summary, .pl-level')].find(el => el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline');
            const gone = [...box.querySelectorAll('img')].find(i => i.complete && !i.naturalWidth);
            return [document.documentElement.lang, hit && `shows "${hit[0]}"`, wide && `${wide.className || wide.tagName} leaves the screen`, cut && `"${cut.innerText}" does not fit`, gone && `${gone.src} is missing`].filter(Boolean);
          });
          if (bad[0] !== lang || bad.length > 1) problems.push(`${lang} ${width}px ${kind} view ${view}: ${bad.join(', ')}`);
        }
      }
    }
    await page.context().close();
  };
  await Promise.all([clicks(), examples(), lane(0, 2), lane(1, 2), layout(390), layout(320)]);
  await browser.close();
  server.close();
  [...new Set(problems)].slice(0, 25).forEach(p => console.log('PROBLEM:', p));
  console.log(`${RUNS} random players, ${played} plans played again, slowest plan ${Math.round(slowest)} ms, ${Object.keys(LANGS).length} languages: ${problems.length} problems`);
  process.exit(problems.length ? 1 : 0);
}

main().catch(error => { console.error(error); process.exit(1); });
