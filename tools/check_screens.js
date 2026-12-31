#!/usr/bin/env node
/* Check Auto Mode of "What you have" in a real browser: reading screenshots, the confirm screen and the wording.
   Usage: node tools/check_screens.js [folder with real screenshots and truth.json]
   Without a folder it uses screens drawn here from data/screen-reader.json, which shows that the page works but not how well
   real screenshots are read. The folder has the form described in tools/build_screen_reader.js and stays out of the repository.
   Exit code 0 = passed, 1 = problems found. */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const LANGS = { en: 'English', ko: 'Korean', zh: 'Chinese', ja: 'Japanese', es: 'Spanish', pt: 'Portuguese', tr: 'Turkish', ar: 'Arabic', id: 'Indonesian', de: 'German', fr: 'French', it: 'Italian', ru: 'Russian' };
const TYPES = { '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.js': 'application/javascript' };
const problems = [];
const asked = [];
const server = http.createServer((req, res) => {
  asked.push(`${req.method} ${req.url}`);
  const file = path.join(ROOT, path.normalize(decodeURIComponent(req.url.split('?')[0])).replace(/\/$/, '/index.html'));
  if (!file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  res.end(fs.readFileSync(file));
});

/* Draws one of the two screens. spec.rows: [icon, text of the items, text of the total] or [icon, time]; spec.cells: [icon, number].
   "#" in a text is a blot that can't be read. */
async function draw(page, spec) {
  const url = await page.evaluate(async want => {
    const ref = await (await fetch('data/screen-reader.json')).json();
    const canvas = document.createElement('canvas');
    canvas.width = 920;
    canvas.height = 1636;
    const g = canvas.getContext('2d');
    g.fillStyle = want.rows ? '#0A1424' : '#0D457D';
    g.fillRect(0, 0, 920, 1636);
    const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
    const picture = (s, w, h, color, bold = 1) => {
      const b = bytes(s);
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const d = c.getContext('2d').createImageData(w, h);
      for (let i = 0; i < w * h; i += 1) d.data.set(color ? [...color, Math.min(255, b[i] * bold)] : [b[i * 3], b[i * 3 + 1], b[i * 3 + 2], 255], i * 4);
      c.getContext('2d').putImageData(d, 0, 0);
      return c;
    };
    const write = (text, set, color, x, y, h, right, edge) => {
      const parts = text.split(/(day\(s\)|hr\(s\)|min)/).flatMap(p => (/^[dhm]/.test(p) ? [p] : [...p]));
      const size = p => (/^[dhm]/.test(p) ? 1.3 * h * ref.units.find(u => u[0] === p[0])[1] : /[.,]/.test(p) ? 0.18 * h : p === '#' ? h : p === ' ' ? 0.25 * h : h * ref[set].find(t => t[0] === p)[1]);
      const gap = 0.14 * h;
      let at = right ? x - parts.reduce((sum, p) => sum + size(p) + gap, -gap) : x;
      parts.forEach(p => {
        const w = size(p);
        g.fillStyle = `rgb(${color})`;
        if (/^[dhm]/.test(p)) g.drawImage(picture(ref.units.find(u => u[0] === p[0])[2], 40, 16, color), at, y - 0.05 * h, w, 1.3 * h);
        else if (/[.,]/.test(p)) g.fillRect(at, y + 0.84 * h, w, w);
        else if (p === '#') { g.beginPath(); g.arc(at + w / 2, y + h / 2, h / 2, 0, 7); g.fill(); }
        else if (p !== ' ') {
          if (edge) { g.fillStyle = '#30281F'; g.fillRect(at - 2, y - 2, w + 4, h + 4); }
          g.drawImage(picture(ref[set].find(t => t[0] === p)[2], 14, 20, color, edge ? 1.8 : 1), at, y, w, h);
        }
        at += w + gap;
      });
    };
    (want.rows || []).forEach(([id, ...texts], i) => {
      const y = 545 + 115 * i;
      g.fillStyle = i % 2 ? 'rgb(200,215,237)' : 'rgb(186,205,233)';
      g.fillRect(57, y, 805, 115);
      g.drawImage(picture(ref.rows.find(r => r[0] === id)[1], 20, 20), 71, y + 14, 87, 87);
      if (texts.length > 1) { write(texts[0], 'panel', [81, 103, 143], 430, y + 48, 22); write(texts[1], 'panel', [81, 103, 143], 660, y + 48, 22); } else write(texts[0], 'panel', [81, 103, 143], 545, y + 48, 20);
    });
    (want.cells || []).forEach(([id, text], i) => {
      const x = 53 + 215 * i;
      g.fillStyle = 'rgb(245,156,96)';
      g.fillRect(x, 456, 170, 170);
      g.drawImage(picture(ref.cells.find(c => c[0] === id)[1], 20, 20), 1, 1, 18, 18, x + 7, 463, 156, 156);
      g.fillStyle = 'rgb(240,200,160)';
      g.fillRect(x + 8, 456 + 122, 154, 38);
      write(text, 'cell', [248, 247, 234], x + 159, 456 + 130, 22, true, true);
    });
    return canvas.toDataURL('image/png');
  }, spec);
  return { name: 'screen.png', mimeType: 'image/png', buffer: Buffer.from(url.split(',')[1], 'base64') };
}

(async () => {
  await new Promise(resolve => server.listen(0, resolve));
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await context.route(url => url.hostname !== 'localhost', route => route.fulfill({ body: '' }));
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror', e => problems.push(`page error: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') problems.push(`console: ${m.text()}`); });
  const base = `http://localhost:${server.address().port}/`;
  await page.goto(`${base}?tab=resources`);
  await page.waitForFunction(() => document.querySelector('#calc-mode option'));
  await page.click('#lang-close-btn');
  const step2 = async goal => {
    await page.click('#planner .pl-steps [data-pl-go="0"]');
    await page.click(`[data-pl-goal="${goal}"]`);
  };
  const boxes = at => page.$$eval(`[data-${at}-have]`, (list, a) => Object.fromEntries(list.map(el => {
    const k = el.getAttribute(`data-${a}-have`);
    const unit = document.querySelector(`[data-${a}-unit="${k}"]`);
    return [k, el.value + (unit ? unit.value : '')];
  })), at);
  const upload = async files => {
    await page.setInputFiles('#sh-file', files);
    await page.waitForFunction(() => document.getElementById('sh-panel') && !document.querySelector('#sh-panel[role="status"]'));
  };
  const same = (name, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) problems.push(`${name}: ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`); };

  await page.click('#pl-open');
  await page.waitForSelector('#planner .pl-steps');
  await step2(0);
  if (await page.isVisible('[data-pl-have]') || await page.isVisible('#sh-panel')) problems.push('boxes or the upload show before a way is chosen');
  await page.click('[data-pl-way="auto"]');

  /* The samples on the page are screens with made-up numbers, so the reader has to read them */
  const sample = async name => {
    const url = await page.evaluate(async n => {
      const img = new Image();
      img.src = `images/sample-${n}.webp`;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      c.getContext('2d').drawImage(img, 0, 0);
      return c.toDataURL('image/png');
    }, name);
    return { name: `${name}.png`, mimeType: 'image/png', buffer: Buffer.from(url.split(',')[1], 'base64') };
  };
  await page.click('#sh-where summary');
  await upload([await sample('backpack'), await sample('resources'), await sample('speedup')]);
  same('samples', await boxes('shot'), { build: '69566m', general: '29130m', fc: '2365', rfc: '147', meat: '2.30B', wood: '1.94B', coal: '307.46M', iron: '85.92M' });
  await page.click('#sh-no');
  /* The same samples hold what Do Research needs */
  const research = async kind => { await page.click('#planner .pl-steps [data-pl-go="0"]'); await page.click('[data-pl-goal="2"]'); await page.click(`[data-rs-kind="${kind}"]`); };
  await research('wa');
  await upload([await sample('backpack'), await sample('resources'), await sample('speedup')]);
  const seen = await boxes('shot');
  if (seen.fcs !== '3908' || seen.research !== '14265m' || !seen.steel || seen.fc) problems.push(`samples for the War Academy: ${JSON.stringify(seen)}`);
  await page.click('#sh-no');
  await step2(0);

  const times = await draw(page, { rows: [['general', '20 day(s)5 hr(s)30 min'], ['train', '13 day(s)14 hr(s)8 min'], ['build', '48 day(s)7 hr(s)26 min'], ['research', '9 day(s)21 hr(s)'], ['learn', '6 day(s)10 hr(s)15 min']] });
  const stock = await draw(page, { rows: [['gems', '12.34K', '56.78K'], ['meat', '402.15M', '2.30B'], ['wood', '318.67M', '1.94B'], ['coal', '95.28M', '307.46M'], ['iron', '46.13M', '85.92M'], ['steel', '1.25M', '8.40M']] });
  const other = await draw(page, { rows: [['gems', '12.34K', '56.78K'], ['meat', '402.15M', '2.60B'], ['wood', '318.67M', '1.#4B'], ['coal', '795.28M', '307.46M']] });
  const pack = await draw(page, { cells: [['fc', '2,365'], ['rfc', '147'], ['fcs', '3,908']] });
  const blurred = await draw(page, { cells: [['fc', '2,#65'], ['rfc', '147']] });
  const wrong = { name: 'note.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') };

  /* The normal way: everything read, nothing used before the yes */
  await upload([pack, stock, times]);
  const all = { build: '69566m', general: '29130m', fc: '2365', rfc: '147', meat: '2.30B', wood: '1.94B', coal: '307.46M', iron: '85.92M' };
  same('read', await boxes('shot'), all);
  if (await page.isVisible('[data-pl-have]')) problems.push('the boxes show while the numbers wait for a yes');
  if (await page.$('.sh-ask, #sh-missing, #sh-bad')) problems.push('clear screenshots show a warning');
  same('48 days in words', await page.innerText('[data-shot-long="build"]'), '= 48d 7h 26m');
  if (await page.evaluate(() => Object.keys((JSON.parse(localStorage.getItem('wos_svs_planner_v1')) || {}).have || {}).length)) problems.push('numbers were saved before the yes');
  /* Moving on without a yes asks first */
  await page.click('#planner .pl-foot .btn-green');
  if (!await page.isVisible('#sh-panel [role="alert"]')) problems.push('Next drops waiting numbers without a word');
  await page.fill('#shot-meat', '2.35B');
  await page.click('#sh-yes');
  same('used', await boxes('pl'), { ...all, meat: '2.35B' });
  /* Training speedups were on the same screenshot, but nobody confirmed them yet */
  await step2(1);
  same('troops', (await boxes('shot')).train, '19568m');
  await page.click('#sh-yes');
  same('troops used', await boxes('pl'), { train: '19568m', general: '29130m', meat: '2.35B', wood: '1.94B', coal: '307.46M', iron: '85.92M' });
  await research('ex');
  same('experts', await boxes('shot'), { learn: '9255m' });
  await page.click('#sh-yes');
  same('experts used', await boxes('pl'), { book: '', learn: '9255m', general: '29130m', xp: '' });
  await research('wa');
  same('War Academy', await boxes('shot'), { fcs: '3908', research: '14220m', steel: '8.40M' });
  await page.click('#sh-no');
  await step2(0);

  /* Different, blurred, impossible and useless pictures */
  await upload([stock, other, blurred, wrong]);
  const asks = await page.$$eval('.sh-ask', list => list.map(el => el.dataset.shotCard));
  same('asks to check', asks, ['fc', 'meat']);
  same('unclear', (await boxes('shot')).fc, '');
  if (!await page.isVisible('#sh-bad')) problems.push('a file that is no picture passes without a word');
  await page.click('#sh-no');
  same('cancelled', await boxes('pl'), { ...all, meat: '2.35B' });
  /* Pasted instead of chosen */
  await page.evaluate(async url => {
    const data = new DataTransfer();
    data.items.add(new File([await (await fetch(url)).blob()], 'pasted.png', { type: 'image/png' }));
    document.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
  }, `data:image/png;base64,${pack.buffer.toString('base64')}`);
  await page.waitForSelector('#sh-yes');
  same('pasted', await boxes('shot'), { fc: '2365', rfc: '147' });
  await page.click('#sh-no');
  await upload([other]);
  same('blots and totals below the items', await boxes('shot'), { meat: '2.60B', wood: 'B', coal: 'M' });
  await page.click('#sh-yes');
  same('unread numbers keep the value from before', await boxes('pl'), { ...all, meat: '2.60B' });
  await page.click('[data-pl-way="manual"]');
  same('Manual Mode', await boxes('pl'), { ...all, meat: '2.60B' });
  await page.click('[data-pl-way="auto"]');
  if (asked.some(a => !a.startsWith('GET ') && !a.startsWith('HEAD '))) problems.push(`something was sent: ${asked.filter(a => !/^(GET|HEAD) /.test(a))}`);

  /* Every language on a phone, a small phone and a computer */
  await upload([other, blurred]);
  for (const width of [390, 320, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    for (const [lang, name] of Object.entries(LANGS)) {
      await page.evaluate(n => {
        document.getElementById('btn-lang-picker').click();
        [...document.querySelectorAll('.lang-option-card')].find(c => c.querySelector('.lang-sub').textContent === n).click();
      }, name);
      const bad = await page.evaluate(() => {
        const box = document.getElementById('planner');
        const wide = [...box.querySelectorAll('.pl-ways *, #sh-panel *')].filter(el => el.offsetWidth && !el.closest('.sh-pick input') && (el.getBoundingClientRect().right > box.getBoundingClientRect().right + 1 || el.getBoundingClientRect().left < box.getBoundingClientRect().left - 1));
        return { wide: wide.map(el => el.className || el.tagName), text: document.getElementById('sh-panel').innerText + box.querySelector('.pl-ways').innerText, page: document.documentElement.scrollWidth - innerWidth };
      });
      if (bad.wide.length || bad.page > 0) problems.push(`${lang} at ${width}: too wide: ${bad.wide.slice(0, 3)} ${bad.page}`);
      if (/undefined|NaN|\{\w\}/.test(bad.text)) problems.push(`${lang}: broken text: ${bad.text.match(/.{0,20}(undefined|NaN|\{\w\}).{0,20}/)[0]}`);
      if (lang !== 'en' && /Yes, use these|Auto Mode/.test(bad.text)) problems.push(`${lang}: English wording`);
    }
  }

  /* Real screenshots */
  if (process.argv[2]) {
    const truth = JSON.parse(fs.readFileSync(path.join(process.argv[2], 'truth.json')));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.click('#sh-no');
    await upload(Object.keys(truth).map(f => path.join(process.argv[2], f)));
    const want = {};
    Object.values(truth).forEach(t => {
      Object.entries(t.rows || {}).forEach(([k, v]) => { const m = !Array.isArray(v) && v.match(/^(?:(\d+)d)?(?:(\d+)h)?(?:(\d+)m)?$/); want[k] = m ? `${(m[1] || 0) * 1440 + (m[2] || 0) * 60 + +(m[3] || 0)}m` : v[1]; });
      Object.entries(t.cells || {}).forEach(([k, v]) => { want[k] = v.replace(/,/g, ''); });
    });
    const got = await boxes('shot');
    Object.keys(got).forEach(k => { if (got[k] !== want[k]) problems.push(`real screenshot, ${k}: ${got[k]}, expected ${want[k]}`); });
    if (Object.keys(got).length !== 8) problems.push(`real screenshots: only ${Object.keys(got)} found`);
    console.log(`real screenshots: ${Object.keys(got).length} numbers compared`);
  }
  await browser.close();
  server.close();
  problems.forEach(p => console.log(`✗ ${p}`));
  console.log(problems.length ? `${problems.length} problems` : 'Auto Mode: all checks passed');
  process.exit(problems.length ? 1 : 0);
})();
