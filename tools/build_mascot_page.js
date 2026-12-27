#!/usr/bin/env node
/* Builds the "Mascot designs" page: every mascot walking and doing its tricks, above a working copy of the guide that
   shows the one you pick. The drawings come straight from index.html, so the page always matches the sites.
   Usage: node tools/build_mascot_page.js <empty folder>
   Then publish the folder over the existing page (its link is in the project's memory). Every mascot needs a name and a
   line of text in ABOUT. Never write the name, nickname or ID of an alliance member there. */
const fs = require('fs');
const path = require('path');

const ABOUT = {
  frog: ['Green frog', 'Hops low and long, and catches snowflakes with its tongue.'],
  penguin: ['Penguin', 'Waddles in its bucket hat and slides along on its belly.'],
  raven: ['Raven', 'Struts, caws and flies between cards.'],
  dragon: ['Baby blue dragon', 'Pads about on four legs and puffs little clouds of snow.'],
  lion: ['White lion', 'Shows off a full mane and a star necklace, and gives a very small roar.'],
  reindeer: ['Reindeer', 'Trots with juniper berries on its antlers and rings its bell.'],
  owl: ['Owl', 'Up past its bedtime. Waddles, flies and nods off.'],
  bear: ['Snow bear cub', 'Pads around in a purple scarf and tosses a snowball.'],
  pea: ['Pea', 'Hops about in her pod, twirls on her toes while a flower opens, and curtsies.'],
  cat: ['Light orange cat', 'Strolls, leaps and sends a little heart.'],
  blackcat: ['Black cat', 'Sits close, smiles and offers you a flower.'],
  goldlion: ['Golden lion', 'Sits tall, strolls proudly and tries on a crown.'],
  elf: ['Elf hero', 'Wears silver armor and a winter cloak, and swings a sword that scatters snowflakes.'],
  britgirl: ['British girl', 'Wears her crown and Union Jack cape, and stops for a sip of tea.'],
  archer: ['Archer', 'Draws her silver bow, gathers icy light at the tip and lets the arrow fly.'],
  firefighter: ['Firefighter', 'Climbs up on a ladder and puts out a little fire with her hose.'],
  wolfcaller: ['Wolf-caller', 'Whistles for his white wolf, who does a backflip, gives a high five or howls with him.'],
  towelarcher: ['Paper towel archer', 'Shoots a roll of paper towel at a spill, or polishes his bow until it gleams.'],
  samuraicat: ['Samurai cat', 'Slices a sushi roll in the air, or holds still for a butterfly on his sword.'],
  turkey: ['Turkey', 'Wears a long coat and fires a popgun: confetti, or just a little flag.'],
  halfwing: ['Half angel, half demon', 'One side lights a flame and the other makes it a flower. The wings do not always agree.'],
  musicgirl: ['Girl with headphones', 'Transforms with her fox mask, dances to her music and blows a bubble.'],
  raccoon: ['Raccoon', 'Waddles along with its ringed tail and nibbles a cookie.'],
  ghostbees: ['Two ghost bees', 'Wear white cloths, fly in circles around each other, then sneak up and scare each other.']
};

const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
function once(text) {
  if (html.split(text).length !== 2) throw new Error(`The guide changed: "${text}" is not there exactly once`);
  return html.indexOf(text);
}
const cut = (from, to) => html.slice(once(from), once(to)).trimEnd();
const mascots = cut('  /* ---------- Mascots ----------', '  /* Still picture of a mascot, as text */');
const added = cut("  const addedOn = m =>", '  const newestOf = list');

const ids = [...mascots.matchAll(/^ {4}\{ id: '(\w+)'/gm)].map(m => m[1]);
const missing = ids.filter(id => !ABOUT[id]);
const extra = Object.keys(ABOUT).filter(id => !ids.includes(id));
if (missing.length || extra.length) throw new Error(`ABOUT needs: ${missing.join(', ') || 'nothing'}. No longer drawn: ${extra.join(', ') || 'none'}`);

/* The working copy: starts in English, brings the mascot picked on the page, and never offers a refresh */
const PICKED = `  let previewPick = '';
  window.addEventListener('message', e => {
    const id = e.data && e.data.mascot;
    if (!MASCOTS.some(m => m.id === id)) return;
    previewPick = id;
    try { localStorage.removeItem(MASCOT_KEY); } catch (err) {}
    mascotDay = 0;
    host.back = true;
    if (DATA) renderMascot();
  });
`;
const start = '  function nextMascot(but) {\n';
const lang = html.match(/^ {2}const LANG_STORAGE_KEY = .*\n/m)[0];
const check = '  async function checkForUpdate() {\n';
[start, lang, check].forEach(once);
const guide = html
  .replace(start, () => `${PICKED}${start}    if (previewPick && !but) return MASCOTS.find(m => m.id === previewPick);\n`)
  .replace(lang, () => `${lang}  try { if (!localStorage.getItem(LANG_STORAGE_KEY)) localStorage.setItem(LANG_STORAGE_KEY, 'en'); } catch (e) {}\n`)
  .replace(check, () => `${check}    return;\n`);

const page = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Mascot designs</title>
<meta name="claude:search" content="All ${ids.length} cartoon mascots of an event guide website and a tools website, each walking, flying or hopping in place and doing its tricks. The newest come first. Pick one to watch it roam a working copy of the guide, like a desktop pet. Animals, heroes and a few odd ones, drawn in one style.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,700&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap">
<style>
:root{color-scheme:light}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:#F6F1E7;color:#1F1D1A;font:16px/1.5 'Plus Jakarta Sans',system-ui,sans-serif;overflow-x:clip}
main{max-width:1240px;margin:auto;padding:28px 16px 40px}
h1,h2{font-family:Fraunces,Georgia,serif;line-height:1.08;margin:0 0 8px;text-wrap:balance}h1{font-size:clamp(32px,6vw,46px)}h2{font-size:26px;margin-top:36px}
p{margin:0;max-width:68ch}
.cast{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(180px,calc(50% - 6px)),1fr));gap:12px;margin-top:20px}
.cast button{font:inherit;color:inherit;text-align:start;padding:16px 14px;border:2px solid #DDD4C3;border-radius:16px;background:#FBF8F1;cursor:pointer;display:flex;flex-direction:column;gap:4px;position:relative;overflow:hidden}
.cast button:focus-visible{outline:3px solid #0369A1;outline-offset:2px}
.cast button[aria-pressed=true]{border-color:#1F1D1A;background:#fff}
.cast b{font-size:18px;line-height:1.2}.cast .d{font-size:14px}
.cast .new{position:absolute;top:10px;inset-inline-end:10px;z-index:1;background:#B4341F;color:#fff;font-size:13px;font-weight:700;line-height:1;padding:5px 8px;border-radius:8px}
.stage{display:block;padding:36px 0 0;margin-bottom:8px}.stage svg{display:block;width:100px;height:100px;margin:auto;overflow:visible}.ground{display:block;height:4px;background:repeating-linear-gradient(90deg,#C5B9A3 0 22px,#DDD4C3 22px 29px)}
iframe{display:block;width:100%;height:min(820px,88vh);border:2px solid #1F1D1A;border-radius:16px;margin-top:14px;background:#F6F1E7}
.phone iframe{max-width:390px;margin-inline:auto}
.size{display:flex;gap:8px;margin-top:14px}.size button{font:inherit;font-weight:600;min-height:44px;padding:0 16px;border-radius:10px;border:1px solid #C5B9A3;background:#FBF8F1;color:inherit;cursor:pointer}.size button[aria-pressed=true]{background:#1F1D1A;color:#fff}
</style></head><body><main>
<h1>All ${ids.length} mascots</h1>
<p>These are the mascots as they are on the Event Guide and AVG Toolkit. Pick one to watch it on the guide below. Those with several tricks take turns.</p>
<p id="still" hidden><b>Your device is set to reduce motion, so the mascots stand still here and on the guide.</b></p>
<div class="cast" id="cast"></div>
<h2 id="try">On the guide</h2>
<p>This is a working copy. Tap the mascot for its trick. On a wide computer screen a second mascot drops by after a few seconds.</p>
<div class="size"><button id="s-full" aria-pressed="true">Full width</button><button id="s-phone" aria-pressed="false">Phone width</button></div>
<div id="frame"><iframe id="guide" src="guide.html" title="Working copy of the event guide with the mascot"></iframe></div>
</main><script>{
${mascots}
${added}

  const ABOUT = ${JSON.stringify(ABOUT, null, 1)};
  const cast = document.getElementById('cast');
  const guide = document.getElementById('guide');
  const newest = MASCOTS.map(addedOn).sort().pop();
  const isNew = m => addedOn(m) === newest;
  const order = [...MASCOTS].sort((a, b) => isNew(b) - isNew(a) || (b.id === 'britgirl') - (a.id === 'britgirl'));
  cast.innerHTML = order.map(m => \`<button id="c-\${m.id}" data-id="\${m.id}" aria-pressed="false">\${isNew(m) ? '<span class="new">New</span>' : ''}<span class="stage"></span><b>\${ABOUT[m.id][0]}</b><span class="d">\${ABOUT[m.id][1]}</span></button>\`).join('');

  /* Each one rests, walks, rests and does a trick. Those out of sight wait. */
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const players = order.map((m, i) => {
    const rig = makeRig(m);
    const stage = document.querySelector(\`#c-\${m.id} .stage\`);
    const ground = document.createElement('span');
    ground.className = 'ground';
    stage.append(rig.svg, ground);
    return { m, rig, stage, ground, s: { ...REST, t: i * 1.3, speed: {} }, want: {}, clock: -0.4 - i % 4 * 0.35, far: 0, seen: false };
  });
  const watch = new IntersectionObserver(list => list.forEach(e => { players.find(p => p.stage === e.target).seen = e.isIntersecting; }), { rootMargin: '60px' });
  players.forEach(p => watch.observe(p.stage));
  function tick(dt) {
    players.filter(p => p.seen).forEach(p => {
      const { m, s, want } = p;
      const act = (m.trickFor || 2.4) - 0.05;
      const walk = m.gait === 'hop' && !m.hop ? 2.4 : 3.4;
      const all = 1 + walk + 1 + act + 0.6;
      p.clock += dt;
      if (p.clock > all) p.clock -= all;
      const k = p.clock;
      const on = k > 1 && k < 1 + walk;
      let gone = 0;
      want.stand = +on;
      want.act = +(k > 2 + walk && k < 2 + walk + act);
      if (m.gait === 'hop') {
        want.walk = +on;
        if (on || s.step % 1 > 0) {
          const before = s.step;
          const { time, ground } = hopOf(m);
          const up = q => Math.floor(q) + Math.max(0, q % 1 - ground) / (1 - ground);
          s.step += dt / time;
          if (!on && Math.floor(s.step) > Math.floor(before)) { s.step = 0; s.speed.squash = 20; }
          p.far += Math.max(0, up(s.step || Math.ceil(before)) - up(before)) * stepLength(m);
          want.walk = 1;
        }
      } else {
        want.walk = +(on && (!m.sits || s.stand > 0.75));
        gone = (m.gait === 'float' ? 0.6 : stepLength(m) * 1.55) * s.walk * dt;
        if (gone < 0.0005) gone = 0;
        p.far += gone;
        s.step += gone / stepLength(m);
      }
      easeMascot(m, s, want, dt, gone * 100);
      p.rig.pose(s);
      p.ground.style.backgroundPositionX = \`\${-p.far * 100}px\`;
    });
  }
  let last = 0;
  const loop = now => {
    if (calm.matches) return;
    tick(Math.min(0.04, last ? (now - last) / 1000 : 0));
    last = now;
    requestAnimationFrame(loop);
  };
  if (calm.matches) document.getElementById('still').hidden = false; else requestAnimationFrame(loop);

  let pick = order[0].id;
  const send = () => guide.contentWindow.postMessage({ mascot: pick }, '*');
  function show(id, go) {
    pick = id;
    [...cast.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
    document.getElementById('try').textContent = \`\${ABOUT[id][0]} on the guide\`;
    send();
    if (go) document.getElementById('try').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' });
  }
  cast.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.dataset.id, true); });
  guide.addEventListener('load', send);
  show(pick);
  ['full', 'phone'].forEach(size => document.getElementById(\`s-\${size}\`).addEventListener('click', () => {
    document.getElementById('frame').className = size;
    ['full', 'phone'].forEach(o => document.getElementById(\`s-\${o}\`).setAttribute('aria-pressed', o === size));
  }));
}</script></body></html>
`;

const out = process.argv[2];
if (!out) throw new Error('Name an empty folder to write to');
fs.mkdirSync(out, { recursive: true });
if (fs.readdirSync(out).length) throw new Error(`${out} is not empty`);
fs.writeFileSync(path.join(out, 'index.html'), page);
fs.writeFileSync(path.join(out, 'guide.html'), guide);
['data', 'images'].forEach(dir => fs.cpSync(path.join(ROOT, dir), path.join(out, dir), { recursive: true }));
console.log(`${ids.length} mascots written to ${out}`);
