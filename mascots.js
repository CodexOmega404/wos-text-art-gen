/* Mascots, Save-for-SvS turtle, and team show — loaded after first paint so the guide opens faster. */
window.__initMascots = function (api) {
  const { DAY, canRemember, clock, coveredStrip, fill, showToast, stageOn, state, svsOn, t, today } = api;
  /* The turtle counts the days since the last State-versus-State battle. The cycle is 28 days: the battle, 22 days of
     asking everyone to save, then 5 days of Preparation. The calendar's own dates win over the 28-day count. */
  const SVS_CYCLE = 28;
  const SVS_SAVE_DAYS = 22;
  function turtleSays(day) {
    const prep = svsOn(day);
    const battles = api.runs().filter(r => r.id === 'svsbattle').map(r => r.start);
    if (!prep && !battles.length) return '';
    const last = battles.filter(b => b <= day).pop() || battles[0];
    const since = prep ? SVS_SAVE_DAYS + stageOn(prep, day) : (((day - last) / DAY) % SVS_CYCLE + SVS_CYCLE) % SVS_CYCLE;
    if (since === 0) return t('turtleBattle');
    return since > SVS_SAVE_DAYS ? fill('turtlePrep', { n: since - SVS_SAVE_DAYS, b: t('legBest') }) : fill('turtleAsk', { n: since });
  }

  /* The turtle moves like the mascots do (see makeRig). It has four legs, the far ones darker. Its sign stands in
     the ground beside it. Sent away, it pushes the sign along with its head. */
  const TURTLE = {
    gait: 'four', line: '#2F5D34', view: '5 25.7 154 72', stride: 13, stay: 0.68, lift: 4, bob: 1.2, legs: {
      hindFar: { hip: [50, 78], x: 51, len: 7, w: 7.5, fill: '#5F9447', bend: 1, at: 0.5, toe: 2.5 },
      foreFar: { hip: [97, 78], x: 98, len: 7, w: 7.5, fill: '#5F9447', bend: -1, at: 0.75, toe: 2.5 },
      hind: { hip: [32, 78], x: 31, len: 7, w: 9, fill: '#8CC46B', bend: 1, at: 0, toe: 3 },
      fore: { hip: [79, 78], x: 78, len: 7, w: 9, fill: '#8CC46B', bend: -1, at: 0.25, toe: 3 } }, svg: `
      <g stroke-width="2.5"><g data-g="body" data-p="64 88"><g data-g="tail" data-p="27 86"><path d="M24 83.7 Q12 83.7 7 90.7 Q18 93.7 30 89.7Z" fill="#8CC46B"/></g></g></g>
      {x:hindFar}{x:foreFar}{x:hind}{x:fore}
      <g stroke-width="2.5"><g data-g="neck" data-p="96 84"><path d="M88 79.7 Q104 75.7 107 61.7 L124 65.7 Q118 87.7 92 87.7Z" fill="#8CC46B"/></g>
      <g data-g="headIn"><g data-g="head" data-p="112 68"><ellipse cx="118" cy="49.7" rx="23" ry="20" fill="#A5D67F"/><path d="M114 55.7 Q117 59.7 120 55.7 Q123 59.7 126 55.7" fill="none" stroke-width="2"/>
        <g data-g="eyes" data-p="120 47.7" fill="#1F1D1A" stroke="none"><circle cx="110" cy="47.7" r="3.2"/><circle cx="130" cy="47.7" r="3.2"/></g>
        <g fill="#F2A7A0" stroke="none"><ellipse cx="104" cy="55.7" rx="3.5" ry="2.2"/><ellipse cx="135" cy="55.7" rx="3.5" ry="2.2"/></g></g></g>
      <g data-g="body" data-p="64 88"><path d="M20 81.7 C20 47.7 40 29.7 64 29.7 C88 29.7 106 47.7 106 81.7Z" fill="#4E8F4A"/>
      <path d="M50 47.7 H78 L87 63.7 L77 78.7 H51 L41 63.7Z M50 47.7 L43 35.7 M78 47.7 L85 35.7 M87 63.7 L103 63.7 M41 63.7 L23 63.7" fill="#6BAA5A"/>
      <path d="M15 80.7 H109 Q112 87.7 104 88.7 H22 Q13 87.7 15 80.7Z" fill="#E3C77B"/></g>
      <g data-g="headOut"><g data-g="head" data-p="112 68"><ellipse cx="118" cy="49.7" rx="23" ry="20" fill="#A5D67F"/><path d="M114 55.7 Q117 59.7 120 55.7 Q123 59.7 126 55.7" fill="none" stroke-width="2"/>
        <g data-g="eyes" data-p="120 47.7" fill="#1F1D1A" stroke="none"><circle cx="110" cy="47.7" r="3.2"/><circle cx="130" cy="47.7" r="3.2"/></g>
        <g fill="#F2A7A0" stroke="none"><ellipse cx="104" cy="55.7" rx="3.5" ry="2.2"/><ellipse cx="135" cy="55.7" rx="3.5" ry="2.2"/></g></g></g></g>`,
    pose(s, part, reach, c) {
      const head = part('head');
      const body = part('body');
      const still = 1 - s.walk;
      /* Now and then it stretches its neck to look around, or shifts a foot */
      const look = bump(s.t % 9, 5, 7.6) * still;
      head.y += 0.5 * wave(s.t, 1.5) * still - 3 * look;
      head.r += 4 * look * wave(s.t, 2.4) - 1.5 * look;
      body.y -= 2.5 + 2 * s.walk; // stands clear of the ground, so all four legs show
      head.y -= 1.5 + 2 * s.walk;
      Object.assign(part('neck'), { x: head.x * 0.5, y: mix(body.y, head.y, 0.6), r: head.r * 0.3 });
      part('tail').r = 6 * wave(s.t, 1.3) * still + 8 * Math.sin(c) * s.walk;
      reach.hind = [36, 84, bump(s.t % 9, 1.6, 2.3) * still];
      reach.fore = [80, 84, bump(s.t % 9, 2.5, 3.2) * still];
      /* Pulled into its shell, which then lies on the ground */
      const tuck = s.tuck || 0;
      part('headIn').o = tuck > 0.01 ? 1 : 0; // behind the shell until it is all the way out
      part('headOut').o = 1 - part('headIn').o;
      if (tuck) {
        body.y = mix(body.y, 6, tuck);
        body.r += s.rock || 0;
        Object.assign(head, { x: tuck < 0 ? head.x - 100 * tuck : mix(head.x, -42, tuck), y: mix(head.y, 13, Math.max(0, tuck)), sx: 1 - 0.12 * Math.max(0, tuck), sy: 1 - 0.12 * Math.max(0, tuck) });
        Object.assign(part('neck'), { x: mix(part('neck').x, -24, tuck), y: mix(part('neck').y, 4, tuck), sx: 1 - 0.3 * tuck, sy: 1 - 0.3 * tuck });
        part('tail').x += 24 * tuck;
        part('tail').y -= 7 * tuck;
        Object.entries(TURTLE.legs).forEach(([name, l]) => { reach[name] = [mix(l.x, l.hip[0], tuck), mix(97 - l.w / 2 - 3, 70, tuck), 1]; });
      }
      /* The sign bumps into its head and pushes it back */
      if (s.meet) head.x = Math.min(head.x, s.touch - turtleBrow(head.r));
      /* Head down against the sign: its brow stays exactly on the sign's edge */
      const press = s.press || 0;
      if (press) {
        head.r += 5 * press;
        head.y += 2 * press;
        part('eyes').sy *= 1 - 0.25 * press;
        head.x = mix(head.x, s.touch - turtleBrow(head.r), press);
        Object.assign(part('neck'), { x: head.x * 0.5, y: mix(body.y, head.y, 0.6), r: head.r * 0.3 });
      }
    }
  };
  const turtleBrow = deg => turn([118, 49.7], [112, 68], deg)[0] + 24; // where its head ends
  const SIGN_EDGE = 150.25; // where the sign starts, in the drawing's units
  const TURTLE_PX = 88 / 154; // pixels in one of those units
  const TURTLE_SPEED = 49; // units a second at its fastest, 28 pixels
  const turtlePet = { rig: null, state: null, frame: 0, last: 0, left: 0, speed: 0, gone: 0, held: 0, from: 0, back: 0, start: null, sign: 0, tilt: 0, room: null };
  function turtleFrame(now) {
    turtlePet.frame = 0;
    const box = document.getElementById('turtle');
    if (calm.matches || box.classList.contains('hidden')) return;
    const dt = Math.min(0.04, Math.max(0, (now - (turtlePet.last || now)) / 1000));
    turtlePet.last = now;
    turtlePet.frame = requestAnimationFrame(turtleFrame);
    const { rig, state: s } = turtlePet;
    const T = turtlePet;
    if (T.back) { turtleArrives(dt); return; }
    let by = 0;
    if (turtleLeaving) {
      /* Says goodbye for two seconds, walks up to the sign, leans its head on it, and then pushes */
      T.left += dt;
      const near = SIGN_EDGE - 3 - turtleBrow(0);
      if (T.left > 2 && !T.held) {
        T.speed += (Math.min(14, 2 + 5 * (near - T.gone)) - T.speed) * (1 - Math.exp(-dt * 8));
        by = Math.min(T.speed * dt, near - T.gone);
        if (near - T.gone < 0.1) Object.assign(T, { held: dt, speed: 0, from: T.gone + by });
      } else if (T.held) {
        T.held += dt;
        s.press = glide(T.held / 0.45);
        if (T.held > 0.6) {
          T.speed += (TURTLE_SPEED - T.speed) * (1 - Math.exp(-dt * 1.6));
          by = T.speed * dt;
        }
      }
      T.gone += by;
    }
    s.step += by * TURTLE.stay / TURTLE.stride;
    easeMascot(TURTLE, s, { walk: +(by > 0) }, dt, by);
    /* Each step gives the sign a small shove and a wobble */
    const shove = Math.sin(s.step * Math.PI * 4) * s.walk * (T.held > 0.6 ? 1 : 0);
    const tilt = T.held ? 0.5 * s.press + (0.8 + 0.5 * shove) * Math.min(1, T.speed / 20) : 0;
    const sign = T.held ? Math.max(0, T.gone - T.from + 0.5 * shove) : 0;
    Object.assign(T, { sign, tilt });
    turtlePlace();
    if (T.gone * TURTLE_PX > box.offsetWidth + 4) turtleGone();
  }
  /* Puts the turtle and its sign where they are now */
  function turtlePlace() {
    const { rig, state: s, gone, sign, tilt } = turtlePet;
    s.touch = SIGN_EDGE + sign - gone + 45 * Math.tan(tilt * Math.PI / 180);
    rig.pose(s);
    const way = document.documentElement.dir === 'rtl' ? -1 : 1;
    const board = document.querySelector('.turtle-board').style;
    const at = (style, x) => { style.translate = x ? `${num(x * TURTLE_PX * way)}px` : ''; };
    at(rig.svg.style, gone);
    at(board, sign);
    board.rotate = tilt ? `${num(tilt * way)}deg` : '';
  }
  /* Comes back: slides in inside its shell, pops out, stops the sliding sign with its head and pushes it into place */
  function turtleArrives(dt) {
    const T = turtlePet;
    const s = T.state;
    const { gone, sign, tilt } = T.start;
    const part = (from, length) => Math.min(1, Math.max(0, (T.back - from) / length));
    T.back += dt;
    s.walk = 0;
    s.tuck = glide(part(0, T.start.inside ? 0.01 : 0.25)) * (1 - backOut(part(1.3, 0.4)));
    const slid = 1 - part(0.2, 1);
    T.gone = gone * slid ** 2.4;
    const stopped = T.back - 1.05;
    s.rock = stopped < 0 ? 1.5 * Math.sin(T.back * 26) * slid : -5 * Math.sin(stopped * 15) * Math.exp(-stopped * 7);
    if (sign) {
      const into = part(1.55, 0.7);
      const push = part(2.25, 0.6);
      s.meet = true;
      T.sign = push ? -14 * (1 - glide(push)) : mix(sign, -14, 1 - (1 - into) ** 1.7);
      s.press = glide(part(2.2, 0.3)) * (1 - glide(part(2.9, 0.4)));
      const hit = T.back - 2.12;
      T.tilt = hit < 0 ? mix(tilt, 1.8, part(1.55, 0.3)) * (1 - part(1.97, 0.15)) : -2 * Math.sin(hit * 13) * Math.exp(-hit * 4.5);
    } else {
      T.tilt = tilt * (1 - part(0, 0.3));
      s.press = 0;
    }
    easeMascot(TURTLE, s, {}, dt, 0);
    const done = T.back > (!sign ? 1.8 : turtleLeaving ? 3.4 : 4);
    if (done) turtleRest();
    turtlePlace();
    if (!done) return;
    if (turtleLeaving || !sign) renderTurtle();
    else turtleFlip();
  }
  const backOut = p => 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2;
  /* Turns the board round on its post, from the greeting to the day's message */
  async function turtleFlip() {
    const board = document.querySelector('.turtle-face');
    await board.animate([{ scale: '1 1' }, { scale: '0 1' }], { duration: 170, easing: 'ease-in' }).finished.catch(() => {});
    renderTurtle();
    board.animate([{ scale: '0 1' }, { scale: '1.04 1', offset: 0.7 }, { scale: '1 1' }], { duration: 300, easing: 'ease-out' });
  }
  /* Everything back to standing still in its place */
  function turtleRest() {
    const { state } = turtlePet;
    Object.assign(turtlePet, { left: 0, speed: 0, gone: 0, held: 0, from: 0, back: 0, start: null, sign: 0, tilt: 0 });
    if (state) Object.assign(state, { press: 0, tuck: 0, rock: 0, meet: false });
  }
  function wakeTurtle() {
    if (!turtlePet.rig) {
      turtlePet.rig = makeRig(TURTLE);
      turtlePet.state = { ...REST, speed: {} };
      document.getElementById('turtle-walker').prepend(turtlePet.rig.svg);
    }
    if (calm.matches) { turtleRest(); turtlePlace(); turtlePet.rig.pose(REST); }
    else if (!turtlePet.frame) { turtlePet.last = 0; turtlePet.frame = requestAnimationFrame(turtleFrame); }
  }
  function turtleGone() {
    turtleLeaving = false;
    makeRoom(renderTurtle);
    turtleRest();
    turtlePlace();
  }
  /* The header grows or shrinks smoothly when the turtle's line comes or goes */
  function makeRoom(change) {
    const bar = document.querySelector('.time-bar');
    if (turtlePet.room) turtlePet.room.cancel();
    const before = bar.offsetHeight;
    change();
    const after = bar.offsetHeight;
    if (calm.matches || before === after) return;
    const room = bar.animate([{ height: `${before}px` }, { height: `${after}px` }], { duration: 320, easing: 'ease-in-out' });
    turtlePet.room = room;
    room.finished.catch(() => {}).then(() => { if (turtlePet.room === room) turtlePet.room = null; });
  }

  /* Sent away, the turtle says goodbye, walks off, and returns on the next UTC day */
  const TURTLE_KEY = 'wos_turtle_away_day';
  let turtleAway = 0; // the day it was sent away
  let turtleLeaving = false;
  try { turtleAway = Number(localStorage.getItem(TURTLE_KEY)) || 0; } catch (e) {}

  function renderTurtle() {
    const text = turtleLeaving ? t('turtleLeave') : turtleAway === today() ? '' : turtleSays(today());
    const turtle = document.getElementById('turtle');
    const hello = !!turtlePet.back && !turtleLeaving;
    turtle.classList.remove('arriving');
    turtle.classList.toggle('hidden', !text);
    turtle.classList.toggle('leaving', turtleLeaving);
    if (text) wakeTurtle();
    const sign = document.getElementById('turtle-sign');
    /* The board has room for the goodbye from the start, so nothing beside it moves when the words change */
    const sizes = [turtleSays(today()), t('turtleLeave')].map(words => {
      sign.textContent = words;
      sign.style.height = '';
      fitTurtleSign();
      return [parseFloat(sign.style.width) || 0, sign.offsetHeight];
    });
    const [wide, high] = [0, 1].map(k => Math.max(...sizes.map(size => size[k])));
    if (wide) sign.style.width = `${wide}px`;
    if (high) sign.style.height = `${high}px`;
    sign.textContent = text;
    if (hello && text) {
      sign.textContent = t('turtleBack');
      turtle.classList.add('arriving');
    }
    renderGuests();
    const bye = document.getElementById('turtle-bye');
    bye.title = t('turtleSend');
    bye.setAttribute('aria-label', t('turtleSend'));
  }

  /* Balanced lines leave a gap beside them, so the board shrinks to its longest line */
  function fitTurtleSign() {
    const sign = document.getElementById('turtle-sign');
    sign.style.width = '';
    const text = document.createRange();
    text.selectNodeContents(sign);
    const width = text.getBoundingClientRect().width;
    if (width) sign.style.width = `${Math.ceil(width) + 11}px`;
  }

  function sendTurtleAway() {
    if (turtleLeaving) return;
    turtleAway = today();
    turtleLeaving = true;
    try { localStorage.setItem(TURTLE_KEY, turtleAway); } catch (e) {}
    renderTurtle();
  }
  function bringTurtleBack() {
    if (turtleAway !== today()) return;
    const turtle = document.getElementById('turtle');
    const inside = turtle.classList.contains('hidden');
    const T = turtlePet;
    turtleAway = 0;
    turtleLeaving = false;
    try { localStorage.removeItem(TURTLE_KEY); } catch (e) {}
    if (T.back) { renderTurtle(); return; } // was still arriving
    if (calm.matches || (!inside && !T.gone)) { turtleRest(); makeRoom(renderTurtle); return; }
    T.back = 0.001;
    makeRoom(renderTurtle);
    const far = (turtle.offsetWidth + 8) / TURTLE_PX;
    T.start = inside ? { gone: far, sign: far, tilt: 0, inside } : { gone: T.gone, sign: T.sign, tilt: T.tilt };
    if (!inside) return;
    Object.assign(T, { gone: far, sign: far, last: 0 });
    Object.assign(T.state, { tuck: 1, step: 0 });
    turtlePlace();
  }

  /* The header's switches always show who is here */
  function renderGuests() {
    const button = document.getElementById('btn-guests');
    button.title = t('guests');
    button.setAttribute('aria-label', t('guests'));
    document.getElementById('guests-menu').setAttribute('aria-label', t('guests'));
    [['turtle', 'guestTurtle', turtleAway !== today()], ['mascot', 'guestMascot', !mascotsGone]].forEach(([id, label, here]) => {
      const el = document.getElementById(`guest-${id}`);
      el.firstChild.textContent = t(label);
      el.setAttribute('aria-checked', here);
    });
  }
  function setupGuests() {
    const button = document.getElementById('btn-guests');
    const menu = document.getElementById('guests-menu');
    const open = on => {
      menu.classList.toggle('hidden', !on);
      button.setAttribute('aria-expanded', on);
    };
    button.addEventListener('click', () => open(menu.classList.contains('hidden')));
    document.getElementById('guest-turtle').addEventListener('click', () => {
      if (turtleAway !== today()) { sendTurtleAway(); return; }
      bringTurtleBack();
      /* On a wide screen the open menu would hide the turtle coming in */
      const it = document.getElementById('turtle').getBoundingClientRect();
      const box = menu.getBoundingClientRect();
      if (it.top < box.bottom - 4 && it.left < box.right && it.right > box.left) {
        if (menu.contains(document.activeElement)) button.focus({ preventScroll: true });
        setTimeout(open, 350, false);
      }
    });
    document.getElementById('guest-mascot').addEventListener('click', () => (mascotsGone ? bringPetBack() : mascotsGoHome()));
    document.addEventListener('pointerdown', e => { if (!menu.contains(e.target) && !button.contains(e.target)) open(false); });
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape' || menu.classList.contains('hidden')) return;
      if (menu.contains(document.activeElement)) button.focus({ preventScroll: true });
      open(false);
    });
  }

  /* ---------- Mascots ----------
     One roams the page on each visit. Every drawing is 100 x 100, faces right and stands on y = 97. "gait" is how it gets
     around. A leg has its hip, the x its foot rests on, half its length, its width, and "at", its turn in the step. */
  const FOX_MASK = `<path d="M-20 -8 L-22 -29 L-8 -19 Q0 -21 8 -19 L22 -29 L20 -8 Q21 4 11 13 Q5 20 0 20 Q-5 20 -11 13 Q-21 4 -20 -8Z" fill="#FFFDF6"/><path d="M-18 -13 L-18.6 -22.6 L-11.6 -17.6Z M18 -13 L18.6 -22.6 L11.6 -17.6Z" fill="#C93A3F" stroke="none"/><path d="M-15 -3 Q-9 -9 -4 -1 Q-10 1.6 -15 -3Z M15 -3 Q9 -9 4 -1 Q10 1.6 15 -3Z" fill="#2A1E28" stroke="#C93A3F" stroke-width="2"/><path d="M0 -17 V-9 M-4 -15 L-3 -10 M4 -15 L3 -10" stroke="#C93A3F" stroke-width="2.4"/><path d="M-17 5 L-9 6 M-14 9.6 L-8 9 M17 5 L9 6 M14 9.6 L8 9" stroke="#C93A3F" stroke-width="2.2"/><path d="M-2.6 9.6 H2.6 L0 12.6Z" fill="#2A1E28" stroke-width="1.4"/><path d="M-4 15.4 Q-1.6 16.6 0 14 Q1.6 16.6 4 15.4" fill="none" stroke-width="1.8"/>`; // the girl's, drawn behind her back and in front of her
  const MASCOTS = [
    { id: 'frog', gait: 'hop', hop: { time: 1.15, ground: 0.6 }, travel: 'leap', line: '#2C5A2E', stride: 72, bob: 13, svg: `
      <g fill="#5E9E42"><path data-s="footFar"/></g><path data-s="shinFar" fill="none" stroke-width="13"/><path data-s="shinFar" fill="none" stroke="#5E9E42" stroke-width="7"/><path data-s="thighFar" fill="none" stroke-width="19"/><path data-s="thighFar" fill="none" stroke="#5E9E42" stroke-width="13"/>
      <path data-s="armFar" fill="none" stroke-width="14"/><path data-s="armFar" fill="none" stroke="#7CC25B" stroke-width="8"/>
      <g data-g="body" data-p="50 95"><path d="M22 78 Q22 52 52 52 Q82 52 82 76 Q82 95 52 95 Q22 95 22 78Z" fill="#7CC25B"/>
      <path d="M46 80 Q46 66 62 66 Q77 66 77 79 Q76 92 62 92 Q46 92 46 80Z" fill="#E4F3B8" stroke="none"/></g>
      <path data-s="armNear" fill="none" stroke-width="14"/><path data-s="armNear" fill="none" stroke="#8ED06A" stroke-width="8"/>
      <path data-s="footNear" fill="#8ED06A"/><path data-s="shinNear" fill="none" stroke-width="13"/><path data-s="shinNear" fill="none" stroke="#67AC49" stroke-width="7"/><path data-s="thighNear" fill="none" stroke-width="21"/><path data-s="thighNear" fill="none" stroke="#67AC49" stroke-width="15"/>
      <g data-g="head" data-p="52 60"><g data-g="throat" data-p="60 54"><ellipse cx="60" cy="58" rx="17" ry="9" fill="#D3EC9E"/></g><circle cx="39" cy="22" r="12" fill="#7CC25B"/><circle cx="73" cy="22" r="12" fill="#7CC25B"/>
        <path d="M24 42 Q24 22 56 22 Q88 22 88 42 Q88 62 56 62 Q24 62 24 42Z" fill="#7CC25B"/>
        <g class="m-ey" data-g="eyes" data-p="60 21" stroke="none"><circle cx="40" cy="21" r="7.5" fill="#FFF"/><circle cx="74" cy="21" r="7.5" fill="#FFF"/><circle cx="42" cy="21" r="4.4" fill="#1F1D1A"/><circle cx="76" cy="21" r="4.4" fill="#1F1D1A"/></g>
        <path d="M36 42 Q57 58 80 42" fill="none"/>
        <g fill="#F2A08F" stroke="none"><ellipse cx="33" cy="47" rx="4.5" ry="3"/><ellipse cx="82" cy="47" rx="4" ry="3"/></g>
        <g data-g="tongue" data-p="77 45"><path d="M76 45 Q90 46 97 34" fill="none" stroke="#E4637A" stroke-width="5"/><path d="M97 26V38M91 29L103 35M103 29L91 35" stroke="#4AA8DB" stroke-width="2.2"/></g></g>
      <g data-g="neck" data-p="56 64"><path d="M28 59 Q56 74 84 58 L85 67 Q56 83 27 68Z" fill="#D8443C" stroke="#7E1F1A"/><g data-g="scarf" data-p="40 70"><path d="M36 69 L30 88 L41 90 L47 72Z" fill="#D8443C" stroke="#7E1F1A"/></g></g>`,
      pose(s, part) {
        /* A frog's hop: a rest, a crouch, a push from the back legs, a long low flight with the legs trailing, then
           down on the front feet while the back legs fold in again. */
        const p = s.step % 1;
        const ground = this.hop.ground;
        const q = p < ground ? 0 : (p - ground) / (1 - ground);
        const w = s.walk;
        const drop = Math.max(0, -s.rise) * s.air;
        const crouch = glide((p - 0.3) / 0.17) * (1 - glide((p - 0.5) / 0.09)) * w;
        const landed = bump(p, 0.02, 0.24) * w;
        const long = Math.max(glide((p - 0.5) / 0.14) * (1 - glide((q - 0.5) / 0.48)) * w, s.air * (1 - 0.7 * drop));
        const front = Math.max((q ? glide((q - 0.35) / 0.4) : 1 - glide(p / 0.14)) * w * (s.step ? 1 : 0), drop);
        const root = part('root');
        root.y -= 2.5 * front * w;
        const body = part('body');
        const head = part('head');
        root.y -= 4 * this.bob * q * (1 - q) * w;
        root.r += (q ? mix(-13, 6, glide(q)) : -13 * glide((p - 0.5) / 0.1) + (s.step ? 6 * (1 - glide(p / 0.14)) : 0)) * w;
        body.sx *= 1 + 0.12 * long + 0.06 * crouch + 0.05 * landed;
        body.sy *= 1 - 0.24 * long - 0.14 * crouch - 0.1 * landed;
        body.y -= 5 * long;
        head.x += 13 * long + 3 * crouch + 3 * front;
        head.y += 11 * long + 8 * crouch + 5 * landed;
        head.r += 7 * long - 5 * front;
        Object.assign(part('neck'), { x: head.x - 1.5 * long, y: head.y, r: head.r * 0.6 });
        part('scarf').r = 44 * long + 3 * wave(s.t, 2) - 14 * landed;
        const calmly = (1 - w) * (1 - s.air) * (1 - s.act);
        const puff = Math.max(Math.pow(Math.max(0, wave(s.t, 1.9)), 2) * calmly, bump(p, 0.12, 0.34) * w);
        Object.assign(part('throat'), { sx: 0.7 + 0.3 * puff, sy: 0.3 + 0.75 * puff });
        const lick = Math.max(bump(s.trick, 0.35, 0.95), bump(s.trick, 1.25, 1.85));
        Object.assign(part('tongue'), { sx: Math.max(0.01, lick), sy: Math.max(0.01, lick), o: lick > 0.02 ? 1 : 0 });
        head.r -= 5 * lick;

        const onBody = (x, y) => [50 + (x - 50) * body.sx + body.x, 95 + (y - 95) * body.sy + body.y];
        const shape = {};
        const line = (a, b) => `M${num(a[0])} ${num(a[1])}L${num(b[0])} ${num(b[1])}`;
        [['Near', 0, 0], ['Far', 7, -4]].forEach(([n, dx, dy]) => {
          const hip = onBody(33 + dx, 83 + dy / 2);
          const ankle = [mix(17 + dx, hip[0] - 33, long), mix(91, hip[1] + 5 + dy, long) - 15 * Math.sin(Math.PI * long)];
          const ax = ankle[0] - hip[0];
          const ay = ankle[1] - hip[1];
          const far = Math.min(35.5, Math.hypot(ax, ay));
          const out = Math.sqrt(18 * 18 - far * far / 4);
          const knee = [hip[0] + ax / 2 + ay / Math.hypot(ax, ay) * out * -1 * Math.sign(ax), hip[1] + ay / 2 - Math.abs(ax) / Math.hypot(ax, ay) * out];
          shape[`thigh${n}`] = line(hip, knee);
          shape[`shin${n}`] = line(knee, ankle);
          /* The webbed foot lies flat, then trails behind with its toes spread */
          const deg = 178 * long;
          const wide = mix(3.2, 7, long);
          const at = (x, y) => turn([ankle[0] + x, ankle[1] + 2.5 * (1 - long) + y], ankle, deg).map(num).join(' ');
          shape[`foot${n}`] = `M${at(-4, -3)}L${at(17, -wide)}Q${at(15, -wide / 2)} ${at(21, 0)}Q${at(15, wide / 2)} ${at(17, wide)}L${at(-4, 3)}Z`;
        });
        /* Front legs: tucked back in flight, then reaching out for the landing */
        [['Near', 44], ['Far', 74]].forEach(([n, x]) => {
          const top = onBody(x + 4, 78);
          const tuck = long * (1 - front);
          const hand = [x + 3 * front + mix(0, n === 'Near' ? 2 : -6, tuck), 93.5 - 9 * tuck - 3 * front * long + 1.5 * front * (q ? 1 : 0)];
          const bend = [(top[0] + hand[0]) / 2 - 4 - 3 * crouch, (top[1] + hand[1]) / 2 + 1];
          shape[`arm${n}`] = `M${num(top[0])} ${num(top[1])}Q${num(bend[0])} ${num(bend[1])} ${num(hand[0])} ${num(hand[1])}L${num(hand[0] + 7 - 2 * tuck)} ${num(hand[1] + 3 * tuck)}`;
        });
        return shape;
      } },
    { id: 'penguin', gait: 'waddle', travel: 'leap', line: '#1E2F3A', stride: 9, lift: 5, bob: 1.6, stay: 0.55, feet: { footA: { at: 0 }, footB: { at: 0.5 } }, svg: `
      <g data-g="body" data-p="52 95"><g data-g="rump" data-p="34 80"><path d="M34 71 L9 85 L34 91Z" fill="#3B5874"/></g></g>
      <g data-g="feet" data-p="50 90"><g data-g="footA" data-p="40 90"><path d="M32 88 Q26 97 32 97 H49 Q51 91 45 87Z" fill="#F2A33C" stroke="#8A5208" stroke-width="2.4"/></g><g data-g="footB" data-p="64 90"><path d="M57 87 Q53 97 57 97 H75 Q77 90 69 88Z" fill="#F2A33C" stroke="#8A5208" stroke-width="2.4"/></g></g>
      <g data-g="body" data-p="52 95">
      <path d="M56 17 C78 17 91 29 91 47 C91 56 89 62 89 70 C89 86 75 93 56 93 C37 93 24 86 24 70 C24 62 21 56 21 47 C21 29 34 17 56 17Z" fill="#4A6C8C"/>
      <path d="M38 74 C38 62 46 56 59 56 C74 56 81 63 81 73 C80 84 71 89 59 89 C46 89 38 84 38 74Z" fill="#FBF7EC" stroke="none"/>
      <g data-g="wingA" data-p="33 57"><path d="M29 54 C21 61 15 73 17 84 C18 88 23 87 26 83 C32 76 36 68 36 60" fill="#3B5874"/></g>
      <g data-g="wingB" data-p="80 57"><path d="M84 54 C92 61 97 73 95 84 C94 88 89 87 86 83 C80 76 77 68 77 60" fill="#3B5874"/></g>
      <g data-g="head" data-p="57 56"><path d="M36 44 C35 31 48 27 59 34 C68 27 83 31 82 44 C81 56 72 60 59 60 C46 60 37 56 36 44Z" fill="#FBF7EC" stroke="none"/>
        <g class="m-ey" data-g="eyes" data-p="60 42" stroke="none"><ellipse cx="49" cy="42" rx="4" ry="5" fill="#1F1D1A"/><ellipse cx="72" cy="42" rx="4" ry="5" fill="#1F1D1A"/><circle cx="50.4" cy="40.2" r="1.5" fill="#FFF"/><circle cx="73.4" cy="40.2" r="1.5" fill="#FFF"/></g>
        <path d="M54 50 Q61 61 69 50Z" fill="#B8485C" stroke="#8A5208" stroke-width="2"/><path d="M52 49 Q61 41 71 49 Q61 54 52 49Z" fill="#F2A33C" stroke="#8A5208" stroke-width="2.2"/>
        <g fill="#F2A7A0" stroke="none"><ellipse cx="43" cy="51" rx="4" ry="2.6"/><ellipse cx="78" cy="51" rx="3.4" ry="2.4"/></g>
        <path d="M31 21 Q30 3 42 2 Q58 -2 73 3 Q81 5 81 21Z" fill="#F0B94A" stroke="#8A5208"/>
        <path d="M30 17 Q56 10 82 17 Q88 25 98 31 Q90 36 78 30 Q56 23 36 31 Q22 38 14 33 Q25 26 30 17Z" fill="#E8794A" stroke="#8A3B18"/>
        <path d="M57 3 V12 M53 5.5 L61 9.7 M61 5.5 L53 9.7" stroke="#FFF" stroke-width="2"/><path d="M25 30 Q56 16 88 29" fill="none" stroke="#FFD9B8" stroke-width="1.6" stroke-dasharray="3 4"/></g></g>`,
      pose(s, part, reach, c) {
        ['footA', 'footB'].forEach(name => {
          const f = footAt(this, s, name);
          Object.assign(part(name), { x: f.x, y: -5 * f.up, r: 16 * f.up });
        });
        /* Flippers hang from the shoulders, held a little out for balance, and swing by turns */
        const flap = 6 * wave(s.t, 26) * s.air;
        const out = 5 + 1.5 * wave(s.t, 1.8) * (1 - s.walk) + 7 * s.walk + 38 * s.air;
        part('wingA').r = out + 7 * Math.sin(c) * s.walk + flap;
        part('wingB').r = -out + 7 * Math.sin(c) * s.walk - flap;
        part('rump').r = (4 + 4 * Math.sin(c)) * s.walk;
        /* Down on the belly, a slide, and back up */
        const down = glide(s.trick / 0.45) * (1 - glide((s.trick - 1.8) / 0.5)) * (s.trick ? 1 : 0);
        const root = part('root');
        root.r += 78 * down;
        root.x += -27 * down + 9 * (glide((s.trick - 0.3) / 1.4) - 0.5) * down;
        root.y += -30 * down - 4 * bump(down, 0, 1);
        part('head').r -= 20 * down;
        part('wingB').r += 36 * down;
        part('wingA').r -= 6 * down;
      } },
    { id: 'raven', gait: 'bird', travel: 'fly', line: '#10131D', stride: 15, lift: 7, bob: 1, legs: {
      a: { hip: [42, 78], x: 38, len: 10, w: 3.4, fill: '#6A7185', bend: 1, at: 0, foot: 0, toe: 6, heel: 3, claw: 5, air: [-16, -12] },
      b: { hip: [55, 78], x: 58, len: 10, w: 3.4, fill: '#6A7185', bend: 1, at: 0.5, foot: 0, toe: 6, heel: 3, claw: 5, air: [-18, -13] } }, svg: `
      <g data-g="body" data-p="48 76"><g data-g="rump" data-p="28 70"><path d="M28 62 L2 74 L8 79 L4 86 L34 80Z" fill="#262C3D"/></g></g>
      {s:b}{s:a}
      <g data-g="body" data-p="48 76"><g data-g="wingFar" data-p="56 56"><path d="M56 54 C48 34 30 18 6 14 L12 24 L4 28 L14 36 L8 42 L22 48 L20 54 L36 60Z" fill="#3A4668"/></g>
      <path d="M22 66 C24 46 44 44 54 36 L78 44 C80 66 68 84 46 84 C32 84 22 78 22 66Z" fill="#343B52"/></g>
      <g data-g="head" data-p="60 48"><g data-g="jaw" data-p="76 39"><path d="M74 38 L99 40.5 Q91 45.5 84 46 Q79 46.5 73 45Z" fill="#6A7185"/><g data-g="mouth" data-p="76 39"><path d="M76 38 L94 40.6 L78 42.5Z" fill="#B8485C" stroke="none"/></g></g>
        <path d="M74 26.5 C84 24.5 97 28 105 39 Q106 41.5 104 43 Q101 40.5 96 40 Q84 39 74 39Z" fill="#6A7185" stroke="none"/><path d="M74 26.5 C84 24.5 97 28 105 39 Q106 41.5 104 43 Q102 41 99 40.5" fill="none"/><path d="M80 39.2 Q90 39 99 40.5" fill="none" stroke-width="1.8"/><path d="M85 32 L89.5 33" fill="none" stroke-width="1.8"/>
        <path d="M44 34 Q42 14 62 13 Q82 13 81 34 Q80 48 70 52 L66 47 L62 53 L57 47 L52 51 Q45 46 44 34Z" fill="#343B52"/>
        <path d="M50 16 L43 8 L55 12 L53 4 L63 13" fill="#343B52"/>
        <g class="m-ey" data-g="eyes" data-p="60 29" stroke="none"><circle cx="68" cy="29" r="7" fill="#FFF"/><circle cx="70" cy="29" r="4.2" fill="#10131D"/></g>
        <g data-g="caw" data-p="100 42"><path d="M108 28 L117 22 M111 37 L121 36 M107 49 L116 54" fill="none" stroke="#4B5A86"/></g></g>
      <g data-g="body" data-p="48 76"><g data-g="fold" data-p="50 56"><path d="M52 52 C36 50 24 58 14 74 L26 73 L24 80 L36 76 L38 81 C52 78 58 66 52 52Z" fill="#4B5A86"/></g>
      <g data-g="wing" data-p="54 57"><path d="M56 54 C48 34 30 18 6 14 L12 24 L4 28 L14 36 L8 42 L22 48 L20 54 L36 60Z" fill="#4B5A86"/></g></g>`,
      pose(s, part, reach, c) {
        /* Like a real bird, the head stays put and then darts forward, twice in a step */
        const p = (((s.step * 2) % 1) + 1) % 1;
        part('head').x += (p < 0.6 ? 2.6 - 5.2 * p / 0.6 : -2.6 + 5.2 * glide((p - 0.6) / 0.4)) * s.walk;
        part('body').y += -1 * Math.abs(Math.sin(c)) * s.walk;
        part('body').r += 1.6 * Math.sin(2 * c) * s.walk;
        part('rump').r = 4 * Math.sin(2 * c + 1) * s.walk + 2 * wave(s.t, 1.6);
        const caw = Math.max(bump(s.trick, 0.3, 0.75), bump(s.trick, 0.95, 1.45));
        Object.assign(part('head'), { r: part('head').r - 11 * caw, x: part('head').x + 2 * caw });
        part('jaw').r = 24 * caw; // closed, both halves meet along the mouth line
        part('mouth').o = Math.min(1, caw * 4);
        Object.assign(part('caw'), { o: caw, sx: 0.6 + 0.5 * caw, sy: 0.6 + 0.5 * caw });
        part('fold').r = -7 * caw;
        flapWings(s, part, { fold: 74, mid: 4, beat: 29 }, ['wing', 1], ['wingFar', 0.9]);
      } },
    { id: 'dragon', gait: 'four', travel: 'fly', line: '#1F4F7A', stride: 16, lift: 6, bob: 1.7, legs: fourLegs([26, 74], [59, 75], 10, 8.6, 10, '#83C9F4', '#6DB6E6'),
      tail: { p: [[20, 72], [10, 74], [2, 68], [1, 57]], w: 8, fill: '#83C9F4', swing: 7 }, svg: `
      {o:tail}{f:tail}<g data-g="tip" data-p="13 72"><path d="M5 74 L12 57 L22 73 L13 70Z" fill="#CFEBFF"/></g>
      {x:hindFar}{x:foreFar}{o:hind}{o:fore}
      <g data-g="body" data-p="48 74"><path d="M17 64 L15 53 L26 57 L29 48 L38 55Z" fill="#CFEBFF"/>
      <path d="M15 72 Q15 56 35 55 H68 Q80 58 78 74 Q76 87 60 87 H30 Q15 87 15 72Z" fill="#83C9F4"/><path d="M64 58 Q77 60 76.5 73 Q75 84 63 85.3 Q55 72 64 58Z" fill="#F2FAFF" stroke="none"/><path d="M61 68 H76 M61.5 76 H75" stroke="#A8D4EE" stroke-width="2.2"/></g>
      {f:hind}{f:fore}
      <g data-g="body" data-p="48 74"><g data-g="wing" data-p="45 60"><path d="M48 54 C44 34 30 22 10 20 L17 32 L9 40 L22 46 L20 56 L39 66 Q51 65 48 54Z" fill="#CFEBFF"/><path d="M42 57 Q34 42 20 30 M38 60 L24 45" fill="none" stroke="#7FB9DD" stroke-width="2.2"/></g>
      <g data-g="fold" data-p="45 62"><path d="M46 57 L20 38 L23 50 L13 53 L27 61 L25 68 L40 68 Q51 66 46 57Z" fill="#CFEBFF"/><path d="M42 61 L24 50" fill="none" stroke="#7FB9DD" stroke-width="2.2"/></g></g>
      <g data-g="head" data-p="60 60"><g transform="translate(12.4 6.7) scale(0.88)"><path d="M42 18 L32 2 L52 10Z M70 12 L80 0 L82 18Z" fill="#FFF1CF"/>
        <path d="M30 26 L20 22 L28 36 L19 38 L30 46" fill="#CFEBFF"/>
        <path d="M28 34 C28 14 44 8 58 8 C76 8 84 20 84 30 C94 32 96 40 92 47 C88 56 74 58 58 58 C40 58 28 52 28 34Z" fill="#83C9F4"/>
        <g class="m-ey" data-g="eyes" data-p="60 32" stroke="none"><ellipse cx="52" cy="32" rx="7" ry="8.5" fill="#FFF"/><ellipse cx="76" cy="31" rx="6" ry="8" fill="#FFF"/><ellipse cx="54" cy="33" rx="4.6" ry="6" fill="#17324C"/><ellipse cx="77.5" cy="32" rx="4" ry="5.8" fill="#17324C"/><circle cx="55.5" cy="30" r="1.7" fill="#FFF"/><circle cx="79" cy="29" r="1.6" fill="#FFF"/></g>
        <path d="M60 48 Q74 54 88 45" fill="none" stroke-width="2.6"/><g fill="#1F4F7A" stroke="none"><circle cx="84" cy="39" r="1.5"/><circle cx="90" cy="39" r="1.5"/></g>
        <ellipse cx="44" cy="45" rx="4.5" ry="3" fill="#F7A9B5" stroke="none"/></g></g>
      <g data-g="puff" data-p="94 50"><g fill="#FFF" stroke="#7FB9DD" stroke-width="2.2"><circle cx="99" cy="56" r="6"/><circle cx="107" cy="50" r="8"/><circle cx="110" cy="62" r="6"/></g></g>`,
      pose(s, part) {
        const blow = glide((s.trick - 0.55) / 1.1);
        const breath = bump(s.trick, 0, 0.6);
        part('head').r += -9 * breath + 5 * bump(s.trick, 0.5, 1.7);
        part('body').sy *= 1 + 0.04 * breath;
        Object.assign(part('puff'), { x: -6 + 16 * blow, y: -5 * blow, sx: 0.3 + 0.9 * blow, sy: 0.3 + 0.9 * blow, o: bump(blow, 0, 1) });
        const open = flapWings(s, part, { fold: 14, mid: -14, beat: 27 }, ['wing', 1]);
        Object.assign(part('wing'), { x: -10 * open, y: 3 * open }); // clear of the head and its spines
        part('fold').r += 4 * wave(s.t, 2.2) + 3 * Math.sin(s.step * 12.57) * s.walk;
      } },
    { id: 'lion', gait: 'four', travel: 'leap', line: '#66758C', stride: 17, lift: 6, bob: 1.8, legs: fourLegs([27, 73], [58, 74], 9, 9, 10, '#FFF', '#E3EAF2'),
      tail: { p: [[21, 66], [12, 63], [7, 54], [8, 44]], w: 4, fill: '#FFF', swing: 8 }, svg: `
      {o:tail}{f:tail}<g data-g="tip" data-p="8 45"><path d="M8 46 Q-4 34 9 24 Q20 34 8 46Z" fill="#BCD3EA"/></g>
      {x:hindFar}{x:foreFar}{o:hind}{o:fore}
      <g data-g="body" data-p="48 72"><path d="M16 70 Q16 54 36 54 H70 Q80 58 78 74 Q76 86 60 86 H30 Q16 86 16 70Z" fill="#FFF"/></g>
      {f:hind}{f:fore}
      <g data-g="head" data-p="60 60"><path d="M100.0 42.7 Q105.5 45.8 105.5 49.4 Q101.3 55.8 94.1 55.7 Q97.9 60.6 96.2 63.9 Q89.7 68.1 83.1 65.2 Q84.5 71.2 81.6 73.6 Q73.8 74.9 69.1 69.7 Q67.8 75.7 64.1 76.8 Q56.5 74.9 54.3 68.4 Q48.6 72.6 41.2 69.9 Q38.8 67.0 41.4 61.4 Q34.4 63.1 28.8 57.8 Q27.8 54.2 32.6 50.1 Q25.4 48.9 22.6 41.9 Q23.2 38.3 29.3 36.3 Q23.3 32.4 23.7 25.0 Q25.9 21.9 32.3 22.5 Q28.5 16.6 32.0 10.0 Q35.3 8.0 40.9 11.0 Q39.9 4.2 46.0 -0.5 Q49.8 -1.1 53.7 3.8 Q55.7 -2.8 63.2 -4.7 Q67.0 -3.7 68.4 2.2 Q72.0 -3.2 77.9 -2.9 Q82.8 0.0 82.5 6.5 Q87.3 2.3 91.0 3.5 Q96.0 9.3 93.7 15.8 Q99.7 13.9 102.6 16.4 Q104.7 23.6 99.8 28.6 Q106.2 29.2 107.7 32.6 Q106.6 40.0 100.0 42.7Z" fill="#F7FAFD"/><path d="M90.0 39.5 Q94.2 41.7 94.2 45.1 Q90.9 51.2 85.2 51.7 Q87.7 55.7 86.0 58.6 Q79.9 62.3 74.7 60.0 Q74.9 64.6 71.9 66.4 Q64.7 66.6 61.4 62.1 Q57.2 65.8 50.3 64.3 Q47.6 62.0 48.8 57.5 Q43.2 58.7 38.0 54.0 Q36.9 50.7 40.2 47.4 Q34.8 45.7 32.7 39.1 Q33.4 35.8 38.0 34.5 Q34.2 30.4 35.8 23.7 Q38.1 21.2 42.8 22.3 Q41.6 16.9 46.5 11.9 Q49.8 10.8 53.3 14.0 Q55.0 8.7 61.8 6.8 Q65.2 7.4 66.6 11.9 Q69.8 8.0 75.1 8.6 Q79.5 11.5 79.2 16.5 Q83.3 14.1 86.4 15.7 Q90.1 21.6 87.8 26.6 Q92.6 26.5 94.4 29.4 Q94.6 36.3 90.0 39.5Z" fill="#D6E4F1" stroke="#A9BFD6" stroke-width="2"/>
        <circle cx="44" cy="19" r="6.5" fill="#FFF"/><circle cx="84" cy="19" r="6.5" fill="#FFF"/>
        <path d="M42 34 Q42 16 64 16 Q86 16 86 34 Q86 56 64 56 Q42 56 42 34Z" fill="#FFF"/>
        <g class="m-ey" data-g="eyes" data-p="60 33" stroke="none"><ellipse cx="55" cy="33" rx="4.2" ry="5.2" fill="#2B6CB0"/><ellipse cx="76" cy="33" rx="4.2" ry="5.2" fill="#2B6CB0"/><circle cx="56.5" cy="31" r="1.5" fill="#FFF"/><circle cx="77.5" cy="31" r="1.5" fill="#FFF"/></g>
        <path d="M61 41 H71 L66 46Z" fill="#E58FA0" stroke-width="1.6"/><path d="M58 48 Q62 52 66 47 Q70 52 74 48" fill="none" stroke-width="2.4"/><g data-g="roar" data-p="66 48"><ellipse cx="66" cy="51" rx="7" ry="6" fill="#B8485C"/></g><g data-g="sound" data-p="92 34"><path d="M108 24 Q116 35 108 46 M115 16 Q127 35 115 54" fill="none" stroke="#E0912B" stroke-width="3"/></g></g>
      <g data-g="neck" data-p="62 62"><path d="M38 60 Q36 70 45 71 Q46 79 54 77 Q60 86 66 79 Q74 83 77 75 Q87 75 88 66 L92 58 Q64 72 38 60Z" fill="#F7FAFD"/><path d="M50 69 Q52 73 55 74 M78 68 Q77 72 74 74" fill="none" stroke="#A9BFD6" stroke-width="2.2"/>
        <path d="M41 60 Q64 82 89 59" fill="none" stroke="#2B3040" stroke-width="3.4"/><g fill="#E3B24C" stroke="none"><circle cx="50" cy="66.4" r="2.1"/><circle cx="79" cy="66" r="2.1"/></g>
        <g data-g="charm" data-p="65 70"><g data-g="tassel" data-p="65 81"><path d="M63 81 H67 L68.2 88 Q65 89.6 61.8 88Z" fill="#3F78C9" stroke="#1E2F5C" stroke-width="1.8"/><circle cx="65" cy="81.4" r="1.9" fill="#E3B24C" stroke="#1E2F5C" stroke-width="1.2"/></g>
          <circle cx="65" cy="74.4" r="6.6" fill="#24479A" stroke="#1E2F5C" stroke-width="2.6"/><circle cx="65" cy="74.4" r="5.5" fill="none" stroke="#E3B24C" stroke-width="1.3"/><path d="M65 70.2 L66.2 73.1 L69.3 73.3 L66.9 75.3 L67.7 78.3 L65 76.7 L62.3 78.3 L63.1 75.3 L60.7 73.3 L63.8 73.1Z" fill="#FFE9A8" stroke="none"/></g></g>`,
      pose(s, part, reach, c) {
        followHead(part);
        /* The pendant hangs from the chain, and its tassel swings a little after it */
        part('charm').r = 11 * Math.sin(2 * c - 0.9) * s.walk + 2.2 * wave(s.t, 1.8) + 16 * s.air - part('neck').r;
        part('tassel').r = 9 * Math.sin(2 * c - 1.7) * s.walk + 2.6 * wave(s.t, 1.8, -0.8) + 12 * s.air;
        const roar = glide((s.trick - 0.35) / 0.35) * (1 - glide((s.trick - 1.5) / 0.4)) * (s.trick ? 1 : 0);
        part('head').r += 5 * bump(s.trick, 0, 0.5) - 9 * roar + 0.8 * roar * wave(s.t, 40);
        Object.assign(part('roar'), { sx: 0.3 + 0.7 * roar, sy: Math.max(0.05, roar), o: roar > 0.05 ? 1 : 0 });
        Object.assign(part('sound'), { o: roar, x: 3 * wave(s.t, 14) * roar - 5 * (1 - roar) });
        part('charm').r += 3 * roar * wave(s.t, 24);
      } },
    { id: 'reindeer', gait: 'four', travel: 'leap', line: '#5B3A20', stride: 20, lift: 5, bob: 2, legs: longLeap(fourLegs([27, 67], [53, 69], 7, 12.4, 10, '#BE8E60', '#8F6440', '#7D5230')), svg: `
      <g data-g="body" data-p="44 68"><g data-g="rump" data-p="23 58"><path d="M20 60 Q8 56 10 48 Q20 48 26 56Z" fill="#FFF3DF"/></g></g>
      {x:hindFar}{x:foreFar}{o:hind}{o:fore}
      <g data-g="body" data-p="44 68"><path d="M16 64 Q16 52 34 52 H58 Q74 52 72 68 Q70 80 54 80 H32 Q16 80 16 64Z" fill="#BE8E60"/></g>
      {f:hind}{b:hind}{f:fore}{b:fore}
      <g data-g="neck" data-p="62 62"><path d="M50 54 Q50 40 60 38 L78 46 Q80 62 70 72 L66 66 L61 74 L57 66 L52 68Z" fill="#FFF3DF"/></g>
      <g data-g="head" data-p="62 50"><path d="M58 24 Q44 20 40 4 M47 15 Q38 16 32 11 M72 21 Q76 12 90 5 M79 13 Q88 17 96 15 M44 10 Q50 6 50 1 M83 9 Q80 4 82 0" fill="none" stroke="#5B3A20" stroke-width="6.5"/>
        <path d="M58 24 Q44 20 40 4 M47 15 Q38 16 32 11 M72 21 Q76 12 90 5 M79 13 Q88 17 96 15 M44 10 Q50 6 50 1 M83 9 Q80 4 82 0" fill="none" stroke="#C9A06E" stroke-width="2.8"/>
        <path d="M54 30 Q40 24 36 32 Q42 40 54 38Z" fill="#BE8E60"/>
        <path d="M52 34 Q52 20 67 20 Q80 21 82 33 Q96 36 96 44 Q94 53 80 53 Q54 54 52 34Z" fill="#BE8E60"/>
        <path d="M80 37 Q95 37 96 44 Q94 53 80 52 Q74 46 80 37Z" fill="#FFF3DF" stroke="none"/><ellipse cx="93" cy="40" rx="5" ry="4" fill="#3B2616" stroke="none"/><path d="M80 48 Q86 50 91 47" fill="none" stroke-width="2.2"/>
        <g class="m-ey" data-g="eyes" data-p="60 33" stroke="none"><ellipse cx="70" cy="33" rx="4" ry="5.2" fill="#1F1D1A"/><circle cx="71.5" cy="31" r="1.5" fill="#FFF"/></g>
        <ellipse cx="67" cy="43" rx="4" ry="2.6" fill="#EFA08C" stroke="none"/>
        <path d="M54 25 Q46 28 42 23 M54 25 Q52 17 57 14" stroke="#2E7D4F" stroke-width="3.6" fill="none"/><g fill="#3F62B8" stroke="#22386E" stroke-width="1.4"><circle cx="54" cy="24" r="3.2"/><circle cx="48" cy="27" r="2.8"/><circle cx="60" cy="20" r="2.8"/></g></g>
      <g data-g="neck" data-p="62 62"><path d="M50 52 Q62 62 78 53 L77 61 Q62 70 50 60Z" fill="#2E7D4F" stroke="#174A2C"/>
      <g data-g="bell" data-p="67 60"><circle cx="68" cy="67" r="5.5" fill="#F3BE3E" stroke="#8A5F0C" stroke-width="2.2"/></g><g data-g="ring" data-p="74 67"><g fill="none" stroke="#E0912B" stroke-width="2.8"><path d="M80 63 Q86 67 82 73 M87 59 Q97 67 89 78"/></g></g></g>`,
      pose(s, part, reach, c) {
        followHead(part);
        const shake = bump(s.trick, 0.2, 2);
        part('head').r += 7 * shake * wave(s.trick, 13);
        part('bell').r = 26 * shake * wave(s.trick, 13, -1) + 14 * Math.sin(2 * c) * s.walk;
        Object.assign(part('ring'), { o: shake, sx: 0.8 + 0.25 * shake * Math.abs(wave(s.trick, 13)), sy: 0.8 + 0.25 * shake * Math.abs(wave(s.trick, 13)) });
        part('rump').r = 14 * wave(s.t, 9) * Math.max(0, wave(s.t, 0.8)) + 8 * Math.sin(2 * c) * s.walk;
      } },
    { id: 'owl', gait: 'waddle', travel: 'fly', line: '#54341A', stride: 8, lift: 5, bob: 1.4, feet: { footA: { at: 0 }, footB: { at: 0.5 } }, svg: `
      <g data-g="footA" data-p="38 90"><path d="M32 90 Q28 97 32 97 H46 Q48 91 43 88Z" fill="#F0A13A" stroke="#8A5208" stroke-width="2.4"/></g><g data-g="footB" data-p="62 90"><path d="M57 88 Q52 91 54 97 H68 Q72 97 68 90Z" fill="#F0A13A" stroke="#8A5208" stroke-width="2.4"/></g>
      <g data-g="body" data-p="50 94"><g data-g="wing" data-p="27 60"><path d="M26 52 Q8 44 -6 24 Q-8 44 0 54 L-5 58 L5 64 L2 70 L24 74Z" fill="#8A5A2F"/></g><g data-g="wingFar" data-p="73 60"><path d="M74 52 Q92 44 106 24 Q108 44 100 54 L105 58 L95 64 L98 70 L76 74Z" fill="#8A5A2F"/></g>
      <path d="M18 56 C18 30 30 20 50 20 C70 20 82 30 82 56 C82 82 70 92 50 92 C30 92 18 82 18 56Z" fill="#B98350"/>
      <path d="M32 70 C32 60 40 58 50 58 C60 58 68 60 68 70 C68 84 60 90 50 90 C40 90 32 84 32 70Z" fill="#FBE9CB" stroke="none"/><path d="M39 70 l4 4 4 -4 M53 70 l4 4 4 -4 M46 79 l4 4 4 -4" fill="none" stroke="#B98350" stroke-width="2.6"/>
      <g data-g="fold" data-p="25 54"><path d="M20 50 Q10 66 24 82 Q34 72 30 54Z" fill="#8A5A2F"/></g><g data-g="foldFar" data-p="75 54"><path d="M80 50 Q90 66 76 82 Q66 72 70 54Z" fill="#8A5A2F"/></g>
      <g data-g="head" data-p="50 58"><path d="M20 34 L16 18 L34 26 M80 34 L84 18 L66 26" fill="#8A5A2F"/>
        <circle cx="36" cy="44" r="15" fill="#FBE9CB"/><circle cx="64" cy="44" r="15" fill="#FBE9CB"/>
        <g class="m-ey" data-g="eyes" data-p="60 45" stroke="none"><circle cx="37" cy="45" r="8" fill="#F5B83D"/><circle cx="65" cy="45" r="8" fill="#F5B83D"/><circle cx="38" cy="46" r="4.5" fill="#1F1D1A"/><circle cx="66" cy="46" r="4.5" fill="#1F1D1A"/></g>
        <path d="M27 43 A10 10 0 0 1 47 43Z M55 43 A10 10 0 0 1 75 43Z" fill="#D9A874" stroke-width="2.4"/>
        <path d="M45 50 H55 L50 60Z" fill="#F0A13A" stroke-width="2.4"/>
        <path d="M24 25 Q40 0 70 6 Q88 10 91 30 Q80 20 74 26 Q50 16 24 25Z" fill="#4470B8" stroke="#1E3A6B"/><path d="M42 10 Q46 16 47 20 M59 5 Q62 14 62 21" stroke="#A9C6F2" stroke-width="3.4" fill="none"/>
        <path d="M22 24 Q50 14 77 26 L76 33 Q50 22 23 32Z" fill="#FFF" stroke="#1E3A6B"/><circle cx="91" cy="33" r="6.5" fill="#FFF" stroke="#1E3A6B"/></g></g>
      <g data-g="zzz" data-p="94 26"><g fill="none" stroke="#4470B8" stroke-width="3"><path d="M96 14 h8 l-8 9 h8 M107 -2 h10 l-10 11 h10"/></g></g>`,
      pose(s, part, reach, c) {
        ['footA', 'footB'].forEach(name => {
          const f = footAt(this, s, name);
          Object.assign(part(name), { x: f.x, y: -5 * f.up - 5 * s.air, r: 14 * f.up + 30 * s.air });
        });
        part('fold').r = 4 + 7 * Math.max(0, Math.sin(c)) * s.walk;
        part('foldFar').r = -4 - 7 * Math.max(0, -Math.sin(c)) * s.walk;
        /* Nods off, sinks, and wakes with a start */
        const nap = glide(s.trick / 0.4) * (1 - glide((s.trick - 1.95) / 0.3));
        const puff = (s.trick * 0.7) % 1;
        part('eyes').sy = Math.min(part('eyes').sy, 1 - 0.92 * nap);
        part('head').y += 3.5 * nap + 0.8 * wave(s.t, 2.4) * nap;
        part('head').r += 7 * nap - 4 * bump(s.trick, 1.95, 2.4);
        part('body').sy *= 1 - 0.03 * nap;
        Object.assign(part('zzz'), { o: nap * Math.min(1, 2.5 * bump(puff, 0, 1)), y: 3 - 7 * puff, x: 2 * wave(s.t, 3) });
        flapWings(s, part, { fold: 100, mid: -6, beat: 26 }, ['wing', 1], ['wingFar', -1]);
      } },
    { id: 'bear', gait: 'four', travel: 'leap', line: '#5E6F80', stride: 14, lift: 5, bob: 1.6, legs: fourLegs([31, 77], [58, 78], 13, 5.6, 9, '#FFF', '#DCE6EC'), svg: `
      <g data-g="body" data-p="46 74"><g data-g="rump" data-p="17 66"><circle cx="14" cy="66" r="7" fill="#FFF"/></g></g>
      {x:hindFar}{x:foreFar}{o:hind}{o:fore}
      <g data-g="body" data-p="46 74"><path d="M12 72 Q12 50 38 50 H66 Q82 54 80 74 Q78 88 60 88 H32 Q12 88 12 72Z" fill="#FFF"/></g>
      {f:hind}{f:fore}
      <g data-g="head" data-p="58 60"><circle cx="40" cy="17" r="9.5" fill="#FFF"/><circle cx="82" cy="17" r="9.5" fill="#FFF"/><circle cx="40.5" cy="18" r="4.5" fill="#F3B9BE" stroke="none"/><circle cx="81.5" cy="18" r="4.5" fill="#F3B9BE" stroke="none"/>
        <path d="M31 38 C31 18 44 11 61 11 C78 11 92 18 92 38 C92 56 78 62 61 62 C44 62 31 56 31 38Z" fill="#FFF"/>
        <ellipse cx="67" cy="46" rx="14" ry="10.5" fill="#E8F0F4" stroke="none"/>
        <g class="m-ey" data-g="eyes" data-p="60 35" stroke="none"><circle cx="51" cy="35" r="4" fill="#1F1D1A"/><circle cx="80" cy="35" r="4" fill="#1F1D1A"/><circle cx="52.4" cy="33.4" r="1.4" fill="#FFF"/><circle cx="81.4" cy="33.4" r="1.4" fill="#FFF"/></g>
        <ellipse cx="67" cy="41" rx="5.6" ry="4" fill="#2D3640" stroke="none"/><path d="M67 45 V48 M60 49 Q64 53 67 49 Q70 53 74 49" fill="none" stroke-width="2.4"/>
        <g fill="#F6B3B8" stroke="none"><ellipse cx="43" cy="45" rx="4.5" ry="3"/><ellipse cx="87" cy="45" rx="3" ry="2.6"/></g></g>
      <g data-g="neck" data-p="60 64"><path d="M36 57 Q60 71 86 56 L85 65 Q60 79 37 66Z" fill="#8A4FA3" stroke="#4E2561"/><g data-g="scarf" data-p="47 68"><path d="M42 68 L38 85 L49 86 L52 71Z" fill="#8A4FA3" stroke="#4E2561"/><path d="M40 79 L50 80" stroke="#E7C9F2" stroke-width="3"/></g></g>
      <g data-g="toes" data-p="0 0"><path d="M3 -3 H6.5 M3 1.5 H6.5" fill="none" stroke-width="2"/></g>
      <g data-g="ball" data-p="99 65"><circle cx="99" cy="57" r="8" fill="#FFF" stroke="#7FB9DD" stroke-width="2.4"/></g><g data-g="flakes" data-p="99 43"><path d="M109 32 V38 M106 35 H112 M116 46 V52 M113 49 H119" fill="none" stroke="#7FB9DD" stroke-width="2.4"/></g>`,
      pose(s, part, reach, c) {
        followHead(part);
        part('body').r += 1.6 * Math.sin(c) * s.walk;
        part('scarf').r = 9 * Math.sin(2 * c - 1) * s.walk + 2 * wave(s.t, 1.8) + 20 * s.air;
        /* Lifts a paw, tosses the snowball up and catches it */
        const hold = glide(s.trick / 0.42) * (1 - glide((s.trick - 2.02) / 0.34)) * (s.trick ? 1 : 0);
        const grown = glide((s.trick - 0.42) / 0.16) * (1 - glide((s.trick - 1.86) / 0.16));
        const toss = Math.max(0, Math.min(1, (s.trick - 0.72) / 1.02));
        const high = 4 * toss * (1 - toss);
        const paw = [92, 72 - 4 * bump(s.trick, 0.6, 0.86) + 2.5 * bump(s.trick, 1.7, 1.95)];
        reach.fore = [paw[0], paw[1], hold, [66, 75], 14.5];
        Object.assign(part('toes'), { x: mix(58, paw[0], hold) + 2, y: mix(87.5, paw[1], hold), o: hold > 0.6 ? 1 : 0 });
        Object.assign(part('ball'), { o: grown > 0.02 ? 1 : 0, x: 95.5 - 99, y: paw[1] - 5 - 65 - 36 * high, sx: Math.max(0.01, grown), sy: Math.max(0.01, grown) });
        Object.assign(part('flakes'), { o: high * hold, x: -3, y: -22 * high });
        part('head').r += -9 * high * hold;
      } },
    { id: 'pea', trickFor: 3.9, gait: 'hop', travel: 'leap', line: '#3E6B1F', stride: 40, bob: 15, svg: `
      <g data-g="footA" data-p="40 86"><path d="M40 82 V94" stroke-width="5"/><path d="M34 97 Q34 91 41 91 Q46 92 46 97Z" fill="#B9793C" stroke="#5E3813"/></g>
      <g data-g="footB" data-p="58 86"><path d="M58 82 V94" stroke-width="5"/><path d="M53 97 Q53 91 60 91 Q66 92 66 97Z" fill="#B9793C" stroke="#5E3813"/></g>
      <g data-g="body" data-p="50 90">${['armA', 'armB'].map(name => `<path data-s="${name}" fill="none" stroke-width="7.6"/><path data-s="${name}" fill="none" stroke="#8CC34B" stroke-width="3.2"/>`).join('')}${['handA', 'handB'].map(name => `<g data-g="${name}" data-p="0 0"><path d="M-3.6 -1 Q-3.8 -6 0 -8.4 Q3.8 -6 3.6 -1 Q2.6 2.4 0 2.4 Q-2.6 2.4 -3.6 -1Z" fill="#A6D65C" stroke-width="2.2"/></g>`).join('')}
      <path d="M50 10 C26 22 18 44 24 66 C28 80 38 89 50 90 C62 89 72 80 76 66 C82 44 74 22 50 10Z" fill="#5E9E33"/>
      <clipPath id="{id}"><path d="M50 10 C26 22 18 44 24 66 C28 80 38 89 50 90 C62 89 72 80 76 66 C82 44 74 22 50 10Z"/></clipPath><g clip-path="url(#{id})"><g data-g="back" data-p="50 50"><path d="M50 13 Q46 48 50 87" fill="none" stroke-width="2.6"/><path d="M37 30 Q29 48 34 68" fill="none" stroke="#86BE4F" stroke-width="3"/></g>
      <g data-g="front" data-p="50 50"><path d="M52 14 C38 24 32 44 35 64 C38 76 44 83 51 84 C60 83 66 76 68 64 C71 44 66 24 52 14Z" fill="#CFE8A0" stroke-width="2.2"/>
      <g data-g="small" data-p="51 74"><circle cx="51.5" cy="74" r="9" fill="#A6D65C" stroke-width="2.4"/><ellipse cx="48.5" cy="71" rx="2.6" ry="1.8" fill="#E9F7C6" stroke="none"/></g>
      <g data-g="head" data-p="52 48"><circle cx="52" cy="46" r="20.5" fill="#A6D65C"/><ellipse cx="42" cy="34" rx="5" ry="3" transform="rotate(-38 42 34)" fill="#E9F7C6" stroke="none"/>
        <g class="m-ey" data-g="eyes" data-p="60 45" stroke="none"><ellipse cx="48" cy="45" rx="3.6" ry="4.6" fill="#1F1D1A"/><ellipse cx="63" cy="45" rx="3.6" ry="4.6" fill="#1F1D1A"/><circle cx="49.3" cy="43.2" r="1.4" fill="#FFF"/><circle cx="64.3" cy="43.2" r="1.4" fill="#FFF"/></g>
        <path d="M51 53 Q55.5 58 60 53" fill="none" stroke-width="2.4"/><g fill="#F2A08F" stroke="none"><ellipse cx="41.5" cy="52" rx="3.6" ry="2.4"/><ellipse cx="68" cy="52" rx="2.8" ry="2.2"/></g></g></g></g><path d="M50 10 C26 22 18 44 24 66 C28 80 38 89 50 90 C62 89 72 80 76 66 C82 44 74 22 50 10Z" fill="none"/>
      <g data-g="sprout" data-p="50 12"><path d="M50 11 Q48 3 40 3 M50 11 Q58 0 67 5 Q73 11 66 14 Q61 14 63 9" fill="none"/><path d="M50 12 Q36 14 31 6 Q42 1 50 12Z" fill="#5E9E33"/>
        <g data-g="bloom" data-p="49 10"><g fill="#FFE3EE" stroke="#C4608A" stroke-width="2">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="49" cy="4.4" rx="3.9" ry="4.8" transform="rotate(${a} 49 10)"/>`).join('')}</g><circle cx="49" cy="10" r="2.8" fill="#F7C948" stroke="#8A5F0C" stroke-width="1.4"/></g></g></g>
      <path data-s="petals" fill="#FFD3E3" stroke="#C4608A" stroke-width="1.4"/>`,
      pose(s, part) {
        const up = Math.max(s.up || 0, s.air);
        part('footA').r = 26 * up;
        part('footB').r = -22 * up;
        part('sprout').r = 5 * wave(s.t, 2) - 20 * up + 14 * (s.walk - up) * Math.sin(s.step * 6.28);
        part('head').y = 0.8 * wave(s.t, 2.1) + 2.4 * up;
        part('small').y = 0.6 * wave(s.t, 2.1, 1) - 2.5 * up;
        /* A little ballet: she bends her knees, rises on her toes with her arms in a ring over her head, turns round twice
           while a flower opens on her sprout, and ends in a curtsy. Both arms always move together: hands going up and
           down in turn look like the "6-7" meme. */
        const k = s.trick;
        const during = (from, to, ease) => glide((k - from) / ease) * (1 - glide((k - to + ease) / ease));
        const dip = bump(k, 0, 0.5) + 0.7 * bump(k, 1.98, 2.4);
        const toes = during(0.3, 2.2, 0.35);
        const spin = 720 * mix(glide((k - 0.62) / 1.38), Math.min(1, Math.max(0, (k - 0.62) / 1.38)), 0.4);
        const curtsy = during(2.2, 3.6, 0.45);
        const body = part('body');
        const face = Math.cos(spin * Math.PI / 180);
        body.sx = (body.sx === undefined ? 1 : body.sx) * mix(0.84, 1, Math.abs(face)) * (1 + 0.04 * dip);
        body.sy = (body.sy === undefined ? 1 : body.sy) * (1 - 0.07 * dip - 0.12 * curtsy);
        body.y = (body.y || 0) - 5 * toes;
        body.r = (body.r || 0) + 4 * curtsy;
        /* She is round, so her open side slides out of view past one edge while her back comes in from the other */
        const aside = 21 * Math.sin(spin * Math.PI / 180);
        Object.assign(part('front'), { o: face < 0 ? 0 : 1, x: aside, sx: Math.max(0.03, face) });
        Object.assign(part('back'), { o: face < 0 ? 1 : 0, x: -aside, sx: Math.max(0.03, -face) });
        part('sprout').sx = face < 0 ? Math.min(-0.2, face) : Math.max(0.2, face);
        /* On her toes with one foot tucked up, then one foot behind the other */
        Object.assign(part('footA'), { x: 7 * toes + 3 * curtsy, y: -1.5 * toes });
        part('footA').r += 20 * toes;
        Object.assign(part('footB'), { x: -5 * toes - 7 * curtsy, y: -9 * toes - 1.5 * curtsy });
        part('footB').r += 24 * toes;
        part('head').r += 7 * curtsy;
        part('eyes').sy = (part('eyes').sy === undefined ? 1 : part('eyes').sy) * (1 - 0.88 * during(2.55, 3.15, 0.18)); // eyes closed as she bows
        part('head').y += 2.4 * curtsy;
        part('sprout').r += 8 * curtsy;
        const open = during(0.75, 3.75, 0.5);
        Object.assign(part('bloom'), { o: open > 0.02 ? 1 : 0, sx: Math.max(0.01, open), sy: Math.max(0.01, open), r: 30 * open });

        /* Arms: a soft low ring, a ring overhead, or held out to both sides */
        const breath = 2.5 * wave(s.t, 1.9);
        const ring = during(0.22, 2.6, 0.5);
        const out = during(1.72, 3.7, 0.5);
        let pose = [124 + breath, 58 + breath];
        pose = mixArm(pose, [165, 128], up);
        pose = mixArm(pose, [214, 288], ring);
        pose = mixArm(pose, [152, 138], out);
        const shape = {};
        const across = x => 50.5 + (x - 50.5) * Math.max(0.3, Math.abs(face));
        [['armA', 'handA', 1], ['armB', 'handB', -1]].forEach(([name, hand, side]) => {
          const at = ([x, y]) => `${num(across(side > 0 ? x : 101 - x))} ${num(y)}`;
          const go = (q, far, deg) => [q[0] + far * Math.cos(deg * Math.PI / 180), q[1] + far * Math.sin(deg * Math.PI / 180)];
          const shoulder = [27, 55];
          const elbow = go(shoulder, 15, pose[0]);
          const wrist = go(elbow, 14, pose[1]);
          shape[name] = `M${at(shoulder)}L${at(mixPoint(shoulder, elbow, 0.55))}Q${at(elbow)} ${at(mixPoint(elbow, wrist, 0.45))}L${at(wrist)}`;
          Object.assign(part(hand), { x: across(side > 0 ? wrist[0] : 101 - wrist[0]), y: wrist[1], r: side * (pose[1] + 90) });
        });

        /* A few petals float down around her */
        let petals = '';
        for (let i = 0; i < 7; i += 1) {
          const p = (k - 1 - i * 0.17) / 1.7;
          if (p <= 0 || p >= 1) continue;
          const at = [50 + (i % 2 ? 1 : -1) * (12 + 30 * glide(p * 1.6) + 3 * i % 8) + 3 * wave(k, 5, i), 6 + 84 * p * (0.7 + 0.3 * p)];
          const big = 3.6 * bump(p, 0, 1) ** 0.4;
          const q = (x, y) => turn([at[0] + x * big, at[1] + y * big], at, 70 * i + 160 * p).map(num).join(' ');
          petals += `M${q(-1, 0)}Q${q(-0.3, -0.9)} ${q(1, -0.1)}Q${q(0.3, 0.9)} ${q(-1, 0)}Z`;
        }
        return { ...shape, petals: petals || 'M0 0' };
      } },
    { id: 'cat', gait: 'four', travel: 'leap', line: '#8A5A2C', stride: 16, lift: 7, bob: 1.7, legs: fourLegs([25, 74], [57, 74], 8, 9, 9, '#F8C98B', '#E9B26F', '#FFF8EC'),
      tail: { p: [[20, 68], [10, 64], [6, 53], [9, 41], [17, 35]], w: 7.5, fill: '#F8C98B', swing: 9, lift: -4 }, svg: `
      {o:tail}{f:tail}<g data-g="tip" data-p="17 35"><path d="M11 38 L17 35" stroke="#FFF8EC" stroke-width="7.5" fill="none"/></g>
      {x:hindFar}{x:foreFar}{o:hind}{o:fore}
      <g data-g="body" data-p="46 72"><path d="M14 72 Q14 54 36 54 H64 Q78 56 76 72 Q74 86 58 86 H32 Q14 86 14 72Z" fill="#F8C98B"/><path d="M34 84 Q48 76 62 84Z" fill="#FFF8EC" stroke="none"/>
      <path d="M28 55 L30 65 M38 54.5 L39 64 M19 62 L24 68" fill="none" stroke="#E39A4C" stroke-width="4"/></g>
      {f:hind}{b:hind}{f:fore}{b:fore}
      <g data-g="head" data-p="60 58"><path d="M37 28 L35 5 L55 15Z M73 15 L90 4 L90 28Z" fill="#F8C98B"/><path d="M41 20 L40 12 L48 16Z M80 16 L86 11 L86 20Z" fill="#F3A9A0" stroke="none"/>
        <path d="M32 38 C32 20 46 13 63 13 C80 13 94 20 94 38 C94 54 80 60 63 60 C46 60 32 54 32 38Z" fill="#F8C98B"/>
        <path d="M63 15 V24 M54 16 L56 23 M72 16 L70 23 M34 36 L41 38 M35 45 L41 45" fill="none" stroke="#E39A4C" stroke-width="3.6"/>
        <path d="M48 50 Q50 40 66 40 Q84 40 86 50 Q80 58.5 64 58.5 Q52 58 48 50Z" fill="#FFF8EC" stroke="none"/>
        <g class="m-ey" data-g="eyes" data-p="60 36" stroke="none"><ellipse cx="53" cy="36" rx="4.2" ry="5.2" fill="#3E7A4E"/><ellipse cx="80" cy="36" rx="4.2" ry="5.2" fill="#3E7A4E"/><ellipse cx="53.6" cy="36" rx="1.9" ry="4" fill="#1F1D1A"/><ellipse cx="80.6" cy="36" rx="1.9" ry="4" fill="#1F1D1A"/><circle cx="54.6" cy="34" r="1.3" fill="#FFF"/><circle cx="81.6" cy="34" r="1.3" fill="#FFF"/></g>
        <path d="M64 43 H71 L67.5 47Z" fill="#E98A8A" stroke-width="1.4"/><path d="M60 49 Q64 53 67.5 48.5 Q71 53 75 49" fill="none" stroke-width="2.3"/>
        <path d="M44 46 L33 43 M44 50 L33 52 M90 46 L100 43 M90 50 L100 52" fill="none" stroke-width="1.6"/></g>
      <g data-g="neck" data-p="62 62"><path d="M42 57 Q63 68 86 56 L85 62 Q63 74 43 63Z" fill="#3B82C4" stroke="#1D4570" stroke-width="2.6"/><g data-g="tag" data-p="68 66"><path d="M62 70 Q68 65 74 70 L79 66.5 V75.5 L74 72 Q68 77 62 70Z" fill="#FFE08A" stroke="#8A5F0C" stroke-width="2"/></g></g>
      <g data-g="heart" data-p="104 32"><path d="M104 27 C100 21 93 25 97 31 L104 38 L111 31 C115 25 108 21 104 27Z" fill="#EE7F8C" stroke="#A63C4C" stroke-width="2.2"/></g>`,
      pose(s, part, reach, c) {
        followHead(part);
        part('tag').r = 14 * Math.sin(2 * c - 0.8) * s.walk + 3 * wave(s.t, 2);
        const p = Math.max(0, s.trick - 0.35) / 1.7;
        part('head').r += 7 * bump(s.trick, 0, 2.2);
        Object.assign(part('heart'), { o: glide(p * 6) * (1 - glide((p - 0.7) / 0.3)), y: 10 - 24 * p, x: 2.5 * wave(s.trick, 5), sx: 0.4 + 0.6 * glide(p * 4), sy: 0.4 + 0.6 * glide(p * 4) });
      } },
    { id: 'blackcat', gait: 'four', travel: 'leap', line: '#77718F', stride: 19, lift: 8, bob: 1.6, sits: true, legs: {
      hindFar: { hip: [33, 70], x: 35, sitHip: [44, 80], sitX: 53, len: 11, w: 7, fill: '#292633', bend: 1, sitBend: -1, at: 0.5, air: [-20, -8] },
      foreFar: { hip: [65, 72], x: 68, sitHip: [68, 66], sitX: 71, len: 12, w: 7, fill: '#292633', bend: -1, at: 0.75, air: [16, -12] },
      hind: { hip: [24, 70], x: 24, sitHip: [38, 80], sitX: 47, len: 11, w: 7, fill: '#33303F', bend: 1, sitBend: -1, at: 0, air: [-20, -8] },
      fore: { hip: [57, 72], x: 58, sitHip: [59, 66], sitX: 60, len: 12, w: 7, fill: '#33303F', bend: -1, at: 0.25, air: [18, -12] } },
      tail: { p: [[19, 62], [8, 57], [3, 46], [4, 34], [11, 27]], sit: [[31, 86], [17, 86], [11, 71], [15, 55], [9, 39]], w: 6.5, fill: '#33303F', swing: 8, lift: -5 }, svg: `
      {o:tail}{f:tail}{x:hindFar}{x:foreFar}{o:hind}{o:fore}
      <g data-g="body" data-p="46 74"><path data-s="trunk" fill="#33303F"/></g>
      {f:hind}{f:fore}<g data-g="body" data-p="46 74"><g data-g="haunch"><path d="M47 93 C36 91 35 78 46 75" fill="none"/></g><g data-g="seam"><path d="M57 70 Q54 82 56 92" fill="none"/></g></g>
      <g data-g="head" data-p="66 48"><path d="M45 22 L40 -1 L59 11Z M75 11 L94 -1 L90 22Z" fill="#33303F"/><path d="M48 15 L45 6 L54 12Z M81 12 L89 6 L87 15Z" fill="#8E6FA8" stroke="none"/>
        <path d="M41 30 C41 14 53 9 67 9 C82 9 94 15 94 30 C94 42 82 51 68 51 C53 51 41 42 41 30Z" fill="#33303F"/>
        <g class="m-ey" data-g="eyes" data-p="60 29" stroke="none"><circle cx="55" cy="29" r="7.6" fill="#BFE58A"/><circle cx="82" cy="29" r="7.6" fill="#BFE58A"/><ellipse cx="55.8" cy="29.4" rx="5" ry="5.8" fill="#17151D"/><ellipse cx="82.4" cy="29.4" rx="5" ry="5.8" fill="#17151D"/><circle cx="57.8" cy="27" r="2" fill="#FFF"/><circle cx="84.4" cy="27" r="2" fill="#FFF"/><circle cx="54" cy="32" r="1" fill="#FFF"/><circle cx="80.8" cy="32" r="1" fill="#FFF"/></g>
        <g fill="#C9788E" stroke="none"><ellipse cx="48" cy="39.5" rx="3.8" ry="2.2"/><ellipse cx="88" cy="39.5" rx="3.2" ry="2.2"/></g>
        <path d="M65.5 37 H72 L68.7 40.500Z" fill="#C79BD8" stroke="none"/><path d="M60 41.5 Q65 47 68.7 41.5 Q73 47 78 41.5" fill="none" stroke="#B9B3CF" stroke-width="2.2"/>
        <path d="M51 39 L40 37 M51 42 L41 45 M86 39 L98 36 M86 42 L98 44" fill="none" stroke="#B9B3CF" stroke-width="1.6"/></g>
      <g data-g="neck" data-p="66 54"><path d="M52 50 Q64 57 80 49" fill="none" stroke="#C23B4E" stroke-width="5.5"/><g data-g="tag" data-p="69 53"><path d="M64 58 L69 51 L74 58 L69 65Z" fill="#6FD3C8" stroke="#1F6F68" stroke-width="2"/></g></g>
      <g data-g="flower" data-p="96 78"><path d="M99 62 L94 88" stroke="#3E7A34" stroke-width="3" fill="none"/><path d="M97 74 Q106 70 108 76 Q102 81 96 78Z" fill="#6DB04F" stroke="#3E7A34" stroke-width="1.8"/><g fill="#FFF" stroke="#B48A3C" stroke-width="1.8"><circle cx="100" cy="47" r="5"/><circle cx="107" cy="52" r="5"/><circle cx="104.5" cy="60" r="5"/><circle cx="95.5" cy="60" r="5"/><circle cx="93" cy="52" r="5"/></g><circle cx="100" cy="54.5" r="4.6" fill="#F6B73C" stroke="#B48A3C" stroke-width="1.8"/></g>
      <g data-g="grip" data-p="96 78"><path d="M92 74.5 Q99.5 73 101 77.5 Q101 83 94 83 Q90 82 92 74.5Z" fill="#33303F" stroke="#77718F" stroke-width="2.4"/><path d="M96.5 78.5 H100.5" stroke="#77718F" stroke-width="1.6"/></g>`,
      pose(s, part, reach, c) {
        const head = part('head');
        head.x += 3 * s.stand;
        head.y += 6 * s.stand;
        followHead(part);
        part('tag').r = 14 * Math.sin(2 * c - 0.8) * s.walk + 3 * wave(s.t, 2);
        /* Holds out a flower */
        const give = glide(s.trick / 0.42) * (1 - glide((s.trick - 2.02) / 0.34)) * (s.trick ? 1 : 0);
        const grown = glide((s.trick - 0.42) / 0.24) * (1 - glide((s.trick - 1.84) / 0.18));
        reach.fore = [89, 77 + wave(s.t, 3), give];
        const paw = [mix(60, 58, s.stand) * (1 - give) + 89 * give - 89, (90.5 - 77) * (1 - give) + wave(s.t, 3) * give];
        Object.assign(part('grip'), { o: give > 0.6 ? 1 : 0, x: paw[0], y: paw[1] });
        Object.assign(part('flower'), { o: grown > 0.02 ? 1 : 0, sx: Math.max(0.01, grown), sy: Math.max(0.01, grown), r: 4 * wave(s.t, 3), x: paw[0], y: paw[1] });
        head.r += 7 * give;
        part('haunch').o = 1 - glide(s.stand * 2.5);
        part('seam').o = part('haunch').o * (1 - glide(give * 3));
        return { trunk: mixPath('M54 41 C38 46 25 62 26 80 C26 95 36 95 45 95 C54 95 62 95 68 91 C74 84 73 62 72 44Z', 'M56 54 C44 55 30 50 21 54 C10 59 13 77 24 80 C35 82 50 82 61 82 C73 81 79 64 76 50Z', s.stand) };
      } },
    { id: 'goldlion', gait: 'four', travel: 'leap', line: '#5A3413', stride: 18, lift: 7, bob: 1.8, sits: true, legs: {
      hindFar: { hip: [31, 73], x: 34, sitHip: [40, 80], sitX: 50, len: 10, w: 9, fill: '#C48439', bend: 1, sitBend: -1, at: 0.5, air: [-18, -7] },
      foreFar: { hip: [66, 74], x: 69, sitHip: [68, 70], sitX: 73, len: 10.6, w: 9, fill: '#C48439', bend: -1, at: 0.75, air: [16, -11] },
      hind: { hip: [22, 73], x: 22, sitHip: [33, 80], sitX: 43, len: 10, w: 9, fill: '#D99A4A', bend: 1, sitBend: -1, at: 0, air: [-18, -7] },
      fore: { hip: [56, 74], x: 57, sitHip: [57, 70], sitX: 59, len: 10.6, w: 9, fill: '#D99A4A', bend: -1, at: 0.25, air: [18, -11] } },
      tail: { p: [[17, 66], [7, 65], [1, 57], [2, 46]], sit: [[27, 89], [13, 91], [6, 84], [6, 75]], w: 4, fill: '#D99A4A', swing: 8 }, svg: `
      {o:tail}{f:tail}<g data-g="tip" data-p="6 77"><path d="M6 78 Q-6 68 5 56 Q17 66 6 78Z" fill="#6E3B1C"/></g>
      {x:hindFar}{x:foreFar}{o:hind}{o:fore}
      <g data-g="body" data-p="46 76"><path data-s="trunk" fill="#D99A4A"/></g>
      {f:hind}{f:fore}<g data-g="body" data-p="46 74"><g data-g="haunch"><path d="M43 93 C31 91 30 79 40 76" fill="none"/></g><g data-g="seam"><path d="M55 76 Q52 84 54 92" fill="none"/></g></g>
      <g data-g="head" data-p="56 60"><path d="M70 6 Q58 -4 48 5 Q34 2 32 14 Q18 18 23 31 Q12 40 22 49 Q18 62 32 63 Q38 74 50 67 Q62 72 68 62 L74 54Z" fill="#6E3B1C"/>
        <path d="M36 22 Q42 28 44 36 M30 40 Q38 42 43 46 M38 57 Q44 54 47 50" fill="none" stroke="#9A5B2C" stroke-width="3"/>
        <path d="M50 21 Q44 10 54 9 Q62 11 61 19Z" fill="#D99A4A"/>
        <path d="M52 34 C50 20 62 13 74 16 C83 18 86 25 87 31 L97 37 Q101 42 97 47 Q93 55 80 56 C64 58 53 50 52 34Z" fill="#D99A4A"/>
        <path d="M80 42 Q90 38 97 42 Q98 48 94 51 Q88 55 78 54 Q72 48 80 42Z" fill="#F5DDB0" stroke="none"/>
        <path d="M91 34 Q99 34 99 39 Q97 43 92 41Z" fill="#3B2010" stroke-width="1.5"/><path d="M93 44 Q88 50 79 47" fill="none" stroke-width="2.4"/>
        <path d="M76 55 Q80 64 85 54Z" fill="#6E3B1C" stroke-width="2.2"/>
        <g class="m-ey" data-g="eyes" data-p="60 32" stroke="none"><ellipse cx="74" cy="32" rx="4" ry="4.8" fill="#1F1D1A"/><circle cx="75.4" cy="30.3" r="1.4" fill="#FFF"/></g><path d="M67 24 Q73 20 79 24" fill="none" stroke-width="2.6"/>
        <ellipse cx="66" cy="43" rx="4" ry="2.6" fill="#E9866B" stroke="none"/><g data-g="crown" data-p="63 8"><g transform="translate(-6 2)"><path d="M56 6 L52 -11 L62 -4 L68 -15 L75 -4 L85 -9 L82 8 Q69 3 56 6Z" fill="#F6C945" stroke="#8A5F0C" stroke-width="2.6"/><circle cx="69" cy="-1" r="2.4" fill="#C23B4E" stroke="none"/></g></g><g data-g="shine" data-p="69 -4"><path d="M90 -8 V2 M85 -3 H95 M35 -10 V-2 M31 -6 H39" fill="none" stroke="#E0A21F" stroke-width="2.6"/></g></g>
      <g data-g="neck" data-p="58 64"><path d="M34 60 Q56 74 80 58 L81 67 Q56 83 33 70Z" fill="#D9622B" stroke="#7A2D0C"/><g data-g="scarf" data-p="38 74"><path d="M40 72 Q28 74 16 66 L14 76 Q26 85 42 79Z" fill="#D9622B" stroke="#7A2D0C"/><path d="M22 71 L20 79 M29 74 L28 82" stroke="#FFE3B8" stroke-width="2.6"/></g></g>`,
      pose(s, part, reach, c) {
        const head = part('head');
        head.x += 4 * s.stand;
        followHead(part);
        part('scarf').r = 6 * wave(s.t, 2) + 12 * Math.sin(2 * c - 1) * s.walk + 6 * s.walk;
        /* The crown drops onto its head, and it stands a little prouder */
        const drop = glide((s.trick - 0.15) / 0.5);
        const worn = s.act * (1 - glide((s.trick - 2.05) / 0.3));
        part('haunch').o = 1 - glide(s.stand * 2.5);
        part('seam').o = part('haunch').o;
        Object.assign(part('crown'), { o: worn * glide(s.trick * 5), y: -16 * (1 - drop) + 2.5 * bump(s.trick, 0.65, 0.95) });
        Object.assign(part('shine'), { o: worn * drop * (0.6 + 0.4 * wave(s.t, 9)), sx: 0.7 + 0.3 * drop, sy: 0.7 + 0.3 * drop });
        head.r += -6 * drop * worn + 4 * bump(s.trick, 0.6, 0.95);
        return { trunk: mixPath('M46 48 C30 54 19 68 20 83 C21 95 32 95 41 95 C50 95 60 95 67 93 C76 88 77 70 75 52Z', 'M50 52 C38 55 26 52 18 57 C8 62 10 80 21 84 C32 86 48 86 60 86 C74 85 81 68 77 52Z', s.stand) };
      } },
    { id: 'elf', aims: true, gait: 'two', travel: 'leap', line: '#33303F', stride: 14, lift: 6, bob: 1.8, legs: {
      far: { hip: [47, 79], x: 46, len: 7, w: 8, fill: '#54607A', boot: '#7D8AA3', bootTop: 0.5, bend: -1, at: 0.5, toe: 4, air: [-14, -4] },
      near: { hip: [60, 79], x: 60, len: 7, w: 8, fill: '#54607A', boot: '#7D8AA3', bootTop: 0.5, bend: -1, at: 0, toe: 5, air: [12, -7] } }, svg: `
      <g data-g="body" data-p="54 92"><g data-g="cloak" data-p="46 54"><path d="M38 52 C24 60 17 74 14 88 Q28 95 44 89 L52 60Z" fill="#1F8A94"/><path d="M14 88 Q28 96 45 89" fill="none" stroke-width="9"/><path d="M14 88 Q28 96 45 89" fill="none" stroke="#FFF6E6" stroke-width="4.5"/></g></g>
      {x:far}{x:near}
      <g data-g="body" data-p="54 92"><path d="M39 56 H68 L70 74 L72 84 L62 80 L54 86 L46 80 L37 84Z" fill="#54607A"/>
      <path d="M40 55 H69 Q73 66 68 75 Q54 81 41 75 Q37 66 40 55Z" fill="#D9E2EC"/><path d="M55 60 V77 M44 66 Q55 72 67 65" fill="none" stroke="#8C9AB0" stroke-width="2.2"/>
      ${arm('back', '#C3CFDC')}${fist('backHand', '#F2C9A4')}${arm('front', '#D9E2EC')}
      <path d="M37 54 Q54 65 73 54" fill="none" stroke-width="11"/><path d="M37 54 Q54 65 73 54" fill="none" stroke="#FFF6E6" stroke-width="6"/></g>
      <g data-g="head" data-p="56 54"><g data-g="hair" data-p="40 34"><path d="M40 14 C27 18 22 32 24 44 C25 51 21 54 19 56 C25 60 31 58 33 55 C34 60 40 62 45 57 L48 40Z" fill="#E3BC5C" stroke="#8A6320"/><path d="M29 38 C28 46 30 51 33 55" fill="none" stroke="#8A6320" stroke-width="2.2"/></g><path d="M31 30 L6 26 Q14 42 33 42Z" fill="#F2C9A4"/><path d="M27 33 L15 31" stroke="#D89A78" stroke-width="2.2"/>
        <path d="M30 32 C30 15 42 9 57 9 C73 9 84 17 84 33 C84 47 73 54 58 54 C42 54 30 47 30 32Z" fill="#F2C9A4"/>
        <path d="M29 38 C22 14 40 1 58 2 C78 3 88 14 86 31 C80 28 74 22 71 15 C66 24 52 29 40 27 C38 32 36 38 29 38Z" fill="#F3D27A" stroke="#8A6320"/>
        <path d="M42 7 C36 1 30 2 27 6 C32 7 34 10 35 13 M84 22 C90 24 92 29 90 34 C86 33 84 31 82 27" fill="#F3D27A" stroke="#8A6320"/><path d="M44 9 Q56 5 66 9 M36 19 Q38 13 43 11" fill="none" stroke="#FFF0BE" stroke-width="2.8"/>
        <g fill="none" stroke-linecap="butt"><path d="M31.5 19.6 Q58 28.5 84.6 17.2" stroke="#5F7389" stroke-width="4.4"/><path d="M31.5 19.6 Q58 28.5 84.6 17.2" stroke="#E3ECF4" stroke-width="1.8"/></g><path d="M66 18 L70 23 L66 28 L62 23Z" fill="#6FD3C8" stroke="#1F6F68" stroke-width="1.8"/>
        <g class="m-ey" data-g="eyes" data-p="60 37" stroke="none"><ellipse cx="54" cy="37" rx="3.9" ry="4.9" fill="#6A4A8C"/><ellipse cx="74" cy="37" rx="3.9" ry="4.9" fill="#6A4A8C"/><circle cx="55.4" cy="35.2" r="1.5" fill="#FFF"/><circle cx="75.4" cy="35.2" r="1.5" fill="#FFF"/></g>
        <path d="M60 46 Q66 50 71 45" fill="none" stroke-width="2.4"/><g fill="#EBA08A" stroke="none"><ellipse cx="46" cy="44" rx="4" ry="2.6"/><ellipse cx="79" cy="44" rx="2.8" ry="2.2"/></g></g>
      <g data-g="body" data-p="54 92">
        <g data-g="sword" data-p="0 0"><path d="M-4 -8 C-5.5 -20 -4.5 -30 2 -39 C6 -29 5.5 -18 4 -8Z" fill="#EAF4FA" stroke="#5F7389" stroke-width="2.4"/><path d="M0.5 -11 Q-0.5 -22 1.5 -31" fill="none" stroke="#A9BCCB" stroke-width="1.6"/>
          <path d="M0 -7 V8" stroke-width="6.5"/><path d="M0 -7 V8" stroke="#8A5638" stroke-width="3"/><path d="M-9 -7.5 Q0 -5 9 -7.5" fill="none" stroke="#7A5A1E" stroke-width="6"/><path d="M-9 -7.5 Q0 -5 9 -7.5" fill="none" stroke="#E8B84A" stroke-width="2.8"/><circle cx="0" cy="10" r="3" fill="#E8B84A" stroke="#7A5A1E" stroke-width="2"/></g>
        ${fist('frontHand', '#F2C9A4')}</g>
      <g data-g="trail" data-p="90 40"><g fill="none" stroke="#4AA8DB" stroke-width="2.2"><path data-s="arc" stroke="#A9DDF5" stroke-width="4"/><path d="M88 -9 V1 M83.7 -6.5 L92.3 -1.5 M92.3 -6.5 L83.7 -1.5 M110 0 V10 M105.7 2.5 L114.3 7.5 M114.3 2.5 L105.7 7.5 M122 22 V32 M117.7 24.5 L126.3 29.5 M126.3 24.5 L117.7 29.5"/></g></g>`,
      pose(s, part, reach, c) {
        part('cloak').r = 5 * Math.sin(2 * c - 1) * s.walk + 7 * s.walk + 1.6 * wave(s.t, 1.6) + 22 * s.air;
        part('hair').r = 3.5 * Math.sin(2 * c - 0.8) * s.walk + 3 * s.walk + 1.2 * wave(s.t, 1.5) + 12 * s.air;
        /* Lifts the sword beside the head, clear of the face, sweeps it down with the wrist last, and brings it back to rest. The sword
           is always placed by the hand that holds it. */
        const k = s.trick;
        const wind = glide(k / 0.45) * (1 - glide((k - 0.55) / 0.28));
        const sweep = glide((k - 0.55) / 0.28) * (1 - glide((k - 1.5) / 0.6));
        const wrist = glide((k - 0.6) / 0.3) * (1 - glide((k - 1.45) / 0.6));
        const swing = Math.sin(c + 0.5) * s.walk;
        const hold = mixPoint(mixPoint([87 + 2 * swing, 74 + 0.6 * wave(s.t, 2) + swing], [93, 52], wind), [96, 66], sweep);
        const angle = 20 + 4 * swing + 1.2 * wave(s.t, 2) - 10 * wind + 62 * wrist;
        Object.assign(part('sword'), { x: hold[0], y: hold[1], r: angle });
        Object.assign(part('frontHand'), { x: hold[0], y: hold[1], r: angle });
        const back = Math.max(sweep, 0.4 * wind);
        const rest = mixPoint([33 - 4 * swing, 78 - Math.abs(swing)], [23, 74], back);
        Object.assign(part('backHand'), { x: rest[0], y: rest[1], r: 95 + 25 * back + 8 * swing, sx: 0.85, sy: 0.85 });
        part('body').r += -4 * wind + 5 * sweep;
        Object.assign(part('trail'), { o: glide((k - 0.62) / 0.1) * (1 - glide((k - 1.05) / 0.5)), y: 7 * glide((k - 0.7) / 1.3) });
        const arc = p => [0, 1].map(i => (1 - p) ** 2 * [80, 7][i] + 2 * p * (1 - p) * [112, 6][i] + p * p * [119, 42][i]);
        const tail = glide((k - 0.95) / 0.5);
        const tip = Math.max(tail + 0.02, glide((k - 0.6) / 0.24));
        return { arc: curve(Array.from({ length: 7 }, (_, i) => arc(mix(tail, tip, i / 6)))), front: jointed([68, 65.6], hold, [14, 14.5], [0, 1], [5.4, 4.6, 3.8], -1).d, back: jointed([41, 62], rest, [10.5, 11], [-1, 0.2], [5, 4.3, 3.6], 1).d };
      } },
    { id: 'britgirl', gait: 'two', travel: 'leap', line: '#3B2A3A', stride: 12, size: 0.88, lift: 5, bob: 1.6, legs: {
      far: { hip: [47, 82], x: 46, len: 5, w: 8.5, fill: '#FFF', bend: -1, at: 0.5, toe: 2, air: [-9, -3] },
      near: { hip: [60, 82], x: 60, len: 5, w: 8.5, fill: '#FFF', bend: -1, at: 0, toe: 5, air: [9, -5] } }, svg: `
      <g transform="translate(6 11.6) scale(0.88)"><clipPath id="{id}"><path d="M38 52 C22 62 11 80 8 95 H94 C91 80 84 62 70 52Z"/></clipPath>
      <g data-g="head" data-p="56 54"><path d="M33 22 C20 26 16 38 21 47 C14 54 18 66 27 69 L78 68 C88 64 91 54 85 46 C90 36 86 26 76 22Z" fill="#E9BE5C" stroke="#8A6320"/></g>
      <g data-g="cape" data-p="54 54"><g clip-path="url(#{id})" stroke-linecap="butt"><path d="M4 48 H98 V98 H4Z" fill="#23418C" stroke="none"/><path d="M6 50 L96 100 M96 50 L6 100" stroke="#FFF" stroke-width="10"/><path d="M6 50 L96 100 M96 50 L6 100" stroke="#CF2F3C" stroke-width="4"/><path d="M4 75 H98" stroke="#FFF" stroke-width="13"/><path d="M4 75 H98" stroke="#CF2F3C" stroke-width="7.5"/></g>
      <path d="M38 52 C22 62 11 80 8 95 H94 C91 80 84 62 70 52Z" fill="none"/>
      <path d="M36 56 H70 L75 94 H31Z" fill="#54304A" stroke="none"/></g>
      {x:far}{x:near}
      <g data-g="body" data-p="54 92"><g data-g="skirt" data-p="54 66"><path d="M42 54 H65 L66 66 L74 86 Q54 93 34 86 L41 66Z" fill="#FFFDF7"/><path d="M47 75 L44 86 M60 75 L63 86" stroke="#D9CDBF" stroke-width="2" fill="none"/></g><path d="M41 67 Q54 72 66 67" fill="none" stroke="#E0B040" stroke-width="3.4"/></g>
      <g data-g="cape" data-p="54 54"><path d="M36 56 Q31 76 28 93 M72 56 Q77 76 80 93 M10 94 H28 M80 94 H92" fill="none" stroke-width="10.5"/><path d="M36 56 Q31 76 28 93 M72 56 Q77 76 80 93 M10 94 H28 M80 94 H92" fill="none" stroke="#FFF" stroke-width="5.5"/>
      <path d="M33.5 68 v2 M30.5 80 v2 M75 68 v2 M78 80 v2 M18 94 h1.5 M86 94 h1.5" stroke-width="2.4"/></g>
      <g data-g="body" data-p="54 92"><path d="M33 54 Q54 68 75 54" fill="none" stroke-width="13"/><path d="M33 54 Q54 68 75 54" fill="none" stroke="#FFF" stroke-width="7.5"/><path d="M38 57 v1.5 M47 60.5 v1.5 M62 60.5 v1.5 M71 56.5 v1.5" stroke-width="2.4"/></g>
      <g data-g="head" data-p="56 54"><path d="M30 34 C30 18 41 11 55 11 C70 11 81 18 81 34 C81 48 70 54 56 54 C41 54 30 48 30 34Z" fill="#F6CFAE"/>
        <path d="M28 44 C20 24 34 7 55 7 C77 7 90 24 82 44 C78 40 77 33 74 28 C66 27 60 23 57 17 C53 25 43 29 36 30 C33 34 32 40 28 44Z" fill="#F5D37E" stroke="#8A6320"/>
        <path d="M37 21 Q43 13 51 12 M64 12 Q73 15 77 23" fill="none" stroke="#FFF0C2" stroke-width="2.8"/>
        <g data-g="locks" data-p="56 40"><path d="M28 40 C20 45 26 51 21 56 C19 63 26 67 31 64 C28 59 34 56 32 50 C31 46 31 43 28 40Z M82 40 C90 45 84 51 89 56 C91 63 84 67 79 64 C82 59 76 56 78 50 C79 46 79 43 82 40Z" fill="#F5D37E" stroke="#8A6320"/></g>
        <path d="M37 10 L33 -9 L43 -3 L49 -13 L55 -4 L62 -13 L68 -3 L77 -9 L73 10 Q55 4 37 10Z" fill="#F4C542" stroke="#8A5F0C"/>
        <path d="M42 4 Q44 -2 49 0 L55 -2 L61 0 Q66 -2 68 4 Q55 0 42 4Z" fill="#C23B4E" stroke="none"/>
        <path d="M36 9 Q55 3 74 9" fill="none" stroke="#8A5F0C" stroke-width="8"/><path d="M36 9 Q55 3 74 9" fill="none" stroke="#FFF" stroke-width="4"/>
        <g stroke="#8A5F0C" stroke-width="1.6" fill="#C23B4E"><circle cx="33" cy="-9" r="2.6"/><circle cx="49" cy="-13" r="2.6"/><circle cx="62" cy="-13" r="2.6"/><circle cx="77" cy="-9" r="2.6"/></g>
        <g class="m-ey" data-g="eyes" data-p="60 36" stroke="none"><ellipse cx="46" cy="36" rx="4.2" ry="5.2" fill="#2F6FB5"/><ellipse cx="67" cy="36" rx="4.2" ry="5.2" fill="#2F6FB5"/><ellipse cx="46.5" cy="36.5" rx="2.2" ry="3.2" fill="#17223A"/><ellipse cx="67.5" cy="36.5" rx="2.2" ry="3.2" fill="#17223A"/><circle cx="47.8" cy="34" r="1.6" fill="#FFF"/><circle cx="68.8" cy="34" r="1.6" fill="#FFF"/></g>
        <path d="M41 27.5 Q45 24.5 49 27 M64 27 Q68 24.5 72 27.5" fill="none" stroke="#B98A3A" stroke-width="2.2"/><path d="M51 45 Q57 50.5 63 45" fill="none" stroke="#B8485C" stroke-width="2.8"/>
        <g fill="#F2A099" stroke="none"><ellipse cx="39" cy="43.5" rx="4" ry="2.6"/><ellipse cx="74" cy="43.5" rx="3.6" ry="2.6"/></g></g>
      <g data-g="body" data-p="54 92">${arm('left', '#DCE4F2')}
        ${arm('right', '#DCE4F2')}
        <g data-g="saucer" data-p="0 0"><ellipse cx="0" cy="0" rx="13" ry="3.6" fill="#FFF" stroke="#3E6FB0" stroke-width="2.4"/><path d="M-6 0.4 Q0 2 6 0.4" fill="none" stroke="#CF2F3C" stroke-width="1.6"/></g>
        <g data-g="leftHand" data-p="0 0"><path d="M-5.5 -1 Q-5 -4.6 -1 -4.4 L5.5 -3.4 Q7.5 -2.4 6 -0.8 L1.5 -0.6 Q5 1.6 1.5 4 Q-4.5 5 -5.5 -1Z" fill="#F6CFAE" stroke-width="2.4"/></g>
        <g data-g="tea" data-p="0 0"><path d="M7.5 -4.5 Q16 -6 15.5 0 Q14.5 5 6 3.5" fill="none" stroke="#3E6FB0" stroke-width="2.8"/><path d="M-9 -7 H9 Q9 7 0 7 Q-9 7 -9 -7Z" fill="#FFF" stroke="#3E6FB0" stroke-width="2.6"/><path d="M-6.5 -1.5 H6.5" stroke="#CF2F3C" stroke-width="2.6"/></g>
        <g data-g="rightHand" data-p="0 0"><path d="M2 -3 L6.5 -8" stroke-width="5.4"/><path d="M2 -3 L6.5 -8" stroke="#F6CFAE" stroke-width="2.6"/><path d="M-4.5 -4 Q-1 -5.5 3 -4 Q5.5 -2 5 1.5 Q4 5 0 5 Q-5 4.5 -5.2 1 Q-6 -2.5 -4.5 -4Z" fill="#F6CFAE" stroke-width="2.4"/><path d="M-4.5 -1 H0.5 M-4.5 2 H0.5" stroke-width="1.5"/></g></g>
      <g data-g="steam" data-p="0 0"><g fill="none" stroke="#9FB4C4" stroke-width="2.8"><path d="M-4 0 Q-8 -6 -4 -11 Q0 -16 -4 -22 M5 2 Q1 -4 5 -9 Q9 -14 5 -20"/></g></g></g>`,
      pose(s, part, reach, c) {
        Object.assign(part('cape'), { r: 1.4 * Math.sin(c - 0.6) * s.walk, sx: 1 + 0.03 * Math.sin(2 * c) * s.walk + 0.008 * wave(s.t, 1.6), y: part('body').y * 0.6 });
        part('skirt').r = 3.4 * Math.sin(c - 0.4) * s.walk;
        /* The cup stands on its saucer. Raises it by the handle, sips with the rim at the mouth, and puts it back. */
        const sip = glide(s.trick / 0.7) * (1 - glide((s.trick - 1.7) / 0.6)) * (s.trick ? 1 : 0);
        const head = part('head');
        head.r += 3 * sip;
        const sway = Math.sin(2 * c) * s.walk;
        const tilt = -26 * glide((sip - 0.45) / 0.55) - 5 * bump(s.trick, 0.8, 1.6);
        const plate = [54, 77 + 0.5 * wave(s.t, 2) + 0.6 * sway];
        const mouth = turn([58 + head.x, 47 + head.y], [56, 54], head.r);
        const rim = turn([-9, -7], [0, 0], tilt);
        const cup = mixPoint([plate[0], plate[1] - 8.5], [mouth[0] - rim[0] + 0.5, mouth[1] - rim[1] - 0.5], sip);
        cup[0] += 3 * bump(sip, 0, 1); // round the chin
        const handle = turn([14, 0], [0, 0], tilt);
        const hand = [cup[0] + handle[0], cup[1] + handle[1]];
        const under = [plate[0] - 10, plate[1] + 2.4];
        Object.assign(part('tea'), { x: cup[0], y: cup[1], r: tilt });
        Object.assign(part('rightHand'), { x: hand[0], y: hand[1], r: tilt });
        Object.assign(part('saucer'), { x: plate[0], y: plate[1] });
        Object.assign(part('leftHand'), { x: under[0], y: under[1] });
        const shut = bump(s.trick, 0.75, 1.6);
        part('eyes').sy = Math.min(part('eyes').sy, 1 - 0.9 * glide(shut * 2));
        Object.assign(part('steam'), { o: s.act * (0.75 + 0.25 * wave(s.t, 3)) * (1 - glide(sip * 1.5)), x: cup[0] + 1.4 * wave(s.t, 2.6), y: cup[1] - 13 - 2 * wave(s.t, 1.8) });
        const left = jointed([35.6, 61], under, [13.5, 13.5], [-1, 0.6], [5, 4.4, 3.4], 1);
        const right = wholeArm([76, 61], mixPoint([81.6, 75.4 + 0.6 * sway], [84.6, 59.4], sip).map((v, i) => v + (i ? 3 : 5) * bump(sip, 0, 1)), hand, [5, 4.4, 3.4], -1); // the elbow stays low on the outside;
        return { left: left.d, leftOver: left.over, right: right.d, rightOver: right.over };
      } },
    { id: 'archer', aims: true, trickFor: 3.2, gait: 'two', travel: 'leap', line: '#2B2A38', stride: 13, lift: 5, bob: 1.6, legs: {
      far: { hip: [47, 79], x: 45, len: 7, w: 8, fill: '#4A3A34', boot: '#7A563C', bootTop: 0.45, bend: -1, at: 0.5, toe: 4, air: [-14, -4] },
      near: { hip: [60, 79], x: 61, len: 7, w: 8, fill: '#4A3A34', boot: '#8A6244', bootTop: 0.45, bend: -1, at: 0, toe: 5, air: [12, -7] } }, svg: `
      <g data-g="body" data-p="54 92"><g data-g="cloak" data-p="48 54"><path d="M36 54 C22 62 14 76 10 91 Q18 90 23 94 Q31 90 38 94 Q44 90 50 91 L56 60Z" fill="#27497F"/><path d="M27 66 Q22 78 22 90 M37 70 Q35 80 36 90" fill="none" stroke="#1A3157" stroke-width="2.2"/></g></g>
      <g data-g="head" data-p="56 54"><g data-g="hair" data-p="40 34"><path d="M34 18 C20 26 20 42 23 54 C24 62 19 66 17 71 C24 73 30 70 32 66 C33 71 38 73 43 70 L50 40Z" fill="#E3D3A6" stroke="#80693D"/><path d="M29 40 C27 50 29 58 31 65" fill="none" stroke="#80693D" stroke-width="2"/></g></g>
      {x:far}{x:near}
      <g data-g="body" data-p="54 92"><path d="M39 57 H68 L73 84 Q64 80 59 86 Q54 81 48 86 Q43 81 35 84Z" fill="#6E4C37"/><path d="M42 60 H67 L68 73 Q55 80 40 73Z" fill="#A9B6C5"/><path d="M54 62 V77 M44 67 Q54 72 66 66" fill="none" stroke="#66758A" stroke-width="2"/><path d="M38 77 Q55 83 71 76" fill="none" stroke="#3A2A22" stroke-width="3.6"/></g>
      <g data-g="body" data-p="54 92"><path d="M30 57 Q28 51 34 50 H76 Q83 51 81 57 Q79 63 72 61 Q67 67 61 64 Q55 68 49 64 Q43 67 38 62 Q31 63 30 57Z" fill="#D9CCBB"/><path d="M36 55 L38 58 M46 58 L47 62 M56 59 V63 M66 58 L65 61 M75 54 L73 58" fill="none" stroke="#9B8A78" stroke-width="2.2"/></g>
      <g data-g="head" data-p="56 54"><path d="M31 33 C31 16 42 10 57 10 C73 10 84 18 84 33 C84 47 73 54 58 54 C43 54 31 48 31 33Z" fill="#F5D3B5"/>
        <path d="M31 44 C24 34 25 6 56 3 C82 2 91 18 85 37 C82 31 79 24 71 15 C64 21 50 24 41 28 C36 32 34 38 31 44Z" fill="#F1E4BC" stroke="#80693D"/>
        <path d="M66 6 Q69 10 71 15 M40 14 Q49 7 60 7 M35 24 Q42 17 54 15" fill="none" stroke="#C9B57F" stroke-width="2.2"/>
        <ellipse cx="33.5" cy="39.5" rx="3.7" ry="4.6" fill="#F5D3B5" stroke="#8A5A40" stroke-width="2"/><path d="M34.6 37.6 Q32.4 38.6 33.6 41.4" fill="none" stroke="#C98D6C" stroke-width="1.4"/>
        <g class="m-ey" data-g="eyes" data-p="60 37" stroke="none"><ellipse cx="53" cy="37" rx="3.9" ry="4.7" fill="#3C7FB0"/><ellipse cx="73" cy="37" rx="3.9" ry="4.7" fill="#3C7FB0"/><ellipse cx="53.5" cy="37.4" rx="2" ry="2.9" fill="#16263A"/><ellipse cx="73.5" cy="37.4" rx="2" ry="2.9" fill="#16263A"/><circle cx="54.6" cy="35.2" r="1.4" fill="#FFF"/><circle cx="74.6" cy="35.2" r="1.4" fill="#FFF"/></g>
        <path d="M47 29.5 L57 31 M69 31 L78 29" fill="none" stroke="#9A7F48" stroke-width="2.6"/><path d="M60 46.5 Q65 49 70 46" fill="none" stroke-width="2.4"/><g fill="#EFA590" stroke="none"><ellipse cx="46" cy="44" rx="3.8" ry="2.4"/><ellipse cx="79" cy="43.5" rx="2.6" ry="2.2"/></g></g>
      <g data-g="body" data-p="54 92">
        <g data-g="braid" data-p="30 46" fill="#F1E4BC" stroke="#80693D" stroke-width="2.2"><path d="M27.5 76 L23.5 85 L31.5 85Z"/><ellipse cx="29" cy="47" rx="4.4" ry="4.2"/><ellipse cx="27.5" cy="53.5" rx="4.4" ry="4.2"/><ellipse cx="27" cy="60" rx="4.4" ry="4.2"/><ellipse cx="27" cy="66.5" rx="4.4" ry="4.2"/><ellipse cx="27.5" cy="73" rx="4.4" ry="4.2"/><path d="M24.5 77.5 H30.5" stroke="#4F9BD0" stroke-width="3"/></g>
        <g data-g="braidB" data-p="82 43" fill="#F1E4BC" stroke="#80693D" stroke-width="2.2"><path d="M82.5 64 L79.5 71 L86 71Z"/><ellipse cx="82" cy="45" rx="3.6" ry="3.6"/><ellipse cx="83" cy="50.5" rx="3.6" ry="3.6"/><ellipse cx="83" cy="56" rx="3.6" ry="3.6"/><ellipse cx="82.5" cy="61.5" rx="3.6" ry="3.6"/><path d="M80.5 65.5 H85" stroke="#4F9BD0" stroke-width="2.6"/></g></g>
      <g data-g="body" data-p="54 92">
        ${arm('bowArm', '#7A543C')}
        <path data-s="string" fill="none" stroke="#5E7390" stroke-width="1.8"/>
        ${arm('drawArm', '#7A543C')}${fist('drawHand', '#F5D3B5')}
        <g data-g="bow" data-p="96 53"><path d="M80 11 C87 12 86 20 92 28 C100 38 102 47 96 53 C102 59 100 68 92 78 C86 86 87 94 80 95" fill="none" stroke="#3A4A63" stroke-width="7.6"/><path d="M80 11 C87 12 86 20 92 28 C100 38 102 47 96 53 C102 59 100 68 92 78 C86 86 87 94 80 95" fill="none" stroke="#DCE6F0" stroke-width="4"/><path d="M88.5 25.5 L91.5 23.5 M96.5 43 L100 42 M97 47 L100.5 46.5 M97 60 L100.5 60.5 M96.5 64 L100 65 M88.5 81 L91.5 83" stroke="#5B6F8C" stroke-width="2"/>
          <g data-g="runes" data-p="96 53"><path d="M80 11 C87 12 86 20 92 28 C100 38 102 47 96 53 C102 59 100 68 92 78 C86 86 87 94 80 95" fill="none" stroke="#7FDCFF" stroke-width="11" opacity="0.3"/><path d="M80 11 C87 12 86 20 92 28 C100 38 102 47 96 53 C102 59 100 68 92 78 C86 86 87 94 80 95" fill="none" stroke="#8BE4FF" stroke-width="3"/></g></g>
        <g data-g="arrow" data-p="0 0"><g data-g="trail" data-p="8 0" stroke="none"><path d="M12 -5 L-34 0 L12 5Z" fill="#7FDCFF" opacity="0.45"/><path d="M12 -2.4 L-24 0 L12 2.4Z" fill="#FFF" opacity="0.8"/></g><path d="M5 0 H60" stroke="#3A4A63" stroke-width="4.4"/><path d="M5 0 H60" stroke="#F2F8FF" stroke-width="2"/><path d="M14 0 L10 -4 M18 0 L14 -4 M14 0 L10 4 M18 0 L14 4" stroke="#4F9BD0" stroke-width="2"/><path d="M58 -4.5 L68 0 L58 4.5Z" fill="#DDF5FF" stroke="#3A7FB0" stroke-width="2"/>
          <g data-g="glow" data-p="65 0" stroke="none"><circle cx="65" cy="0" r="12" fill="#7FDCFF" opacity="0.3"/><circle cx="65" cy="0" r="7" fill="#A8ECFF" opacity="0.65"/><path d="M65 -12 L67 -2 L77 0 L67 2 L65 12 L63 2 L53 0 L63 -2Z" fill="#FFF"/></g></g>
        ${fist('bowHand', '#F5D3B5')}
        <g data-g="motes" data-p="109 58" stroke="none" fill="#5CC4F2"><path d="M105 28 l2 4 l-2 4 l-2 -4Z M124 44 l2 3 l-2 3 l-2 -3Z M121 68 l2 4 l-2 4 l-2 -4Z M96 78 l2 3 l-2 3 l-2 -3Z M88 34 l2 3 l-2 3 l-2 -3Z"/></g>
        <g data-g="burst" data-p="100 58" fill="none" stroke="#5CC4F2" stroke-width="2.4"><path d="M105 46 L110 38 M109 52 L118 47 M109 64 L118 69 M105 70 L110 78"/></g></g>`,
      pose(s, part, reach, c) {
        part('cloak').r = 5 * Math.sin(2 * c - 1) * s.walk + 7 * s.walk + 1.6 * wave(s.t, 1.5) + 20 * s.air;
        part('hair').r = 3.5 * Math.sin(2 * c - 0.8) * s.walk + 3 * s.walk + 1.2 * wave(s.t, 1.4) + 12 * s.air;
        part('braid').r = 5 * Math.sin(2 * c - 1.2) * s.walk + 1.5 * wave(s.t, 1.7) + 14 * s.air;
        part('braidB').r = 5 * Math.sin(2 * c - 1.5) * s.walk + 1.5 * wave(s.t, 1.7, 1) + 12 * s.air;
        /* Raises the bow, takes the string, draws while the light gathers, and lets go */
        const k = s.trick;
        const lift = glide(k / 0.4) * (1 - glide((k - 2.5) / 0.6));
        const drawn = k < 1.8 ? glide((k - 0.45) / 0.65) : 0;
        const spread = glide((k - 0.45) / 0.65) * (1 - glide((k - 2.3) / 0.6)); // bow forward, elbow back
        const down = glide((k - 2.15) / 0.6);
        const charge = k < 1.8 ? glide((k - 0.6) / 1.1) : 1 - glide((k - 1.8) / 0.35);
        const free = k - 1.8;
        const twang = free > 0 ? 3.5 * Math.cos(free * 55) * Math.exp(-free * 9) : 0;
        const kick = bump(k, 1.8, 2.15);
        const swing = Math.sin(c + 0.5) * s.walk;
        const SIZE = 0.86;
        const bow = Object.assign(part('bow'), { x: -6 - 10 * lift + 16 * spread + 1.5 * swing + 3.5 * kick, y: mix(7.5, 5, lift) + 0.6 * wave(s.t, 2) * (1 - lift), r: mix(11, 0, lift) + 3 * swing - 4 * kick + 0.5 * wave(s.t, 40) * drawn * charge, sx: SIZE, sy: SIZE });
        const onBow = p => { const q = turn([96 + (p[0] - 96) * SIZE, 53 + (p[1] - 53) * SIZE], [96, 53], bow.r); return [q[0] + bow.x, q[1] + bow.y]; };
        const grip = onBow([97, 53]);
        const rest = onBow([81, 53]);
        const cheek = [40, 55.4]; // where the string hand ends up
        /* The string arm as the direction of the upper arm and the forearm: from her side forward to the string, straight back
           with the elbow behind the arrow, open after the shot, and down again. The shoulder stays where it is. */
        const atSide = [126 + 12 * swing + 14 * s.air, 98 + 12 * swing + 26 * s.air];
        const forward = [-12, 0];
        const back = [-153, -3];
        const pose = k < 1.8 ? mixArm(mixArm(atSide, forward, lift), back, drawn) : mixArm([back[0], back[1] - 22 * glide(free / 0.15)], [atSide[0] - 360, atSide[1]], down);
        const stringArm = posedArm([37, 62], pose, [13 - 5.5 * bump(drawn, 0, 1), 14.5], [5, 4.4, 3.7], 1);
        const hand = stringArm.to;
        const nockAt = k && free < 0 ? mixPoint(rest, hand, glide((k - 0.34) / 0.14)) : [rest[0] + twang, rest[1]];
        part('body').r += -2.5 * drawn - 3 * kick;
        part('head').r += 2.5 * drawn;
        Object.assign(part('runes'), { o: charge * (0.85 + 0.15 * wave(s.t, 14)) });
        /* The arrow shoots off with a streak of light, as far as there is room, and only then fades */
        const flown = Math.min(1, Math.max(0, free) / 0.3);
        const reachOut = Math.min(92, Math.max(26, s.room));
        const flying = k && free > 0;
        Object.assign(part('arrow'), flying ? { x: cheek[0] + reachOut * flown, y: cheek[1], o: 1 - glide((flown - 0.72) / 0.28) } : { x: nockAt[0], y: nockAt[1], r: bow.r, o: k ? glide((k - 0.7) / 0.25) : 0 });
        Object.assign(part('trail'), { o: flying ? 1 : 0, sx: glide(flown * 3) });
        const glow = (0.3 + 0.8 * Math.max(charge, flying ? 0.8 : 0) + 0.08 * wave(s.t, 16)) * (charge > 0 || flying ? 1 : 0);
        Object.assign(part('glow'), { o: flying ? 1 : Math.min(1, charge * 1.6), sx: glow, sy: glow, r: 40 * charge });
        const pull = ((k * 1.5) % 1 + 1) % 1; // sparks drawn in towards the tip
        Object.assign(part('motes'), { o: k < 1.8 ? charge * Math.min(1, 4 * pull * (1 - pull)) : 0, sx: 1.1 - 0.85 * pull, sy: 1.1 - 0.85 * pull, r: 70 * pull });
        Object.assign(part('burst'), { o: bump(k, 1.78, 2.2), sx: 0.7 + 0.6 * glide(free / 0.35), sy: 0.7 + 0.6 * glide(free / 0.35) });
        Object.assign(part('bowHand'), { x: grip[0], y: grip[1], r: bow.r });
        Object.assign(part('drawHand'), { x: hand[0], y: hand[1], r: stringArm.angle, sx: 0.9, sy: 0.9 });
        const at = p => p.map(num).join(' ');
        return {
          string: `M${at(onBow([81, 12]))}L${at(nockAt)}L${at(onBow([81, 94]))}`,
          drawArm: stringArm.d, drawArmOver: stringArm.over,
          bowArm: jointed([71, 63], grip, [13.5, 13.5], [0, 1], [5.4, 4.6, 3.8], -1).d
        };
      } },
    { id: 'firefighter', aims: true, trickFor: 3.4, gait: 'two', travel: 'leap', climbs: true, line: '#2D2A33', stride: 13, lift: 5, bob: 1.6, legs: {
      far: { hip: [47, 79], x: 45, len: 6, w: 9.5, fill: '#C48F3A', boot: '#33343F', bootTop: 0.5, bend: -1, at: 0.5, toe: 4, air: [-12, -4] },
      near: { hip: [61, 79], x: 62, len: 6, w: 9.5, fill: '#DBA548', boot: '#3D3F4C', bootTop: 0.5, bend: -1, at: 0, toe: 5, air: [11, -6] } }, svg: `
      <g data-g="fire" data-p="117 97"><path d="M117 97 C106 97 105 87 111 81 C111 85 114 85 114 82 C114 76 117 73 120 70 C119 77 129 81 129 89 C129 94 124 97 117 97Z" fill="#F28A2E" stroke="#B4481A" stroke-width="2.6"/><path d="M117 96 C112 96 112 90 116 86 C117 89 122 88 122 92 C122 95 120 96 117 96Z" fill="#FFE07A" stroke="none"/></g>
      <g data-g="body" data-p="54 92"><g data-g="coil" data-p="30 66"><circle cx="28" cy="69" r="13" fill="none" stroke-width="12"/><circle cx="28" cy="69" r="13" fill="none" stroke="#EADFC4" stroke-width="7"/><circle cx="28" cy="69" r="13" fill="none" stroke="#B9A77F" stroke-width="1.6"/></g></g>
      {x:far}{x:near}
      <g data-g="body" data-p="54 92"><path d="M38 55 H70 Q75 70 75 86 Q54 91 33 86 Q34 68 38 55Z" fill="#DBA548"/><g fill="none" stroke-linecap="butt"><path d="M35.6 78.2 Q54 83 73.2 78.2" stroke="#E9F27A" stroke-width="5.4"/><path d="M35.6 78.2 Q54 83 73.2 78.2" stroke="#F4F7FA" stroke-width="1.8"/></g><path d="M55 58 V87" stroke="#8A6424" stroke-width="2.2"/>
        <path d="M37 55 Q54 65 72 55" fill="none" stroke-width="11"/><path d="M37 55 Q54 65 72 55" fill="none" stroke="#B9822F" stroke-width="6"/></g>
      <g data-g="head" data-p="56 54"><g data-g="hair" data-p="34 40"><path d="M36 34 C26 34 17 41 18 50 C17 58 26 62 32 58 C38 60 43 55 41 49Z" fill="#A5522C"/><path d="M25 45 Q22 49 24 53 M32 44 Q29 49 32 53" fill="none" stroke="#DB8F5A" stroke-width="2.2"/></g>
        <path d="M31 34 C31 18 42 12 57 12 C73 12 84 20 84 34 C84 48 73 55 58 55 C43 55 31 49 31 34Z" fill="#F8D6BE"/>
        <path d="M31 40 Q32 28 40 25 L60 23 Q48 32 38 33 Q34 36 31 40Z" fill="#A5522C" stroke-width="2.2"/>
        <circle cx="33.5" cy="41" r="4.4" fill="#F8D6BE" stroke-width="2.4"/>
        <path d="M37 47 Q42 57 58 57 Q72 57 79 48" fill="none" stroke="#33343F" stroke-width="2.8"/>
        <path d="M34 23 C33 4 46 -3 59 -3 C73 -3 83 5 83 20Z" fill="#D8392F"/><path d="M58 -3 Q66 6 66 20 M45 1 Q44 10 46 21" fill="none" stroke="#9E241F" stroke-width="2.4"/>
        <path d="M18 29 Q28 19 50 19 Q76 16 94 25 Q95 29 90 29 Q66 23 44 26 Q30 27 22 33 Q17 33 18 29Z" fill="#D8392F"/>
        <path d="M68 1 Q75 -1 81 2 Q83 13 76 19 Q68 14 68 1Z" fill="#F4C542" stroke="#8A5F0C" stroke-width="2.2"/><path d="M75.5 4.5 Q79 9 78 11.5 Q75.5 14.5 73 11.5 Q72 9 75.5 4.5Z" fill="#FFF" stroke="none"/>
        <g class="m-ey" data-g="eyes" data-p="60 38" stroke="none"><ellipse cx="54" cy="38" rx="4" ry="4.9" fill="#3F7A5C"/><ellipse cx="74" cy="38" rx="4" ry="4.9" fill="#3F7A5C"/><ellipse cx="54.5" cy="38.4" rx="2" ry="3" fill="#1C2A22"/><ellipse cx="74.5" cy="38.4" rx="2" ry="3" fill="#1C2A22"/><circle cx="55.5" cy="36.2" r="1.6" fill="#FFF"/><circle cx="75.5" cy="36.2" r="1.6" fill="#FFF"/></g>
        <path d="M59 46 Q66 52 72 45.5" fill="none" stroke-width="2.6"/><g fill="#F0A392" stroke="none"><ellipse cx="46.5" cy="45" rx="4" ry="2.5"/><ellipse cx="79" cy="45" rx="2.8" ry="2.2"/></g></g>
      <path data-s="water" fill="none" stroke="#4FA9DC" stroke-width="7"/><path data-s="water" fill="none" stroke="#BDE8FB" stroke-width="3.6"/><path data-s="drops" fill="none" stroke="#4FA9DC" stroke-width="4"/>
      <g data-g="steam" data-p="117 84"><path d="M108 90 Q104 84 110 82 Q112 75 119 78 Q127 76 127 83 Q132 88 125 91 Q116 94 108 90Z" fill="#FFF" stroke="#9FB4C4" stroke-width="2.2"/></g>
      <g data-g="body" data-p="54 92"><path data-s="hose" fill="none" stroke-width="12" stroke-linecap="butt"/><path data-s="hoseIn" fill="none" stroke="#EADFC4" stroke-width="7"/><path data-s="hoseIn" fill="none" stroke="#B9A77F" stroke-width="1.6"/>
        ${arm('armA', '#C48F3A')}<path data-s="cuffA" fill="none" stroke="#E9F27A" stroke-width="3" stroke-linecap="butt"/>
        <g data-g="aim" data-p="60 63"><path d="M60 72 H84 L93 68 V80 L84 76 H60Z" fill="#C9D2DB"/><path d="M84 72 V76" stroke="#7B8794" stroke-width="2"/><path d="M93 67.5 V80.5" stroke="#D8392F" stroke-width="3.6"/>
          <g transform="translate(65 74)">${fist('gloveA', '#5A5D6C')}</g></g>
        ${arm('armB', '#DBA548')}<path data-s="cuffB" fill="none" stroke="#E9F27A" stroke-width="3" stroke-linecap="butt"/>
        <g data-g="aimB" data-p="60 63"><g transform="translate(82.5 74)">${fist('gloveB', '#5A5D6C')}</g></g></g>`,
      pose(s, part, reach, c) {
        const k = s.trick;
        part('hair').r = 4 * Math.sin(2 * c - 0.8) * s.walk + 1.4 * wave(s.t, 1.5) + 10 * s.air;
        part('coil').r = 5 * Math.sin(2 * c - 1) * s.walk + 5 * s.air;
        part('coil').y = 1.2 * Math.sin(2 * c - 0.6) * s.walk;
        /* Sees a little fire, aims, puts it out with a curved spray, and lowers the hose */
        const aim = glide((k - 0.25) / 0.4) * (1 - glide((k - 2.5) / 0.5));
        const on = glide((k - 0.7) / 0.15) * (1 - glide((k - 2) / 0.15));
        const shake = on * wave(s.t, 38);
        const nozzle = Object.assign(part('aim'), { r: 3 * Math.sin(c + 0.5) * s.walk + 1.2 * wave(s.t, 1.9) * (1 - aim) + mix(4, -17, aim) + 0.9 * shake, x: -1.5 * on, y: 1.5 * aim });
        Object.assign(part('aimB'), { r: nozzle.r, x: nozzle.x, y: nozzle.y });
        part('body').r += -4 * on + 0.3 * shake;
        part('head').r += 4 * on;
        const fire = glide(k / 0.3) * (1 - glide((k - 1.15) / 0.75));
        Object.assign(part('fire'), { o: fire > 0.02 ? 1 : 0, sx: fire * (1 + 0.06 * wave(s.t, 17)), sy: fire * (1 + 0.12 * wave(s.t, 13)) });
        const puff = (k - 1.3) / 1.3;
        Object.assign(part('steam'), { o: 0.9 * bump(puff, 0, 1), y: -16 * Math.max(0, puff), sx: 0.4 + 0.6 * glide(puff), sy: 0.4 + 0.6 * glide(puff) });
        const inBody = p => { const q = turn(p, [60, 63], nozzle.r); return [q[0] + nozzle.x, q[1] + nozzle.y]; };
        const out = p => { const b = part('body'); const q = turn(inBody(p), [54, 92], b.r); return [q[0] + b.x, q[1] + b.y]; };
        const from = out([95, 74]);
        const over = [112, 40];
        const end = [117, 92];
        const flow = p => [0, 1].map(i => (1 - p) ** 2 * from[i] + 2 * p * (1 - p) * over[i] + p * p * end[i]);
        const first = Math.min(1, Math.max(0, (k - 2.02) / 0.3));
        const last = Math.min(1, Math.max(0, (k - 0.72) / 0.3));
        const dot = ([x, y]) => `M${num(x)} ${num(y)}h0.1`;
        const at = p => p.map(num).join(' ');
        const wet = last > first;
        const drops = [];
        if (wet) {
          for (let i = 0; i < 4; i += 1) {
            const p = (k * 1.9 + i / 4) % 1;
            if (p > first && p < last) { const q = flow(p); drops.push(dot([q[0] + 1 + 3 * p, q[1] - 7 * (1 - p) - 2])); }
          }
          if (last === 1) [-1, 1].forEach(side => { const p = (k * 3 + (side > 0 ? 0.5 : 0)) % 1; drops.push(dot([117 + side * (4 + 9 * p), 92 - 22 * p * (1 - p) * 1.5])); });
        }
        /* The hose comes off the coil, round the front of the coat and into the nozzle */
        const coil = p => { const q = turn(p, [30, 66], part('coil').r); return [q[0] + part('coil').x, q[1] + part('coil').y]; };
        const join = coil([28, 82]);
        const hose = `C${at(coil([38, 82]))} ${at(inBody([44, 77]))} ${at(inBody([62, 74]))}`;
        const gloveA = inBody([64, 73.5]);
        const gloveB = inBody([82, 73]);
        const armA = jointed([40, 63], gloveA, [13.5, 14.5], [-0.2, 1], [5.6, 5, 4.2], 1);
        const armB = jointed([71.6, 62], gloveB, [11, 11], [-0.2, 1], [5.6, 5, 4.2], -1);
        return {
          water: wet ? `M${Array.from({ length: 13 }, (_, i) => at(flow(mix(first, last, i / 12)))).join('L')}` : 'M0 0',
          drops: drops.join('') || 'M0 0',
          hose: `M${at(join)}${hose}`,
          hoseIn: `M${at(coil([25.5, 81.7]))}L${at(join)}${hose}`,
          armA: armA.d, cuffA: armA.cuff(6.5), armB: armB.d, cuffB: armB.cuff(6.5)
        };
      } },
    { id: 'wolfcaller', added: '2026-12-27', aims: true, hip: true, trickFor: 4.7, gait: 'two', travel: 'leap', line: '#15161C', stride: 13, lift: 5, bob: 1.6, legs: {
      far: { hip: [40, 80], x: 38, len: 7, w: 8.5, fill: '#38333A', boot: '#4F3A2C', bootTop: 0.4, bend: -1, at: 0.5, toe: 4, air: [-13, -4] },
      near: { hip: [55, 80], x: 56, len: 7, w: 8.5, fill: '#443E46', boot: '#654A37', bootTop: 0.4, bend: -1, at: 0, toe: 5, air: [12, -7] } }, svg: `
      <g data-g="body" data-p="47 92"><g data-g="cape" data-p="47 58"><path d="M29 58 Q17 70 12 92 Q18 96 24 93.6 Q30 97 36 94 H60 Q66 97 72 93.6 Q78 96 84 91 Q80 70 67 58Z" fill="#33353F"/><path d="M22 76 Q19 84 18.6 91 M75 76 Q77.6 84 77.6 90" fill="none" stroke="#50525F" stroke-width="2.2"/></g>
        <g data-g="scabbard" data-p="34 78"><path d="M30 86 L18 96" stroke-width="8.4"/><path d="M30 86 L18 96" stroke="#6B4C39" stroke-width="4"/></g></g>
      <g data-g="head" data-p="48 54"><g data-g="curls" data-p="48 20"><path d="M50 12 L26 22 Q19 28 22 34 Q16.6 39 20.6 44.6 Q16 50 20.6 54.6 Q20 61 27 60 Q32 63 36 57 H64 Q68 63 73 60 Q80 61 79.4 54.6 Q84 50 79.4 44.6 Q83.4 39 78 34 Q81 28 74 22Z" fill="#2B2223"/></g></g>
      {x:far}{x:near}
      <g data-g="body" data-p="47 92"><path d="M32 60 H64 Q68 74 69 87 Q48 93 27 87 Q28 74 32 60Z" fill="#4C3B33"/><path d="M40 72 V82 M56 72 V82 M48 72 V80" stroke="#3E2D26" stroke-width="2"/><path d="M27.6 82 Q48 88 68.4 82" fill="none" stroke-width="7.4" stroke-linecap="butt"/><path d="M28.4 82.2 Q48 88 67.6 82.2" fill="none" stroke="#86613F" stroke-width="3.2" stroke-linecap="butt"/><path d="M44.4 81 H52.4 V88 H44.4Z" fill="#C6CCD4" stroke-width="2"/>
        ${arm('armFar', '#878E9C')}<path data-s="bracerFar" fill="none" stroke="#8B6A4B" stroke-width="5" stroke-linecap="butt"/></g>
      <g data-g="body" data-p="47 92">
        
        <path d="M22.6 66 L20.4 60 Q23 53 33 53 H63 Q73 53 75.6 60 L73.4 66 L69.6 65 L67.4 70.4 L62.6 67.4 L58.6 72.8 L54 69 L49 74.4 L44.6 69 L40 72 L37 66.6 L31.4 69 L29.4 64.6 L24.6 69Z" fill="#26252D"/><path d="M29 58 L30.6 62 M37 60 L37.6 64.6 M45.6 61.6 L44.6 66 M53.6 61 L54.6 66.6 M61.4 60 L60 64" stroke="#5C5966" stroke-width="2"/>
        <g data-g="hilt" data-p="34 78"><path d="M30.6 85.6 L37.6 71" stroke-width="7"/><path d="M30.6 85.6 L37.6 71" stroke="#7C5A3E" stroke-width="3"/><path d="M24.6 82.4 L37 88.4" stroke-width="6.4"/><path d="M24.6 82.4 L37 88.4" stroke="#C6CCD4" stroke-width="2.8"/><path d="M36.4 72.4 L34.6 67.2 L38.2 68 L41.8 66.4 L42.4 71.4 Q41 74.6 38 74.2Z" fill="#F7F5EF" stroke-width="2.2"/></g>${fist('restFar', '#4A3629')}</g>
      <g data-g="head" data-p="48 54"><path d="M24 33 C24 17 34 11 49 11 C65 11 76 18 76 33 C76 47 65 55 50 55 C35 55 24 48 24 33Z" fill="#F0CBAE"/>
        <path d="M24.6 37 C26 49 36 55 50 55 C64.6 55 75 48.6 75.8 36 Q74 43.6 68.4 46.6 Q66.6 43.4 62 43.4 Q59.4 42.6 57.4 43.8 Q55 42.6 52.4 43.6 Q48 44 46.6 48.6 Q35 48.4 28 39Z" fill="#513D34" stroke="none"/><path d="M24.4 35 C25 48 36 55 50 55 C65 55 75.4 48 76 35" fill="none"/>
        <g class="m-ey" data-g="eyes" data-p="60 34" stroke="none"><ellipse cx="46" cy="34" rx="3.9" ry="4.5" fill="#5B4A42"/><ellipse cx="67" cy="34" rx="3.9" ry="4.5" fill="#5B4A42"/><ellipse cx="46.5" cy="34.4" rx="2.2" ry="3" fill="#17120F"/><ellipse cx="67.5" cy="34.4" rx="2.2" ry="3" fill="#17120F"/><circle cx="47.6" cy="32.4" r="1.4" fill="#FFF"/><circle cx="68.6" cy="32.4" r="1.4" fill="#FFF"/></g>
        <g data-g="brows" data-p="57 28"><path d="M39.6 27.4 Q45 25.6 51 29 M61.4 29 Q66.6 25.6 72 27" fill="none" stroke="#2B2223" stroke-width="3.2"/></g>
        <g data-g="smile" data-p="57 48"><path d="M52 48.4 Q57 50.4 62.4 47.4" fill="none" stroke="#EDC0A2" stroke-width="2.6"/></g><g data-g="oh" data-p="58 47"><ellipse cx="58" cy="47.6" rx="4" ry="4.6" fill="#8E3B45" stroke-width="2.2"/></g>
        <path d="M22.6 45 Q18 39 22.4 33 Q18.6 26 24 20.6 Q24 12.6 32.4 11 Q36.6 4 45 6.4 Q51 2.4 57 6 Q65 3.6 69.4 10.4 Q77 12.6 76.4 20.6 Q81.6 26 78 33 Q81.4 39 77.4 45 Q74 43.6 75 37 Q72.4 34.6 73 29.6 Q68.6 27 67.6 21.6 Q61.4 19.6 58 13.4 Q52 14.6 49.4 18.6 Q43.6 18 41 22.6 Q35.6 22.6 35 28.4 Q30.6 30 31 35.4 Q27.6 38 28.4 43.6 Q26 47 22.6 45Z" fill="#33292A"/>
        <path d="M30 18 Q33 12.6 39.6 13.4 M44 11 Q50 8 57 11.6 M63 10.6 Q69.6 12 70.6 18.6 M25.6 27.4 Q26 22.6 30.6 21.4 M74.6 24 Q76.4 27 75 30.4 M25 39.6 Q24 36.4 26 34" fill="none" stroke="#66544F" stroke-width="2.4"/></g>
      ${wolfDrawing()}
      <g data-g="body" data-p="47 92">${arm('armNear', '#929AA9')}<path data-s="bracerNear" fill="none" stroke="#9A7653" stroke-width="5" stroke-linecap="butt"/><path d="M60 61 L62.4 54.6 Q71 52.6 75.6 60 L74.6 65.4 L71 63.4 L68.6 68.4 L65.4 64.4 L62 67.4Z" fill="#26252D"/><path d="M66 58 L66.4 61.4 M71 58.4 L70.6 61" stroke="#5C5966" stroke-width="2"/><g data-g="mittNear" data-p="0 0">${mitten('#5C4433', '#3A2A20')}</g>${fist('gripNear', '#5C4433')}</g>
      <g data-g="toot" data-p="78 44"><path d="M80 37 L87 32 M82 44.5 H91 M80 52 L87 57" fill="none" stroke="#E0912B" stroke-width="3"/></g>
      <g data-g="clap" data-p="0 0"><path d="M0 -10 V-17 M7 -8 L12 -14 M-6 -9 L-9 -15" fill="none" stroke="#E0912B" stroke-width="3"/></g>
      <g data-g="song" data-p="0 0"><path d="M-5 0 Q0 -5 5 0 M-9 -6 Q0 -14 9 -6" fill="none" stroke="#5B8FC7" stroke-width="2.8"/></g>
      <g data-g="snow" data-p="104 97"><path d="M86 94 L80 90 M91 90 L87 84 M121 94 L127 90 M116 90 L120 84" fill="none" stroke="#8DBBDD" stroke-width="3"/></g>`,
      pose(s, part, reach, c) {
        const k = s.trick;
        const during = (from, to, ease = 0.25) => glide((k - from) / ease) * (1 - glide((k - to + ease) / ease));
        const round = (s.round || 0) % 3; // 0 a backflip, 1 a high five, 2 a howl together
        const flip = round === 0;
        const five = round === 1;
        const howl = round === 2;
        part('cape').r = 3 * Math.sin(2 * c - 1) * s.walk + 4 * s.walk + 1 * wave(s.t, 1.5) + 12 * s.air;
        part('curls').r = 2 * Math.sin(2 * c - 1) * s.walk + 0.7 * wave(s.t, 1.6) + 5 * s.air;

        /* He whistles through his fingers. The wolf jumps up from behind the card. */
        const take = during(0, five ? 2.25 : 2.05, 0.3); // straight from the whistle into what he does next
        const blow = during(0.25, 1.2, 0.3);
        const toot = Math.max(bump(k, 0.52, 0.76), bump(k, 0.76, 1.02));
        const cue = flip ? during(1.4, 2.4, 0.3) : 0;
        const offer = five ? during(1.95, 2.85, 0.33) : 0;
        const sing = howl ? during(1.7, 3.35, 0.35) : 0;
        const bye = during(3.45, 4.5, 0.3);
        const head = part('head');
        part('body').r += -1.5 * toot - 3 * sing + 2 * offer;
        head.r += -3 * toot - 13 * sing - 5 * cue * bump(k, 1.9, 2.75);
        head.x -= 1.5 * sing;
        const oh = Math.max(sing, blow);
        Object.assign(part('oh'), { o: sing > 0.15 ? 1 : 0, sx: 0.5 + 0.5 * sing, sy: 0.4 + 0.6 * sing + 0.08 * wave(s.t, 22) * sing });
        part('smile').o = oh > 0.15 ? 0 : 1;
        part('eyes').sy *= 1 - 0.85 * sing;
        part('brows').y = -1.6 * Math.max(offer, cue) - 1.2 * sing;

        const mouth = turn([61 + head.x, 48 + head.y], [48, 54], head.r);
        Object.assign(part('toot'), { o: toot, sx: 0.7 + 0.4 * toot, sy: 0.7 + 0.4 * toot });

        const swing = Math.sin(c + 0.4) * s.walk;
        /* How the near arm swings: direction of the upper arm and the forearm. The fur on the shoulder lies over its top. */
        const ARM = [12.5, 13.5];
        const up = bump(k, 1.75, 2.35);
        const steps = [[take, [-10, -142]], [cue, [18 - 16 * up, -78]], [offer, [16, -46 - 6 * bump(k, 2.25, 2.6)]], [sing, [-4, -134]], [bye, [16, -72 + 9 * wave(k, 15)]]];
        const pose = steps.reduce((now, [much, next]) => mixArm(now, next, much), [60 - 13 * swing - 22 * s.air, 96 - 15 * swing - 34 * s.air]);
        const near = posedArm([68, 64.6], pose, ARM, [5.4, 4.8, 4], -1);
        const hand = near.to;
        const far = jointed([29, 65], [30.6, 79.4], [10.5, 11.5], [-1, 0], [5.2, 4.6, 4], 1); // rests on his sword
        Object.assign(part('restFar'), { x: 34, y: 79, r: 24 });
        Object.assign(part('scabbard'), { r: 3 * swing + 10 * s.air });
        const open = Math.max(offer, bye, sing) > 0.5;
        Object.assign(part('gripNear'), { x: hand[0] + 2.4 * Math.cos(near.angle * Math.PI / 180), y: hand[1] + 2.4 * Math.sin(near.angle * Math.PI / 180), r: near.angle, o: open ? 0 : 1 });
        Object.assign(part('mittNear'), { x: hand[0], y: hand[1], r: mix(mix(near.angle + 90, 14, offer), -22, sing), o: open ? 1 : 0 });

        /* The wolf: in, its trick, a turn, and off behind the card again */
        const inn = (k - 0.8) / 0.62;
        const out = (k - 3.95) / 0.55;
        const w = { x: howl ? 117 : 112, y: 0, face: -1, spin: 0, squash: 0, tuck: 0, rear: 0, sit: 0, sing: 0, wag: 1 };
        const hop = (p, from, to, high) => mix(from, to, p) - 4 * high * p * (1 - p);
        if (inn < 1) {
          const p = Math.max(0, inn);
          Object.assign(w, { x: mix(w.x + 6, w.x, p), y: hop(p, 66, 0, 45), spin: mix(-26, 14, p) * (1 - glide((p - 0.75) / 0.25)), tuck: 1 - glide((p - 0.75) / 0.25) });
        } else if (out > 0) {
          const p = Math.min(1, out);
          Object.assign(w, { x: mix(w.x, w.x + 6, p), y: hop(p, 0, 66, 45), spin: mix(-18, 38, p) * glide(p / 0.25), tuck: glide(p / 0.25) });
        }
        w.squash = bump(k, 1.4, 1.65) + bump(k, 3.78, 3.98);
        w.face = mix(-1, 1, glide((k - 3.55) / 0.24));
        if (flip) {
          const p = Math.min(1, Math.max(0, (k - 2) / 0.68));
          w.squash += bump(k, 1.78, 2.02) + 1.1 * bump(k, 2.67, 2.95);
          w.y -= 4 * 33 * p * (1 - p);
          w.x += 9 * glide((k - 1.75) / 0.35) * (1 - glide((k - 3) / 0.4));
          w.spin -= 360 * mix(p, glide(p), 0.7);
          w.tuck = Math.max(w.tuck, bump(p, 0, 1) ** 0.5);
        }
        if (five) { w.rear = during(1.8, 3, 0.38); w.x += w.rear; }
        if (howl) { w.sit = during(1.55, 3.45, 0.32); w.sing = sing; }
        const shown = k > 0.8 && k < 4.5;
        const wolf = poseWolf(s, part, w, shown);
        Object.assign(part('snow'), { o: Math.max(bump(k, 1.4, 1.7), flip ? bump(k, 2.67, 3) : 0), sx: 0.9 + 0.2 * glide((k - (k > 2 ? 2.67 : 1.4)) / 0.3), sy: 1 });
        Object.assign(part('clap'), { x: 94, y: 52, o: five ? bump(k, 2.28, 2.62) : 0, sx: 0.8 + 0.4 * glide((k - 2.28) / 0.3), sy: 0.8 + 0.4 * glide((k - 2.28) / 0.3) });
        Object.assign(part('song'), { x: 116, y: 36 - 3 * wave(s.t, 7), o: howl ? sing * (0.7 + 0.3 * wave(s.t, 7)) : 0, r: -12 });
        return { armNear: near.d, armNearOver: near.over, bracerNear: near.cuff(3.6, 3.6), armFar: far.d, armFarOver: far.over, bracerFar: far.cuff(3.6, 3.6), ...wolf };
      } },
    { id: 'towelarcher', added: '2026-12-27', aims: true, trickFor: 4.2, gait: 'two', travel: 'leap', line: '#33372E', stride: 11, lift: 5, bob: 1.8, legs: {
      far: { hip: [38, 84], x: 36, len: 5, w: 8, fill: '#55713F', boot: '#6E4A2B', bootTop: 0.45, bend: -1, at: 0.5, toe: 4, air: [-12, -3] },
      near: { hip: [59, 84], x: 60, len: 5, w: 8, fill: '#66864B', boot: '#855B36', bootTop: 0.45, bend: -1, at: 0, toe: 5, air: [11, -5] } }, svg: `
      <g data-g="spill" data-p="112 96"><path d="M99 96.5 Q98 92.5 105 93 Q109 90.5 115 92.5 Q124 91.5 125 95 Q125 98 119 98 H104 Q99 98.5 99 96.5Z" fill="#6DB9E8" stroke="#2F75A8" stroke-width="2.2"/><path d="M106 94.6 H111" stroke="#D8F0FC" stroke-width="1.8"/></g>
      <g data-g="drip" data-p="112 60"><path d="M112 52 Q118 60 115.6 64 Q112 67.5 108.4 64 Q106 60 112 52Z" fill="#6DB9E8" stroke="#2F75A8" stroke-width="2.2"/></g>
      <g data-g="body" data-p="48 92"><g data-g="mane" data-p="50 20"><path d="M50 2 C28 -2 19 14 19 32 Q18 50 11 66 Q8 78 13 88 Q17 82 20 84 Q22 90 27 88 H70 Q76 90 78 84 Q83 86 87 80 Q90 66 82 52 Q79 42 79 30 C79 12 70 2 50 2Z" fill="#D9A93F" stroke="#7A5B18"/><path d="M17 56 Q12 68 14.6 79 M81 56 Q86 66 84 76" fill="none" stroke="#A87E28" stroke-width="2.2"/></g></g>
      <g data-g="body" data-p="48 92"><g data-g="quiver" data-p="26 62"><g transform="translate(-2 8)"><g fill="#FFFDF6" stroke-width="2.4"><path d="M2 33 L10 28 L20 44 L12 49Z"/><path d="M10 27 L18 23 L27 40 L19 44Z"/></g><g fill="none" stroke="#B7B09C" stroke-width="1.6"><path d="M5 34 L9 31.4 M13 28 L17 25.8"/></g><path d="M8 45 L25 35 L38 66 L27 73Z" fill="#8A5A33"/><path d="M10.5 50 L27 40.5" stroke="#D9A95C" stroke-width="3"/></g></g></g>
      {x:far}{x:near}
      <g data-g="body" data-p="48 92"><g data-g="head" data-p="50 44">
        <path d="M28 46 V26 Q29 8 50 8 Q72 8 72 26 V46Z" fill="#7DB765"/>
        <g class="m-ey" data-g="eyes" data-p="52 28" stroke="none"><circle cx="41.5" cy="28" r="8" fill="#FBF3C4"/><circle cx="62" cy="28" r="8" fill="#FBF3C4"/><g data-g="look" data-p="52 28"><circle cx="43.5" cy="29" r="3.8" fill="#2A2C22"/><circle cx="64" cy="29" r="3.8" fill="#2A2C22"/><circle cx="44.8" cy="27.6" r="1.3" fill="#FFF"/><circle cx="65.3" cy="27.6" r="1.3" fill="#FFF"/></g></g>
        <circle cx="41.5" cy="28" r="8" fill="none" stroke-width="2.4"/><circle cx="62" cy="28" r="8" fill="none" stroke-width="2.4"/>
        <g data-g="lids" data-p="52 20"><path d="M31.5 18 Q41 15 51 25.5 L50 28 Q42 23.5 33 23.5Z M73 17.5 Q63 15.5 53.5 25.5 L54.5 28 Q62 23.5 71 23Z" fill="#5E9A4B" stroke-width="2.2"/></g>
        <path d="M24 46 C18 14 30 0 51 0 C71 0 81 14 77 46 Q71 40 72.6 28 Q70 16 58 12.6 Q50 10.6 43 13 Q31 17 31 30 Q32 40 24 46Z" fill="#EBC25A" stroke="#7A5B18"/><path d="M26.6 30 Q27 16 38 8.6 M35 17 Q37 9 45 5 M45 12 Q48 6.6 55 4.6 M57 11.6 Q62 8.6 66 8.4 M67 18 Q72 18 75 21" fill="none" stroke="#B88D34" stroke-width="2.2"/>
        <path d="M30 37 Q18 31 4 13 Q5 35 25 46Z" fill="#EBB48F"/><path d="M24 38.6 Q15.6 34 10.6 24.6" fill="none" stroke="#B97650" stroke-width="2"/></g>
        <path d="M22 46 Q22 38 30 38 H68 Q76 38 76 46 V80 Q76 86 70 86 H28 Q22 86 22 80Z" fill="#F7F4EA"/><path d="M68 38 Q76 38 76 46 V80 Q76 86 70 86 H67 Q70 84 70 79 V45 Q70 40 68 38Z" fill="#D9D6C8" stroke="none"/><path d="M22 46 Q22 38 30 38 H68 Q76 38 76 46 V80 Q76 86 70 86 H28 Q22 86 22 80Z" fill="none"/>
        <g data-g="mouth" data-p="51 45"><path d="M44 47.5 Q51 42.5 58 47" fill="none" stroke-width="2.6"/></g>
        <path d="M33 77.4 H63 Q65 77.4 65 79.6 Q65 81.8 63 81.8 H33 Q31 81.8 31 79.6 Q31 77.4 33 77.4Z" fill="#4A4D44" stroke-width="2"/>
        <path d="M23 55 L75 74" stroke="#33372E" stroke-width="7.6" stroke-linecap="butt"/><path d="M23.6 55.2 L74.4 73.8" stroke="#8A5A33" stroke-width="3.8" stroke-linecap="butt"/><path d="M45 60 L52 62.6 L50 68 L43 65.4Z" fill="#E3B24C" stroke-width="2"/></g>
      <g data-g="body" data-p="48 92"><g data-g="lockA" data-p="27 34"><path d="M24 34 Q18 48 21 60 Q17 72 22 83 Q29 74 28 62 Q32 52 30 38Z" fill="#EBC25A" stroke="#7A5B18" stroke-width="2.6"/><path d="M25 46 Q22.6 56 24.6 66" fill="none" stroke="#B88D34" stroke-width="2"/></g><g data-g="lockB" data-p="75 34"><path d="M73 36 Q71 48 75 58 Q73 68 79 77 Q85 68 81.6 57 Q82 44 77 33Z" fill="#EBC25A" stroke="#7A5B18" stroke-width="2.6"/></g></g>
      <g data-g="sheet" data-p="112 95"><path d="M96 96.4 L103 90.4 Q112 88.6 121 90.4 L128 96.4 Q112 98.6 96 96.4Z" fill="#FFFDF6" stroke-width="2.4"/><g data-g="wet" data-p="112 95"><path d="M99.5 95.4 L104 91.6 Q112 90 120 91.6 L124.5 95.4 Q112 97 99.5 95.4Z" fill="#9ED3F0" stroke="none"/></g></g>
      <g data-g="body" data-p="48 92"><path data-s="bowString" fill="none" stroke="#6B6A58" stroke-width="1.8"/>
        <g data-g="bow" data-p="0 0"><path d="M-15 -31 C-5 -31 -6 -19 -1 -10 Q2 0 -1 10 C-6 19 -5 31 -15 31" fill="none" stroke-width="7.4"/><path d="M-15 -31 C-5 -31 -6 -19 -1 -10 Q2 0 -1 10 C-6 19 -5 31 -15 31" fill="none" stroke="#B9793C" stroke-width="3.8"/><path d="M-0.6 -8 V8" stroke="#5E8F3E" stroke-width="4"/></g>
        ${arm('bowArm', '#77984F')}<path data-s="bowCuff" fill="none" stroke="#8A5A33" stroke-width="4" stroke-linecap="butt"/></g>
      <g data-g="arrow" data-p="0 0"><path d="M0 0 H72" stroke-width="4.6"/><path d="M0 0 H72" stroke="#D9A95C" stroke-width="2"/><path d="M3 0 L-1 -4 M7 0 L3 -4 M3 0 L-1 4 M7 0 L3 4" stroke="#5E8F3E" stroke-width="2"/><g data-g="roll" data-p="48 0"><g transform="translate(24 0)"><path d="M43 -5.5 H57 V5.5 H43Z" fill="#FFFDF6" stroke-width="2.4"/><ellipse cx="57" cy="0" rx="2.8" ry="5.5" fill="#EFE9D8" stroke-width="2.2"/><path d="M46.5 -2 h0.1 M50 2 h0.1 M52.5 -2 h0.1" stroke="#CFC8B4" stroke-width="1.8"/></g></g></g>
      <g data-g="body" data-p="48 92">${arm('drawArm', '#77984F')}<path data-s="drawCuff" fill="none" stroke="#8A5A33" stroke-width="4" stroke-linecap="butt"/><g data-g="cloth" data-p="0 0"><path d="M-8 -6 Q-1 -9 7 -6.6 Q9.6 0 8 8 L4.6 6 L1.6 9 L-2 6.4 L-6 9 Q-9.6 1 -8 -6Z" fill="#FFFDF6" stroke-width="2.4"/><path d="M-3 0.6 h0.1 M3 4 h0.1" stroke="#CFC8B4" stroke-width="1.8"/></g>${fist('stringHand', '#F7F4EA')}${fist('gripHand', '#F7F4EA')}</g>
      <g data-g="shine" data-p="112 82"><path d="M112 72 L114 79 L121 81 L114 83 L112 90 L110 83 L103 81 L110 79Z" fill="#FFE07A" stroke="#C48A1C" stroke-width="2"/></g>
      <g data-g="glint" data-p="0 0"><path d="M0 -9 L2.2 -2.2 L9 0 L2.2 2.2 L0 9 L-2.2 2.2 L-9 0 L-2.2 -2.2Z" fill="#FFE07A" stroke="#C48A1C" stroke-width="2"/></g>`,
      pose(s, part, reach, c) {
        const k = s.trick;
        const during = (from, to, ease = 0.3) => glide((k - from) / ease) * (1 - glide((k - to + ease) / ease));
        const spill = k > 0 && (s.round || 0) % 2 === 0; // he mops up a spill from afar, or polishes his bow
        const care = k > 0 && !spill;
        const body = part('body');
        const swing = Math.sin(c + 0.4) * s.walk;
        part('head').r *= 0.5; // sits low in its box
        part('mane').r = 2 * Math.sin(2 * c - 1.2) * s.walk + 0.6 * wave(s.t, 1.5) + 5 * s.air;
        part('lockA').r = 4 * Math.sin(2 * c - 1.2) * s.walk + 1.2 * wave(s.t, 1.7) + 10 * s.air;
        part('lockB').r = 4 * Math.sin(2 * c - 1.5) * s.walk + 1.2 * wave(s.t, 1.7, 1) + 8 * s.air;
        part('quiver').r = 3 * Math.sin(2 * c - 0.8) * s.walk + 4 * s.air;

        /* The spill: a drop falls, he glares, shoots a rolled towel into it, and it soaks everything up */
        const TILT = -12;
        const aim = spill ? during(0.45, 2.85, 0.4) : 0;
        const drawn = spill && k < 1.75 ? glide((k - 1.12) / 0.45) : 0;
        const apart = spill ? glide((k - 1.12) / 0.45) * (1 - glide((k - 2.15) / 0.5)) : 0;
        const kick = spill ? bump(k, 1.75, 2.1) : 0;
        const free = k - 1.75;
        const fly = Math.min(1, Math.max(0, free / 0.42));
        const fell = Math.min(1, k / 0.3);
        const soak = glide((k - 2.2) / 0.7);
        const gone = glide((k - 3.45) / 0.35);
        Object.assign(part('drip'), { o: spill && fell < 1 ? glide(k / 0.08) : 0, y: -34 + 66 * fell * fell });
        const puddle = spill ? glide((k - 0.28) / 0.25) * (1 - soak) : 0;
        Object.assign(part('spill'), { o: puddle > 0.02 ? 1 : 0, sx: Math.max(0.01, puddle), sy: Math.max(0.01, puddle) });

        /* The bow comes across his chest, he rubs it up and down with a paper towel, and it gleams */
        const across = care ? during(0.3, 3.2, 0.6) : 0;
        const wipe = care ? during(0.92, 2.72, 0.4) : 0;
        const rub = 0.5 - 0.5 * Math.cos((k - 0.95) * 8.4);
        const pleased = care ? during(2.6, 3.9, 0.2) : 0;

        body.r += -2 * drawn - 3 * kick;
        const down = Math.max(spill ? during(0.15, 0.9, 0.2) : 0, spill ? during(1.9, 3.4, 0.25) : 0);
        Object.assign(part('look'), { x: 2.2 * down + 0.8 * aim - 2.4 * across, y: 2.6 * Math.max(down, across) });
        Object.assign(part('lids'), { y: 1.6 * Math.max(drawn, spill ? during(3.05, 4, 0.2) : 0) - 2.6 * pleased, sy: 1 });
        part('head').r += 3 * down - 2 * across;
        part('head').y += 1.6 * (spill ? bump(k, 2.95, 3.3) : 0) + 1.4 * (care ? bump(k, 3.2, 3.6) : 0);
        part('mouth').sy = 1 - 2 * pleased;
        part('mouth').y = -1.5 * pleased;

        const bow = Object.assign(part('bow'), { x: mix(mix(92 + 1.4 * swing, 84, aim), 86, across) + 5.7 * apart + 2 * kick, y: mix(mix(66, 60, aim), 69.5, across) - 17.3 * apart + 0.5 * wave(s.t, 2) * (1 - aim) - 3 * s.air, r: mix(mix(10, -8, aim), -62, across) + (TILT + 8) * apart + 3 * swing - 4 * kick });
        const onBow = p => { const q = turn(p, [0, 0], bow.r); return [q[0] + bow.x, q[1] + bow.y]; };
        const rest = onBow([-15, 0]);
        const twang = free > 0 ? 3 * Math.cos(free * 55) * Math.exp(-free * 9) : 0;
        const cheek = [32, 55];
        /* How his string arm swings, as the direction of the upper arm and the forearm: out to the side and up to the quiver,
           forward over the top, and straight back past his chest with the elbow behind the arrow. After the shot it drops. */
        const upperEnd = [28, 63];
        const atSide = [128 + 12 * swing + 14 * s.air, 95 + 14 * swing + 26 * s.air];
        const atQuiver = [180, 270];
        const swung = glide((k - 0.7) / 0.4);
        let pose = atSide;
        if (spill && k < 1.12) {
          /* The forearm leads and the elbow stays low on the outside */
          pose = mixArm(atSide, atQuiver, glide((k - 0.12) / 0.42));
          pose = [mix(pose[0], 25, glide((k - 0.74) / 0.36)), mix(pose[1], 350, glide((k - 0.68) / 0.28))];
        }
        else if (spill && k < 1.75) pose = mixArm([25, 350], [212, 356], drawn);
        else if (spill) pose = mixArm([212, -4 - 24 * glide(free / 0.14)], atSide, glide((k - 2.1) / 0.65));
        /* With the towel, down past his hip and up in front, and the same way back */
        if (care) pose = mixArm(mixArm(atSide, atQuiver, Math.max(during(0.1, 1.08, 0.42), during(2.5, 3.6, 0.45))), [mix(60, 25, rub), mix(-22, 2, rub)], wipe);
        const loose = posedArm(upperEnd, pose, [13 - 5.5 * bump(drawn, 0, 1), 15], [5, 4.5, 3.9], 1);
        const hand = loose.to;
        const elbow = loose.elbow;
        const caught = glide((k - 1.0) / 0.14);
        const nock = spill && free < 0 ? mixPoint(rest, hand, caught) : [rest[0] + (spill ? twang : 0), rest[1]];
        const far = Math.hypot(hand[0] - elbow[0], hand[1] - elbow[1]) || 1;
        const v = [(hand[0] - elbow[0]) / far, (hand[1] - elbow[1]) / far];
        const at = p => p.map(num).join(' ');
        const cuffAt = [hand[0] - 5.6 * v[0], hand[1] - 5.6 * v[1]];
        Object.assign(part('stringHand'), { x: hand[0], y: hand[1], r: Math.atan2(v[1], v[0]) * 180 / Math.PI });
        const cloth = care ? glide((k - 0.6) / 0.14) * (1 - glide((k - 2.92) / 0.14)) : 0;
        Object.assign(part('cloth'), { x: hand[0] + 4 * v[0], y: hand[1] + 4 * v[1], r: 20 - 30 * rub * wipe, sx: Math.max(0.01, cloth), sy: Math.max(0.01, cloth), o: cloth > 0.03 ? 1 : 0 });
        Object.assign(part('gripHand'), { x: bow.x, y: bow.y, r: bow.r });

        /* The arrow is on the string, then in the air, then standing in the towel it has pinned to the spill */
        const start = turn(nock, [48, 92], body.r);
        const held = turn(hand, [48, 92], body.r);
        const stuck = fly === 1 ? 5 * Math.cos((free - 0.42) * 34) * Math.exp(-(free - 0.42) * 6) : 0;
        const from = turn(cheek, [48, 92], body.r);
        /* Off the string and up along the arrow's own line, over the top, and down into the spill */
        const tipFrom = [from[0] + 76 * Math.cos(TILT * Math.PI / 180), from[1] + 76 * Math.sin(TILT * Math.PI / 180)];
        const over = [134, tipFrom[1] - 8];
        const goal = [112, 94];
        const curveAt = p => [0, 1].map(i => (1 - p) ** 2 * tipFrom[i] + 2 * p * (1 - p) * over[i] + p * p * goal[i]);
        const tilt = mix(TILT - 2, 78, glide((fly - 0.15) / 0.75)) + stuck;
        const tip = curveAt(fly);
        const tail = turn([-76, 0], [0, 0], tilt);
        Object.assign(part('arrow'), k > 1.75 ? { x: tip[0] + tail[0], y: tip[1] + tail[1], r: tilt, o: spill ? 1 - gone : 0 } : { x: (k < 1.1 ? held[0] : start[0]) + body.x, y: (k < 1.1 ? held[1] : start[1]) + body.y, r: (k < 1.1 ? mix(-118, bow.r, swung) : bow.r) + body.r, sx: mix(0.12, 1, glide((k - 0.55) / 0.17)), o: spill && k > 0.55 ? 1 : 0 });
        part('roll').o = fly < 1 ? 1 : 0;
        const wide = spill ? glide((fly - 0.9) / 0.1 * 0.4 + (k - 2.17) / 0.16) * (fly === 1 ? 1 : 0) : 0;
        Object.assign(part('sheet'), { o: wide > 0.02 ? 1 - gone : 0, sx: Math.max(0.01, wide), sy: Math.max(0.01, wide) });
        Object.assign(part('shine'), { o: spill ? bump(k, 2.8, 3.4) : 0, sx: 0.5 + 0.6 * glide((k - 2.8) / 0.4), sy: 0.5 + 0.6 * glide((k - 2.8) / 0.4), r: 40 * glide((k - 2.8) / 0.6) });
        part('wet').o = soak;

        const tipNow = turn(onBow([-15, -31]), [48, 92], body.r);
        const gleam = care ? Math.max(bump(k, 2.7, 3.2), bump(k, 3.1, 3.6)) : 0;
        const spotted = k < 3.15 ? tipNow : turn(onBow([-2, 12]), [48, 92], body.r);
        Object.assign(part('glint'), { x: spotted[0] + body.x, y: spotted[1] + body.y, o: gleam, sx: 0.4 + 0.7 * gleam, sy: 0.4 + 0.7 * gleam, r: 60 * k });
        const front = jointed([76.6, 62.4], [bow.x - 1, bow.y], [12.8, 13], [0.3, 1], [5, 4.5, 3.9], -1);
        return {
          bowString: `M${at(onBow([-15, -31]))}L${at(nock)}L${at(onBow([-15, 31]))}`,
          bowArm: front.d, bowArmOver: front.over, bowCuff: front.cuff(7, 3.8),
          drawArm: loose.d, drawArmOver: loose.over,
          drawCuff: `M${at([cuffAt[0] - v[1] * 3.8, cuffAt[1] + v[0] * 3.8])}L${at([cuffAt[0] + v[1] * 3.8, cuffAt[1] - v[0] * 3.8])}`
        };
      } },
    { id: 'samuraicat', added: '2026-12-27', aims: true, trickFor: 4, gait: 'two', travel: 'leap', line: '#2A2638', stride: 12, lift: 5, bob: 1.6, legs: {
      far: { hip: [43, 82], x: 41, len: 6, w: 9, fill: '#A97B4B', boot: '#F2EDE2', bootTop: 0.55, bend: -1, at: 0.5, toe: 4, air: [-12, -4] },
      near: { hip: [58, 82], x: 59, len: 6, w: 9, fill: '#C29560', boot: '#FFFDF6', bootTop: 0.55, bend: -1, at: 0, toe: 5, air: [11, -6] } },
      tail: { p: [[36, 82], [24, 86], [13, 80], [8, 69], [10, 57]], w: 8, fill: '#C29560', boot: '#7C5230', rings: '5 7', swing: 8 }, svg: `
      {o:tail}{f:tail}{b:tail}{x:far}{x:near}
      <g data-g="body" data-p="50 92">
        <g fill="#3D4470"><path d="M32 78 L46 80 L44 92 L28 89Z"/><path d="M58 80 L70 78 L75 89 L60 92Z"/><path d="M43 79 H60 L62 93 H42Z"/></g><path d="M29.6 85.4 L44.8 87.8 M42.6 88 H61.4 M59.6 87.8 L73.4 85" fill="none" stroke="#D2483E" stroke-width="2.8"/>
        <path d="M34 56 H68 Q72 68 71 80 Q51 86 31 80 Q30 68 34 56Z" fill="#3D4470"/><path d="M32 66.4 Q51 71 70.4 66.4 M31.6 73.4 Q51 78.4 70.8 73.4" fill="none" stroke="#D2483E" stroke-width="2.8"/><path d="M31.6 79 Q51 85 70.6 79" fill="none" stroke="#E3B24C" stroke-width="3.4"/></g>
      <g data-g="head" data-p="53 54"><path d="M29 22 Q18 32 16 47 Q24 52 34 50 L38 34Z M77 22 Q88 32 90 46 Q83 51 74 49 L70 34Z" fill="#3D4470"/><path d="M23.4 32 L33 35.4 M19.4 40.4 L33 43.6 M83 32 L74 35 M87 40 L75 43" fill="none" stroke="#D2483E" stroke-width="2.6"/>
        <path d="M28 21 L23 -1 L43 9Z M66 9 L84 -1 L79 21Z" fill="#C29560"/><path d="M30 14 L28 5 L37 9.6Z M71 9.6 L79 5 L77 14Z" fill="#F0B3A4" stroke="none"/>
        <path d="M27 36 C27 20 39 13 54 13 C69 13 81 20 81 36 C81 50 70 57 54 57 C38 57 27 50 27 36Z" fill="#C29560"/>
        <path d="M27.6 41 L36 41 M30 48 L37 46.4 M80.4 41 L75.5 41 M78 48 L74 46.4" fill="none" stroke="#7C5230" stroke-width="3.2"/>
        <path d="M39 49 Q41 39 57 39 Q73 39 75 49 Q70 55.6 55 55.6 Q43 55.6 39 49Z" fill="#FFFDF6" stroke="none"/>
        <g class="m-ey" data-g="eyes" data-p="57 35" stroke="none"><ellipse cx="46" cy="35.5" rx="4.4" ry="4.8" fill="#8CC36A"/><ellipse cx="69" cy="35.5" rx="4.4" ry="4.8" fill="#8CC36A"/><g data-g="look" data-p="57 35"><ellipse cx="46.8" cy="35.8" rx="2.3" ry="3.9" fill="#1F1D1A"/><ellipse cx="69.6" cy="35.8" rx="2.3" ry="3.9" fill="#1F1D1A"/><circle cx="47.7" cy="34" r="1.3" fill="#FFF"/><circle cx="70.5" cy="34" r="1.3" fill="#FFF"/></g></g>
        <g data-g="proud" data-p="57 36"><path d="M41.5 36 Q46 40 50.5 36 M64.5 36 Q69 40 73.5 36" fill="none" stroke-width="2.8"/></g>
        <path d="M54.6 41.6 H61 L57.8 45.4Z" fill="#E98A8A" stroke-width="1.4"/><path d="M50.6 47.6 Q54.4 51.4 57.8 47 Q61.4 51.4 65 47.6" fill="none" stroke-width="2.3"/>
        <path d="M36 47.5 L24.5 45.5 M36.5 51 L26 53.5 M78 47.5 L89 45.5 M77.6 51 L88 53.5" fill="none" stroke="#FFFDF6" stroke-width="3.6"/><path d="M36 47.5 L24.5 45.5 M36.5 51 L26 53.5 M78 47.5 L89 45.5 M77.6 51 L88 53.5" fill="none" stroke-width="1.5"/>
        <path d="M29 27 C29 9 41 3 54 3 C67 3 79 9 79 27 Q54 17 29 27Z" fill="#3D4470"/><path d="M54 4 V20 M41.6 7.4 Q38.6 14 38.6 22 M66.4 7.4 Q69.4 14 69.4 22" fill="none" stroke="#5E68A0" stroke-width="2.4"/>
        <path d="M25 29 Q54 16 83 29 L81.6 33 Q54 21.6 26.4 33Z" fill="#E3B24C" stroke="#7A5310" stroke-width="2.4"/>
        <g data-g="crest" data-p="54 18"><path d="M54 21 C40 20 31 9 34 -10 C37 2 44 9 54 10 C64 9 71 2 74 -10 C77 9 68 20 54 21Z" fill="#F6CB55" stroke="#7A5310" stroke-width="2.6"/><circle cx="54" cy="15.6" r="5.4" fill="#D2483E" stroke="#7A5310" stroke-width="2.2"/><path d="M54 17.2 h0.1 M51.6 14.4 h0.1 M54 13 h0.1 M56.4 14.4 h0.1" stroke="#FFFDF6" stroke-width="2"/></g></g>
      <path data-s="slash" fill="#CFEBFF" stroke="#7FB9DD" stroke-width="1.8"/>
      ${[0, 1, 2].map(i => `<g data-g="maki${i}" data-p="0 0"><g data-g="long${i}" data-p="0 0"><path d="M-5.4 -6.5 H5.4 V6.5 H-5.4Z" fill="#2F5B45" stroke-width="2.2"/><path d="M-2 -3.6 V-0.6 M2.4 1 V4" stroke="#4E8468" stroke-width="1.8"/></g><g data-g="cut${i}" data-p="0 0"><circle r="6.6" fill="#FFFDF6" stroke="#2F5B45" stroke-width="3.4"/><circle r="2.7" fill="#F28A5E" stroke="none"/><path d="M-0.6 -2.4 Q2.6 -2.6 2.6 0.4" fill="none" stroke="#7DB765" stroke-width="1.7"/></g></g>`).join('')}
      <g data-g="body" data-p="50 92">${arm('armFar', '#6670AC')}<path data-s="kote" fill="none" stroke="#E3B24C" stroke-width="2.6" stroke-linecap="butt"/><path d="M62 54 Q69 52 75.6 55 L77.6 64.6 Q70 66.4 61.6 62.6Z" fill="#3D4470"/><path d="M62 58.4 Q69 60.6 76.2 59.4" fill="none" stroke="#D2483E" stroke-width="2.6"/><path d="M61.8 61.6 Q70 65 77 63.4" fill="none" stroke="#E3B24C" stroke-width="2.6"/><g data-g="blade" data-p="0 0"><path d="M-2.6 -8 L-2.9 -46 Q0 -53 4 -55 Q2.4 -32 2.4 -8Z" fill="#E6EEF6" stroke-width="2.4"/><path d="M0.4 -11 Q0 -32 1.6 -46" fill="none" stroke="#9DB2C8" stroke-width="1.6"/><path d="M0 -6 V14" stroke-width="7"/><path d="M0 -6 V14" stroke="#D2483E" stroke-width="3.2"/><path d="M-6.5 -7.6 H6.5" stroke-width="6.4"/><path d="M-6.5 -7.6 H6.5" stroke="#E3B24C" stroke-width="2.6"/></g>
        ${fist('pawFar', '#FFFDF6')}${arm('armNear', '#6670AC')}<path data-s="koteNear" fill="none" stroke="#E3B24C" stroke-width="2.6" stroke-linecap="butt"/>${fist('pawNear', '#FFFDF6')}
        <g data-g="plate" data-p="34 56"><path d="M28 55 Q34 52 41 54 L41.6 62.6 Q34 66.4 26 64.6Z" fill="#3D4470"/><path d="M27.4 59.4 Q34 60.6 41.2 58.4" fill="none" stroke="#D2483E" stroke-width="2.6"/><path d="M26.6 63.4 Q34 65 41.4 61.6" fill="none" stroke="#E3B24C" stroke-width="2.6"/></g></g>
      <g data-g="moth" data-p="0 0"><g data-g="flutter" data-p="0 0"><path d="M0 0 C-3 -9 -12 -9 -10 -2 C-13 3 -5 6 0 1Z M0 0 C3 -9 12 -9 10 -2 C13 3 5 6 0 1Z" fill="#F29AB8" stroke="#8E3B5C" stroke-width="2.2"/></g><path d="M0 -4 V4" stroke="#4A2338" stroke-width="3"/><path d="M-0.4 -5 L-3 -9 M0.4 -5 L3 -9" fill="none" stroke="#4A2338" stroke-width="1.6"/></g>
      <g data-g="shine" data-p="112 74"><path d="M99 76 V82 M96 79 H102 M112 68 V76 M108 72 H116 M125 76 V82 M122 79 H128" fill="none" stroke="#E0A92B" stroke-width="2.8"/></g>`,
      pose(s, part, reach, c) {
        const k = s.trick;
        const during = (from, to, ease = 0.3) => glide((k - from) / ease) * (1 - glide((k - to + ease) / ease));
        const sushi = k > 0 && (s.round || 0) % 2 === 0; // he slices a sushi roll in the air, or a butterfly lands on his sword
        const guest = k > 0 && !sushi;
        const body = part('body');
        const swing = Math.sin(c + 0.4) * s.walk;
        part('crest').r = 1.6 * Math.sin(2 * c - 1) * s.walk;

        /* Three cuts: down, up and down again, all from the shoulders */
        const cuts = [0.95, 1.22, 1.49];
        const calmly = guest ? during(0.3, 3.6, 0.5) : 0;
        const hold = k => { // the two-pawed grip and the turn of the sword at any moment. The blade stays outside his shoulder and face.
          const ready = sushi ? glide((k - 0.2) / 0.62) * (1 - glide((k - 1.85) / 0.6)) : 0;
          const low = sushi ? cuts.reduce((v, t, i) => v + (i === 1 ? -1 : 1) * glide((k - t) / 0.16), 0) : 0;
          return { ready, low, x: mix(mix(66, 76, ready), 70, calmly) + 10 * low * ready, y: mix(mix(74, 69, ready), 74, calmly) + 6 * low * ready, r: mix(mix(62, 40, ready), 54, calmly) + 62 * low * ready };
        };
        const now = hold(k);
        const { ready, low } = now;
        const carry = Math.max(s.walk, s.air) * (1 - ready); // upright beside him on the move, so it never reaches whoever walks ahead
        const at = [mix(now.x, 81, carry), mix(now.y, 71, carry) + 0.6 * wave(s.t, 2) * (1 - ready) - 1.2 * Math.abs(swing)];
        const angle = mix(now.r, 27 + 9 * s.air, carry) + 2 * swing;
        Object.assign(part('blade'), { x: at[0], y: at[1], r: angle });
        const onBlade = y => { const q = turn([0, y], [0, 0], angle); return [q[0] + at[0], q[1] + at[1]]; };
        const near = onBlade(8.5);
        const far = onBlade(-1);
        Object.assign(part('pawNear'), { x: near[0], y: near[1], r: angle });
        Object.assign(part('pawFar'), { x: far[0], y: far[1], r: angle });
        body.r += (-4 * (1 - low) + 5 * low) * ready;
        part('head').r += (3 * (1 - low) - 3 * low) * ready;

        const inBody = p => { const q = turn(p, [50, 92], body.r); return [q[0] + body.x, q[1] + body.y]; };
        /* The streak follows the blade: from where it was a moment ago to where it is */
        let slash = 'M0 0';
        if (sushi && cuts.some(t => k > t && k < t + 0.26)) {
          const past = [0, 1, 2, 3, 4, 5].map(i => hold(k - i * 0.022));
          const along = (h, y) => { const q = turn([0, y], [0, 0], h.r); return `${num(q[0] + h.x)} ${num(q[1] + h.y)}`; };
          if (Math.abs(past[0].r - past[5].r) > 4) slash = `M${past.map(h => along(h, -54)).join('L')}L${[...past].reverse().map((h, i) => along(h, -54 + 4.4 * i)).join('L')}Z`;
        }

        const fall = glide(k / 0.6);
        const gone = glide((k - 3.4) / 0.35);
        [0, 1, 2].forEach(i => {
          const drop = Math.min(1, Math.max(0, (k - 1.68 - i * 0.07) / 0.42));
          const bounce = bump(k, 2.1 + i * 0.07, 2.34 + i * 0.07);
          const apart = Math.max(glide((k - cuts[i]) / 0.2) * 0.35, glide(drop));
          const show = glide((drop - 0.1) / 0.6); // turns its cut side to us as it falls
          Object.assign(part(`maki${i}`), {
            o: sushi ? glide(k / 0.12) * (1 - gone) : 0,
            x: 112 + (i - 1) * mix(10.8, 14.5, apart), y: mix(mix(22, 47, fall) + 1.2 * wave(k, 9) * (1 - drop), 88.6, drop * drop) - 4 * bounce
          });
          Object.assign(part(`long${i}`), { o: show < 0.5 ? 1 : 0, sx: Math.max(0.12, 1 - 2 * show) });
          Object.assign(part(`cut${i}`), { o: show >= 0.5 ? 1 : 0, sx: Math.max(0.12, 2 * show - 1) });
        });
        const glad = Math.max(sushi ? during(2.45, 3.6, 0.2) : 0, 0);
        part('eyes').o = glad > 0.5 ? 0 : 1;
        part('proud').o = glad > 0.5 ? 1 : 0;
        part('head').y += 2.4 * (sushi ? bump(k, 2.5, 2.95) : 0);
        Object.assign(part('shine'), { o: sushi ? bump(k, 2.4, 3.1) : 0, sy: 0.7 + 0.4 * glide((k - 2.4) / 0.4), sx: 1 });

        /* The butterfly flutters in, rests on the tip while he holds his breath, and goes on its way */
        const tip = inBody(onBlade(-55));
        const come = glide(k / 1.2);
        const leave = glide((k - 2.7) / 1);
        const air = 1 - come * (1 - leave);
        const spot = leave ? [mix(tip[0], 126, leave), mix(tip[1], -2, leave)] : [mix(128, tip[0], come), mix(56, tip[1], come)];
        Object.assign(part('moth'), { o: guest ? glide(k / 0.2) * (1 - glide((k - 3.4) / 0.3)) : 0, x: spot[0] + 5 * wave(k, 7) * air, y: spot[1] - 3 + 4 * wave(k, 11) * air, r: 14 * wave(k, 5) * air });
        part('flutter').sx = 0.62 + 0.38 * wave(s.t, mix(5, 30, glide(air * 6)) );
        const gaze = guest ? during(0.3, 3.7, 0.3) : 0;
        Object.assign(part('look'), { x: 1.5 * gaze, y: -1.7 * gaze });
        part('head').r += -5 * gaze;
        /* Both arms start under the shoulder plates, and the left shoulder comes round with every cut */
        const twist = ready * (9 + 5 * low) + 5 * calmly + 11 * carry;
        part('plate').x = twist;
        const left = jointed([34 + twist, 63], near, [14.5, 16.5], [-0.1, 1], [5.4, 5, 4.2], 1);
        const right = jointed([71, 62], far, [11.5, 12], [1, -0.2], [5.4, 5, 4.2], -1);
        return { slash, armFar: right.d, kote: right.cuff(6.5), armNear: left.d, koteNear: left.cuff(6.5) };
      } },
    { id: 'turkey', added: '2026-12-27', aims: true, trickFor: 3.8, gait: 'two', travel: 'leap', line: '#33241F', stride: 12, lift: 6, bob: 1.8, legs: {
      far: { hip: [44, 82], x: 42, len: 7, w: 4, fill: '#D08A32', bend: 1, at: 0.5, toe: 7, heel: 4, air: [-12, -4] },
      near: { hip: [57, 82], x: 58, len: 7, w: 4, fill: '#EDA544', bend: 1, at: 0, toe: 7, heel: 4, air: [10, -6] } }, svg: `
      <g data-g="body" data-p="50 90"><g data-g="fan" data-p="46 70"><path d="M38.9 74.1 L13.5 87.2 Q0.8 90.2 -2.1 83.8 Q-3.0 76.8 9.3 72.6 L37.8 70.3Z" fill="#5F93B5"/><path d="M5.9 87.7 Q0.3 88.3 -0.5 83.3 Q-2.5 78.7 2.6 76.2 Q2.7 82.4 5.9 87.7Z" fill="#D3E8F4" stroke="none"/><path d="M13.4 85.2 Q9.5 80.5 10.3 74.4" fill="none" stroke="#3D6F92" stroke-width="3.2"/>
        <path d="M37.8 71.2 L9.4 74.1 Q-3.4 72.3 -3.8 65.2 Q-2.1 58.3 10.9 59.0 L38.2 67.2Z" fill="#7DB0CF"/><path d="M2.2 71.8 Q-3.3 70.3 -2.2 65.4 Q-2.3 60.3 3.4 59.9 Q1.2 65.7 2.2 71.8Z" fill="#D3E8F4" stroke="none"/><path d="M10.1 72.2 Q8.2 66.4 11.2 61.0" fill="none" stroke="#3D6F92" stroke-width="3.2"/>
        <path d="M38.0 68.2 L10.5 60.4 Q-0.8 54.0 1.4 47.3 Q5.5 41.5 17.4 46.9 L39.8 64.6Z" fill="#5F93B5"/><path d="M4.6 55.6 Q0.1 52.2 2.9 48.0 Q4.6 43.3 10.1 45.0 Q5.9 49.6 4.6 55.6Z" fill="#D3E8F4" stroke="none"/><path d="M11.8 58.9 Q12.1 52.7 16.9 48.9" fill="none" stroke="#3D6F92" stroke-width="3.2"/>
        <path d="M39.2 65.3 L16.5 48.1 Q8.3 37.9 12.9 32.6 Q18.8 28.7 27.8 38.0 L42.2 62.7Z" fill="#7DB0CF"/><path d="M12.7 41.5 Q9.8 36.6 13.9 33.8 Q17.3 30.0 21.7 33.5 Q16.2 36.3 12.7 41.5Z" fill="#D3E8F4" stroke="none"/><path d="M18.3 47.1 Q20.8 41.5 26.7 39.7" fill="none" stroke="#3D6F92" stroke-width="3.2"/>
        <path d="M41.4 63.2 L26.5 38.8 Q22.7 26.3 28.9 23.0 Q35.8 21.6 40.8 33.6 L45.1 61.8Z" fill="#5F93B5"/><path d="M25.5 31.3 Q24.5 25.7 29.4 24.5 Q33.9 22.2 36.8 27.2 Q30.6 27.7 25.5 31.3Z" fill="#D3E8F4" stroke="none"/><path d="M28.6 38.6 Q33.0 34.3 39.1 34.7" fill="none" stroke="#3D6F92" stroke-width="3.2"/>
        <path d="M44.2 62.0 L39.3 33.8 Q40.3 20.8 47.3 20.0 Q54.3 21.2 54.5 34.2 L48.2 62.1Z" fill="#7DB0CF"/><path d="M41.1 26.5 Q42.3 20.9 47.3 21.6 Q52.3 21.1 53.1 26.8 Q47.2 25.0 41.1 26.5Z" fill="#D3E8F4" stroke="none"/><path d="M41.3 34.4 Q47.0 32.0 52.5 34.7" fill="none" stroke="#3D6F92" stroke-width="3.2"/>
        <path d="M47.3 61.9 L53.1 33.9 Q58.7 22.2 65.5 24.0 Q71.6 27.6 67.1 39.8 L51.0 63.4Z" fill="#5F93B5"/><path d="M57.4 27.7 Q60.5 22.9 64.9 25.4 Q69.7 26.8 68.5 32.4 Q63.6 28.6 57.4 27.7Z" fill="#D3E8F4" stroke="none"/><path d="M54.7 35.1 Q60.8 35.0 65.0 39.5" fill="none" stroke="#3D6F92" stroke-width="3.2"/>
        <path d="M50.2 62.9 L65.8 39.0 Q75.4 30.1 81.0 34.3 Q85.3 40.0 76.7 49.6 L53.0 65.7Z" fill="#7DB0CF"/><path d="M72.1 34.8 Q76.8 31.5 79.9 35.5 Q83.9 38.6 80.7 43.3 Q77.5 37.9 72.1 34.8Z" fill="#D3E8F4" stroke="none"/><path d="M66.9 40.8 Q72.6 42.9 74.9 48.6" fill="none" stroke="#3D6F92" stroke-width="3.2"/>
        <path d="M52.5 64.9 L75.8 48.4 Q87.9 43.7 91.7 49.7 Q93.6 56.5 82.0 62.3 L54.1 68.6Z" fill="#5F93B5"/><path d="M83.2 46.9 Q88.7 45.5 90.2 50.3 Q92.8 54.6 88.1 57.8 Q87.1 51.7 83.2 46.9Z" fill="#D3E8F4" stroke="none"/><path d="M76.2 50.4 Q80.7 54.5 80.7 60.7" fill="none" stroke="#3D6F92" stroke-width="3.2"/></g></g>
      {x:far}{x:near}
      <g data-g="body" data-p="50 90"><path d="M36 76 H67 L69 90 Q61 92 54 90 L52 85 L49 90 Q42 92 34 90Z" fill="#3E383D"/>
        <path d="M37 50 H67 Q71 66 68.6 80 Q52 86 35.4 80 Q33 66 37 50Z" fill="#7E2F33"/><path d="M53 58 V82" stroke="#561C21" stroke-width="2"/><path d="M35.6 78 Q52 84 68.4 78" fill="none" stroke-width="8.4" stroke-linecap="butt"/><path d="M36 78 Q52 84 68 78" fill="none" stroke="#6B4527" stroke-width="4.4" stroke-linecap="butt"/><path d="M48 77.4 H57.4 V84.6 H48Z" fill="#E3B24C" stroke-width="2"/><path d="M51.4 81 H54.4" stroke="#6B4527" stroke-width="2.2"/><g fill="#E9BC55" stroke="#7A5310" stroke-width="1.4"><circle cx="57" cy="66" r="2.3"/><circle cx="57" cy="73" r="2.3"/></g>
        <path d="M38 49 Q28 52 28 64 Q27.6 80 22 93 L35 95 Q40.6 80 40 66 L44 56Z" fill="#5B5058"/><path d="M65 49 Q75 52 75.4 64 Q76 80 82 92 L69.6 95 Q64.6 80 64.6 66 L61 56Z" fill="#5B5058"/><path d="M32 87 h0.1 M73.6 86.4 h0.1" stroke="#E3B24C" stroke-width="3"/></g>
      <g data-g="head" data-p="54 52"><path d="M43 54 C44 46 41 40 41 30 C41 18 50 13 59 13 C69 13 76 19 76 29 C76 38 69 42 66 46 L67 55 Q55 61 43 54Z" fill="#8FB9D8"/>
        <path d="M46 42 h0.1 M50 47 h0.1 M45.6 49 h0.1" stroke="#5F8DB0" stroke-width="2.6"/>
        </g>
      <g data-g="body" data-p="50 90"><path d="M42 50 L54 62 L45 66 L37 55Z M67 50 L57 62 L64 65.4 L70.6 55Z" fill="#FBF6EA" stroke-width="2.4"/><path d="M38 47 L29 52.6 L34.6 57.6 L32 61 L41.6 71 L45.6 60Z M67 47 L76 52.6 L70.6 57.6 L73 61 L64.6 70 L61.6 59.6Z" fill="#75676F" stroke-width="2.6"/></g>
      <g data-g="head" data-p="54 52"><g data-g="wattle" data-p="66 40"><path d="M60 38 Q54 50 58.4 59 Q64 66.4 70.4 60 Q75 50 72 38Z" fill="#CF3645"/><path d="M63.6 46 Q61.6 52 64.4 57.6" fill="none" stroke="#F08088" stroke-width="2.2"/></g>
        <g data-g="jaw" data-p="68 38"><path d="M66 38 L84 40 Q78 46 67 44Z" fill="#D9922B"/></g><path d="M63 31 Q75 25 86 34 Q91 39 87 43 Q83 39 76 40 Q67 42 62 39Z" fill="#F4B740"/><path d="M76 32.6 L79.4 33.6" stroke-width="1.8"/>
        <g data-g="snood" data-p="68 29"><path d="M66 27 Q73 26 73 33 Q74 43 70.6 46 Q67 46 67.4 40 Q67.6 34 64 32Z" fill="#D8443C" stroke-width="2.4"/></g>
        <g class="m-ey" data-g="eyes" data-p="58 27" stroke="none"><circle cx="54" cy="28" r="6" fill="#FFF" stroke="#33241F" stroke-width="2.2"/><circle cx="73.6" cy="26" r="4" fill="#FFF" stroke="#33241F" stroke-width="2.2"/><circle cx="56" cy="28.6" r="3" fill="#33241F"/><circle cx="74.8" cy="26.4" r="2.2" fill="#33241F"/><circle cx="57" cy="27.4" r="1" fill="#FFF"/></g>
        <g data-g="brow" data-p="62 23"><path d="M46 21 L62 26.4 M69.6 24.6 L79 20" fill="none" stroke-width="4.4"/></g>
        <g data-g="hat" data-p="56 18"><g transform="translate(0 -4)"><path d="M27 15 Q34 20.4 56 19.6 Q80 19 91 11 Q93.6 16 87 20.6 Q76 26.6 56 26.4 Q35 26.4 26 20.6 Q23.6 17 27 15Z" fill="#4B3B38"/><path d="M37.4 18.6 L39.6 -7 Q56 -12.6 72.6 -8 L77 16.4 Q58 22.6 37.4 18.6Z" fill="#5F4B45"/><path d="M38.2 9 Q57 14.4 75.4 7.4 L77 16.4 Q58 22.6 37.4 18.6Z" fill="#A86B31" stroke-width="2.2"/><circle cx="50" cy="8.4" r="5.4" fill="#F4F1EA" stroke-width="2.2"/><path d="M47.6 6.6 Q50 4.8 52.4 6.6 M50 9.6 h0.1" fill="none" stroke="#A9A29A" stroke-width="1.8"/><path d="M44 -5.4 V3 M66 -6 L67.4 2" stroke="#7C655D" stroke-width="2.4"/></g></g></g>
      <g data-g="smoke" data-p="0 0"><path d="M-9 4 Q-13 -2 -7 -4 Q-6 -11 1 -9 Q8 -12 9 -5 Q15 -2 10 3 Q6 9 0 6 Q-5 9 -9 4Z" fill="#FFF" stroke="#A9B4BE" stroke-width="2.2"/></g>
      ${['#D8443C', '#3E9C94', '#E8A92E', '#7A64B8'].map((color, i) => `<path data-s="bits${i}" fill="none" stroke="${color}" stroke-width="3.6"/>`).join('')}
      <g data-g="body" data-p="50 90">${arm('wingFar', '#7B6E77')}<path data-s="cuffFar" fill="none" stroke="#FBF6EA" stroke-width="3.4" stroke-linecap="butt"/>${fist('handFar', '#8FB9D8')}${arm('wingNear', '#7B6E77')}<path data-s="cuffNear" fill="none" stroke="#FBF6EA" stroke-width="3.4" stroke-linecap="butt"/>
        <g data-g="gun" data-p="0 0"><g data-g="flag" data-p="29 0"><path d="M27 0 H47" stroke-width="4.4"/><path d="M27 0 H47" stroke="#D9A95C" stroke-width="1.8"/><path data-s="cloth" fill="#FFFDF6" stroke-width="2.2"/><path d="M41 9.4 V17 M41 13.4 L37.2 10 M41 13.4 L44.8 10" fill="none" stroke="#D8443C" stroke-width="2.2"/></g>
          <path d="M-4 -4 Q3 -7 9 -5 L8 3 L3 3.4 Q1 8 -1 13 Q-6 15 -9 11 Q-6 4 -4 -4Z" fill="#6B4527" stroke-width="2.4"/><path d="M4 3 Q5 9 11 8 L11 3" fill="none" stroke-width="2.2"/><path d="M7 -5.2 H20 L29 -8.6 V7.4 L20 3.4 H7Z" fill="#E3B24C" stroke-width="2.4"/><path d="M12.6 -4.6 V3 M20 -4.6 V3" fill="none" stroke="#8A5F0C" stroke-width="2"/><path d="M4 -6 L1.4 -10.4" stroke-width="3.6"/><g data-g="cork" data-p="29 0"><path d="M28 -4.6 L34 -3.6 V3 L28 4Z" fill="#D9A878" stroke-width="2.2"/></g></g>
        ${fist('handNear', '#8FB9D8')}</g>
      <g data-g="flash" data-p="0 0"><path d="M0 -13 V-19 M9 -9 L14 -14 M-9 -9 L-14 -14 M13 0 H19" fill="none" stroke="#E0912B" stroke-width="3"/></g>`,
      pose(s, part, reach, c) {
        const k = s.trick;
        const during = (from, to, ease = 0.3) => glide((k - from) / ease) * (1 - glide((k - to + ease) / ease));
        const party = k > 0 && (s.round || 0) % 2 === 0; // his popgun is full of confetti, or only has a little flag in it
        const joke = k > 0 && !party;
        const SHOT = 1.45;
        const body = part('body');
        const head = part('head');
        const swing = Math.sin(c + 0.4) * s.walk;
        /* Like other birds, the head stays put and then darts forward */
        const p = (((s.step * 2) % 1) + 1) % 1;
        head.x += (p < 0.6 ? 2 - 4 * p / 0.6 : -2 + 4 * glide((p - 0.6) / 0.4)) * s.walk;
        part('wattle').r = 9 * Math.sin(4 * Math.PI * s.step - 1) * s.walk + 2.4 * wave(s.t, 1.9) + 10 * s.air;
        part('snood').r = 6 * Math.sin(4 * Math.PI * s.step - 1.4) * s.walk + 1.6 * wave(s.t, 1.9, -0.6) + 8 * s.air;

        const kick = k > SHOT ? Math.exp(-(k - SHOT) * 7) * glide((k - SHOT) / 0.05) * (party ? 1 : 0.35) : 0;
        const proud = Math.max(party ? during(SHOT, 3.3, 0.3) : 0, 0.6 * during(0.1, 1.2, 0.3));
        Object.assign(part('fan'), { sx: 0.9 + 0.1 * proud + 0.008 * wave(s.t, 1.7) - 0.06 * s.air, sy: 0.9 + 0.1 * proud + 0.008 * wave(s.t, 1.7), r: 2.4 * Math.sin(c - 0.8) * s.walk + 3 * kick });
        body.r += -7 * kick;
        head.r += -6 * kick + 5 * (joke ? during(1.75, 3.1, 0.25) : 0);
        const hatUp = party ? bump(k, SHOT + 0.03, SHOT + 0.5) : 0;
        Object.assign(part('hat'), { y: -9 * hatUp, r: -9 * hatUp + 1.2 * Math.sin(2 * c - 0.8) * s.walk });
        part('brow').y = 1.4 * (joke ? during(1.9, 3.1, 0.2) : 0) - 2 * hatUp;
        part('jaw').r = 14 * (party ? during(SHOT, 2.3, 0.15) : 0) + 1.5;

        /* Tosses the popgun up, well clear of his head, catches it, points it at the sky and fires */
        const toss = Math.min(1, Math.max(0, (k - 0.35) / 0.68));
        const high = 4 * toss * (1 - toss);
        const aim = during(0.9, 3.45, 0.35);
        const hold = during(0.05, 3.7, 0.3);
        const hand = [mix(85 + 1.4 * swing, 88, hold) - 2 * kick, mix(68, 62, hold) + 2 * aim + 2 * kick + 0.5 * wave(s.t, 2) - Math.abs(swing) - 4 * s.air + 5 * bump(k, 0.12, 0.42) + 4 * bump(k, 1, 1.25)];
        const angle = -58 + 4 * swing + 6 * aim - 8 * kick;
        const middle = turn([9, 0], [0, 0], angle);
        const turned = turn([9, 0], [0, 0], angle + 360 * toss); // in the air it spins about its middle
        const flown = toss > 0 && toss < 1;
        Object.assign(part('gun'), { x: hand[0] + (flown ? middle[0] - turned[0] + 36 * Math.sqrt(high) * (1 - 0.3 * toss) : 0), y: hand[1] + (flown ? middle[1] - turned[1] - 27 * high : 0), r: angle + (flown ? 360 * toss : 0) });
        Object.assign(part('handNear'), { x: hand[0] - 0.5, y: hand[1] + 1.5, r: mix(18, 12, hold) });
        const toPage = q => { const g = turn(q, [0, 0], -52); return [g[0] + 88, g[1] + 64]; };
        const mouth = toPage([30, 0]); // where the shot leaves, before the kick
        part('cork').o = k > SHOT && k < 3.55 ? 0 : 1;
        Object.assign(part('flash'), { x: mouth[0], y: mouth[1], r: 32, o: k ? bump(k, SHOT, SHOT + 0.25) : 0, sx: 0.8 + glide((k - SHOT) / 0.25) * 0.3, sy: 0.8 + glide((k - SHOT) / 0.25) * 0.3 });
        const puff = (k - SHOT) / 1.1;
        Object.assign(part('smoke'), { o: k ? (party ? 0.95 : 0.7) * glide(puff * 12) * (1 - glide((puff - 0.4) / 0.6)) : 0, x: mouth[0] + 5 * glide(puff), y: mouth[1] - 9 * glide(puff), sx: (party ? 1 : 0.6) * (0.4 + 0.8 * glide(puff * 1.6)), sy: (party ? 1 : 0.6) * (0.4 + 0.8 * glide(puff * 1.6)) });
        /* The flag drops out of the barrel and dangles, and he looks at it without a word */
        const out = joke ? glide((k - SHOT) / 0.12) * (1 - glide((k - 3) / 0.25)) : 0;
        Object.assign(part('flag'), { sx: Math.max(0.01, out), sy: Math.max(0.01, out), o: out > 0.03 ? 1 : 0 });
        const flap = 1.8 * wave(s.t, 6) * out;

        const shape = {};
        const t = k - SHOT;
        [0, 1, 2, 3].forEach(i => {
          let d = '';
          for (let j = 0; party && t > 0 && t < 2.1 && j < 6; j += 1) {
            const n = i * 6 + j;
            const seed = Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1; // the same scatter every time
            const wide = Math.abs(Math.sin(n * 78.233 + 4) * 24634.6345) % 1;
            const slow = 1 - Math.exp(-t * 4.2);
            const x = mouth[0] + (-7 + 31 * wide) * slow + 2.5 * wave(t, 5, n);
            const y = Math.min(96, mouth[1] - (2 + 34 * seed) * slow + 34 * Math.max(0, t - 0.15) ** 1.35 * (0.5 + 1.3 * ((seed * 7) % 1)));
            const a = n + (y < 96 ? t * (4 + 5 * seed) : 0);
            const half = 2.1 * (1 - glide((t - 1.7) / 0.4));
            const tall = y < 96 ? Math.sin(a) : 0;
            if (half > 0.1) d += `M${num(x - half * Math.cos(a * 0.7))} ${num(y - half * tall)}L${num(x + half * Math.cos(a * 0.7))} ${num(y + half * tall)}`;
          }
          shape[`bits${i}`] = d || 'M0 0';
        });
        /* One hand rests on his hip, the other holds the popgun up. The wrist follows the forearm. */
        const near = jointed([72, 63], [hand[0] - 2.4, hand[1] + 2.6], [11, 12], [0.2, 1], [5.6, 5, 4.4], -1);
        const far = jointed([34, 60], [31, 78], [12.5, 12.5], [-1, 0], [5.6, 5, 4.4], 1);
        Object.assign(part('handFar'), { x: 33.6, y: 80, r: 42 });
        return { ...shape, cloth: `M34 1 H48 V${num(20 + flap)} L41 ${num(17.4 + flap)} L34 ${num(20 + flap)}Z`, wingNear: near.d, cuffNear: near.cuff(1.6, 4.8), wingFar: far.d, cuffFar: far.cuff(1.6, 4.8) };
      } },
    { id: 'halfwing', added: '2026-12-27', aims: true, trickFor: 4.2, gait: 'waddle', travel: 'fly', line: '#3A2730', stride: 9, lift: 5, bob: 1.6, feet: { footA: { at: 0 }, footB: { at: 0.5 } }, svg: `
      <g data-g="body" data-p="50 92"><g data-g="tail" data-p="68 82"><path d="M66 82 Q80 92 87 81 Q91 74 86 69" fill="none" stroke-width="6.4"/><path d="M66 82 Q80 92 87 81 Q91 74 86 69" fill="none" stroke="#B83240" stroke-width="2.8"/><path d="M85.6 71 Q77 68 80 61 Q83.6 60 84.6 63 Q87 59.6 90 62 Q92 69 85.6 71Z" fill="#B83240" stroke-width="2.4"/></g>
        <g data-g="wingA" data-p="30 58"><path d="M32 52 C24 40 14 26 0 25 C-9 25 -12 34 -9 42 L-3 40 Q-9 50 -4 56 L2 52 Q-1 61 5 65 L10 60 Q10 69 17 71 L32 66Z" fill="#FFFDF6"/><path d="M-1 34 Q9 34 17 47 M4 46 Q12 47 19 55 M11 56 Q17 57 22 61" fill="none" stroke="#C9C2D4" stroke-width="2.2"/></g>
        <g data-g="wingB" data-p="70 58"><path d="M68 52 C74 38 84 26 98 20 L97 27 Q108 32 109 48 Q102 44 97 50 Q95 59 90 64 Q87 58 81 61 L70 66Z" fill="#B83240"/><path d="M97 27 Q82 38 74 56 M97 28 Q97 40 96.6 49 M96 29 Q88 44 88.6 60" fill="none" stroke="#6E1B2A" stroke-width="2.2"/></g></g>
      <g data-g="footA" data-p="40 90"><path d="M33 89 Q28 97 33 97 H48 Q50 91 45 88Z" fill="#F3E3C8"/></g><g data-g="footB" data-p="62 90"><path d="M55 88 Q51 97 55 97 H71 Q74 91 67 88Z" fill="#8E2533"/></g>
      <g data-g="body" data-p="50 92">
        <path d="M50 24 C31 24 22 38 22 58 C22 80 32 91 50 91 C68 91 78 80 78 58 C78 38 69 24 50 24Z" fill="#FFF6E3"/><path d="M51 25.4 C68.6 25.4 76.5 38 76.5 58 C76.5 79 67 89.5 51 89.5 L54 80 L48 71 L54 61 L48 51 L54 42 L48 33Z" fill="#CC4250" stroke="none"/>
        <path d="M50 24 C31 24 22 38 22 58 C22 80 32 91 50 91 C68 91 78 80 78 58 C78 38 69 24 50 24Z" fill="none"/>
        <g data-g="horn" data-p="67 30"><path d="M60 28 Q69 23 71 9 Q82 21 73 35Z" fill="#5A2430"/><path d="M66.4 26 L73.4 30 M69.6 20.4 L75.4 23" stroke="#8E4A58" stroke-width="2"/></g>
        <g data-g="curl" data-p="50 25"><path d="M50 26 Q38 24 38 15 Q44 19 48 16 Q44 8 52 4 Q51 12 57 14 Q61 21 50 26Z" fill="#F0C65A"/></g>
        <g class="m-ey" data-g="eyes" data-p="52 48" stroke="none"><ellipse cx="41" cy="48" rx="5" ry="6" fill="#4C8FD0"/><ellipse cx="42" cy="48.6" rx="2.9" ry="4" fill="#1E2A44"/><circle cx="43.4" cy="46" r="1.8" fill="#FFF"/><ellipse cx="65" cy="48" rx="5" ry="6" fill="#FFD35C"/><ellipse cx="66" cy="48.6" rx="2" ry="4.4" fill="#3A1218"/><circle cx="67" cy="46" r="1.3" fill="#FFF"/></g>
        <g data-g="browA" data-p="41 38"><path d="M35.6 39.6 Q40 36 45.6 37.6" fill="none" stroke="#B98A3A" stroke-width="2.6"/></g><g data-g="browB" data-p="65 38"><path d="M58.6 41 L72 36.6" fill="none" stroke-width="3.4"/></g>
        <path d="M44 58 Q51 65 61 57.4 Q64 55.6 65 53.6" fill="none" stroke-width="2.6"/><path d="M58 59.8 L60.6 64.6 L62.4 57.2Z" fill="#FFF" stroke-width="1.8"/><ellipse cx="34.5" cy="57" rx="4" ry="2.6" fill="#F5B5A8" stroke="none"/>
        <path d="M24 66 Q50 81 76.6 66 L76 74 Q50 88 24.6 74Z" fill="#3F4256"/><path d="M36 71.6 L35 79 M50 74.4 V82 M64 71.6 L65 79" stroke="#8A90B0" stroke-width="2.6"/><g data-g="scarf" data-p="33 76"><path d="M29 75 L25 91 L36 92 L39 78Z" fill="#3F4256"/><path d="M27.4 85.6 L37 86.8" stroke="#8A90B0" stroke-width="2.6"/></g>
        ${arm('armA', '#FFF6E3')}${arm('armB', '#CC4250')}<g data-g="handA" data-p="0 0"><g transform="scale(-1 1)">${mitten('#FFF6E3', '#F0C65A')}</g></g><g data-g="handB" data-p="0 0">${mitten('#CC4250', '#5A2430')}</g></g>
      <g data-g="halo" data-p="36 14"><ellipse cx="34" cy="14" rx="13" ry="4.6" fill="none" stroke="#8A5F0C" stroke-width="6.4"/><ellipse cx="34" cy="14" rx="13" ry="4.6" fill="none" stroke="#FFE07A" stroke-width="3"/></g>
      <g data-g="flame" data-p="0 0"><path d="M0 2 C-9 2 -10 -6 -5 -11 C-5 -8 -2 -8 -2 -11 C-2 -16 0 -19 3 -21 C3 -14 10 -11 9.4 -5 C9 0 5 2 0 2Z" fill="#F28A2E" stroke="#B4481A" stroke-width="2.4"/><path d="M0 1 C-4 1 -4 -4 -1 -7 C0 -4 4.6 -5 4 -2 C4 0 2 1 0 1Z" fill="#FFE07A" stroke="none"/></g>
      <g data-g="bloom" data-p="0 0"><path d="M0 4 V-8" stroke="#3F7D45" stroke-width="3"/><g fill="#FFFDF6" stroke="#B5669A" stroke-width="2"><circle cx="0" cy="-17.4" r="4"/><circle cx="5.2" cy="-13.6" r="4"/><circle cx="3.2" cy="-7.6" r="4"/><circle cx="-3.2" cy="-7.6" r="4"/><circle cx="-5.2" cy="-13.6" r="4"/></g><circle cx="0" cy="-12" r="3.4" fill="#F0C65A" stroke="#B5669A" stroke-width="1.6"/></g>
      <g data-g="body" data-p="50 92">${fist('hold', '#CC4250')}</g>
      <g data-g="spark" data-p="0 0"><path d="M0 -8 L2.2 -2.2 L8 0 L2.2 2.2 L0 8 L-2.2 2.2 L-8 0 L-2.2 -2.2Z" fill="#FFF3B8" stroke="#C48A1C" stroke-width="2"/></g>
      <g data-g="poof" data-p="0 0"><path d="M0 -13 V-19 M9 -9 L14 -14 M-9 -9 L-14 -14 M13 0 H19 M-13 0 H-19" fill="none" stroke="#E3AE2E" stroke-width="3"/></g>
      <g data-g="love" data-p="0 0"><path d="M0 -5 C-4 -11 -11 -7 -7 -1 L0 6 L7 -1 C11 -7 4 -11 0 -5Z" fill="#EE7F8C" stroke="#A63C4C" stroke-width="2.2"/></g>`,
      pose(s, part, reach, c) {
        const k = s.trick;
        const during = (from, to, ease = 0.3) => glide((k - from) / ease) * (1 - glide((k - to + ease) / ease));
        const fire = k > 0 && (s.round || 0) % 2 === 0; // the demon side lights a flame and the angel side makes it a flower, or the wings can't agree
        const tug = k > 0 && !fire;
        ['footA', 'footB'].forEach(name => {
          const f = footAt(this, s, name);
          Object.assign(part(name), { x: f.x, y: -5 * f.up - 5 * s.air, r: 14 * f.up + 22 * s.air });
        });
        const root = part('root');
        const body = part('body');

        /* First one wing pulls him over, then the other. When they beat together, up he goes. */
        const bad = tug ? during(0.2, 1.25, 0.3) : 0;
        const good = tug ? during(1.1, 2.15, 0.3) : 0;
        const both = tug ? during(2.15, 3.75, 0.4) : 0;
        const lean = -13 * bad + 13 * good;
        root.r += lean;
        root.x += 4 * (good - bad);
        root.y -= 25 * Math.sin(Math.abs(lean) * Math.PI / 180); // the lower sole stays on the ground
        root.y += -14 * both - 2.2 * wave(k, 9) * both;
        const beat = wave(s.t, 24);
        const openA = Math.max(s.air, good, both);
        const openB = Math.max(s.air, bad, both);
        part('wingA').r = mix(-24, 4 + 24 * beat, openA) + 2.5 * wave(s.t, 1.8) * (1 - openA) - 4 * Math.sin(2 * c - 0.8) * s.walk;
        part('wingB').r = mix(24, -4 - 24 * beat, openB) - 2.5 * wave(s.t, 1.8, 0.6) * (1 - openB) + 4 * Math.sin(2 * c - 0.8) * s.walk;
        ['wingA', 'wingB'].forEach((name, i) => { const o = i ? openB : openA; Object.assign(part(name), { sx: mix(0.84, 1, o), sy: mix(0.84, 1, o) }); });
        part('tail').r = 7 * wave(s.t, 2.3) + 6 * Math.sin(2 * c - 1.2) * s.walk;
        part('scarf').r = 7 * Math.sin(2 * c - 1) * s.walk + 2 * wave(s.t, 1.7) + 18 * s.air - 0.5 * lean;
        part('curl').r = 5 * wave(s.t, 2) - 6 * s.air;
        /* The halo floats a little behind every movement */
        const glow = fire ? during(1.3, 2.9, 0.3) : 0;
        Object.assign(part('halo'), { x: body.x - 0.12 * body.r, y: body.y * 0.7 + 1.1 * wave(s.t, 2.4) - 3 * glow, r: -12 + 0.8 * body.r + 3 * wave(s.t, 1.6), sx: 1 + 0.1 * glow, sy: 1 + 0.1 * glow });

        const lit = fire ? glide((k - 0.45) / 0.35) * (1 - glide((k - 1.82) / 0.12)) : 0;
        const grown = fire ? glide((k - 1.86) / 0.3) * (1 - glide((k - 3.5) / 0.3)) : 0;
        const show = fire ? during(0.1, 3.95, 0.35) : 0;
        const scold = fire ? during(1.15, 2.2, 0.3) : 0;
        const handB = [mix(84, 91, show) + 7 * Math.max(bad, both), mix(78, 65, show) + 0.6 * wave(s.t, 2.2) - 13 * Math.max(bad, both)];
        const handA = mixPoint([16 - 7 * Math.max(good, both), 78 - 13 * Math.max(good, both)], [9 + 2 * wave(k, 14) * scold, 54], scold); // up in warning
        body.r += 3 * lit * (1 - scold) - 1.5 * scold;
        part('browB').y = -2 * lit * (1 - scold) + 2.2 * glow - 1.6 * both;
        part('browB').r = -8 * both;
        part('browA').y = -2.4 * Math.max(scold, bad) - 1.5 * both;
        const out = p => { const q = turn(p, [50, 92], body.r); return [q[0] + body.x, q[1] + body.y]; };
        const palm = out([handB[0] + 5, handB[1] - 5]);
        const holding = fire && k > 1.93 && k < 3.8;
        /* The angel side sends a spark from the halo to put things right */
        const sent = (k - 1.45) / 0.4;
        const way = glide(sent);
        Object.assign(part('spark'), { x: mix(36, palm[0], way), y: mix(12, palm[1] - 8, way) - 34 * way * (1 - way), r: 260 * way, o: fire && sent > 0 && sent < 1 ? glide(sent * 6) : 0 });
        Object.assign(part('flame'), { x: palm[0], y: palm[1], o: lit > 0.02 ? 1 : 0, sx: lit * (1 + 0.06 * wave(s.t, 17)), sy: lit * (1 + 0.12 * wave(s.t, 13)) });
        Object.assign(part('bloom'), { x: palm[0], y: palm[1], o: grown > 0.02 ? 1 : 0, sx: grown * (1 + 0.15 * bump(k, 2.05, 2.4)), sy: grown * (1 + 0.15 * bump(k, 2.05, 2.4)), r: 4 * wave(s.t, 2.6) });
        Object.assign(part('poof'), { x: palm[0], y: palm[1] - 10, o: fire ? bump(k, 1.8, 2.2) : 0, sx: 0.6 + 0.5 * glide((k - 1.8) / 0.35), sy: 0.6 + 0.5 * glide((k - 1.8) / 0.35) });
        const rise = (k - 2.5) / 1.2;
        Object.assign(part('love'), { x: 98 + 2 * wave(k, 6), y: 26 - 14 * glide(rise), o: tug ? bump(rise, 0, 1) : 0, sx: 0.5 + 0.6 * glide(rise * 3), sy: 0.5 + 0.6 * glide(rise * 3) });
        /* Both arms have an elbow and keep their length */
        const limb = (name, from, to, side) => {
          const elbow = elbowToward(from, to, 10, 10.5, [-side, 0.5]);
          Object.assign(part(name), { x: to[0], y: to[1], r: Math.atan2(to[1] - elbow[1], to[0] - elbow[0]) * 180 / Math.PI + 90 });
          return armShape(from, elbow, to, [4.8, 4.2, 3.6], side);
        };
        const armA = limb('handA', [24, 66], handA, 1);
        const armB = limb('handB', [76, 66], handB, -1);
        part('handB').r = mix(part('handB').r, 90, show); // palm up, thumb on top
        part('handB').sx = show < 0.5 ? 1 : -1;
        part('handB').o = holding ? 0 : 1;
        Object.assign(part('hold'), { x: handB[0] + 4, y: handB[1], r: 0, o: holding ? 1 : 0 });
        return { armA, armB };
      } },
    { id: 'musicgirl', added: '2026-12-27', aims: true, trickFor: 5, gait: 'two', travel: 'leap', line: '#2A1E28', stride: 12, lift: 5, bob: 1.6, legs: Object.fromEntries([['', ['#3B3540', '#C9C2C6'], ['#4A4350', '#F4EFEA']], ['Fox', ['#2B2430', '#8E2229'], ['#352C3A', '#B32D33']]].flatMap(([look, far, near]) => [
      [`far${look}`, { hip: [46, 82], x: 45, len: 6, w: 8, fill: far[0], boot: far[1], bootTop: 0.72, bend: -1, at: 0.5, toe: 4, air: [-12, -4] }],
      [`near${look}`, { hip: [60, 82], x: 61, len: 6, w: 8, fill: near[0], boot: near[1], bootTop: 0.72, bend: -1, at: 0, toe: 5, air: [11, -6] }]])), svg: `
      <g data-g="behind"><g data-g="maskBack" data-p="0 0">${FOX_MASK}</g></g>
      <g data-g="casual"><g data-g="body" data-p="54 92"><g data-g="pack" data-p="34 60"><path d="M34 57 Q20 57 19 68 V79 Q20 86 34 85Z" fill="#4A4654"/><path d="M20 72 H31 M25 72 V77" fill="none" stroke="#8D879A" stroke-width="2.4"/></g></g>
      <path data-s="band" fill="none" stroke-width="8"/><path data-s="band" fill="none" stroke="#C93A3F" stroke-width="3.4"/></g>
      <g data-g="head" data-p="56 54"><g data-g="hair" data-p="54 24"><path d="M30 26 C24 40 25 58 22 73 Q28 71 31 75 Q36 71 41 76 Q47 72 54 74 Q62 72 68 76 Q73 71 78 75 Q80 71 86 72 C83 56 86 40 81 26Z" fill="#3A2B3C"/><path d="M29 48 Q29 60 27 68 M80 50 Q80 61 81 68" fill="none" stroke="#7A4258" stroke-width="2.4"/></g></g>
      <g data-g="casual">{x:far}{x:near}</g><g data-g="fox">{x:farFox}{x:nearFox}</g>
      <g data-g="casual"><g data-g="body" data-p="54 92"><path d="M40 56 H70 Q77 70 77 84 Q55 91 31 84 Q32 69 40 56Z" fill="#D23B3E"/><path d="M31.4 82 Q55 89 76.8 82" fill="none" stroke="#8F2229" stroke-width="2.4"/>
        <path d="M57 62.4 L58.7 66.4 L63 66.7 L59.7 69.5 L60.8 73.7 L57 71.4 L53.2 73.7 L54.3 69.5 L51 66.7 L55.3 66.4Z" fill="#F7C948" stroke="#8A5F0C" stroke-width="1.6"/>
        <path d="M38 58 Q39 70 36 82" fill="none" stroke-width="5.6"/><path d="M38 58 Q39 70 36 82" fill="none" stroke="#4A4654" stroke-width="2.6"/>
        <path d="M37 57 Q55 70 74 56 L72 52 H40Z" fill="#B52E34"/></g></g>
      <g data-g="fox"><g data-g="body" data-p="54 92"><path d="M41 55 H69 Q74 66 73 76 L79 88 Q55 95 29 88 L35 76 Q34 66 41 55Z" fill="#3A3040"/><path d="M29.6 86.4 Q55 93.4 78.4 86.4" fill="none" stroke="#C93A3F" stroke-width="3.2"/><path d="M45 55 L56 69 L67 55" fill="none" stroke="#F4EFEA" stroke-width="3.4"/><path d="M34.6 70.6 Q54 76 73.4 70.6 L73.6 77.6 Q54 83 34.4 77.6Z" fill="#C93A3F" stroke-width="2.4"/><path d="M57 77 L53 88 M58 77 L62 88" stroke="#F7C948" stroke-width="2.6"/><circle cx="57.4" cy="76" r="3" fill="#F7C948" stroke="#8A5F0C" stroke-width="1.6"/><path d="M45 56 Q56 61.4 67 56" fill="none" stroke-width="5"/></g></g>
      <g data-g="head" data-p="56 54"><path d="M31 34 C31 17 42 10 57 10 C73 10 83 18 83 34 C83 47 72 54.5 57 54.5 C42 54.5 31 47 31 34Z" fill="#F8D9C4"/>
        <path d="M29 45 C22 28 29 5 56 4 C82 4 91 26 84 45 C81 40 80 33 79 27 L74 31 L71 23 L65 31 L60 22 L53 32 L48 23 L42 32 L39 28 C36 33 34 39 29 45Z" fill="#3A2B3C"/><path d="M42 13 Q49 8.6 58 8.8 M36 21 Q38 17 41 15" fill="none" stroke="#7A4258" stroke-width="2.6"/>
        <g class="m-ey" data-g="eyes" data-p="60 38" stroke="none"><ellipse cx="50" cy="38.6" rx="4.2" ry="4.6" fill="#A5383E"/><ellipse cx="71" cy="38.6" rx="4.2" ry="4.6" fill="#A5383E"/><ellipse cx="50.6" cy="39" rx="2.2" ry="3" fill="#2A1218"/><ellipse cx="71.6" cy="39" rx="2.2" ry="3" fill="#2A1218"/><circle cx="51.6" cy="37.6" r="1.4" fill="#FFF"/><circle cx="72.6" cy="37.6" r="1.4" fill="#FFF"/></g>
        <g data-g="lids" data-p="60 34"><path d="M44.6 36.4 Q50 33.4 56 36.4 M65.4 36.4 Q71 33.4 76.4 36.4" fill="none" stroke-width="3.4"/></g><g data-g="happy" data-p="60 38"><path d="M45.6 40 Q50 35.4 54.8 40 M66.4 40 Q71 35.4 75.4 40" fill="none" stroke-width="2.8"/></g>
        <g data-g="mouth" data-p="62 47.6"><path d="M58 48 Q62 49.6 66.4 46.6" fill="none" stroke="#A83A44" stroke-width="2.8"/></g><g fill="#F2A3A0" stroke="none"><ellipse cx="43.6" cy="45.6" rx="3.8" ry="2.3"/><ellipse cx="77" cy="45" rx="2.8" ry="2.1"/></g>
        <g data-g="earring" data-p="33.6 45"><path d="M33.6 45 V50" stroke="#8A5F0C" stroke-width="1.8"/><path d="M33.6 49 L35.4 52.6 L33.6 56.4 L31.8 52.6Z" fill="#F7C948" stroke="#8A5F0C" stroke-width="1.5"/></g>
        <g data-g="fox"><path d="M46.4 43.6 L49.6 48 M50.8 44.2 L52.4 47" fill="none" stroke="#C93A3F" stroke-width="2"/><g data-g="tassels" data-p="30 28"><path d="M27 30 Q25 40 27 49 M32 31 Q32 38 33 44" fill="none" stroke="#C93A3F" stroke-width="2.4"/><path d="M25 48 H29.4 L30 57 H24.4Z M31 43 H35 L35.8 51 H30.6Z" fill="#C93A3F" stroke="#6E1620" stroke-width="1.8"/></g>
          <g stroke="#6E1620" stroke-width="2"><g fill="#E04A4C"><circle cx="29" cy="20" r="4.6"/><circle cx="35" cy="24" r="4.6"/><circle cx="32.6" cy="31" r="4.6"/><circle cx="25.4" cy="31" r="4.6"/><circle cx="23.2" cy="24" r="4.6"/></g><circle cx="29" cy="26" r="3.2" fill="#F7C948"/><g fill="#C93A3F"><circle cx="37" cy="12" r="3"/><circle cx="41" cy="15" r="3"/><circle cx="36" cy="17" r="3"/></g></g></g></g>
      <g data-g="casual"><g data-g="body" data-p="54 92">${arm('armA', '#DF5455')}${arm('armB', '#DF5455')}</g>
      <g data-g="cupA" data-p="0 0"><path d="M-5 -7 Q-6.6 0 -5 7 H2.4 Q5.6 5 5.6 0 Q5.6 -5 2.4 -7Z" fill="#C93A3F" stroke-width="2.6"/><path d="M2.6 -5.6 V5.6" stroke-width="3.4"/></g><g data-g="cupB" data-p="0 0"><path d="M5 -7 Q6.6 0 5 7 H-2.4 Q-5.6 5 -5.6 0 Q-5.6 -5 -2.4 -7Z" fill="#C93A3F" stroke-width="2.6"/><path d="M-2.6 -5.6 V5.6" stroke-width="3.4"/></g></g>
      <g data-g="fox"><g data-g="body" data-p="54 92">${arm('armA', '#4A3E52')}${arm('armB', '#4A3E52')}<path data-s="laceA" fill="none" stroke="#C93A3F" stroke-width="2.4" stroke-linecap="butt" stroke-dasharray="2 1.6"/><path data-s="laceB" fill="none" stroke="#C93A3F" stroke-width="2.4" stroke-linecap="butt" stroke-dasharray="2 1.6"/></g></g>
      <g data-g="mask" data-p="0 0">${FOX_MASK}</g>
      <g data-g="body" data-p="54 92">${fist('handA', '#F8D9C4')}${fist('handB', '#F8D9C4')}</g>
      <g data-g="casual"><g data-g="body" data-p="54 92"><path d="M46 71.6 H64 Q66 78 72.6 81.6 L72 84.4 Q55 88.6 37 84.6 L37 81.6 Q44 78 46 71.6Z" fill="#D23B3E" stroke="none"/><path d="M37.4 81.6 Q44 78 46 71.6 H64 Q66 78 72.4 81.6" fill="none" stroke="#7C1B22" stroke-width="2.6"/></g></g>
      <g data-g="veil" data-p="54 104"><path d="M22 110 Q-2 106 8 80 Q-6 70 6 57 Q-4 42 12 34 Q8 14 28 12 Q36 -9 56 -3 Q78 -13 89 4 Q108 10 104 32 Q116 43 104 57 Q114 70 101 81 Q110 106 86 110Z" fill="#FFF3F1" stroke="#D79AA0" stroke-width="2.6"/><path d="M24 40 Q30 28 42 30 M66 24 Q78 24 82 36 M22 72 Q26 84 38 82 M70 78 Q84 80 88 66 M46 56 Q54 48 64 56" fill="none" stroke="#EBBFC2" stroke-width="2.6"/></g>
      <path data-s="petals" fill="#D8413F" stroke="#7C1B22" stroke-width="1.6"/>
      <g data-g="gum" data-p="0 0"><circle r="12" fill="#F7A6C4" stroke="#B24A78" stroke-width="2.4"/><path d="M-6 -4 Q-4.4 -7.4 -1 -8" fill="none" stroke="#FFF" stroke-width="2.4"/></g>
      <g data-g="pop" data-p="0 0"><path d="M9 -6 L14 -11 M11 3 H18 M7 10 L12 15 M-2 12 L-4 18" fill="none" stroke="#E57FA8" stroke-width="3"/></g>
      ${['noteA', 'noteB'].map((n, i) => `<g data-g="${n}" data-p="0 0"><ellipse cx="-3" cy="5" rx="3.8" ry="3" fill="${i ? '#E0A92B' : '#C93A3F'}" stroke-width="2"/><path d="M0.6 4.6 V-8 Q6 -7 7 -2" fill="none" stroke-width="2.6"/></g>`).join('')}`,
      pose(s, part, reach, c) {
        const k = s.trick;
        const during = (from, to, ease = 0.3) => glide((k - from) / ease) * (1 - glide((k - to + ease) / ease));
        const round = (s.round || 0) % 4; // every other time she transforms with her fox mask; in between she dances or blows a bubble
        const magic = k > 0 && round % 2 === 0;
        const dance = k > 0 && round === 1;
        const chew = k > 0 && round === 3;
        const body = part('body');
        const head = part('head');

        /* On her ears, she moves with the beat: hips one way, head the other */
        const on = dance ? glide((k - 0.36) / 0.66) * (1 - glide((k - 3.65) / 0.7)) : 0;
        const groove = dance ? during(0.95, 3.7, 0.35) : 0;
        const beat = Math.sin((k - 0.95) * 7.4);
        body.r += 5 * beat * groove;
        body.x += 1.6 * beat * groove;
        body.y += (2.4 * Math.abs(beat) - 2.4) * groove;
        head.r += -6 * beat * groove;
        head.x += 3 * beat * groove;
        head.y += (2 * Math.abs(beat) - 2) * groove;
        part('hair').r = 2.4 * Math.sin(2 * c - 0.9) * s.walk + 0.9 * wave(s.t, 1.5) + 7 * s.air + 4 * Math.sin((k - 1.08) * 7.4) * groove;
        part('pack').y = 1.2 * Math.sin(2 * c - 0.7) * s.walk;
        part('earring').r = 13 * Math.sin(2 * c - 1.2) * s.walk + 3 * wave(s.t, 2.1) + 16 * Math.sin((k - 1.15) * 7.4) * groove - head.r;
        part('happy').o = groove > 0.5 ? 1 : 0;
        part('eyes').o = part('lids').o = groove > 0.5 ? 0 : 1;

        const onHead = p => { const q = turn(p, [56, 54], head.r); return [q[0] + head.x, q[1] + head.y]; };
        const onBody = p => { const q = turn(p, [54, 92], body.r); return [q[0] + body.x, q[1] + body.y]; };
        const inBody = p => turn([p[0] - body.x, p[1] - body.y], [54, 92], -body.r);
        const wide = 8 * bump(on, 0, 1);
        const cupA = mixPoint(onBody([43, 59]), onHead([29, 37]), on);
        const cupB = mixPoint(onBody([69, 58]), onHead([84.5, 36.5]), on);
        cupA[0] -= wide;
        cupB[0] += wide;
        Object.assign(part('cupA'), { x: cupA[0], y: cupA[1], r: mix(-28 + body.r, head.r, on) });
        Object.assign(part('cupB'), { x: cupB[0], y: cupB[1], r: mix(28 + body.r, head.r, on) });
        const arch = mix(44, onHead([56, -11])[1], on) - 44 * bump(on, 0, 1); // up from behind her neck, over her hair and down on it

        /* Hands stay in the pocket unless there is something to do */
        const lift = dance ? Math.max(during(0.02, 1.2, 0.4), during(3.35, 4.8, 0.4)) : 0;
        const free = Math.max(lift, groove);
        const pocketA = [44, 78];
        const pocketB = [68, 78];
        let handA = pocketA;
        let handB = pocketB;
        const shoulderA = [36, 63.6];
        const shoulderB = [75, 63.6];
        /* The mask comes out from behind her back and up to her face. Everything vanishes in a cloud of petals, and she lowers
           the mask in her other outfit. Then the same way back. */
        const CHANGE = 1.45;
        const BACK = 3.6;
        const fox = magic && k > CHANGE && k < BACK;
        part('fox').o = fox ? 1 : 0;
        part('casual').o = fox ? 0 : 1;
        const held = magic ? glide((k - 0.04) / 0.34) * (1 - glide((k - 4.58) / 0.36)) : 0;
        const drawn = magic ? glide((k - 0.42) / 0.3) * (1 - glide((k - 4.2) / 0.3)) : 0; // out from behind her back
        const worn = magic ? Math.max(during(0.74, 2.2, 0.36), during(3, 4.18, 0.38)) : 0;
        const size = mix(0.42, 0.84, glide(drawn * 1.4)); // small behind her back
        const tilt = mix(mix(-80, 14, drawn) + 3 * wave(k, 4) * drawn, head.r, worn);
        const grip = turn([mix(1, 19, worn), mix(21, 11, worn)], [0, 0], tilt).map(v => v * size); // she holds it by the chin, and by the cheek on her face
        const face = onHead([59, 37]);
        const hold = mixPoint(mixPoint([83, 79], [98, 61 + 1.2 * wave(k, 4)], drawn), [face[0] + grip[0], face[1] + grip[1]], worn);
        const reached = magic ? glide((k - 0.26) / 0.16) * (1 - glide((k - 4.5) / 0.2)) : 0; // her hand goes round to her back for it
        const inside = inBody(hold);
        const reachTo = Math.hypot(inside[0] - 80, inside[1] - 70) || 1; // the wrist is a little short of what the fingers hold
        handB = mixPoint(handB, mixPoint([82, 77], [inside[0] - (inside[0] - 80) / reachTo * 4.6, inside[1] - (inside[1] - 70) / reachTo * 4.6], reached), held);
        const show = magic ? during(1.85, 3.25, 0.35) : 0;
        handA = mixPoint(handA, [27, 73], show); // hand on her hip
        head.r += 4 * show;
        const swirl = [CHANGE, BACK].map(t => glide((k - t + 0.36) / 0.26) * (1 - glide((k - t - 0.1) / 0.32)));
        const cloud = magic ? Math.max(...swirl) : 0;
        Object.assign(part('veil'), { o: cloud > 0.02 ? Math.min(1, cloud * 3) : 0, sx: 0.35 + 0.65 * cloud, sy: 0.35 + 0.65 * cloud, r: 5 * wave(k, 5) });
        let petals = '';
        [CHANGE, BACK].forEach(t => {
          const p = (k - t + 0.4) / 1.25;
          if (!magic || p <= 0 || p >= 1) return;
          for (let i = 0; i < 12; i += 1) {
            const a = i * 2.4 + 5.5 * p;
            const r = (18 + 34 * glide(p * 1.8)) * (0.72 + 0.28 * Math.abs(Math.sin(i * 7.7)));
            const at = [54 + r * Math.cos(a), 52 + 0.82 * r * Math.sin(a) + 14 * p * p];
            const big = 4.4 * bump(p, 0, 1) ** 0.6;
            const q = (x, y) => turn([at[0] + x * big, at[1] + y * big], at, a * 90).map(num).join(' ');
            petals += `M${q(-1, 0)}Q${q(-0.3, -0.9)} ${q(1, -0.2)}Q${q(0.4, 0.9)} ${q(-1, 0)}Z`;
          }
        });
        part('tassels').r = 9 * wave(k, 4.4) * (fox ? 1 : 0) - 0.6 * head.r;
        const busy = Math.max(free, held, show);
        const hand = (name, from, to) => {
          const far = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
          Object.assign(part(name), { x: to[0] + (to[0] - from[0]) / far * 4.6, y: to[1] + (to[1] - from[1]) / far * 4.6, r: Math.atan2(to[1] - from[1], to[0] - from[0]) * 180 / Math.PI });
        };
        const girth = fox ? [5, 4.8, 5.2] : [5.8, 5.2, 4.6];
        const ARM = [12.5, 13];
        /* The hands come out of the pocket, and hold the ear cups while she dances. Hands bobbing up and down in turn look like the "6-7" meme. With the mask they follow what they hold. */
        const swingArm = (from, side, cup) => {
          const away = during(0.04, 4.62, 0.34);
          const rest = jointed(from, side > 0 ? pocketA : pocketB, ARM, [-side, 0.35], girth, side);
          const ear = mixPoint([from[0] - 17 * side, 48], inBody([cup[0] - side, cup[1] + 3.4]), glide(on * 2)); // up beside her, then on the cups
          const cupAt = inBody(cup);
          const elbow = mixPoint([from[0] - 13 * side, 66], [from[0] - 12 * side + 0.7 * (cupAt[0] - (side > 0 ? 29 : 84.5)), cupAt[1] + 20], on); // goes along when she sways
          const wrist = mixPoint(ear, elbow, 4.6 / Math.hypot(ear[0] - elbow[0], ear[1] - elbow[1]));
          return wholeArm(from, mixPoint(rest.elbow, elbow, away), mixPoint(rest.to, wrist, away), girth, side);
        };
        const sleeveA = dance ? swingArm(shoulderA, 1, cupA) : jointed(shoulderA, handA, ARM, [-1, 0.35], girth, 1);
        const sleeveB = dance ? swingArm(shoulderB, -1, cupB) : jointed(shoulderB, handB, ARM, [1 - busy * 0.6, 0.35 + busy * 0.6], girth, -1);
        [handA, handB] = [sleeveA.to, sleeveB.to];
        hand('handA', sleeveA.elbow, handA);
        hand('handB', sleeveB.elbow, handB);
        /* The mask goes wherever that hand is */
        const fingers = onBody([part('handB').x, part('handB').y]);
        const behind = drawn < 0.85; // it comes out from behind her back
        const mask = { x: fingers[0] - grip[0], y: fingers[1] - grip[1], r: tilt, sx: size, sy: size };
        Object.assign(part('mask'), { ...mask, o: drawn > 0.01 && !behind ? 1 : 0 });
        Object.assign(part('maskBack'), mask);
        part('behind').o = drawn > 0.01 && behind ? 1 : 0;

        ['noteA', 'noteB'].forEach((name, i) => {
          const p = ((k - 1) * 0.72 + i * 0.5) % 1;
          Object.assign(part(name), { x: (i ? 108 : 100) + 5 * wave(k, 5, i * 2), y: 44 - 32 * p, r: 10 * wave(k, 6, i), o: groove > 0.6 && p > 0 ? bump(p, 0, 1) : 0 });
        });

        /* Blows a big bubble, it bursts, and she couldn't care less */
        const blown = chew && k > 0.7 && k < 2.6 ? 0.12 + 0.88 * glide((k - 0.7) / 1.7) + 0.03 * wave(k, 13) : 0;
        const lips = onHead([64, 47.6]);
        Object.assign(part('gum'), { x: lips[0] + 7.6 * blown, y: lips[1] + 5.4 * blown, o: blown ? 1 : 0, sx: 0.72 * blown || 0.01, sy: 0.72 * blown || 0.01 });
        Object.assign(part('pop'), { x: lips[0] + 8, y: lips[1] + 5, o: chew ? bump(k, 2.58, 3) : 0, sx: 0.8 + 0.4 * glide((k - 2.6) / 0.3), sy: 0.8 + 0.4 * glide((k - 2.6) / 0.3) });
        const chewing = chew ? Math.max(during(0.1, 0.75, 0.15), during(2.95, 4.3, 0.2)) : 0;
        Object.assign(part('mouth'), { y: 1.1 * wave(k, 15) * chewing, sx: 1 - 0.55 * (blown ? 1 : 0) });
        const startled = chew ? bump(k, 2.58, 2.95) : 0;
        head.x -= 2 * startled;
        part('lids').y = -2.4 * startled + 1.4 * (chew ? during(2.95, 4.2, 0.2) : 0);
        const at = p => p.map(num).join(' ');
        return {
          band: `M${at(cupA)}C${num(cupA[0] + 1)} ${num(arch)} ${num(cupB[0] - 1)} ${num(arch)} ${at(cupB)}`,
          armA: sleeveA.d, armAOver: sleeveA.over, armB: sleeveB.d, armBOver: sleeveB.over, petals: petals || 'M0 0',
          laceA: sleeveA.cuff(0.6, 5.4), laceB: sleeveB.cuff(0.6, 5.4)
        };
      } },
    { id: 'raccoon', gait: 'waddle', travel: 'leap', line: '#3A3D4A', stride: 10, lift: 5, bob: 1.5, legs: {
      far: { hip: [45, 86], x: 42, len: 4, w: 9, fill: '#474B5A', bend: -1, at: 0.5, toe: 3, air: [-8, -3] },
      near: { hip: [62, 86], x: 62, len: 4, w: 9, fill: '#474B5A', bend: -1, at: 0, toe: 5, air: [8, -4] } },
      tail: { p: [[36, 84], [22, 86], [10, 78], [7, 64], [11, 50], [20, 43]], w: 14, fill: '#A3AAB8', boot: '#474B5A', rings: '7 8.5', swing: 6 }, svg: `
      {o:tail}{f:tail}{b:tail}{x:far}{x:near}
      <g data-g="body" data-p="54 94"><path d="M31 72 C31 56 41 48 54 48 C67 48 77 56 77 72 C77 86 68 92 54 92 C40 92 31 86 31 72Z" fill="#A3AAB8"/><path d="M41 75 C41 63 47 58 56 58 C65 58 71 63 71 75 C71 85 65 89 56 89 C47 89 41 85 41 75Z" fill="#EDEFF3" stroke="none"/></g>
      <g data-g="body" data-p="54 94"><path d="M38 58 Q55 71 71.5 57 L72 65.5 Q56 78 37.5 66.5Z" fill="#E5B63C" stroke="#7D5A0D"/></g>
      <g data-g="head" data-p="57 58"><path d="M34 26 Q28 10 36 8 Q46 10 49 18Z M66 17 Q72 7 82 7 Q88 14 81 28Z" fill="#A3AAB8"/><path d="M37 19 Q35 14 38 13 Q42 15 43 18Z M73 16 Q76 12 80 12 Q82 16 79 20Z" fill="#EDEFF3" stroke="none"/>
        <path d="M24 40 C28 22 42 14 58 14 C74 14 88 22 92 40 C88 53 74 60 58 60 C42 60 28 53 24 40Z" fill="#A3AAB8"/>
        <path d="M31 33 Q40 25 51 30 L58 34 L65 30 Q76 25 85 33 L90 41 Q84 49 73 47 Q64 45 58 39 Q52 45 43 47 Q32 49 26 41Z" fill="#FFF" stroke="none"/>
        <path d="M31 38 Q40 30 50 34 Q55 37 53 42 Q46 50 36 48 Q29 46 31 38Z M85 38 Q76 30 66 34 Q61 37 63 42 Q70 50 80 48 Q87 46 85 38Z" fill="#474B5A" stroke="none"/>
        <path d="M58 15 V31" stroke="#474B5A" stroke-width="5"/><ellipse cx="58" cy="49" rx="11" ry="8.5" fill="#FFF" stroke="none"/>
        <g class="m-ey" data-g="eyes" data-p="60 40" stroke="none"><circle cx="44" cy="40" r="5" fill="#FFF"/><circle cx="73" cy="40" r="5" fill="#FFF"/><circle cx="45" cy="40.5" r="3.5" fill="#1F1D1A"/><circle cx="74" cy="40.5" r="3.5" fill="#1F1D1A"/><circle cx="46.2" cy="39" r="1.2" fill="#FFF"/><circle cx="75.2" cy="39" r="1.2" fill="#FFF"/></g>
        <ellipse cx="58" cy="45" rx="4.6" ry="3.4" fill="#23252E" stroke="none"/><path d="M52 51 Q55.5 55 58 50.5 Q61 55 64 51" fill="none" stroke-width="2.2"/></g>
      <g data-g="body" data-p="54 94">
      <g data-g="cookie" data-p="55 78"><path d="M55 65 C64 65 69 71 69 77 C69 85 62 89 55 89 C47 89 41 84 41 77 C41 73 43 70 46 68 Q50 72 52 69 Q51 66 55 65Z" fill="#D9A05B" stroke="#7A4A1E" stroke-width="2.6"/><g fill="#5A3318" stroke="none"><circle cx="50" cy="77" r="2.2"/><circle cx="58" cy="73" r="2.2"/><circle cx="62" cy="80" r="2.2"/><circle cx="54" cy="84" r="2"/></g></g>
      <g data-g="crumbs" data-p="54 74"><path d="M50 74 h0.1 M58 76 h0.1 M54 80 h0.1" stroke="#B87A3A" stroke-width="3.6"/></g>
      ${sleeve('armL', '#474B5A', 5)}${sleeve('armR', '#474B5A', 5)}</g>`,
      pose(s, part, reach, c) {
        const eat = glide(s.trick / 0.45) * (1 - glide((s.trick - 1.95) / 0.35)) * (s.trick ? 1 : 0);
        const nibble = eat * Math.abs(wave(s.trick, 11));
        Object.assign(part('cookie'), { o: eat > 0.02 ? 1 : 0, sx: Math.max(0.01, eat), sy: Math.max(0.01, eat), y: -7 * eat - nibble });
        const lift = 6 * eat + nibble;
        part('head').y += 1.6 * nibble;
        part('head').r += 3 * eat;
        const fall = (s.trick * 1.4) % 1;
        Object.assign(part('crumbs'), { o: eat * bump(fall, 0, 1) * glide((s.trick - 0.6) / 0.1), y: 10 * fall * fall + 2 });
        return { armL: `M37 67Q36 ${num(80 - 0.7 * lift)} 48 ${num(80 - lift)}`, armR: `M73 67Q74 ${num(80 - 0.7 * lift)} 61 ${num(80 - lift)}` };
      } },
    { id: 'ghostbees', trickFor: 4.4, gait: 'float', travel: 'fly', line: '#3A3048', stride: 60, bob: 0, svg: `
      <g transform="translate(-6 0)"><g data-g="beeOne" data-p="56 50">
      <g data-g="wingsOne" data-p="56 64"><path d="M40 62 C26 52 6 54 5 65 C5 76 26 77 40 68Z M72 62 C86 52 106 54 107 65 C107 76 86 77 72 68Z" fill="#D5F1F7" stroke="#5C93A8"/></g>
      <g data-g="tailOne" data-p="56 50"><path d="M50 88 L56 103 L62 88Z" fill="#3A3048"/><ellipse cx="56" cy="65" rx="27" ry="26" fill="#F9BC35"/><path d="M29.4 69 Q56 79 82.6 69 L79.7 77.5 Q56 88 32.3 77.5Z M39 85.2 Q56 91 73 85.2 A27 26 0 0 1 39 85.2Z" fill="#3A3048" stroke="none"/></g>
      <g data-g="feelOne" data-p="56 16"><path d="M48 14 C48 3 41 -3 33 0 M64 14 C64 3 71 -3 79 0" fill="none" stroke-width="4"/><circle cx="32.5" cy="1.5" r="3" fill="#3A3048"/><circle cx="79.5" cy="1.5" r="3" fill="#3A3048"/></g>
      <g data-g="armAOne" data-p="34 48"><path d="M36 41 C27 40 25 27 16 25 C7 24 5 34 12 37 C17 39 18 52 35 54" fill="#FFF"/></g><g data-g="armBOne" data-p="78 48"><path d="M76 41 C85 40 87 27 96 25 C105 24 107 34 100 37 C95 39 94 52 77 54" fill="#FFF"/></g>
      <path data-s="clothOne" fill="#FFF"/><path d="M33 49 Q31 54 28 58 M79 49 Q81 54 84 58" fill="none" stroke="#CFC8DC" stroke-width="2.4"/>
      <g class="m-ey" data-g="eyesOne" data-p="57 33" stroke="none"><ellipse cx="48" cy="33" rx="6" ry="7.4" fill="#2A2233"/><ellipse cx="67" cy="33" rx="6" ry="7.4" fill="#2A2233"/><circle cx="49.4" cy="30" r="2.2" fill="#FFF"/><circle cx="68.4" cy="30" r="2.2" fill="#FFF"/></g>
      <g data-g="mouthOne" data-p="57.5 46"><ellipse cx="57.5" cy="46" rx="3.2" ry="4" fill="#2A2233" stroke="none"/></g><g fill="#F7B3BF" stroke="none"><ellipse cx="40" cy="43" rx="3.6" ry="2.4"/><ellipse cx="75" cy="43" rx="3.6" ry="2.4"/></g>
      <g data-g="booOne" data-p="56 4"><path d="M56 -8 V-20 M38 -8 L30 -18 M74 -8 L82 -18" fill="none" stroke="#E0912B" stroke-width="5"/></g></g></g><g transform="translate(-6 0)"><g data-g="beeTwo" data-p="56 50">
      <g data-g="wingsTwo" data-p="56 64"><path d="M40 62 C26 52 6 54 5 65 C5 76 26 77 40 68Z M72 62 C86 52 106 54 107 65 C107 76 86 77 72 68Z" fill="#D5F1F7" stroke="#5C93A8"/></g>
      <g data-g="tailTwo" data-p="56 50"><path d="M50 88 L56 103 L62 88Z" fill="#3A3048"/><ellipse cx="56" cy="65" rx="27" ry="26" fill="#F9BC35"/><path d="M29.4 69 Q56 79 82.6 69 L79.7 77.5 Q56 88 32.3 77.5Z M39 85.2 Q56 91 73 85.2 A27 26 0 0 1 39 85.2Z" fill="#3A3048" stroke="none"/></g>
      <g data-g="feelTwo" data-p="56 16"><path d="M48 14 C48 3 41 -3 33 0 M64 14 C64 3 71 -3 79 0" fill="none" stroke-width="4"/><circle cx="32.5" cy="1.5" r="3" fill="#3A3048"/><circle cx="79.5" cy="1.5" r="3" fill="#3A3048"/></g>
      <g data-g="armATwo" data-p="34 48"><path d="M36 41 C27 40 25 27 16 25 C7 24 5 34 12 37 C17 39 18 52 35 54" fill="#FFF"/></g><g data-g="armBTwo" data-p="78 48"><path d="M76 41 C85 40 87 27 96 25 C105 24 107 34 100 37 C95 39 94 52 77 54" fill="#FFF"/></g>
      <path data-s="clothTwo" fill="#FFF"/><path d="M33 49 Q31 54 28 58 M79 49 Q81 54 84 58" fill="none" stroke="#CFC8DC" stroke-width="2.4"/>
      <g class="m-ey" data-g="eyesTwo" data-p="55 33" stroke="none"><ellipse cx="46" cy="33" rx="6" ry="7.4" fill="#2A2233"/><ellipse cx="65" cy="33" rx="6" ry="7.4" fill="#2A2233"/><circle cx="47.8" cy="30" r="2.2" fill="#FFF"/><circle cx="66.8" cy="30" r="2.2" fill="#FFF"/></g>
      <g data-g="mouthTwo" data-p="55.5 46"><ellipse cx="55.5" cy="46" rx="3.2" ry="4" fill="#2A2233" stroke="none"/></g><g fill="#F7B3BF" stroke="none"><ellipse cx="38" cy="43" rx="3.6" ry="2.4"/><ellipse cx="73" cy="43" rx="3.6" ry="2.4"/></g>
      <g data-g="booTwo" data-p="56 4"><path d="M56 -8 V-20 M38 -8 L30 -18 M74 -8 L82 -18" fill="none" stroke="#E0912B" stroke-width="5"/></g></g></g>`,
      pose(s, part) {
        /* Two friends circling each other, bobbing out of step. The trick: they scare each other. One sneaks up behind
           the other and pops out, the other jumps, and then they swap. */
        const spin = s.t * 1.5;
        const shape = {};
        ['One', 'Two'].forEach((n, i) => {
          const side = i ? 1 : -1;
          const half = s.trick - 2.1 * i; // when this one does the scaring
          const other = s.trick - 2.1 * (1 - i); // when this one gets scared
          const sneak = bump(half, 0.1, 1.05);
          const pop = glide((half - 0.9) / 0.15) * (1 - glide((half - 1.7) / 0.35));
          const jump = glide((other - 0.97) / 0.12) * (1 - glide((other - 1.75) / 0.35));
          const left = glide((s.trick - 1.95) / 0.3) * (1 - glide((s.trick - 4.1) / 0.3)); // for the second half both look left
          const at = spin + i * Math.PI;
          const own = `bee${n}`;
          Object.assign(part(own), {
            x: mix(23 * Math.cos(at), side * (21 - 9 * sneak - 5 * pop + 5 * jump), s.act),
            y: mix(16 * Math.sin(at), 2 + 11 * sneak - 5 * pop - 17 * jump, s.act) + 2.2 * wave(s.t, 3.1, i * 1.9) * (1 - 0.6 * s.act),
            r: 5 * wave(s.t, 2.2, i * 1.4) + 6 * s.walk + 5 * jump * wave(s.t, 38),
            sx: 0.56 * (i ? 0.92 : 1) * (1 - 0.14 * sneak + 0.2 * pop - 0.06 * jump) * (left > 0.5 ? -1 : 1) * (0.35 + 0.65 * Math.abs(1 - 2 * left)),
            sy: 0.56 * (i ? 0.92 : 1) * (1 - 0.14 * sneak + 0.2 * pop + 0.12 * jump)
          });
          part(`wings${n}`).sy = 0.72 + 0.28 * wave(s.t, 34, i);
          part(`feel${n}`).r = 6 * wave(s.t, 2.6, i * 1.3 - 0.8) - 6 * s.walk - 14 * jump;
          part(`tail${n}`).r = 5 * wave(s.t, 2.3, i - 1) + 5 * s.walk;
          Object.assign(part(`mouth${n}`), { sx: 1 + 0.7 * pop + 0.35 * jump, sy: 1 + 1.3 * pop + 0.8 * jump });
          Object.assign(part(`eyes${n}`), { sx: 1 + 0.12 * jump, sy: Math.min(1 - 0.92 * bump((s.t + i * 1.7) % 4.1, 3.85, 4.05), 1 - 0.92 * s.sleep) * (1 + 0.22 * jump) });
          const arms = 26 * Math.max(pop, jump) + 7 * wave(s.t, 2.9, i * 1.7);
          part(`armA${n}`).r = arms;
          part(`armB${n}`).r = -arms;
          Object.assign(part(`boo${n}`), { o: pop, sx: 0.6 + 0.5 * pop, sy: 0.6 + 0.5 * pop });
          /* The hem of the cloth ripples */
          const h = k => num(58 + 2.6 * wave(s.t, 3.4, k * 1.25 + i * 1.6));
          shape[`cloth${n}`] = `M32 38 C32 20 42 11 56 11 C70 11 80 20 80 38 C80 47 86 53 93 ${h(4)} Q87 ${h(4) + 7} 80 ${h(3.5)} Q74 ${h(3) + 11} 65 ${h(2.6)} Q56 ${h(2) + 11} 47 ${h(1.6)} Q38 ${h(1) + 11} 32 ${h(0.7)} Q25 ${h(0) + 7} 19 ${h(0)} C26 53 32 47 32 38Z`;
        });
        return shape;
      } }
  ];

  /* Four legs: near and far, hind and fore. Socks and hooves are optional. */
  /* A small fist around a handle. The handle runs up and down through its middle. */
  function fist(name, fill, line = '') {
    return `<g data-g="${name}" data-p="0 0"><path d="M-3 -5.6 H2.6 Q6 -5.6 6 -2.6 V2.6 Q6 5.6 2.6 5.6 H-2 Q-5.4 5.6 -5.4 2 V-2.6 Q-5.4 -5.6 -3 -5.6Z" fill="${fill}" stroke-width="2.4"/><path d="M0.5 -2 H5 M0.5 1.8 H5" fill="none" stroke-width="1.5"${line && ` stroke="${line}"`}/></g>`;
  }
  /* A mitten on the end of a sleeve, pointing up from the wrist */
  function mitten(fill, cuff = '#F6EEDC') {
    return `<path d="M3 0.5 Q8.4 0 8 -4.2 Q6.6 -7 3.6 -4" fill="${fill}" stroke-width="2.4"/><path d="M-4.6 2 V-4.6 Q-4.4 -9.4 0 -9.4 Q4.4 -9.4 4.6 -4.6 V2Z" fill="${fill}" stroke-width="2.4"/><path d="M-5 1.6 H5" stroke="${cuff}" stroke-width="3.6"/>`;
  }
  /* The wolf-caller's wolf. It stands on 0, 0 and is drawn facing right; "wolf" places it and turns it to him. */
  function wolfDrawing() {
    const leg = (name, w = 6) => [`<path data-s="${name}" fill="none" stroke-width="${w + 5}"/>`, `<path data-s="${name}" fill="none" stroke="${/Far/.test(name) ? '#C3CBD6' : '#F1F3F6'}" stroke-width="${w}"/>`, `<path data-s="${name}Paw" fill="none" stroke="#FFFFFF" stroke-width="${w}"/>`];
    const [a, b, c, d] = ['wolfHindFar', 'wolfForeFar', 'wolfHind', 'wolfFore'].map(n => leg(n));
    return `<g data-g="wolf" data-p="0 0" stroke-width="2.6"><g data-g="wolfSpin" data-p="-1 -22">
      ${a.join('')}${b.join('')}
      <g data-g="wolfBody" data-p="-11 -15"><g data-g="wolfTail" data-p="-15 -22"><path d="M-13 -19 C-22 -17 -31 -24 -30 -37 C-25 -35 -17 -33 -12 -26Z" fill="#F1F3F6"/><path d="M-30 -37 C-30.6 -32 -29.5 -28 -27.5 -25.5 L-25 -28.5 L-22.5 -26.8 L-21.5 -32.6 C-24.5 -34 -27.5 -36 -30 -37Z" fill="#FFFFFF" stroke="none"/></g></g>
      ${c[0]}${d[0]}
      <g data-g="wolfBody" data-p="-11 -15"><path d="M-18 -19 Q-18 -28 -8 -28 H6 Q15 -29 15 -20 Q14 -11 5 -10.5 H-9 Q-18 -10 -18 -19Z" fill="#F1F3F6"/><path d="M-11 -27 Q-3 -23 7 -27.5" fill="none" stroke="#C9D0DA" stroke-width="3.4"/><path d="M6 -11.5 Q14.5 -13 13.8 -22 L8 -18Z" fill="#FFFFFF" stroke="none"/></g>
      ${c[1]}${c[2]}${d[1]}${d[2]}
      <g data-g="wolfHead" data-p="9 -26"><path d="M3 -42 L1 -54 L11 -46Z M13 -46 L19 -55 L21 -43Z" fill="#C3CBD6"/><path d="M4.6 -44 L4 -49.6 L8.6 -45.6Z" fill="#E7B6A6" stroke="none"/>
        <path d="M0 -34 C0 -43 6 -47.5 13 -47.5 C20 -47.5 24 -43 25 -38 C31 -37 33 -34 32 -31 C30 -27 25 -26 20 -26 C15 -23.5 9 -23.5 6 -25 L3 -23.5 L2.5 -28 L-2 -28.5 L0 -34Z" fill="#F1F3F6"/>
        <g data-g="wolfJaw" data-p="19 -29"><path d="M18 -30 L30 -29.6 Q28 -24.6 21 -25.4Z" fill="#FFFFFF" stroke-width="2"/></g>
        <path d="M14 -34 Q19 -38 25 -37.4 Q31.5 -36.6 32 -31.6 Q29 -28.4 21 -28.6 Q14 -27 9 -26 Q9 -31 14 -34Z" fill="#FFFFFF" stroke="none"/><path d="M25 -38 C31 -37 33 -34 32 -31 Q28 -28.4 21 -28.8" fill="none" stroke-width="2.2"/>
        <ellipse cx="31" cy="-35.2" rx="2.9" ry="2.3" fill="#2B3440" stroke="none"/>
        <g data-g="wolfEye" data-p="16 -39" stroke="none"><ellipse cx="16.4" cy="-38.6" rx="3" ry="3.6" fill="#D9483A"/><ellipse cx="17" cy="-38.4" rx="1.8" ry="2.6" fill="#2B3440"/><circle cx="17.7" cy="-39.8" r="0.9" fill="#FFF"/></g></g>
      <g data-g="wolfScarf" data-p="9 -25"><path d="M-3 -29 Q8 -21 20 -26 L18 -20.4 L14.6 -20 L12.4 -14 L8.6 -17.6 L4.6 -14.6 L3 -19.4 L-1 -20Z" fill="#FFFFFF" stroke="#AEB8C6" stroke-width="2.2"/></g></g></g>`;
  }
  /* "rear" lifts it onto its hind legs, "sit" sits it down, "tuck" folds its legs in the air, and "sing" makes it howl */
  function poseWolf(s, part, w, shown) {
    const lean = -58 * w.rear - 32 * w.sit;
    const low = 5 * w.sit + 4 * w.squash;
    Object.assign(part('wolf'), { x: w.x, y: 97 + w.y, o: shown ? 1 : 0, sx: (w.face < 0 ? -1 : 1) * (0.35 + 0.65 * Math.abs(w.face)) * (1 + 0.05 * w.squash) * 0.92, sy: 0.92 });
    part('wolfSpin').r = w.spin;
    const breath = 0.4 * wave(s.t, 3.2);
    Object.assign(part('wolfBody'), { y: low + breath, r: lean });
    const onBody = p => { const q = turn(p, [-11, -15], lean); return [q[0], q[1] + low + breath]; };
    const neck = onBody([9, -26]);
    Object.assign(part('wolfHead'), { x: neck[0] - 9, y: neck[1] + 26 + 1.5 * w.squash, r: 0.22 * lean - 14 * w.rear - 52 * w.sing + 2 * wave(s.t, 2.4) });
    Object.assign(part('wolfScarf'), { x: neck[0] - 9, y: neck[1] + 26 + 1.2 * w.squash, r: 0.5 * lean - 6 * w.sing });
    part('wolfJaw').r = 20 * w.sing + 5 * (1 - w.sing) * Math.max(0, wave(s.t, 6));
    part('wolfEye').sy = Math.min(1 - 0.85 * w.sing, 1 - 0.9 * bump(s.t % 3.7, 3.5, 3.66));
    part('wolfTail').r = 13 * wave(s.t, 13) * w.wag * (1 - w.tuck) - 0.7 * lean - 22 * w.tuck;
    const shape = {};
    [['HindFar', -7, -5, 1], ['ForeFar', 12, 12, -1], ['Hind', -12, -11, 1], ['Fore', 7, 7, -1]].forEach(([n, hipX, footX, bend]) => {
      const hind = /Hind/.test(n);
      const hip = onBody([hipX, -16]);
      let foot = [footX, -4];
      if (hind) foot[0] += 9 * w.sit + 3 * w.rear;
      else {
        foot[0] -= 4 * w.sit;
        /* Up on its hind legs, one paw meets his hand and the other hangs */
        foot = mixPoint(foot, n === 'Fore' ? [hip[0] + 15, hip[1] - 8] : [hip[0] + 8, hip[1] + 9], w.rear);
      }
      foot = mixPoint(foot, [hip[0] + (hind ? -8 : 8), hip[1] + 8], w.tuck);
      const half = 7.6;
      const dx = foot[0] - hip[0];
      const dy = foot[1] - hip[1];
      const far = Math.hypot(dx, dy) || 1;
      const off = Math.sqrt(Math.max(0, half * half - far * far / 4)) * bend * 1.5;
      const knee = [(hip[0] + foot[0]) / 2 + dy / far * off, (hip[1] + foot[1]) / 2 - dx / far * off];
      const toe = [foot[0] + 2.4, foot[1] - (hind ? 0 : 2 * w.rear)];
      const at = p => p.map(num).join(' ');
      shape[`wolf${n}`] = `M${at(hip)}Q${at(knee)} ${at(foot)}L${at(toe)}`;
      shape[`wolf${n}Paw`] = `M${at(mixPoint(knee, foot, 0.85))}L${at(foot)}L${at(toe)}`;
    });
    return shape;
  }
  function sleeve(name, fill, w = 7) {
    return `<path data-s="${name}" fill="none" stroke-width="${w + 5}"/><path data-s="${name}" fill="none" stroke="${fill}" stroke-width="${w}"/>`;
  }
  /* Where the elbow is, from the lengths of the upper arm and the forearm. "side" says which way it points, 0 is straight at you. */
  function elbowOf(from, to, upper, fore, side) {
    const dx = to[0] - from[0];
    const dy = to[1] - from[1];
    const far = Math.max(0.1, Math.min(upper + fore, Math.hypot(dx, dy)));
    const along = (far * far + upper * upper - fore * fore) / (2 * far);
    const out = Math.sqrt(Math.max(0, upper * upper - along * along)) * side;
    return [from[0] + dx / far * along - dy / far * out, from[1] + dy / far * along + dx / far * out];
  }
  /* Arms. Each is one tapered shape with a real elbow. It stays open at the shoulder, so it grows out of the body instead
     of lying on the chest like a tube. "Over" is the forearm once more, for an arm bent so far that it lies on the upper arm. */
  function arm(name, fill) {
    return `<path data-s="${name}" fill="${fill}"/><path data-s="${name}Over" fill="${fill}"/>`;
  }
  /* "thick" is half the width at the shoulder, the elbow and the wrist. "out" is 1 for an arm on the left, -1 on the right.
     "closed" rounds off the upper end, for a forearm that is seen on its own. */
  function armShape(from, elbow, to, thick, out, closed) {
    const unit = (a, b) => { const far = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / far, (b[1] - a[1]) / far]; };
    const u = unit(from, elbow);
    const v = unit(elbow, to);
    const beside = (p, d, by) => [p[0] - d[1] * by, p[1] + d[0] * by];
    const go = (p, d, by) => [p[0] + d[0] * by, p[1] + d[1] * by];
    const fold = Math.sqrt(Math.max(0, (1 + u[0] * v[0] + u[1] * v[1]) / 2)); // 1 is a straight arm, 0 is folded double
    if (!closed && fold < 0.12) return armShape(elbow, mixPoint(elbow, to, 0.5), to, [thick[1], thick[1], thick[2]], out, true); // folded double: the forearm hides the rest
    const across = fold > 0.1 ? unit([0, 0], [u[0] + v[0], u[1] + v[1]]) : [u[1], -u[0]];
    const inside = u[0] * v[1] - u[1] * v[0] > 0 ? 1 : -1;
    const edge = side => {
      const inner = side === inside;
      const corner = beside(elbow, across, side * thick[1] * Math.min(inner ? 1.1 : 1.7, 1 / Math.max(0.3, fold)));
      /* Round over the elbow, and a crease in the crook of the arm */
      const bend = inner ? [go(corner, u, -1.5), go(corner, v, 1.5)] : [beside(elbow, u, side * thick[1]), beside(elbow, v, side * thick[1])];
      return [beside(from, u, side * thick[0]), bend[0], corner, bend[1], beside(to, v, side * thick[2])];
    };
    const at = p => p.map(num).join(' ');
    const a = edge(out);
    const b = edge(-out);
    const top = go(from, u, -thick[0] * 0.9);
    return `M${at(top)}Q${at(beside(top, u, out * thick[0]))} ${at(a[0])}L${at(a[1])}Q${at(a[2])} ${at(a[3])}L${at(a[4])}L${at(b[4])}L${at(b[3])}Q${at(b[2])} ${at(b[1])}L${closed ? `${at(b[0])}Q${at(beside(top, u, -out * thick[0]))} ${at(top)}Z` : at(mixPoint(b[1], b[0], 0.45 + 0.5 * Math.max(0, -out * u[0])))}`;
  }
  /* The elbow on the side of the arm that looks "toward" a direction, so it always bends the natural way. When the hand
     passes that direction, the elbow swings through the middle instead of jumping across. */
  function elbowToward(from, to, upper, fore, toward) {
    const far = Math.hypot(to[0] - from[0], to[1] - from[1]) * Math.hypot(...toward) || 1;
    const look = ((from[1] - to[1]) * toward[0] + (to[0] - from[0]) * toward[1]) / far;
    return elbowOf(from, to, upper, fore, Math.max(-1, Math.min(1, look / 0.4)));
  }
  /* The whole arm from the shoulder to the hand, the angle of the forearm, and a cuff some way up from the wrist */
  function wholeArm(from, elbow, to, thick, out) {
    const far = Math.hypot(to[0] - elbow[0], to[1] - elbow[1]) || 1;
    const v = [(to[0] - elbow[0]) / far, (to[1] - elbow[1]) / far];
    const cuff = (back, half = thick[2] - 0.6) => `M${num(to[0] - v[0] * back - v[1] * half)} ${num(to[1] - v[1] * back + v[0] * half)}L${num(to[0] - v[0] * back + v[1] * half)} ${num(to[1] - v[1] * back - v[0] * half)}`;
    const fore = armShape(elbow, mixPoint(elbow, to, 0.5), to, [thick[1], thick[1], thick[2]], out, true);
    const angle = Math.atan2(v[1], v[0]) * 180 / Math.PI;
    const turned = Math.abs(((angle - Math.atan2(elbow[1] - from[1], elbow[0] - from[0]) * 180 / Math.PI) % 360 + 540) % 360 - 180);
    return { d: armShape(from, elbow, to, thick, out), over: turned > 100 ? fore : 'M0 0', elbow, to, angle, cuff };
  }
  /* For a hand that stays on something: the elbow follows from where the hand is */
  function jointed(from, to, [upper, fore], toward, thick, out) {
    return wholeArm(from, elbowToward(from, to, upper, fore, toward), to, thick, out);
  }
  /* For a hand that travels: an arm pose is the direction of the upper arm and of the forearm, in degrees (0 is right, 90 is
     down). Mixing two poses swings the hand round in an arc, as a real arm does. Moving the hand in a straight line instead
     can take it past the shoulder, and then the elbow jumps. */
  function mixArm(a, b, k) {
    return [mix(a[0], b[0], k), mix(a[1], b[1], k)];
  }
  function posedArm(from, [high, low], [upper, fore], thick, out) {
    const go = (p, far, deg) => [p[0] + far * Math.cos(deg * Math.PI / 180), p[1] + far * Math.sin(deg * Math.PI / 180)];
    const elbow = go(from, upper, high);
    return wholeArm(from, elbow, go(elbow, fore, low), thick, out);
  }
  /* One soft sleeve from the shoulder to the hand. "out" is how far the elbow stands off the straight line. */
  function sleeveTo(from, to, out) {
    const dx = to[0] - from[0];
    const dy = to[1] - from[1];
    const far = Math.max(0.1, Math.hypot(dx, dy));
    const bend = [(from[0] + to[0]) / 2 - dy / far * out * 2, (from[1] + to[1]) / 2 + dx / far * out * 2];
    return `M${num(from[0])} ${num(from[1])}Q${num(bend[0])} ${num(bend[1])} ${num(to[0])} ${num(to[1])}`;
  }
  const mixPoint = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
  function fourLegs(hind, fore, width, half, gap, near, far, sock) {
    const leg = (at, hip, x, bend, fill, air) => ({ hip, x, len: half, w: width, fill, bend, at, air, ...(sock ? { boot: sock, bootTop: 0.86 } : {}) });
    return {
      hindFar: leg(0.5, [hind[0] + gap - 1, hind[1]], hind[0] + gap, 1, far, [-14, -7]),
      foreFar: leg(0.75, [fore[0] + gap - 1, fore[1]], fore[0] + gap, -1, far, [13, -9]),
      hind: leg(0, hind, hind[0], 1, near, [-15, -6]),
      fore: leg(0.25, fore, fore[0], -1, near, [14, -10])
    };
  }

  /* For long legs: in a leap they stretch out ahead and behind */
  function longLeap(legs) {
    [['hindFar', -17, -3], ['hind', -19, -2], ['foreFar', 21, -5], ['fore', 24, -4]].forEach(([name, x, y]) => Object.assign(legs[name], { air: [x, y], bootTop: 0.92 }));
    return legs;
  }

  /* Collars and scarves ride along with the head but tilt less */
  function followHead(part) {
    Object.assign(part('neck'), { x: part('head').x, y: part('head').y, r: part('head').r * 0.35 });
  }

  /* Folded wings open for a flight and beat until landing. Only one pair ever shows: the open wings start and end close to
     the body, turned down by "fold" degrees, and that is where they take over from the folded ones. */
  function flapWings(s, part, { fold, mid = 8, beat = 34 }, ...wings) {
    const flying = s.air > 0.3;
    const open = flying ? glide((s.air - 0.3) / 0.6) : 0;
    ['fold', 'foldFar'].forEach(name => { part(name).o = flying ? 0 : 1; });
    wings.forEach(([name, side]) => {
      Object.assign(part(name), { o: flying ? 1 : 0, r: side * mix(-fold, mid + beat * wave(s.t, 21), open), sx: mix(0.66, 1, open), sy: mix(0.66, 1, open) });
    });
    return open;
  }

  /* How a mascot moves. Every part is posed by script on each frame, so walking, stopping and tricks flow into each other.
     In a drawing, data-g names a part that moves as one piece and data-p is the point it turns around. Legs and tails are
     bent lines: {o:name} is where the outline goes and {f:name} the color, so a leg can sit behind the body's outline and
     still blend into its fur. {b:name} is a boot, sock or tail rings. {s:name} is a line without an outline. */
  const num = n => Math.round(n * 100) / 100;
  const mix = (a, b, k) => a + (b - a) * k;
  const wave = (t, speed, lag) => Math.sin(t * speed + (lag || 0));
  const bump = (p, from, to) => (p <= from || p >= to ? 0 : Math.sin(Math.PI * (p - from) / (to - from)));
  const glide = p => (p <= 0 ? 0 : p >= 1 ? 1 : p * p * (3 - 2 * p));
  const mixPath = (a, b, k) => {
    const to = b.match(/-?[\d.]+/g);
    let i = 0;
    return a.replace(/-?[\d.]+/g, n => num(mix(+n, +to[i++], k)));
  };
  /* A smooth line through points */
  const curve = p => p.slice(1).reduce((d, q, i) => {
    const a = p[i - 1] || p[i];
    const b = p[i];
    const c = p[i + 2] || q;
    return `${d}C${num(b[0] + (q[0] - a[0]) / 6)} ${num(b[1] + (q[1] - a[1]) / 6)} ${num(q[0] - (c[0] - b[0]) / 6)} ${num(q[1] - (c[1] - b[1]) / 6)} ${num(q[0])} ${num(q[1])}`;
  }, `M${num(p[0][0])} ${num(p[0][1])}`);
  const turn = (p, [x, y], deg) => {
    const r = deg * Math.PI / 180;
    const dx = p[0] - x;
    const dy = p[1] - y;
    return [x + dx * Math.cos(r) - dy * Math.sin(r), y + dx * Math.sin(r) + dy * Math.cos(r)];
  };

  let rigCount = 0;
  const REST = { t: 0, step: 0, walk: 0, act: 0, trick: 0, air: 0, rise: 0, stand: 0, squash: 0, sleep: 0, room: 60 };

  function makeRig(m) {
    const limbs = { ...m.legs, ...(m.tail ? { tail: m.tail } : {}) };
    const box = document.createElement('div');
    const body = m.svg.replace(/\{(\w):(\w+)\}/g, (all, kind, name) => {
      const l = limbs[name];
      if (kind === 'x') return ['o', 'f', 'b'].map(k => line(k, name, l)).join('');
      return line(kind, name, l);
    });
    function line(kind, name, l) {
      if (kind === 'b' && !l.boot) return '';
      const look = {
        o: `stroke-width="${l.w + 6}"`,
        f: `stroke="${l.fill}" stroke-width="${l.w}"`,
        s: `stroke="${l.fill}" stroke-width="${l.w}"`,
        b: `stroke="${l.boot}" stroke-width="${l.bootW || l.w}"${l.rings ? ` stroke-dasharray="${l.rings}" stroke-linecap="butt"` : ''}`
      }[kind];
      return `<path data-l="${name}" data-k="${kind}" fill="none" ${look}/>`;
    }
    const own = `m${++rigCount}`; // drawings that use an id each get their own
    box.innerHTML = `<svg viewBox="${m.view || '0 0 100 100'}" aria-hidden="true"><g data-g="root" data-p="50 97" stroke="${m.line}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${body.replaceAll('{id}', own)}</g></svg>`;
    const svg = box.firstChild;
    const parts = [...svg.querySelectorAll('[data-g]')].map(el => ({ el, name: el.dataset.g, at: (el.dataset.p || '50 97').split(' ').map(Number) }));
    const lines = [...svg.querySelectorAll('[data-l]')].map(el => ({ el, name: el.dataset.l, kind: el.dataset.k }));
    const shapes = [...svg.querySelectorAll('[data-s]')].map(el => ({ el, name: el.dataset.s }));
    const rig = { m, svg, pose: s => poseMascot(m, s, parts, lines, shapes) };
    rig.pose(REST);
    return rig;
  }

  function poseMascot(m, s, parts, lines, shapes) {
    const g = {};
    const part = name => g[name] || (g[name] = { x: 0, y: 0, r: 0, sx: 1, sy: 1, o: 1 });
    const reach = {}; // where a trick or a jump takes a foot
    const c = s.step * Math.PI * 2;
    const w = s.walk;
    const calmly = 1 - w;
    const body = part('body');
    const head = part('head');

    /* Breathing and blinking go on all the time */
    body.y += 0.5 * wave(s.t, 2.1) * calmly;
    head.y += 0.7 * wave(s.t, 2.1, -0.7) * calmly;
    head.r += 1.3 * wave(s.t, 0.9) * calmly * (1 - s.act);
    const blink = s.t % 4.6;
    part('eyes').sy = Math.min(1 - 0.92 * bump(blink, 4.35, 4.55), 1 - 0.92 * s.sleep);

    if (m.gait === 'four') {
      body.y += -m.bob * (0.5 - 0.5 * Math.cos(2 * c)) * w;
      body.r += 1.1 * Math.sin(2 * c + 0.8) * w;
      head.y += -m.bob * (0.5 - 0.5 * Math.cos(2 * c - 0.9)) * w;
      head.r += 1.8 * Math.sin(2 * c - 0.5) * w;
      head.x += 0.6 * Math.sin(2 * c) * w;
    } else if (m.gait === 'two' || m.gait === 'waddle') {
      const sway = m.gait === 'waddle' ? 5.5 : 2.2;
      body.y += -m.bob * Math.abs(Math.sin(c)) * w;
      body.r += sway * Math.sin(c + 0.35) * w;
      head.r += -0.55 * sway * Math.sin(c - 0.1) * w;
      head.y += -0.5 * m.bob * Math.abs(Math.sin(c - 0.4)) * w;
    } else if (m.gait === 'hop' && !m.hop) {
      const p = s.step % 1;
      const root = part('root');
      const up = p < HOP_GROUND ? 0 : (p - HOP_GROUND) / (1 - HOP_GROUND);
      const down = p < HOP_GROUND ? Math.sin(Math.PI * p / HOP_GROUND) : 0;
      root.y += -m.bob * 4 * up * (1 - up) * w;
      root.sy *= 1 + (0.1 * bump(up, 0, 0.55) - 0.15 * down) * w;
      root.sx *= 1 + (0.11 * down - 0.06 * bump(up, 0, 0.55)) * w;
      root.r += (up ? mix(-9, 9, up) * bump(up, 0, 1) : 0) * w;
      s = { ...s, up: up * w ? bump(up, 0, 1) * w : 0 };
    } else if (m.gait === 'float') {
      part('root').y += -4 + 2.6 * wave(s.t, 2.3);
      part('root').r += 2 * wave(s.t, 1.4) + 7 * w;
    }

    /* Leaping and flying: lean up on the way up and down on the way down */
    if (s.air) part('root').r += (m.travel === 'fly' ? -9 : -16) * s.rise * s.air;
    if (s.squash) { part('root').sy *= 1 - 0.14 * s.squash; part('root').sx *= 1 + 0.1 * s.squash; }

    const shape = (m.pose && m.pose(s, part, reach, c)) || {};
    shapes.forEach(({ el, name }) => { if (shape[name]) el.setAttribute('d', shape[name]); });

    const moved = {};
    parts.forEach(({ el, name, at: [x, y] }) => {
      const p = part(name);
      if (!moved[name]) moved[name] = [x, y];
      if (p.o < 1 || el.hasAttribute('opacity')) el.setAttribute('opacity', num(p.o));
      el.setAttribute('transform', `translate(${num(p.x + x)} ${num(p.y + y)}) rotate(${num(p.r)}) scale(${num(p.sx * 100) / 100} ${num(p.sy * 100) / 100}) translate(${-x} ${-y})`);
    });
    const withBody = p => {
      const q = turn(p, moved.body || [50, 97], body.r);
      return [q[0] + body.x, q[1] + body.y];
    };

    const paths = {};
    Object.entries(m.legs || {}).forEach(([name, l]) => {
      const hip = withBody(l.sitHip ? [mix(l.sitHip[0], l.hip[0], s.stand), mix(l.sitHip[1], l.hip[1], s.stand)] : l.hip);
      const floor = 97 - (l.foot === 0 ? 1.5 : l.w / 2 + 3);
      /* Sitting down and getting up, the front paws stay on the ground and the back paws step one after the other */
      const up = l.sitX === undefined ? 1 : Math.abs(l.x - l.sitX) < 6 ? s.stand : glide(s.stand * 1.8 - (l.at ? 0 : 0.8));
      let foot = [l.sitX === undefined ? l.x : mix(l.sitX, l.x, up), floor];
      let tip = 0;
      if (m.gait !== 'hop') {
        const f = footAt(m, s, name);
        foot[0] += f.x;
        foot[1] -= m.lift * f.up;
        tip = f.up;
      }
      if (l.sitX !== undefined && Math.abs(l.x - l.sitX) >= 6) foot[1] -= m.lift * 0.5 * Math.sin(Math.PI * Math.min(1, Math.max(0, up)));
      if (s.air && l.air) foot = [foot[0] + l.air[0] * s.air, foot[1] + l.air[1] * s.air];
      if (reach[name] && reach[name][3]) { hip[0] = mix(hip[0], reach[name][3][0], reach[name][2]); hip[1] = mix(hip[1], reach[name][3][1], reach[name][2]); }
      if (reach[name]) foot = [mix(foot[0], reach[name][0], reach[name][2]), mix(foot[1], reach[name][1], reach[name][2])];
      const dx = foot[0] - hip[0];
      const dy = foot[1] - hip[1];
      const far = Math.hypot(dx, dy) || 1;
      const half = reach[name] && reach[name][4] ? mix(l.len, reach[name][4], reach[name][2]) : l.len || 9;
      const out = Math.sqrt(Math.max(0, half * half - far * far / 4)) * (l.sitBend === undefined ? l.bend : mix(l.sitBend, l.bend, s.stand)) * 2;
      const knee = [(hip[0] + foot[0]) / 2 + dy / far * out, (hip[1] + foot[1]) / 2 - dx / far * out];
      const toe = l.toe === undefined ? 3 : l.toe;
      const toeTo = [foot[0] + toe, foot[1] + toe * 0.7 * tip];
      const heel = l.heel ? `M${num(foot[0] - l.heel)} ${num(foot[1])}` : '';
      const claw = l.claw ? `M${num(foot[0])} ${num(foot[1])}l${l.claw} ${num(-3 + l.claw * 0.7 * tip)}` : '';
      const leg = `M${num(hip[0])} ${num(hip[1])}Q${num(knee[0])} ${num(knee[1])} ${num(foot[0])} ${num(foot[1])}`;
      paths[name] = { all: `${leg}L${num(toeTo[0])} ${num(toeTo[1])}${heel ? `${heel}L${num(foot[0])} ${num(foot[1])}` : ''}${claw}` };
      const k = l.bootTop || 0.75;
      const mid = (a, b) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
      const top = mid(mid(hip, knee), mid(knee, foot));
      paths[name].boot = `M${num(top[0])} ${num(top[1])}L${num(foot[0])} ${num(foot[1])}L${num(toeTo[0])} ${num(toeTo[1])}`;
    });

    if (m.tail) {
      const base = m.tail;
      let pts = base.sit ? base.p.map((p, i) => [mix(base.sit[i][0], p[0], s.stand), mix(base.sit[i][1], p[1], s.stand)]) : base.p.map(p => [...p]);
      const start = pts[pts.length - 1];
      let bend = 0;
      const amount = base.swing || 6;
      for (let i = 0; i < pts.length - 1; i += 1) {
        const by = amount * (wave(s.t, 1.7, -i * 0.9) * calmly + 1.1 * Math.sin(c - i * 0.9) * w) + (base.lift || 8) * s.air * (i ? 1 : 2);
        bend += by;
        pts = pts.map((p, k) => (k > i ? turn(p, pts[i], by) : p));
      }
      pts = pts.map(withBody);
      const end = pts[pts.length - 1];
      paths.tail = { all: curve(pts), boot: curve(pts) };
      parts.filter(p => p.name === 'tip').forEach(({ el, at }) => {
        const extra = base.sit ? mix(base.sitTip || 0, base.standTip || 0, s.stand) : 0;
        el.setAttribute('transform', `translate(${num(end[0])} ${num(end[1])}) rotate(${num(bend + extra)}) translate(${-at[0]} ${-at[1]})`);
      });
      if (!start) return;
    }
    lines.forEach(({ el, name, kind }) => el.setAttribute('d', kind === 'b' ? paths[name].boot : paths[name].all));
  }

  const HOP_GROUND = 0.36; // the part of a hop spent on the ground
  const hopOf = m => m.hop || { time: 0.6, ground: HOP_GROUND };

  /* Where a foot is in the step: x from its resting place, and how far up. Without kept feet (a still picture) it comes
     from the step alone. */
  function footAt(m, s, name) {
    if (s.feet) return s.feet[name] || { x: 0, up: 0 };
    const p = (((s.step + (m.legs || m.feet)[name].at) % 1) + 1) % 1;
    const down = m.stay || 0.6;
    const swing = p < down ? 0 : (p - down) / (1 - down);
    return { x: (p < down ? m.stride * (0.5 - p / down) : m.stride * (glide(swing) - 0.5)) * s.walk, up: Math.sin(Math.PI * swing) * s.walk };
  }

  /* A foot on the ground stays exactly where it was put while the body moves on. When its turn comes it swings forward,
     and after stopping the feet step back under the body, one pair after the other. */
  function stepFeet(m, s, moved, dt) {
    const down = m.stay || 0.6;
    if (!s.feet) s.feet = {};
    if (moved && !s.going && m.gait !== 'hop') s.step = m.gait === 'four' ? 0.25 : 0.1; // the first step starts with one foot only
    s.going = moved > 0;
    Object.entries(m.legs || m.feet || {}).forEach(([name, l]) => {
      const f = s.feet[name] || (s.feet[name] = { x: 0, up: 0, from: 0, fromUp: 0, swing: false, home: 0 });
      if (s.air > 0.1) { Object.assign(f, { x: f.x * 0.8, up: f.up * 0.8, swing: false, home: 0 }); return; }
      f.x -= moved;
      const p = (((s.step + l.at) % 1) + 1) % 1;
      if (moved && p >= down) {
        if (!f.swing) Object.assign(f, { swing: true, from: f.x, late: Math.min(0.8, (p - down) / (1 - down)) });
        const k = Math.max(0, ((p - down) / (1 - down) - f.late) / (1 - f.late));
        Object.assign(f, { x: mix(f.from, m.stride / 2, glide(k)), up: Math.sin(Math.PI * k), home: 0 });
      } else if (moved) {
        Object.assign(f, { swing: false, home: 0, up: f.up * Math.exp(-dt * 25) });
      } else if (Math.abs(f.x) > 0.3 || f.up > 0.02) {
        if (!f.home) Object.assign(f, { from: f.x, fromUp: f.up });
        f.home += dt;
        const k = Math.min(1, Math.max(0, (f.home - (l.at % 0.5 || f.up ? 0 : 0.1)) / 0.24));
        f.x = mix(f.from, 0, glide(k));
        f.up = f.fromUp * (1 - glide(k)) + 0.6 * Math.sin(Math.PI * k) * Math.min(1, Math.abs(f.from) * 3 / m.stride);
        if (k === 1) Object.assign(f, { x: 0, up: 0, home: 0, swing: false });
      }
    });
  }

  /* Eases a mascot from what it is doing to what it should do. "want" says how much of each, from 0 to 1. Every value
     follows like a soft spring, so nothing starts or stops with a jerk. "moved" is how far it went since the last frame. */
  const EASE = { walk: 15, act: 11, air: 20, stand: 13, squash: 17, rise: 14, sleep: 8 };
  function easeMascot(m, s, want, dt, moved) {
    stepFeet(m, s, (moved || 0) / (m.size || 1), dt);
    s.t += dt;
    Object.entries(EASE).forEach(([key, k]) => {
      const speed = s.speed || (s.speed = {});
      speed[key] = (speed[key] || 0) + (k * k * ((want[key] || 0) - s[key]) - 2 * k * (speed[key] || 0)) * dt;
      s[key] += speed[key] * dt;
      if (Math.abs(s[key] - (want[key] || 0)) + Math.abs(speed[key]) < 0.002) { s[key] = want[key] || 0; speed[key] = 0; }
    });
    /* A trick repeats while wanted. When it is cut short, it runs quickly to its end. */
    const length = m.trickFor || 2.4;
    if (want.act && !s.trick) s.round = (s.round === undefined ? Math.floor(Math.random() * 3) : s.round + 1); // for those with several tricks
    if (want.act) s.trick = (s.trick + dt) % length;
    else if (s.trick) s.trick = s.trick + dt * 2.5 >= length ? 0 : s.trick + dt * 2.5;
  }
  /* How far it gets in one step or hop, in parts of its own size */
  const stepLength = m => m.stride * (m.size || 1) / 100 / (m.gait === 'hop' ? 1 : m.stay || 0.6);
  /* Still picture of a mascot, as text */
  const mascotSvg = m => makeRig(m).svg.outerHTML;

  /* A different mascot on every visit or refresh. Those a visitor has not met yet come first, the newest ones before the
     rest, so people who return see at once that somebody new is here. A mascot counts as met once it has stood on the
     page. After that they come in shuffled rounds. The British girl is the most important one: she opens a first visit
     and every round. Without saved data nobody can be remembered: then the newest ones get half of the visits for three
     weeks, and the rest is chance. */
  const MASCOT_DECK = 'wos_mascot_deck_v4'; // { met: ids, left: ids still to come in this round }
  const MASCOT_FIRST = 'britgirl';
  const addedOn = m => m.added || '2026-12-26'; // the day the first 18 came
  const newestOf = list => { const day = list.map(addedOn).sort().pop(); return list.filter(m => addedOn(m) === day); };
  const anyOf = list => list[Math.floor(Math.random() * list.length)];
  function mascotDeck() {
    const read = key => { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } };
    const saved = read(MASCOT_DECK);
    if (saved && Array.isArray(saved.met) && Array.isArray(saved.left)) return saved;
    /* Visitors from before 27 December 2026 have only the rest of their round saved: the last six are new to them */
    const old = read('wos_mascot_deck_v3');
    if (!Array.isArray(old)) return { met: [], left: [] };
    const known = MASCOTS.filter(m => addedOn(m) < '2026-12-27').map(m => m.id);
    return { met: known, left: old.filter(id => known.includes(id)) };
  }
  function saveDeck(deck) { try { localStorage.setItem(MASCOT_DECK, JSON.stringify(deck)); } catch (e) {} }
  /* "but" is the one that is already on the page */
  function nextMascot(but) {
    const free = MASCOTS.filter(m => m !== but);
    if (!canRemember()) {
      const news = newestOf(MASCOTS);
      const recent = Date.now() - Date.parse(addedOn(news[0])) < 21 * 864e5;
      const some = news.filter(m => m !== but);
      return anyOf(recent && some.length && Math.random() < 0.5 ? some : free);
    }
    const deck = mascotDeck();
    if (!deck.met.length && !but) return MASCOTS.find(m => m.id === MASCOT_FIRST);
    const unmet = free.filter(m => !deck.met.includes(m.id));
    if (unmet.length) return anyOf(newestOf(unmet));
    const waiting = () => deck.left.map(id => free.find(m => m.id === id)).find(Boolean);
    if (!waiting()) {
      deck.left = MASCOTS.map(m => m.id).filter(id => id !== MASCOT_FIRST);
      for (let i = deck.left.length - 1; i > 0; i -= 1) {
        const k = Math.floor(Math.random() * (i + 1));
        [deck.left[i], deck.left[k]] = [deck.left[k], deck.left[i]];
      }
      deck.left.unshift(MASCOT_FIRST);
      saveDeck(deck);
    }
    return waiting();
  }
  function metMascot(who) {
    const deck = mascotDeck();
    if (!deck.met.includes(who.id)) deck.met.push(who.id);
    deck.left = deck.left.filter(id => id !== who.id);
    saveDeck(deck);
  }

  const MASCOT_KEY = 'wos_mascot_away_v1';
  const MASCOT_SIZE = 50;
  const MASCOT_HIDDEN = MASCOT_SIZE + 14; // this far down, even the tallest hat is behind the card
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  /* The visitor's own mascot stays for the whole visit. On computers a second one drops by for a while (see callPal). */
  const newPet = () => ({ who: null, rig: null, state: null, want: {}, go: null, el: null, btn: null, spot: null, next: null, x: 0, run: 0, bubble: null, frame: 0, last: 0, facing: 1, turn: 1, turnSpeed: 0, back: false, arriving: null, leaving: false });
  const host = newPet();
  const pal = newPet();
  const pets = [host, pal];
  let mascotDay = 0;
  let mascotsGone = false; // sent home until tomorrow
  const petShown = pet => pet.el && !pet.el.classList.contains('hidden');
  const wait = ms => new Promise(done => setTimeout(done, ms));
  const between = (a, b) => a + Math.random() * (b - a);
  const petHidden = () => document.hidden || [...document.querySelectorAll('.modal-backdrop')].some(m => !m.classList.contains('hidden'));

  /* Finds stretches of card edge with nothing written above them. Where the gap is low, the mascot stands behind the
     card and only its upper part shows ("rise" is how much), so it never covers words or buttons. */
  const MASCOT_BOXES = '#daily-checklist > *, .mode-tray, .matrix-wrap, .timeline-table-wrap, #rec-panel, .mobile-tabs, .desktop-tabs';
  function mascotSpots() {
    const box = document.querySelector('.container');
    const menu = [...document.querySelectorAll('.mobile-tabs')].find(n => n.offsetHeight);
    const pinned = menu && menu.getBoundingClientRect().top <= api.siteTop() + 1;
    const top = pinned ? menu.getBoundingClientRect().bottom : api.siteTop();
    const bottom = window.innerHeight - coveredStrip() - 8;
    const taken = [];
    const take = r => { if (r.width && r.height && r.bottom > top && r.top < bottom) taken.push(r); };
    const words = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    while (words.nextNode()) {
      if (!words.currentNode.data.trim()) continue;
      range.selectNodeContents(words.currentNode);
      [...range.getClientRects()].forEach(take);
    }
    box.querySelectorAll('button, a, input, select, textarea, svg, label, .pill-badge, .turtle > *, ' + MASCOT_BOXES).forEach(e => take(e.getBoundingClientRect()));

    const spots = [];
    box.querySelectorAll('.card, .masthead, ' + MASCOT_BOXES).forEach(ledge => {
      const edge = ledge.getBoundingClientRect();
      if (!edge.width || edge.bottom < top || edge.top > bottom) return;
      for (const rise of [MASCOT_SIZE, 40, 32, 24]) {
        if (edge.top - rise < top) continue;
        const inWay = taken.filter(r => r.bottom > edge.top - rise && r.top < edge.top - 1).sort((a, b) => a.left - b.left);
        const found = [];
        let from = edge.left + 10;
        inWay.concat({ left: edge.right - 10, right: edge.right }).forEach(r => {
          const to = Math.min(r.left - 8, edge.right - 10);
          if (to - from >= MASCOT_SIZE + 22) found.push({ ledge, rise, from: from + window.scrollX, to: to - MASCOT_SIZE + window.scrollX, y: edge.top + window.scrollY });
          from = Math.max(from, r.right + 8);
        });
        spots.push(...found);
        if (found.length) break;
      }
    });
    return spots;
  }

  /* Two mascots keep apart: each has its stretch of edge to itself, with some air around it */
  const petRooms = pet => pets.filter(o => o !== pet && petShown(o)).flatMap(o => [o.spot, o.next]).filter(Boolean)
    .map(s => ({ left: s.from - 24, right: s.to + MASCOT_SIZE + 24, top: s.y - MASCOT_SIZE - 24, bottom: s.y + 24 }));
  const petSpots = pet => mascotSpots().filter(s => petRooms(pet).every(r => s.to + MASCOT_SIZE < r.left || s.from > r.right || s.y < r.top || s.y - MASCOT_SIZE > r.bottom)
    && (pet === host || (s.rise === MASCOT_SIZE && petShown(host)))); // the guest only takes places with plenty of room
  /* Is the other one on its way to another card? Only one travels at a time. */
  const petAway = pet => pets.some(o => o !== pet && petShown(o) && o.next);
  /* Is the way free? "at" gives the feet's place along it, from 0 to 1. */
  const petWayFree = (pet, at) => petRooms(pet).every(r => Array.from({ length: 13 }, (_, i) => at(i / 12)).every(([x, y]) => x + MASCOT_SIZE < r.left || x > r.right || y < r.top || y - MASCOT_SIZE > r.bottom));

  const petAt = (x, y) => `translate(${x}px, ${y - MASCOT_SIZE}px)`;
  function petFace(pet, right) { pet.facing = right ? 1 : -1; }
  /* Tricks are drawn to the right. One that aims at something goes to the side with more room, clear of any words. */
  const petFaceTrick = pet => petFace(pet, !pet.who.aims || pet.spot.to - pet.x >= pet.x - pet.spot.from);
  /* 'walk', 'air', 'act' for its trick, or '' to rest. Cats that sit get up for a walk or a leap. */
  function petMood(pet, name) {
    if (!pet.el) return; // taken off the page meanwhile
    ['walk', 'air', 'act'].forEach(c => pet.el.classList.toggle(`is-${c}`, c === name));
    Object.assign(pet.want, { act: +(name === 'act'), air: +(name === 'air'), stand: +(name === 'walk' || name === 'air') });
    petWake(pet);
  }
  async function petPlay(el, frames, options) {
    try { await el.animate(frames, options).finished; } catch (e) { /* interrupted */ }
  }
  function petPlace(pet, spot, x) {
    pet.spot = spot;
    pet.x = Math.min(spot.to, Math.max(spot.from, x));
    pet.el.style.transform = petAt(pet.x, spot.y);
    pet.btn.style.setProperty('--sink', `${MASCOT_SIZE - spot.rise}px`);
    pet.btn.firstChild.style.translate = `0 ${MASCOT_SIZE - spot.rise}px`;
    pet.el.classList.remove('hidden');
  }

  /* Draws the next frame: eases the pose, moves it along and turns it round */
  function petFrame(pet, now) {
    pet.frame = 0;
    if (!pet.el || calm.matches) return;
    const dt = Math.min(0.04, Math.max(0, (now - (pet.last || now)) / 1000));
    if (pet === host && pet.last) pace += 0.02 * (dt - pace);
    pet.last = now;
    pet.frame = requestAnimationFrame(now => petFrame(pet, now));
    if (pet.el.classList.contains('hidden')) return;
    const { who, state: s, want } = pet;
    const from = pet.x;
    if (pet.go) petStep(pet, dt);
    easeMascot(who, s, want, dt, want.air || (pet.go && pet.go.slide) ? 0 : Math.abs(pet.x - from) * 100 / MASCOT_SIZE);
    pet.turnSpeed += (196 * (pet.facing - pet.turn) - 28 * pet.turnSpeed) * dt;
    pet.turn += pet.turnSpeed * dt;
    /* Turns round with a small hop where there is room above, and never gets thin as paper halfway */
    const lift = pet.spot && pet.spot.rise === MASCOT_SIZE ? 5 : 0;
    const side = Math.min(1, Math.abs(pet.turn));
    pet.btn.firstChild.style.transform = `translateY(${num(-lift * (1 - side * side))}px) scaleX(${num((pet.turn < 0 ? -1 : 1) * (0.35 + 0.65 * side))})`;
    pet.rig.pose(s);
  }
  const petWake = pet => { if (!pet.frame && !calm.matches) { pet.last = 0; pet.frame = requestAnimationFrame(now => petFrame(pet, now)); } };

  /* One frame of a walk, or of a leap or flight to another card */
  function petStep(pet, dt) {
    const { go, who, state: s, want } = pet;
    const finish = done => { pet.go = null; want.walk = 0; go.done(done); };
    if (go.slide) {
      go.time += dt;
      const p = Math.min(1, Math.max(0, (go.time - 0.3) / go.slide));
      pet.x = mix(go.x, go.toX, 1 - (1 - p) ** 2);
      pet.el.style.transform = petAt(pet.x, pet.spot.y);
      if (p === 1) finish(true);
      return;
    }
    if (go.to) {
      go.time += dt;
      const p = Math.min(1, Math.max(0, (go.time - 0.16) / go.length));
      want.squash = go.time < 0.16 ? 0.9 : 0;
      if (!p) return;
      petMood(pet, 'air');
      const along = mix(p, glide(p), 0.6);
      pet.x = go.x + (go.toX - go.x) * along;
      pet.el.style.transform = petAt(pet.x, go.y + (go.to.y - go.y) * along - go.lift * along * (1 - along));
      want.rise = p > 0.85 ? 0 : 1 - 2 * p;
      if (p === 1) { petMood(pet, ''); s.speed.squash = 22; finish(true); }
      return;
    }
    if ((who.sits && s.stand < 0.75) || Math.abs(pet.facing - pet.turn) > 0.15) return; // gets up and turns round first
    const size = MASCOT_SIZE * stepLength(who);
    const left = Math.abs(go.toX - pet.x);
    const way = Math.sign(go.toX - pet.x);
    want.walk = 1;
    if (who.gait === 'hop') {
      if (!go.hops) { go.hops = Math.max(1, Math.round(left / size)); go.hop = left / go.hops; s.step = 0; }
      const before = s.step;
      const { time, ground } = hopOf(who);
      s.step += dt / time;
      const up = p => Math.floor(p) + Math.max(0, (p % 1) - ground) / (1 - ground);
      pet.x += way * Math.min(left, go.hop * (up(s.step) - up(before)));
      if (s.step >= go.hops) { s.step = 0; pet.x = go.toX; s.speed.squash = 20; finish(true); }
    } else {
      const top = who.gait === 'float' ? 30 : size * 1.55;
      const wanted = Math.min(top, 8 + left * 4);
      go.speed += (wanted - go.speed) * (1 - Math.exp(-dt * 6));
      const by = Math.min(left, go.speed * dt);
      pet.x += way * by;
      s.step += by / size;
      if (left < 0.3) finish(true);
    }
    pet.el.style.transform = petAt(pet.x, pet.spot.y);
  }
  const petMove = (pet, go) => new Promise(done => { petHalt(pet); pet.go = { ...go, x: pet.x, time: 0, speed: 0, done }; petWake(pet); });
  function petHalt(pet) {
    const go = pet.go;
    pet.go = null;
    Object.assign(pet.want, { walk: 0, squash: 0, rise: 0 });
    if (go) go.done(false);
  }

  /* Comes up from behind the card, or goes back down */
  function petRise(pet, up) {
    const low = { translate: `0 ${MASCOT_HIDDEN}px` };
    const high = { translate: `0 ${MASCOT_SIZE - pet.spot.rise}px` };
    return petPlay(pet.btn.firstChild, up ? [low, high] : [high, low], { duration: 420, easing: 'ease-in-out', fill: up ? 'none' : 'forwards' });
  }

  /* Comes back after being sent home. Those that fly swoop in, the frog and the pea leap out from behind the card, the
     penguin slides in on its belly, the firefighter climbs a ladder, and the rest peek over the edge, duck, and jump out a little further on. */
  function petArrive(pet, run) {
    const entrance = petEntrance(pet, () => run === pet.run || mascotsGone).then(() => { if (pet.arriving === entrance) pet.arriving = null; });
    pet.arriving = entrance;
    return entrance;
  }
  async function petEntrance(pet, good) {
    const { who, spot, state: s } = pet;
    const face = pet.btn.firstChild;
    const low = MASCOT_HIDDEN;
    const high = MASCOT_SIZE - spot.rise;
    const slide = (ys, duration, easing) => petPlay(face, ys.map(y => ({ translate: `0 ${y}px` })), { duration, easing, fill: 'forwards' });
    const look = right => { petFace(pet, right); Object.assign(pet, { turn: pet.facing, turnSpeed: 0 }); };
    const jump = async () => {
      pet.el.classList.add('is-rising'); // stays behind the card until it is out
      petMood(pet, 'air');
      pet.want.rise = 1;
      await slide([low, high - 9], 300, 'cubic-bezier(0.2, 0.7, 0.4, 1)');
      pet.el.classList.remove('is-rising');
      if (!good()) return;
      pet.want.rise = -0.6;
      await slide([high - 9, high], 150, 'ease-in');
      petMood(pet, '');
      pet.want.rise = 0;
      s.speed.squash = 22;
    };
    const roomRight = spot.to - pet.x > pet.x - spot.from;
    const further = (most, spare = 0) => pet.x + (roomRight ? 1 : -1) * Math.max(0, Math.min(most, (roomRight ? spot.to - pet.x : pet.x - spot.from) - spare));
    if (who.travel === 'fly' && spot.rise === MASCOT_SIZE) {
      const side = pet.x - window.scrollX > window.innerWidth / 2 ? 1 : -1;
      const at = petAt(pet.x, spot.y);
      look(side < 0);
      petMood(pet, 'air');
      pet.want.rise = -0.7;
      await petPlay(pet.el, [
        { transform: `${at} translate(${110 * side}px, -170px) scale(0.5)`, opacity: 0 },
        { transform: `${at} translate(${62 * side}px, -62px) scale(0.85)`, opacity: 1, offset: 0.5 },
        { transform: `${at} translate(${14 * side}px, -9px) scale(1)`, opacity: 1, offset: 0.82 },
        { transform: at, opacity: 1 }], { duration: 1300, easing: 'cubic-bezier(0.3, 0.3, 0.4, 1)' });
      petMood(pet, '');
      pet.want.rise = 0;
      s.speed.squash = 18;
    } else if (who.gait === 'hop' || who.id === 'penguin') {
      look(roomRight);
      await jump();
      if (!good()) return;
      await wait(180);
      if (who.id === 'penguin') {
        petMood(pet, 'act');
        await petMove(pet, { toX: further(130, 14), slide: 1.35 });
        await wait(700);
      } else {
        petMood(pet, 'walk');
        await petMove(pet, { toX: further(90) });
      }
    } else if (who.climbs) {
      look(roomRight);
      const ladder = document.createElement('span');
      const climber = document.createElement('span');
      const rig = makeRig(CLIMBER);
      ladder.className = 'mascot-ladder';
      climber.className = 'mascot-climber';
      ladder.innerHTML = LADDER;
      climber.append(rig.svg);
      ladder.style.transform = climber.style.transform = `scaleX(${pet.facing})`;
      pet.btn.append(ladder, climber); // the figure itself stays the first child, because that is what turns round
      climber.style.translate = `0 ${low + 12}px`;
      slide([low, low], 1, 'linear'); // waits below, with the hose, until the climb is done
      const raise = (from, to, duration, easing) => petPlay(ladder, [{ translate: `0 ${from}px` }, { translate: `0 ${to}px` }], { duration, easing, fill: 'forwards' });
      await raise(low + 6, high, 420, 'cubic-bezier(0.3, 1.25, 0.6, 1)');
      /* Hand over hand, a rung at a time, with a short rest on every rung */
      const px = RUNG * MASCOT_SIZE / 100;
      const RUNGS = 6;
      let start = 0;
      await new Promise(done => {
        const frame = now => {
          start = start || now;
          const at = (now - start) / 250;
          const n = Math.min(RUNGS, Math.floor(at));
          const up = n + (n < RUNGS ? glide((at - n) / 0.84) : 0);
          rig.pose({ ...REST, t: 1, up, join: glide((at - RUNGS) / 0.7) }); // the last step brings both boots together
          climber.style.translate = `0 ${num(high + px * (RUNGS - up))}px`;
          if (at < RUNGS + 0.9 && good()) requestAnimationFrame(frame); else done();
        };
        requestAnimationFrame(frame);
      });
      if (good()) {
        /* Turns to the front with a small hop, and takes the hose in hand */
        await petPlay(climber, [{ transform: `scaleX(${pet.facing})` }, { transform: `translateY(-4px) scaleX(${0.35 * pet.facing})` }], { duration: 130, easing: 'ease-in', fill: 'forwards' });
        climber.remove();
        slide([high, high], 1, 'linear');
        Object.assign(pet, { turn: 0.01 * pet.facing, turnSpeed: 7 * pet.facing });
        await wait(420);
        await raise(high, low + 6, 380, 'ease-in');
        ladder.remove();
        if (good()) petMood(pet, 'walk');
        if (good()) await petMove(pet, { toX: further(26) });
      }
      climber.remove();
      ladder.remove();
    } else {
      look(roomRight);
      const peek = MASCOT_SIZE - spot.rise * 0.62;
      await slide([low, peek], 380, 'ease-out');
      await wait(420);
      if (!good()) return;
      petFace(pet, !roomRight);
      await wait(620);
      if (!good()) return;
      await slide([peek, low], 200, 'ease-in');
      if (!good()) return;
      pet.x = further(70);
      pet.el.style.transform = petAt(pet.x, spot.y);
      look(roomRight);
      await wait(260);
      if (!good()) return;
      await jump();
    }
    if (!good()) return;
    face.getAnimations().forEach(a => a.cancel());
    if (who.id === 'penguin') { petMood(pet, ''); return; }
    await wait(250);
    if (!good()) return;
    await petTrick(pet, good);
    if (good()) petMood(pet, '');
  }

  /* Turns to the side with room, and starts the trick once it has turned round */
  async function petTrick(pet, good) {
    petMood(pet, '');
    petFaceTrick(pet);
    if (Math.abs(pet.facing - pet.turn) > 0.1) await wait(480);
    if (!good()) return;
    pet.state.room = Math.max(0, pet.facing > 0 ? pet.spot.to - pet.x : pet.x - pet.spot.from) * 100 / MASCOT_SIZE;
    petMood(pet, 'act');
    await wait((pet.who.trickFor || 2.4) * 1000 - 60);
  }

  /* The firefighter from the back, going up a ladder. "up" counts rungs: one hand and the opposite foot hold on while the
     other two reach for the next rung but one. */
  const RUNG = 18.4;
  const LADDER = `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke-linecap="round">${[['#2D2A33', 8.5], ['#C9D2DB', 4]].map(([color, w]) => `<path d="M22 -4 V130 M88 -4 V130 ${Array.from({ length: 7 }, (_, i) => `M22 ${num(4 + RUNG * i)} H88`).join(' ')}" stroke="${color}" stroke-width="${w}"/>`).join('')}</g></svg>`;
  const CLIMBER = { id: 'climber', line: '#2D2A33', gait: '', svg: `
    ${sleeve('legL', '#C48F3A', 9)}${sleeve('legR', '#C48F3A', 9)}
    <g data-g="bootL" data-p="0 0"><path d="M-6 -7 H6 V1 Q6 4 3 4 H-3 Q-6 4 -6 1Z" fill="#3D3F4C"/></g><g data-g="bootR" data-p="0 0"><path d="M-6 -7 H6 V1 Q6 4 3 4 H-3 Q-6 4 -6 1Z" fill="#3D3F4C"/></g>
    ${arm('armL', '#DBA548')}${arm('armR', '#DBA548')}
    <g data-g="body" data-p="55 84"><path d="M39 55 H71 Q75 68 75 81 Q55 86 35 81 Q35 68 39 55Z" fill="#DBA548"/><path d="M37.2 75.5 Q55 80 72.8 75.5" fill="none" stroke="#E9F27A" stroke-width="5.4" stroke-linecap="butt"/><path d="M37.2 75.5 Q55 80 72.8 75.5" fill="none" stroke="#F4F7FA" stroke-width="1.8" stroke-linecap="butt"/>
      <path d="M41 58 L64 80" fill="none" stroke="#8A6424" stroke-width="3"/><circle cx="55" cy="68" r="9" fill="none" stroke-width="10"/><circle cx="55" cy="68" r="9" fill="none" stroke="#EADFC4" stroke-width="5.6"/><circle cx="55" cy="68" r="9" fill="none" stroke="#B9A77F" stroke-width="1.4"/></g>
    <g data-g="head" data-p="55 56"><path d="M31 32 C31 16 42 11 56 11 C70 11 82 17 82 32 C82 47 71 56 56 56 C42 56 31 47 31 32Z" fill="#A5522C"/><path d="M40 38 Q42 47 49 51 M72 38 Q70 47 63 51" fill="none" stroke="#DB8F5A" stroke-width="2.2"/>
      <path d="M56 44 C47 42 43 50 46 55 C48 61 64 61 66 55 C69 50 65 42 56 44Z" fill="#A5522C"/><path d="M52 49 Q56 53 61 49" fill="none" stroke="#DB8F5A" stroke-width="2.2"/>
      <path d="M31 22 C31 4 43 -3 56 -3 C70 -3 81 4 81 22Z" fill="#D8392F"/><path d="M56 -3 V20 M44 0 Q41 10 42 21 M68 0 Q71 10 70 21" fill="none" stroke="#9E241F" stroke-width="2.4"/>
      <path d="M19 27 Q28 19 56 18 Q84 19 93 27 Q94 32 89 32 Q76 37 56 37 Q36 37 23 32 Q18 32 19 27Z" fill="#D8392F"/></g>
    <g data-g="handL" data-p="0 0"><g transform="rotate(90)">${fist('gripL', '#5A5D6C')}</g></g><g data-g="handR" data-p="0 0"><g transform="rotate(90)">${fist('gripR', '#5A5D6C')}</g></g>`,
    pose(s, part) {
      const n = Math.floor(s.up);
      const p = s.up - n;
      const left = n % 2 === 0; // the left hand and the right foot reach first
      const hold = RUNG * p;
      const reach = RUNG * (1 - p);
      const lift = Math.sin(Math.PI * p);
      const side = (left ? 1 : -1) * lift;
      const y = l => (l === left ? reach : hold);
      const handL = [23, 41 + y(true)];
      const handR = [87, 41 + y(false)];
      const footL = [34, 74.5 + mix(y(false), RUNG, s.join || 0)];
      const footR = [76, 74.5 + y(true)];
      if (left) { handL[0] -= 3 * lift; footR[1] -= 2 * lift; } else { handR[0] += 3 * lift; footL[1] -= 2 * lift; }
      Object.assign(part('body'), { x: 1.6 * side, r: 3.5 * side, y: 0 });
      Object.assign(part('head'), { x: 1.8 * side, r: -2.5 * side, y: -0.6 * lift });
      [['handL', handL], ['handR', handR], ['bootL', footL], ['bootR', footR]].forEach(([name, at]) => Object.assign(part(name), { x: at[0], y: at[1] }));
      const up = at => { const q = turn(at, [55, 84], part('body').r); return [q[0] + part('body').x, q[1]]; };
      return {
        armL: jointed(up([43, 63]), handL, [13, 13], [-1, 0.4], [5.4, 4.8, 4], 1).d, armR: jointed(up([67, 63]), handR, [13, 13], [1, 0.4], [5.4, 4.8, 4], -1).d,
        legL: sleeveTo(up([45, 78]), [footL[0], footL[1] - 5], 1 + 0.25 * (93 - footL[1])), legR: sleeveTo(up([65, 78]), [footR[0], footR[1] - 5], -1 - 0.25 * (93 - footR[1]))
      };
    } };

  const stillGood = (pet, spot) => (pet === host ? mascotSpots() : petSpots(pet)).find(s => s.ledge === spot.ledge && Math.abs(s.y - spot.y) < 2 && s.rise === spot.rise && s.from <= pet.x + 1 && s.to >= pet.x - 1);

  async function petRoam(pet) {
    const run = ++pet.run;
    const mine = () => run === pet.run;
    petHalt(pet);
    pet.next = null;
    pet.el.getAnimations({ subtree: true }).forEach(a => a.cancel());
    petMood(pet, '');
    let spot = pet.spot && !pet.el.classList.contains('hidden') && stillGood(pet, pet.spot);
    if (!spot) { pet.el.classList.add('hidden'); pet.state.trick = 0; }
    let steps = 0;
    while (mine()) {
      if (petHidden()) { await wait(1000); continue; }
      if (pet === pal && palDone()) {
        petMood(pet, '');
        await wait(900); // stands still first, so the goodbye is seen
        if (!mine()) return;
        petLeave(pal).then(done => { if (done) palOut(); });
        return;
      }
      if (!spot) {
        if (petAway(pet)) { await wait(300); continue; }
        const spots = petSpots(pet);
        const best = spots.filter(s => s.rise === Math.max(...spots.map(o => o.rise)));
        spot = calm.matches ? best[0] : best[Math.floor(Math.random() * best.length)];
        if (!spot) { pet.el.classList.add('hidden'); await wait(3000); continue; }
        petPlace(pet, spot, calm.matches ? spot.to : between(spot.from, spot.to));
        if (!calm.matches) await (pet.back ? petArrive(pet, run) : petRise(pet, true));
        pet.back = false;
        if (!mine()) return;
        metMascot(pet.who);
      }
      if (calm.matches) { pet.rig.pose(REST); pet.btn.firstChild.style.transform = ''; return; } // sits still
      petMood(pet, '');
      await wait(between(1200, 4200));
      if (!mine()) return;
      if (petHidden()) continue;
      const now = stillGood(pet, spot);
      if (!now) { pet.el.classList.add('hidden'); spot = null; continue; }
      spot = now;
      steps += 1;
      if (steps % 3 === 0) {
        await petTrick(pet, mine);
      } else if (steps % 7 === 0) {
        const others = petSpots(pet).filter(s => s.ledge !== spot.ledge || s.to < pet.x || s.from > pet.x);
        const next = others[Math.floor(Math.random() * others.length)];
        if (next && !petAway(pet)) { await petTravel(pet, next, mine); spot = next; }
      } else {
        const x = between(spot.from, spot.to);
        petFace(pet, x > pet.x);
        petMood(pet, 'walk');
        const toX = pet.x + Math.sign(x - pet.x) * Math.min(Math.abs(x - pet.x), 220);
        if (!(await petMove(pet, { toX }))) return;
      }
    }
  }

  /* Flies or leaps to another card in under a second, or ducks behind the card and comes up elsewhere when there is little room */
  async function petTravel(pet, next, mine) {
    const x = between(next.from, next.to);
    const y = pet.spot.y;
    const peak = Math.min(y, next.y) - 46;
    const lift = 4 * (Math.max(y, next.y) - peak) * 0.35;
    const way = p => [mix(pet.x, x, p), mix(y, next.y, p) - lift * p * (1 - p)];
    const free = petWayFree(pet, way); // asked before it claims its new place
    pet.next = next;
    if (pet.spot.rise < MASCOT_SIZE || next.rise < MASCOT_SIZE || !free) {
      await petRise(pet, false);
      if (!mine()) return;
      petPlace(pet, next, x);
      const rising = petRise(pet, true);
      pet.btn.firstChild.getAnimations().filter(a => a.playState === 'finished').forEach(a => a.cancel());
      await rising;
      if (mine()) pet.next = null;
      return;
    }
    petFace(pet, x > pet.x);
    pet.want.stand = 1;
    const there = await petMove(pet, { to: next, toX: x, y, lift, length: Math.min(0.95, 0.62 + Math.hypot(x - pet.x, next.y - y) / 1600) });
    if (!there) return;
    pet.next = null;
    petPlace(pet, next, x);
  }

  function petCloseBubble(pet) {
    if (!pet.bubble) return;
    clearTimeout(pet.bubble.timer);
    pet.bubble.remove();
    pet.bubble = null;
  }

  /* A tap on the mascot opens its bubble, with the button that sends it home for the day */
  function petGreet(pet) {
    if (pet.bubble || pet.arriving || pet.leaving) return;
    pets.filter(o => o.bubble).forEach(o => { petCloseBubble(o); petRoam(o); }); // one bubble at a time
    pet.run += 1;
    petHalt(pet);
    const box = pet.el.getBoundingClientRect();
    pet.el.getAnimations().forEach(a => a.cancel());
    pet.x = box.left + window.scrollX;
    pet.el.style.transform = petAt(pet.x, box.bottom + window.scrollY);
    const visit = pet.run;
    if (pet.spot) petTrick(pet, () => visit === pet.run).then(() => { if (visit === pet.run && pet.who.trickFor > 3) petMood(pet, ''); }); // long tricks play once, short ones repeat
    else petMood(pet, 'act');
    const bubble = document.createElement('div');
    bubble.className = 'mascot-bubble';
    const text = document.createElement('span');
    text.textContent = t('mascotHi');
    const bye = document.createElement('button');
    bye.type = 'button';
    bye.textContent = t('mascotBye');
    bye.addEventListener('click', mascotsGoHome);
    bubble.append(text, bye);
    pet.el.after(bubble);
    const width = bubble.offsetWidth;
    const left = Math.max(8, Math.min(window.innerWidth - width - 8, box.left + box.width / 2 - width / 2)) + window.scrollX;
    const above = box.top - bubble.offsetHeight - 6;
    bubble.style.transform = `translate(${left}px, ${(above > 4 ? above : box.bottom + 6) + window.scrollY}px)`;
    pet.bubble = bubble;
    const close = () => {
      if (bubble.contains(document.activeElement)) { bubble.timer = setTimeout(close, 3000); return; }
      petCloseBubble(pet);
      petRoam(pet);
    };
    bubble.timer = setTimeout(close, 6000);
    if (document.activeElement === pet.btn) bye.focus({ preventScroll: true });
  }

  function mascotsGoHome() {
    mascotsGone = true;
    try { localStorage.setItem(MASCOT_KEY, String(mascotDay)); } catch (e) {}
    showToast(t('mascotGone'));
    renderGuests();
    petLeave(host).then(done => { if (done && !mascotsGone) petRoam(host); }); // called back meanwhile
    if (pal.el) petLeave(pal).then(done => { if (done) palOut(); });
  }
  /* Says goodbye with two small jumps, then flies off or goes down behind the card. True once it is out of sight. */
  async function petLeave(pet) {
    petCloseBubble(pet);
    pet.run += 1;
    if (pet.leaving) return false;
    pet.leaving = true;
    const { el } = pet;
    /* Lands first, when it is just coming back or in the middle of a leap */
    if (pet.arriving) await pet.arriving;
    while (pet.go && pet.go.to) await wait(40);
    petHalt(pet);
    /* Ends its trick first, so nothing it was playing with is left behind */
    petMood(pet, '');
    for (let i = 0; i < 60 && pet.state.trick && !calm.matches && !el.classList.contains('hidden'); i += 1) await wait(40);
    if (el !== pet.el) return false;
    if (!calm.matches && pet.spot && !el.classList.contains('hidden')) {
      const inner = pet.btn.firstChild;
      const jump = [{ transform: 'none' }, { transform: 'translateY(-10px)' }, { transform: 'none' }];
      petFace(pet, true);
      await petPlay(inner.firstChild, jump, { duration: 320, iterations: 2, easing: 'ease-out' });
      await wait(300);
      if (el !== pet.el) return false;
      if (pet.who.travel === 'fly' && petWayFree(pet, p => [pet.x + 110 * p, pet.spot.y - 170 * p])) {
        petMood(pet, 'air');
        const at = petAt(pet.x, pet.spot.y);
        await petPlay(el, [{ transform: at, opacity: 1 }, { transform: `${at} translate(110px, -170px) scale(0.5)`, opacity: 0 }], { duration: 1200, easing: 'ease-in', fill: 'forwards' });
      } else {
        petMood(pet, '');
        await petRise(pet, false);
      }
    }
    if (el !== pet.el) return false; // a new day began
    pet.leaving = false;
    el.classList.add('hidden');
    pet.spot = null;
    return true;
  }
  function bringPetBack() {
    mascotsGone = false;
    host.back = true;
    try { localStorage.removeItem(MASCOT_KEY); } catch (e) {}
    if (!host.el) { mascotDay = 0; renderMascot(); } else if (!host.leaving) petRoam(host);
    callPal();
    renderGuests();
  }

  /* Puts a mascot on the page, still out of sight */
  function petEnter(pet, who) {
    petOut(pet);
    pet.who = who;
    pet.el = document.createElement('div');
    pet.el.className = 'mascot hidden';
    pet.el.dataset.mascot = who.id;
    pet.rig = makeRig(who);
    pet.state = { ...REST, t: Math.random() * 9, speed: {} };
    pet.want = {};
    pet.btn = document.createElement('button');
    pet.btn.type = 'button';
    pet.btn.className = 'mascot-btn';
    pet.btn.setAttribute('aria-label', t('mascotHi'));
    pet.btn.innerHTML = '<span class="mascot-face"><span class="mascot-step"></span></span>';
    pet.btn.firstChild.firstChild.append(pet.rig.svg);
    pet.btn.addEventListener('click', () => petGreet(pet)); // reached with the keyboard; taps arrive in setupMascot
    pet.el.append(pet.btn);
    document.body.append(pet.el);
    petRoam(pet);
  }
  function petOut(pet) {
    petCloseBubble(pet);
    pet.run += 1;
    petHalt(pet);
    if (pet.el) pet.el.remove();
    Object.assign(pet, { el: null, spot: null, next: null, leaving: false });
  }

  function renderMascot() {
    if (mascotDay === today()) {
      pets.forEach(pet => { if (pet.btn) pet.btn.setAttribute('aria-label', t('mascotHi')); });
      return;
    }
    mascotDay = today();
    pets.forEach(petOut);
    mascotsGone = false;
    try { mascotsGone = localStorage.getItem(MASCOT_KEY) === String(mascotDay); } catch (e) {}
    renderGuests();
    if (mascotsGone) return;
    petEnter(host, nextMascot());
    callPal();
  }

  /* ---------- A second mascot, on computers ----------
     Drops by a little after the first one is there, stays about a minute and a half, says goodbye, and some minutes later
     another one comes. Never on phones or tablets, where one already fills the free room, nor for visitors who asked for
     less motion. It only takes places with plenty of room, and it stays away or leaves when the page runs slowly. */
  const PAL_SCREEN = window.matchMedia('(min-width: 1000px) and (hover: hover) and (pointer: fine)');
  const PAL_TIMES = { first: [9000, 15000], stay: [75000, 105000], again: [120000, 210000] };
  const SLOW_FRAME = 0.028; // seconds: fewer than about 36 pictures a second
  let palTimer = 0;
  let palUntil = 0;
  let pace = 0.016; // how long a frame of the first mascot takes, on average
  const palWelcome = () => PAL_SCREEN.matches && !calm.matches && !mascotsGone;
  const palDone = () => performance.now() > palUntil || pace > SLOW_FRAME || !palWelcome();
  function callPal(times = PAL_TIMES.first) {
    clearTimeout(palTimer);
    palTimer = setTimeout(() => {
      if (pal.el || !palWelcome()) return;
      const ready = petShown(host) && !host.leaving && !host.arriving && !show && !petHidden() && pace < SLOW_FRAME && petSpots(pal).length;
      if (!ready) { callPal([4000, 6000]); return; }
      palUntil = performance.now() + between(...PAL_TIMES.stay);
      petEnter(pal, nextMascot(host.who));
    }, between(...times));
  }
  function palOut() {
    petOut(pal);
    callPal(PAL_TIMES.again);
  }

  function setupMascot() {
    let down = null;
    window.addEventListener('pointerdown', e => { down = e; });
    window.addEventListener('pointerup', e => {
      const open = pets.find(pet => pet.bubble);
      if (open && !open.bubble.contains(e.target)) { petCloseBubble(open); petRoam(open); return; }
      if (mascotsGone || !down || Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) > 10) return;
      const pet = pets.find(p => {
        const box = p.el && p.el.getBoundingClientRect();
        return box && box.width && e.clientX > box.left - 4 && e.clientX < box.right + 4 && e.clientY > box.top - 4 && e.clientY < box.bottom + 4;
      });
      /* Anything the page itself reacts to comes first */
      if (pet && !e.target.closest('a, button, input, select, textarea, label') && getComputedStyle(e.target).cursor !== 'pointer') petGreet(pet);
    });
    let timer = 0;
    const recheck = () => {
      clearTimeout(timer);
      pets.forEach(pet => {
        /* The card it stands on has moved or gone, for example after a tab change */
        if (pet.spot && pet.el && !pet.el.classList.contains('hidden')) {
          const edge = pet.spot.ledge.getBoundingClientRect();
          const by = edge.top + window.scrollY - pet.spot.y;
          if (edge.width && turtlePet.room) {
            /* The header is making room for the turtle: stays on its card */
            pet.spot.y += by;
            if (pet.go && pet.go.to) { pet.go.y += by; pet.go.to.y += by; } else pet.el.style.transform = petAt(pet.x, pet.spot.y);
          } else if (!edge.width || Math.abs(by) > 2) pet.el.classList.add('hidden');
        }
      });
      timer = setTimeout(() => pets.forEach(pet => {
        if (!pet.el || mascotsGone || pet.bubble || pet.leaving) return;
        if (!pet.spot || pet.el.classList.contains('hidden') || !stillGood(pet, pet.spot)) petRoam(pet);
      }), 250);
    };
    let recheckRaf = 0;
    const scheduleRecheck = () => {
      if (recheckRaf) return;
      recheckRaf = requestAnimationFrame(() => {
        recheckRaf = 0;
        recheck();
      });
    };
    window.addEventListener('scroll', () => { if (!calm.matches) recheck(); }, { passive: true });
    window.addEventListener('resize', scheduleRecheck);
    if ('ResizeObserver' in window) new ResizeObserver(scheduleRecheck).observe(document.querySelector('.container'));
    /* Coming back with the browser's Back button shows the kept page, so it needs a new mascot too */
    window.addEventListener('pageshow', e => { if (e.persisted && api.data()) { mascotDay = 0; renderMascot(); } });
    calm.addEventListener('change', () => { renderTurtle(); petOut(pal); if (host.el && !mascotsGone && !host.leaving) petRoam(host); callPal(); });
    PAL_SCREEN.addEventListener('change', () => { petOut(pal); callPal(); });
    setupShow();
  }

  /* ---------- The team assembles ----------
     A rare surprise. For a lucky visitor the header and the first card move apart, and a team of mascots gathers on a
     small stage between them. Every show is put together from parts: who comes, how they gather, what they do together,
     how they line up and how they leave. Nothing on the page is covered, taps outside the stage work as always, and the
     ✕ ends it. It never comes when the mascots were sent home or when the visitor asked for less motion.
     Everything runs from one clock, in stage units: x from the middle, z from 0 (back) to 1 (front), y up from the ground. */
  const SHOW_CHANCE = 0.1; // one visitor in ten on any day, rolled once a day
  const SHOW_KEY = 'wos_assemble_v1';
  const SHOW_HIGH = 226; // the stage's height in units
  const SHOW_SIZE = 78; // a mascot at the front, in units
  const SHOW_WIDE = 376; // the least width in units, so the tricks at both ends fit
  const SHOW_PARTS = {
    gather: ['call', 'comets', 'charge', 'whirls'],
    moment: ['orbit', 'turtle', 'wave', 'huddle'],
    lineup: ['wedge', 'rows', 'crescent'],
    leave: ['stars', 'run', 'whirls'],
    sky: ['aurora', 'dawn', 'snow']
  };
  const SHOW_SKIES = {
    aurora: { top: '#1B2F57', mid: '#3F6AA3', low: '#A9CDE6', far: '#6C93C0', near: '#4B74A6', pine: '#2C5170', glow: ['#7CF0C8', '#6FB7FF'], snow: 14 },
    dawn: { top: '#3E3A78', mid: '#A8648F', low: '#FFD3A1', far: '#A583AE', near: '#7B6799', pine: '#4B4775', glow: ['#FFC27A', '#FF8FA0'], snow: 8 },
    snow: { top: '#4E7196', mid: '#7FA5C4', low: '#D5E6F0', far: '#9DBBD2', near: '#7A9FBE', pine: '#4A7590', glow: ['#E4F3FF', '#BFE0FF'], snow: 46 }
  };
  /* Where everyone stands: x, z. The leader's place comes first and the outer places last. A phone has room for seven,
     a wide screen for nine. */
  const SHOW_LINEUPS = {
    wedge: [[0, 1], [-34, 0.02], [34, 0.02], [-57, 0.62], [57, 0.62], [-119, 0.3], [119, 0.3]],
    rows: [[0, 0.95], [-32, 0], [32, 0], [-62, 0.9], [62, 0.9], [-118, 0.12], [118, 0.12]],
    crescent: [[0, 0.72], [-34, 0], [34, 0], [-63, 0.34], [63, 0.34], [-123, 0.95], [123, 0.95]]
  };
  const SHOW_LINEUPS_WIDE = {
    wedge: [[0, 1], [-40, 0.02], [40, 0.02], [-76, 0.62], [76, 0.62], [-134, 0.3], [134, 0.3], [-192, 0.75], [192, 0.75]],
    rows: [[0, 0.95], [-38, 0], [38, 0], [-76, 0.9], [76, 0.9], [-132, 0.12], [132, 0.12], [-188, 0.9], [188, 0.9]],
    crescent: [[0, 0.72], [-40, 0], [40, 0], [-76, 0.34], [76, 0.34], [-138, 0.95], [138, 0.95], [-196, 0.5], [196, 0.5]]
  };
  /* The camera starts close and draws back when the name comes */
  const SHOW_ZOOM = { call: 1.34, comets: 1.1, charge: 1, whirls: 1.1 };
  let show = null;

  /* The same seed always gives the same show */
  function seeded(seed) {
    let n = seed >>> 0;
    return () => {
      n = (n + 0x6D2B79F5) | 0;
      let v = Math.imul(n ^ (n >>> 15), 1 | n);
      v = (v + Math.imul(v ^ (v >>> 7), 61 | v)) ^ v;
      return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* Picks the team and its parts. The visitor's own mascot always comes, and leads unless its trick needs room beside it. */
  function showPlan(seed, wish, count) {
    const rand = seeded(seed);
    const pick = list => list[Math.floor(rand() * list.length)];
    const mix = list => list.map(m => [rand(), m]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
    const plan = { seed, rand };
    Object.entries(SHOW_PARTS).forEach(([part, all]) => { const got = pick(all); plan[part] = wish[part] || got; });
    const own = MASCOTS.find(m => m.id === (wish.leader || (host.who && host.who.id))) || pick(MASCOTS);
    const rest = mix(MASCOTS.filter(m => m !== own));
    const team = [own];
    const take = (list, n) => list.filter(m => !team.includes(m)).slice(0, Math.max(0, n)).forEach(m => team.push(m));
    const flies = m => m.travel === 'fly';
    take(rest.filter(m => flies(m) && !m.aims), 2); // the back row hovers, so everyone's face shows
    take(rest.filter(m => m.aims), 2 - team.filter(m => m.aims).length); // one for each end
    take(rest.filter(m => !m.aims && !flies(m)), count - team.length);
    const lead = own.aims ? team.find(m => !m.aims && !flies(m)) : own;
    /* Those that fly hover at the back, and those that shoot or swing stand on the outside */
    const place = [lead];
    const left = team.filter(m => m !== lead);
    const put = (at, like) => { const i = left.findIndex(like); if (i >= 0) [place[at]] = left.splice(i, 1); };
    put(count - 1, m => m.aims);
    put(count - 2, m => m.aims);
    put(1, flies);
    put(2, flies);
    for (let at = 1; at < count; at += 1) if (!place[at]) put(at, () => true);
    return { ...plan, team: place };
  }

  function startShow(wish = {}) {
    if (show || calm.matches || !host.el || mascotsGone || host.leaving || host.arriving || petHidden()) return false;
    const plan = showPlan(wish.seed || Math.floor(Math.random() * 1e9), wish, document.querySelector('.masthead').offsetWidth > 760 ? 9 : 7);
    const turtleHere = turtleAway !== today() && !turtleLeaving && !turtlePet.back;
    if (plan.moment === 'turtle' && !turtleHere) plan.moment = 'wave';
    const el = document.createElement('div');
    el.className = 'team-stage';
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', `Avengers assemble! ${t('teamLucky')}`);
    el.innerHTML = '<div class="team-scene"><canvas></canvas><div class="team-cast"></div><canvas></canvas></div><button type="button" class="team-close">✕</button>';
    document.querySelector('.masthead').after(el);
    const [back, front] = el.querySelectorAll('canvas');
    const S = show = {
      plan, el, back, front, scene: el.firstChild, castBox: el.querySelector('.team-cast'), close: el.lastChild,
      b: back.getContext('2d'), f: front.getContext('2d'), rand: seeded(plan.seed + 1), t: 0, last: 0, slow: 0, tick: 0, drawn: 0,
      cam: 0, turn: 0, camSpeed: 0, camWant: 0, zoom: SHOW_ZOOM[plan.gather], zoomWant: SHOW_ZOOM[plan.gather], shake: 0, dark: 0, darkWant: 0, title: 0, call: 0, note: 0,
      bits: [], rings: [], trails: [], whirls: [], flare: 0, orbit: null, cast: [], turtle: null, todo: [], open: 0, ending: 0
    };
    S.close.title = t('closeBtn');
    S.close.setAttribute('aria-label', t('closeBtn'));
    S.close.addEventListener('click', () => { S.ending = S.ending || S.t; });
    /* The visitor's mascot leaves the page to join the team */
    petCloseBubble(host);
    host.run += 1;
    petHalt(host);
    host.leaving = true; // nothing else moves it meanwhile
    if (host.spot && petShown(host)) petRise(host, false).then(() => { if (show === S) host.el.classList.add('hidden'); });
    /* A second one goes down behind its card as well */
    clearTimeout(palTimer);
    if (pal.el) {
      const { el: guest } = pal;
      petCloseBubble(pal);
      pal.run += 1;
      petHalt(pal);
      pal.leaving = true;
      (pal.spot && petShown(pal) ? petRise(pal, false) : Promise.resolve()).then(() => { if (pal.el === guest) petOut(pal); });
    }
    showSize();
    window.addEventListener('resize', showSize);
    plan.team.forEach((who, i) => {
      const home = (plan.team.length > 7 ? SHOW_LINEUPS_WIDE : SHOW_LINEUPS)[plan.lineup][i];
      const beside = plan.moment === 'turtle' && (i === 1 || i === 2); // leaves room for the leader on the turtle
      const inward = who.aims ? (home[1] > 0.5 ? 14 : 4) * Math.sign(home[0]) : 0; // room for the bow, the sword and the hose
      const beyond = plan.team.slice(1).findIndex((m, n) => m.hip && n % 2 === (i - 1) % 2) + 1; // stands further out on the same side with a sword at the hip
      const roomy = i && beyond > i;
      const near = plan.lineup === 'crescent' ? (i < 3 ? 6 : 10) : i < 3 ? 4 : 3; // in the crescent that mascot stands in front, so its head needs the room
      const away = Math.sign(home[0]) * (who.hip ? (home[1] > 0.5 ? 0 : -5) : roomy ? near : 0); // so no nose covers that sword, and no head covers that nose
      S.cast.push(showActor(who, beside ? [Math.sign(home[0]) * 74, 0.02] : [home[0] - inward - away, home[1]], beside ? 24 : roomy ? 23 : plan.lineup === 'crescent' ? 21 : 13)); // high enough for a face above the crown in front
    });
    if (plan.moment === 'turtle') S.turtle = showActor({ ...TURTLE, turtle: true }, [0, 1.12]);
    showScript(S);
    S.frame = requestAnimationFrame(showFrame);
    return true;
  }

  function showSize() {
    const S = show;
    if (!S) return;
    const wide = S.el.offsetWidth;
    S.k = Math.min(wide / SHOW_WIDE, wide > 700 ? 1.3 : 1.06);
    S.wide = wide / S.k;
    S.high = Math.round(SHOW_HIGH * S.k);
    const sharp = S.plain ? 1 : Math.min(2, window.devicePixelRatio || 1);
    [S.back, S.front].forEach(c => {
      S.open = -1; // sets the height again
      c.width = Math.round(wide * sharp);
      c.height = Math.round(S.high * sharp);
    });
    S.scale = S.k * sharp;
    S.scene.style.height = `${S.high}px`;
    S.cast.concat(S.turtle || []).forEach(a => showActorSize(S, a));
    showScenery(S);
  }

  /* ---------- Who is on stage ---------- */
  function showActor(who, home, hover = 0) {
    const S = show;
    const rig = makeRig(who);
    const el = document.createElement('div');
    el.className = 'team-actor';
    el.append(rig.svg);
    S.castBox.append(el);
    const a = {
      who, rig, el, home, x: 0, z: home[1], y: 0, up: 0, facing: 1, turn: 1, turnSpeed: 0, spin: 0, lean: 0, seen: 0, seenWant: 0,
      state: { ...REST, t: S.rand() * 4, speed: {} }, want: {}, moves: [], since: 0, comet: null,
      fly: who.travel === 'fly', side: Math.sign(home[0]) || 1
    };
    a.up = a.hoverUp = a.fly && home[1] < 0.35 ? (who.gait === 'float' ? hover * 0.9 : hover) : 0; // hovers in the back row
    showActorSize(S, a);
    return a;
  }
  function showActorSize(S, a) {
    const size = SHOW_SIZE * S.k * (a.who.turtle ? 1.45 : 1);
    a.el.style.width = `${size}px`;
    a.el.style.height = `${a.who.turtle ? size * 72 / 154 : size}px`;
    a.high = parseFloat(a.el.style.height);
    a.wide = size;
  }
  const showDepth = z => 0.8 + 0.2 * z;
  const showGround = z => SHOW_HIGH - 62 + 34 * z;

  /* Moves wait in a line. Each gets the actor, the seconds since it began and the last step, and says when it is done. */
  const showWait = seconds => (a, time) => time >= seconds;
  const showDo = what => a => { what(a); return true; };
  /* A leap: crouch, fly in an arc, land with a bounce and a puff of snow */
  function showLeap(to, { time = 0.46, high = 42, crouch = 0.13, up, facing, hard = 0, keep = false } = {}) {
    let from = null;
    return (a, now) => {
      if (!from) {
        from = { x: a.x, y: a.y, z: a.z, up: up === undefined ? 0 : up };
        if (!keep && Math.abs(to[0] - a.x) > 6) a.facing = Math.sign(to[0] - a.x);
      }
      a.want.stand = 1;
      a.want.squash = now < crouch && a.y < 1 ? 0.9 : 0;
      const p = Math.min(1, Math.max(0, (now - crouch) / time));
      if (!p) return false;
      a.want.air = 1;
      a.want.rise = p > 0.82 ? 0 : 1 - 2 * p;
      a.x = mix(from.x, to[0], p);
      a.z = mix(from.z, to[1], p);
      a.y = mix(from.y, from.up, p) + 4 * high * p * (1 - p);
      if (p < 1) return false;
      Object.assign(a.want, { rise: 0, air: from.up ? 1 : 0, stand: 0 });
      if (!from.up) {
        a.state.speed.squash = hard ? 30 : 20;
        showPuff(a.x, a.z, hard ? 12 : 5, hard ? 1.6 : 1);
      }
      if (facing) a.facing = facing;
      return true;
    };
  }
  /* Several leaps in a row to a far place */
  function showBounds(a, to, from, { each = 0.36, high = 26, facing, up } = {}) {
    const n = Math.max(1, Math.min(4, Math.round(Math.abs(to[0] - from[0]) / 74)));
    for (let i = 1; i <= n; i += 1) {
      const last = i === n;
      a.moves.push(showLeap([mix(from[0], to[0], i / n), mix(from[1], to[1], i / n)], { time: each, high: last ? high * 1.25 : high, crouch: i > 1 ? 0.05 : 0, facing: last ? facing : 0, up: last ? up : 0 }));
    }
  }
  /* Flies in a bow through the air */
  function showSwoop(to, { time = 1.05, bow = -26, up = 0, facing } = {}) {
    let from = null;
    return (a, now) => {
      from = from || { x: a.x, y: a.y, z: a.z };
      const p = Math.min(1, now / time);
      const k = 1 - (1 - p) ** 2.2;
      a.facing = Math.abs(to[0] - a.x) > 4 ? Math.sign(to[0] - a.x) : a.facing;
      Object.assign(a.want, { air: 1, stand: 1, rise: from.y > up ? -0.7 * (1 - p) : 0.8 * (1 - p) });
      a.x = mix(from.x, to[0], k);
      a.z = mix(from.z, to[1], k);
      a.y = mix(from.y, up, k) + bow * Math.sin(Math.PI * k);
      if (p < 1) return false;
      Object.assign(a.want, { rise: 0, air: up ? 1 : 0, stand: 0 });
      if (!up) { a.state.speed.squash = 14; showPuff(a.x, a.z, 3, 0.8); }
      if (facing) a.facing = facing;
      return true;
    };
  }
  /* Falls from the sky like a shooting star, lands in a crouch and stands up slowly */
  function showFall(to, { big = 0, facing } = {}) {
    return (a, now) => {
      const p = Math.min(1, now / 0.42);
      if (!a.landed) {
        const slope = to[0] > 0 ? 1 : -1;
        Object.assign(a, { x: to[0] + slope * 70 * (1 - p), z: to[1], y: 250 * (1 - p * p), seenWant: 1, seen: 1 });
        Object.assign(a.want, { air: 1, stand: 1, rise: -0.5 });
        a.facing = -slope;
        if (!a.comet) {
          a.comet = { from: [to[0] + slope * 70, showGround(to[1]) - 290], age: 0, landed: false };
          show.trails.push(a.comet);
        }
        Object.assign(a.comet, { x: a.x, y: showGround(a.z) - a.y - 34 });
        if (show.rand() < 0.6) show.bits.push({ x: a.x + show.rand() * 24 - 12, y: a.comet.y - 10, vx: 30 * slope, vy: -20, g: 60, age: 0, life: 0.45, size: 1.4 + 1.6 * show.rand(), color: '#FFF' });
        if (p < 1) return false;
        a.landed = now;
        a.comet.landed = true;
        a.comet = null;
        a.y = 0;
        Object.assign(a.want, { air: 0, rise: 0, stand: 0, squash: 1.5 });
        show.rings.push({ x: a.x, z: a.z, age: 0, size: big ? 150 : 74, color: '#FFF' });
        showPuff(a.x, a.z, big ? 26 : 12, big ? 2.2 : 1.6);
        show.shake = Math.max(show.shake, big ? 1 : 0.4);
      }
      if (now - a.landed < (big ? 0.5 : 0.28)) return false;
      a.want.squash = 0;
      if (facing) a.facing = facing;
      a.landed = 0;
      return true;
    };
  }
  /* Rises to where it hovers, or comes down from there */
  function showLift(up, time = 0.55) {
    let from = null;
    return (a, now) => {
      if (from === null) from = a.y;
      const p = Math.min(1, now / time);
      a.want.air = up || p < 0.8 ? 1 : 0;
      a.y = mix(from, up, glide(p));
      return p === 1;
    };
  }
  /* Appears in a whirl of snow, turning round until it stands still */
  function showWhirlIn(to, { facing } = {}) {
    return (a, now) => {
      if (!a.whirl) {
        a.whirl = true;
        Object.assign(a, { x: to[0], z: to[1], spin: 1 });
        show.whirls.push({ x: to[0], z: to[1], age: 0, length: 1.15 });
      }
      if (now > 0.4) a.seenWant = 1;
      const p = Math.min(1, now / 1.15);
      a.spinAt = (1 - (1 - p) ** 2) * Math.PI * 6;
      a.y = a.up * glide((now - 0.6) / 0.5);
      if (a.up) a.want.air = now > 0.6 ? 1 : 0;
      if (p < 1) return false;
      Object.assign(a, { spin: 0, whirl: false, turn: 1, facing: facing || 1 });
      return true;
    };
  }
  function showWhirlOut() {
    return (a, now) => {
      if (!a.whirl) {
        a.whirl = true;
        a.spin = 1;
        show.whirls.push({ x: a.x, z: a.z, age: 0, length: 1.1 });
      }
      a.spinAt = Math.acos(Math.max(-1, Math.min(1, a.facing))) + now * now * 14;
      if (now > 0.5) a.seenWant = 0;
      return now > 1.1;
    };
  }

  /* ---------- Snow, light and scenery ---------- */
  function showPuff(x, z, n, strong) {
    const { rand, bits } = show;
    for (let i = 0; i < n; i += 1) {
      const side = rand() * 2 - 1;
      bits.push({ front: z > 0.6 && i % 3 > 0, x: x + side * 14, y: showGround(z) - 2, vx: side * 90 * strong, vy: -(20 + 70 * rand()) * strong, g: 190, age: 0, life: 0.35 + 0.35 * rand(), size: (2 + 3.4 * rand()) * (0.8 + 0.2 * strong), color: '#FFF' });
    }
  }
  function showConfetti(n) {
    const { rand, bits, wide } = show;
    for (let i = 0; i < n; i += 1) {
      const side = i % 2 ? 1 : -1;
      bits.push({
        front: i % 3 > 0, x: side * (wide / 2 - 6), y: SHOW_HIGH - 40, vx: -side * (60 + 190 * rand()), vy: -(150 + 170 * rand()), g: 210, drag: 0.8, age: 0, life: 1.7 + 1.1 * rand(),
        size: 3 + 2.4 * rand(), color: ['#FFC83D', '#FF7A59', '#5CC8FF', '#7CE0A8', '#FFF'][Math.floor(rand() * 5)], turn: rand() * 6, flip: 5 + 7 * rand()
      });
    }
  }

  /* The sky, mountains and trees are drawn once and then only moved. Each strip repeats, so it can go on for ever. */
  function showScenery(S) {
    const sky = SHOW_SKIES[S.plan.sky];
    S.el.style.background = `linear-gradient(${sky.top} 20%, ${sky.mid} 60%, #C8DBE9 70%)`; // seen at the edges when the ground shakes
    const make = (wide, high, draw) => {
      const c = document.createElement('canvas');
      c.width = Math.ceil(wide * S.scale - 0.01);
      c.height = Math.ceil(high * S.scale);
      const g = c.getContext('2d');
      g.scale(S.scale, S.scale);
      draw(g, wide, high);
      return c;
    };
    const rand = seeded(S.plan.seed + 7);
    const horizon = SHOW_HIGH - 78;
    S.strip = Math.ceil(Math.max(S.wide, 420) * 1.25 * S.scale) / S.scale; // whole pixels, so no seam shows
    S.sky = make(S.wide, SHOW_HIGH, (g, w) => {
      const fade = g.createLinearGradient(0, 0, 0, horizon + 8);
      fade.addColorStop(0, sky.top);
      fade.addColorStop(0.55, sky.mid);
      fade.addColorStop(1, sky.low);
      g.fillStyle = fade;
      g.fillRect(0, 0, w, SHOW_HIGH);
      g.fillStyle = '#FFF';
      for (let i = 0; i < 46; i += 1) {
        g.globalAlpha = 0.25 + 0.55 * rand();
        g.beginPath();
        g.arc(rand() * w, rand() * horizon * 0.62, 0.5 + 0.8 * rand(), 0, 7);
        g.fill();
      }
    });
    S.lights = document.createElement('canvas');
    S.lights.width = Math.ceil(S.wide / 2);
    S.lights.height = 60;
    S.rays = sky.glow.map(color => make(4, 60, (g, w, h) => {
      const ray = g.createLinearGradient(0, 0, 0, h);
      ray.addColorStop(0, `${color}00`);
      ray.addColorStop(0.8, `${color}B0`);
      ray.addColorStop(1, `${color}00`);
      g.fillStyle = ray;
      g.fillRect(0, 0, w, h);
    }));
    S.beam = make(180, 150, (g, w, h) => {
      const glow = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, h / 2);
      glow.addColorStop(0, 'rgba(255,255,255,0.75)');
      glow.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = glow;
      g.fillRect(0, 0, w, h);
    });
    /* Peaks with snow on their sunny side */
    const range = (color, shade, low, high, n) => make(S.strip, SHOW_HIGH, (g, w) => {
      const step = w / n;
      for (let i = 0; i < n; i += 1) {
        const x = step * (i + 0.5);
        const top = horizon - mix(low, high, rand());
        const half = step * (0.75 + 0.25 * rand());
        [0, -w, w].forEach(by => {
          const line = (points, fill) => { g.fillStyle = fill; g.beginPath(); points.forEach(([px, py], j) => g[j ? 'lineTo' : 'moveTo'](px + by, py)); g.closePath(); g.fill(); };
          const base = horizon + 14;
          const at = (side, k) => [x + side * half * k, mix(top, base, k)];
          line([[x, top], at(1, 1), at(-1, 1)], color);
          line([[x, top], at(1, 1), [x + half * 0.1, base]], shade);
          line([[x, top], at(1, 0.27), [x + half * 0.12, mix(top, base, 0.2)], [x + half * 0.02, mix(top, base, 0.3)], [x - half * 0.1, mix(top, base, 0.2)], at(-1, 0.3)], '#F3F9FD');
        });
      }
    });
    S.far = range(sky.far, sky.near, 34, 58, 6);
    S.pines = make(S.strip, SHOW_HIGH, (g, w) => {
      for (let i = 0; i < 26; i += 1) {
        const x = rand() * w;
        const tall = 13 + 17 * rand();
        const foot = horizon + 11 + 4 * rand();
        [0, -w, w].forEach(by => {
          [0, 1, 2].forEach(level => {
            const y = foot - tall * level * 0.29;
            const half = tall * (0.34 - 0.08 * level);
            g.fillStyle = sky.pine;
            g.beginPath();
            g.moveTo(x + by - half, y);
            g.lineTo(x + by, y - tall * 0.46);
            g.lineTo(x + by + half, y);
            g.fill();
            g.fillStyle = '#EAF4FA';
            g.beginPath();
            g.moveTo(x + by - half * 0.42, y - tall * 0.27);
            g.lineTo(x + by, y - tall * 0.46);
            g.lineTo(x + by + half * 0.42, y - tall * 0.27);
            g.fill();
          });
        });
      }
    });
    S.ground = make(S.strip, SHOW_HIGH, (g, w) => {
      const top = x => horizon + 10 + 2.4 * Math.sin(x / w * Math.PI * 6) + 1.6 * Math.sin(x / w * Math.PI * 14 + 1);
      const fade = g.createLinearGradient(0, horizon, 0, SHOW_HIGH);
      fade.addColorStop(0, '#FFFFFF');
      fade.addColorStop(0.35, '#E6F0F7');
      fade.addColorStop(1, '#C8DBE9');
      g.fillStyle = fade;
      g.beginPath();
      g.moveTo(0, SHOW_HIGH);
      for (let x = 0; x < w + 8; x += 4) g.lineTo(x, top(x)); // past the end, so the strips meet without a gap
      g.lineTo(w + 8, SHOW_HIGH);
      g.fill();
      g.strokeStyle = '#B3CBDD';
      g.lineCap = 'round';
      for (let i = 0; i < 44; i += 1) {
        const y = horizon + 20 + 56 * rand();
        const x = rand() * w;
        const long = 5 + 13 * rand();
        g.lineWidth = 0.9 + (y - horizon) / 60;
        [0, -w].forEach(by => { g.beginPath(); g.moveTo(x + by, y); g.quadraticCurveTo(x + by + long / 2, y - 2.4, x + by + long, y); g.stroke(); });
      }
    });
    S.flakes = Array.from({ length: sky.snow }, () => ({ x: rand(), y: rand(), size: 0.8 + 1.7 * rand(), fall: 14 + 24 * rand(), sway: rand() * 6 }));
  }

  /* Curtains of light: many narrow rays along two waving lines. They drift slowly, so a small picture of them, drawn on
     every third frame, is enough. */
  function showLights(S) {
    const g = S.lights.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, S.lights.width, S.lights.height);
    g.setTransform(0.5, 0, 0, 0.5, 0, 0);
    g.globalCompositeOperation = 'lighter';
    for (let band = 0; band < 2; band += 1) {
      for (let x = 0; x < S.wide; x += 4) {
        const at = x + (S.cam + S.turn) * 0.05 + band * 260;
        const foot = 66 + 26 * band + 11 * wave(at, 0.021, S.t * 0.35) + 6 * wave(at, 0.047, -S.t * 0.5);
        const tall = 58 + 16 * wave(at, 0.033, S.t * 0.6) + 8 * wave(at, 0.19, S.t * 0.8);
        g.globalAlpha = Math.max(0, 0.34 + 0.22 * wave(at, 0.018, 1.7 * band - S.t * 0.3) + 0.1 * wave(at, 0.23, S.t));
        g.drawImage(S.rays[band], x, foot - tall, 4, tall);
      }
    }
  }

  function showBackdrop(S) {
    const { b: g, wide, plan } = S;
    const sky = SHOW_SKIES[plan.sky];
    g.setTransform(S.scale, 0, 0, S.scale, 0, 0);
    const lay = (img, by, high = SHOW_HIGH) => {
      if (!by && img === S.sky) { g.drawImage(img, 0, 0, wide, high); return; }
      let x = -Math.round((((by % S.strip) + S.strip) % S.strip) * S.scale) / S.scale;
      for (; x < wide; x += S.strip) g.drawImage(img, x, 0, S.strip, high);
    };
    lay(S.sky, 0);
    if (S.drawn++ % 3 === 0) showLights(S);
    g.drawImage(S.lights, 0, 0, wide, 120);
    lay(S.far, S.cam * 0.12 + S.turn);
    lay(S.pines, S.cam * 0.4 + S.turn * 1.15);
    lay(S.ground, S.cam + S.turn * 0.3);
    /* A pool of light where the team stands */
    if (S.light) { g.globalAlpha = 0.8 * S.light; g.drawImage(S.beam, wide / 2 - 170, SHOW_HIGH - 150, 340, 120); g.globalAlpha = 1; }
    showFlare(S, g);
    /* The night darkens behind everyone while the shooting stars fall */
    if (S.dark > 0.01) { g.fillStyle = `rgba(14, 22, 48, ${num(0.55 * S.dark)})`; g.fillRect(0, 0, wide, SHOW_HIGH); }
    S.rings.forEach(r => {
      const p = r.age / 0.6;
      g.strokeStyle = r.color;
      g.globalAlpha = (1 - p) * 0.9;
      g.lineWidth = 5 * (1 - p) + 0.6;
      g.beginPath();
      g.ellipse(wide / 2 + r.x, showGround(r.z), r.size * (1 - (1 - p) ** 3), r.size * 0.24 * (1 - (1 - p) ** 3), 0, 0, 7);
      g.stroke();
    });
    g.globalAlpha = 1;
    /* Falling snow, blown back when the team runs */
    g.fillStyle = '#FFF';
    S.flakes.forEach(s => {
      const x = (((s.x * wide + 9 * wave(S.t, 1.1, s.sway) - S.cam * (0.5 + s.size * 0.25)) % wide) + wide) % wide;
      g.globalAlpha = 0.75;
      g.beginPath();
      g.arc(x, (s.y * SHOW_HIGH + S.t * s.fall) % SHOW_HIGH, s.size, 0, 7);
      g.fill();
    });
    g.globalAlpha = 1;
    showBits(S, g, false);
    S.cast.concat(S.turtle || []).forEach(a => {
      if (a.seen < 0.02) return;
      const x = wide / 2 + a.x;
      const y = showGround(a.z);
      const near = 1 / (1 + a.y / 40);
      const size = (a.who.turtle ? 47 : 25) * showDepth(a.z);
      g.fillStyle = `rgba(38, 62, 96, ${num(0.3 * near * a.seen)})`;
      g.beginPath();
      g.ellipse(x, y + 0.5, size * (0.7 + 0.3 * near), 5.2 * near, 0, 0, 7);
      g.fill();
    });
    /* The tails of shooting stars: thin, brightest at the head, and gone a moment after the landing */
    S.trails.forEach(({ from, x, y, age }) => {
      const strong = 1 - glide(age / 0.3);
      const far = [mix(x, from[0], 0.96), mix(y, from[1], 0.96)];
      const across = [(y - far[1]), -(x - far[0])].map(v => v / (Math.hypot(x - far[0], y - far[1]) || 1));
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 0.9 * strong;
      if (!age) g.drawImage(S.beam, wide / 2 + x - 62, y - 52, 124, 104);
      [[13, sky.glow[1], '88'], [6, '#FFFFFF', 'EE']].forEach(([half, color, light]) => {
        const tail = g.createLinearGradient(wide / 2 + x, y, wide / 2 + far[0], far[1]);
        tail.addColorStop(0, color + light);
        tail.addColorStop(1, `${color}00`);
        g.fillStyle = tail;
        g.beginPath();
        g.moveTo(wide / 2 + x + across[0] * half, y + across[1] * half);
        g.lineTo(wide / 2 + far[0], far[1]);
        g.lineTo(wide / 2 + x - across[0] * half, y - across[1] * half);
        g.quadraticCurveTo(wide / 2 + x + (x - far[0]) * 0.1, y + (y - far[1]) * 0.1, wide / 2 + x + across[0] * half, y + across[1] * half);
        g.fill();
      });
      g.restore();
    });
  }

  /* The leader's signal: a light climbs and opens into a great snowflake */
  function showFlare(S, g) {
    if (!S.flare) return;
    const age = S.t - S.flare;
    if (age > 3.4) { S.flare = 0; return; }
    const p = Math.min(1, age / 0.6);
    const x = S.wide / 2;
    const y = mix(SHOW_HIGH - 90, 58, 1 - (1 - p) ** 2);
    g.save();
    g.globalCompositeOperation = 'lighter';
    if (p < 1) {
      const trail = g.createLinearGradient(0, y, 0, y + 56);
      trail.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      trail.addColorStop(1, 'rgba(160, 220, 255, 0)');
      g.fillStyle = trail;
      g.beginPath();
      g.moveTo(x - 4, y);
      g.lineTo(x, y + 56);
      g.lineTo(x + 4, y);
      g.arc(x, y, 4, 0, Math.PI, true);
      g.fill();
      g.restore();
      return;
    }
    const open = backOut(Math.min(1, (age - 0.6) / 0.5));
    const gone = 1 - glide((age - 2.4) / 0.9);
    g.globalAlpha = 0.7 * gone;
    g.drawImage(S.beam, x - 100 * open, y - 62 * open, 200 * open, 124 * open);
    g.globalAlpha = gone;
    g.translate(x, y);
    g.rotate(0.12 * (age - 0.6));
    g.strokeStyle = '#F2FBFF';
    g.lineCap = 'round';
    const r = 36 * open;
    for (let i = 0; i < 6; i += 1) {
      g.rotate(Math.PI / 3);
      g.lineWidth = 3.4;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -r);
      g.moveTo(-r * 0.2, -r * 0.88);
      g.lineTo(0, -r * 0.66);
      g.lineTo(r * 0.2, -r * 0.88);
      g.moveTo(-r * 0.22, -r * 0.55);
      g.lineTo(0, -r * 0.34);
      g.lineTo(r * 0.22, -r * 0.55);
      g.stroke();
    }
    g.restore();
  }

  /* Snow thrown up and confetti, behind or in front of the team */
  function showBits(S, g, front) {
    const { wide } = S;
    S.bits.forEach(p => {
      if (front !== p.front) return;
      g.globalAlpha = Math.min(1, 2.2 * (1 - p.age / p.life));
      g.fillStyle = p.color;
      if (p.flip) {
        g.save();
        g.translate(wide / 2 + p.x, p.y);
        g.rotate(p.turn);
        g.scale(1, Math.cos(p.age * p.flip));
        g.fillRect(-p.size / 2, -p.size * 0.8, p.size, p.size * 1.6);
        g.restore();
        return;
      }
      g.beginPath();
      g.arc(wide / 2 + p.x, p.y, p.size * (1 - 0.5 * p.age / p.life), 0, 7);
      g.fill();
    });
    g.globalAlpha = 1;
  }

  function showForeground(S) {
    const { f: g, wide } = S;
    g.setTransform(S.scale, 0, 0, S.scale, 0, 0);
    g.clearRect(0, 0, wide, SHOW_HIGH);
    /* Whirls of snow, wider at the top */
    S.whirls.forEach(w => {
      const p = w.age / w.length;
      const strong = Math.min(1, p * 4) * (1 - glide((p - 0.6) / 0.4));
      const y = showGround(w.z);
      g.lineCap = 'round';
      for (let i = 0; i < 13; i += 1) {
        const k = i / 12;
        const start = w.age * (13 - 4 * k) + i * 2.1;
        g.globalAlpha = strong * (0.5 + 0.4 * wave(i, 5));
        g.beginPath();
        g.ellipse(wide / 2 + w.x + 4 * wave(w.age, 8, i * 0.5), y - 84 * k * Math.min(1, p * 3), 17 + 21 * k, 4.5 + 4 * k, 0, start, start + 2.6);
        [['#7FA9CC', 3.4], ['#FFF', 1.4]].forEach(([color, w2]) => { g.strokeStyle = color; g.lineWidth = w2 + 2.6 * (1 - k); g.stroke(); });
      }
    });
    showBits(S, g, true);
    const rush = Math.min(1, Math.max(0, (S.camSpeed - 90) / 120));
    if (rush && !S.orbit) {
      g.strokeStyle = '#FFF';
      for (let i = 0; i < 12; i += 1) {
        const x = wide * 1.3 - ((S.t * (520 + 40 * (i % 5)) + i * 137) % (wide * 1.6));
        g.globalAlpha = 0.45 * rush;
        g.lineWidth = 1 + (i % 3) * 0.6;
        g.beginPath();
        g.moveTo(x, 14 + (i * 53) % (SHOW_HIGH - 30));
        g.lineTo(x + 46 + 9 * (i % 4), 14 + (i * 53) % (SHOW_HIGH - 30));
        g.stroke();
      }
    }
    g.globalAlpha = 1;
    showWords(S, g);
  }

  /* The team's name drops in letter by letter, then the call lands all at once */
  function showWords(S, g) {
    const { wide } = S;
    if (S.note) {
      const p = glide((S.t - S.note) / 0.4) * (1 - glide((S.t - S.noteOff) / 0.4));
      g.globalAlpha = p;
      g.font = "700 11px 'Plus Jakarta Sans', sans-serif";
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.direction = document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr';
      const words = t('teamLucky');
      const half = Math.min(wide / 2 - 8, g.measureText(words).width / 2 + 12);
      g.fillStyle = 'rgba(31, 29, 26, 0.78)';
      g.beginPath();
      g.roundRect(wide / 2 - half, SHOW_HIGH - 21, half * 2, 17, 8.5);
      g.fill();
      g.fillStyle = '#FFF';
      g.fillText(words, wide / 2, SHOW_HIGH - 12, wide - 34);
    }
    if (!S.title) { g.globalAlpha = 1; return; }
    const off = 1 - glide((S.t - S.titleOff) / 0.35);
    const age = S.t - S.title;
    const letters = [...'AVENGERS'];
    const size = 39;
    g.direction = 'ltr';
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    g.lineJoin = 'round';
    g.font = `700 ${size}px 'Fraunces', Georgia, serif`;
    const widths = letters.map(l => g.measureText(l).width + 2.5);
    let x = wide / 2 - widths.reduce((sum, w) => sum + w, 0) / 2;
    const paint = (text, line) => {
      g.strokeStyle = '#1F1D1A';
      g.lineWidth = line;
      g.strokeText(text, 0, 0);
      const gold = g.createLinearGradient(0, -size * 0.75, 0, 0);
      gold.addColorStop(0, '#FFF3B8');
      gold.addColorStop(0.5, '#FFC83D');
      gold.addColorStop(1, '#F08A1D');
      g.fillStyle = gold;
      g.fillText(text, 0, 0);
    };
    letters.forEach((letter, i) => {
      const p = Math.min(1, Math.max(0, (age - i * 0.05) / 0.2));
      const w = widths[i];
      if (p) {
        g.save();
        g.globalAlpha = Math.min(1, p * 2) * off;
        g.translate(x + w / 2, 49 - 3 * bump(S.t - S.call - i * 0.03, 0, 0.3) * (S.call ? 1 : 0));
        const big = 1 + 1.3 * (1 - p) ** 2 - 0.1 * bump(age - i * 0.05, 0.2, 0.4);
        g.scale(big, big);
        paint(letter, 7);
        g.restore();
      }
      x += w;
    });
    if (S.call) {
      const p = Math.min(1, (S.t - S.call) / 0.16);
      g.save();
      g.globalAlpha = p * off;
      g.translate(wide / 2, 73);
      const big = 0.52 * (1 + 1.6 * (1 - p) ** 2);
      g.scale(big, big);
      paint('ASSEMBLE!', 9);
      g.restore();
    }
    g.globalAlpha = 1;
  }

  /* ---------- What happens when ---------- */
  function showScript(S) {
    const { plan, cast, rand, wide } = S;
    const at = (time, what) => S.todo.push({ time, what });
    const edge = wide / 2 + 50;
    const lead = cast[0];
    const others = cast.slice(1);
    const outward = a => (a === lead ? 1 : a.up || a.hoverUp ? -a.side : a.side); // those that hover look inward, so no beak hides behind a neighbour
    /* For the turn of the camera everyone gathers in a ring, back to back */
    const ring = plan.moment === 'orbit';
    const goal = a => {
      if (!ring) return a.home;
      const i = cast.indexOf(a);
      const steps = cast.length > 7 ? [160, 36, 118, 80] : [162, 34, 101]; // near its place in the line-up, so paths don't cross
      a.angle = Math.PI / 2 + (i % 2 ? 1 : -1) * (i ? steps[Math.ceil(i / 2) - 1] : 0) * Math.PI / 180;
      a.ring = cast.length > 7 ? 150 : 112;
      return [a.ring * Math.cos(a.angle), 0.5 + 0.5 * Math.sin(a.angle)];
    };
    const goals = new Map(cast.map(a => [a, goal(a)]));
    const faces = a => (!ring ? outward(a) : a === lead ? 1 : goals.get(a)[1] < 0.2 ? -a.side : a.side);
    const hover = a => (ring ? 0 : a.up);
    const land = [];
    let time = 0.75;

    if (plan.gather === 'call') {
      const start = [-edge, 0.95];
      const spot = goals.get(lead);
      at(0.55, () => {
        Object.assign(lead, { x: start[0], z: start[1], seen: 1, seenWant: 1 });
        showBounds(lead, [spot[0] - 14, spot[1]], start, { each: 0.4, high: 30 });
        lead.moves.push(showWait(0.3));
        lead.moves.push(showLeap(spot, { high: 46, time: 0.52, crouch: 0.24, hard: 1, facing: faces(lead) }));
      });
      time = 0.55 + Math.max(1, Math.min(4, Math.round((edge - 14) / 74))) * 0.45 + 0.62;
      at(time, () => { S.flare = S.t; S.zoomWant = 1.1; });
      time += 0.75;
      at(time, () => { S.shake = Math.max(S.shake, 0.35); S.light = 1; });
      time += 0.1;
      let n = 0;
      [...others].sort((a, b) => b.fly - a.fly || Math.abs(goals.get(a)[0]) - Math.abs(goals.get(b)[0])).forEach((a, i) => { // the outer places last, so nobody jumps over anybody
        const to = goals.get(a);
        const side = Math.sign(to[0]) || (i % 2 ? 1 : -1);
        at(time + n, () => {
          if (a.fly) {
            Object.assign(a, { x: side * edge, y: 150, z: to[1], seen: 1, seenWant: 1 });
            a.moves.push(showSwoop(to, { up: hover(a), facing: faces(a) }));
          } else {
            const from = [side * edge, to[1]];
            Object.assign(a, { x: from[0], z: from[1], seen: 1, seenWant: 1 });
            showBounds(a, to, from, { facing: faces(a) });
          }
        });
        const way = Math.abs(side * edge - to[0]);
        land.push(time + n + (a.fly ? 1.1 : Math.max(1.1, 0.2 + 0.42 * Math.min(4, Math.round(way / 74)))));
        n += 1.8 / others.length;
      });
    } else if (plan.gather === 'comets') {
      at(0.3, () => { S.darkWant = 1; });
      [...others].sort((a, b) => (goals.get(a)[1] - goals.get(b)[1])).forEach((a, i) => {
        const when = 0.8 + i * 1.62 / others.length + 0.06 * rand();
        at(when, () => {
          a.moves.push(showFall(goals.get(a), { facing: faces(a) }));
          if (hover(a)) a.moves.push(showLift(a.up));
        });
        land.push(when + 1.2);
      });
      at(2.85, () => lead.moves.push(showFall(goals.get(lead), { big: 1, facing: faces(lead) })));
      at(3.3, () => { S.darkWant = 0; S.light = 1; });
      land.push(4.3);
      if (ring) cast.forEach(a => { a.up = 0; });
    } else if (plan.gather === 'charge') {
      /* They run through the snow with the camera beside them, then brake into their places */
      const order = [...cast].sort((a, b) => goals.get(b)[0] - goals.get(a)[0] || b.z - a.z); // whoever stands on the right runs in front
      const gap = Math.min(64, (wide - 112) / (cast.length - 1));
      at(0, () => { S.camWant = 215; S.camSpeed = 215; });
      cast.forEach(a => {
        const slot = order.indexOf(a);
        const from = [-edge - 40 - 34 * slot, a.who.aims && slot ? 0 : [1, 0.05, 0.6][slot % 3]]; // a sword or a hose passes behind whoever runs ahead
        const to = [gap * ((cast.length - 1) / 2 - slot) - 14, from[1]];
        const pace = 0.4 + 0.07 * rand();
        at(0.35, () => {
          Object.assign(a, { x: from[0], z: from[1], seen: 1, seenWant: 1, runPace: pace, runAt: rand(), runFrom: from, runTo: to, facing: 1 });
          a.moves.push(showRun(2.7 + 0.05 * slot), showBrake(0.62));
          a.moves.push(showWait(0.05 + 0.05 * slot), showLeap(goals.get(a), { high: a.up ? 16 : 24, time: 0.42, crouch: 0.1, hard: 1, up: hover(a), facing: faces(a), keep: true }));
        });
      });
      at(3.2, () => { S.camWant = 0; });
      at(3.75, () => { S.light = 1; S.shake = Math.max(S.shake, 0.3); });
      land.push(4.75 + 0.1 * (cast.length - 7));
    } else {
      [...others, lead].forEach((a, i) => {
        const when = a === lead ? 2.7 : 0.7 + i * 1.8 / others.length;
        at(when, () => a.moves.push(showWhirlIn(goals.get(a), { facing: faces(a) })));
        land.push(when + 1.2);
      });
      if (ring) cast.forEach(a => { a.up = 0; });
      at(3.4, () => { S.light = 1; });
    }
    time = Math.max(...land) + (ring ? 0 : 0.25);

    const lineUp = (when, high = 46) => cast.forEach(a => {
      const up = a.hoverUp;
      const outside = cast.length - 1 - cast.indexOf(a);
      at(when + 0.05 * outside, () => a.moves.push(showLeap(a.home, { high: up ? high * 0.5 : high, time: 0.5, crouch: 0.16, hard: a === lead, up, facing: outward(a) })));
    });

    if (plan.moment === 'orbit') {
      const long = 3.1;
      at(time, () => { S.orbit = { from: S.t, long }; S.zoomWant = 1.16; cast.forEach(a => { a.want.stand = 1; }); });
      at(time + long, () => { S.orbit = null; S.zoomWant = 1.08; });
      time += long + 0.05;
      lineUp(time);
      time += 0.85 + 0.05 * cast.length;
    } else if (plan.moment === 'turtle') {
      /* Everyone looks round: someone is late. The turtle slides in inside its shell, pops out, and lifts the leader. */
      const turtle = S.turtle;
      at(time - 0.2, () => cast.forEach(a => { a.facing = -1; }));
      at(time + 0.15, () => {
        Object.assign(turtle, { x: -edge - 40, seen: 1, seenWant: 1, facing: 1 });
        turtle.state.tuck = 1;
        turtle.moves.push(showSlide(0));
      });
      at(time + 0.98, () => lead.moves.push(showLeap([0, 1.1], { high: 62, time: 0.72, crouch: 0.12, up: 41, facing: 1 })));
      at(time + 1.1, () => others.forEach(a => { a.facing = a.home[0] > 0 ? -1 : 1; }));
      at(time + 1.95, () => {
        lead.want.air = 0;
        lead.on = turtle;
        lead.state.speed.squash = 20;
        S.shake = 0.3;
      });
      at(time + 2.05, () => others.forEach((a, i) => { a.moves.push(showWait(i * 0.04), showLeap(a.home, { high: 26, time: 0.4, up: a.hoverUp, facing: outward(a) })); }));
      time += 2.85;
    } else if (plan.moment === 'wave') {
      /* A wave runs through the team and back */
      const sorted = [...cast].sort((a, b) => a.home[0] - b.home[0]);
      sorted.forEach((a, i) => [i, cast.length * 2 - 1 - i].forEach(n => {
        at(time + n * 0.13, () => a.moves.push(showLeap(a.home, { high: a.hoverUp ? 14 : 34, time: 0.42, crouch: 0.1, up: a.hoverUp, facing: outward(a) })));
      }));
      time += cast.length * 2 * 0.13 + 0.45;
    } else {
      /* They put their heads together, then burst apart into their places */
      cast.forEach((a, i) => {
        const close = [a === lead ? 0 : a.home[0] * (i < 3 ? 0.9 : 0.85), a.home[1]];
        at(time + 0.03 * i, () => {
          const look = a.who.aims ? a.side : -a.side; // nobody points a blade at a friend
          a.facing = look;
          a.moves.push(showLeap(close, { keep: true, high: 18, time: 0.36, crouch: 0.08, up: a.hoverUp ? a.hoverUp + 12 : 0, facing: look }));
        });
        [0.75, 1.1, 1.45].forEach(by => at(time + by, () => { a.want.squash = 0.7; }));
        [0.92, 1.27, 1.62].forEach(by => at(time + by, () => { a.want.squash = 0; }));
      });
      at(time + 0.6, () => { S.zoomWant = 1.24; });
      at(time + 1.66, () => { S.zoomWant = 1.06; S.shake = 0.7; S.rings.push({ x: 0, z: 0.5, age: 0, size: 190, color: '#FFE08A' }); });
      lineUp(time + 1.6, 50);
      time += 2.4 + 0.05 * cast.length;
    }

    /* The call: the name, a leap together, and everyone's trick at once */
    at(time, () => { S.title = S.t; S.zoomWant = 1; });
    at(time + 0.38, () => cast.forEach(a => {
      if (a.on) { a.moves.push(showHop(0.5, 20)); return; }
      a.moves.push(showLeap(a.home, { high: a.hoverUp ? 9 : 38, time: 0.5, crouch: 0.2, hard: 1, up: a.hoverUp, facing: outward(a) }));
    }));
    at(time + 1.08, () => {
      Object.assign(S, { call: S.t, shake: 1, zoomWant: 1.03, light: 1 });
      S.rings.push({ x: 0, z: 0.7, age: 0, size: 210, color: '#FFF' });
      showConfetti(70);
    });
    /* After a short hold the tricks run through the team, from the leader outward, each once */
    at(time + 1.45, () => { S.zoomWant = 1; }); // the camera steps back, so the tricks at both ends fit
    cast.forEach((a, i) => {
      const from = time + 1.5 + 0.16 * Math.ceil(i / 2);
      at(from, () => {
        a.state.room = Math.max(26, Math.min(60, (wide / 2 - Math.abs(a.x)) * 100 / SHOW_SIZE - 20));
        a.want.act = 1;
      });
      at(from + (a.who.trickFor || 2.4) - 0.1, () => { a.want.act = 0; });
    });
    at(time + 1.5, () => { S.note = S.t; });
    time += Math.max(5, 2.2 + Math.max(...cast.map(a => a.who.trickFor || 2.4)));
    at(time, () => {
      cast.forEach(a => { a.want.act = 0; });
      Object.assign(S, { titleOff: S.t, noteOff: S.t, zoomWant: 1 });
    });
    time += 0.55;

    /* And away again */
    const away = [...others].sort((a, b) => Math.abs(b.home[0]) - Math.abs(a.home[0])).concat(lead);
    away.forEach((a, i) => {
      if (S.turtle && a === lead) return; // rides away on the turtle
      const when = time + i * 0.09 + (a === lead ? 0.2 : 0);
      at(when, () => {
        if (plan.leave === 'whirls') a.moves.push(showWhirlOut());
        else if (plan.leave === 'stars' || a.fly) a.moves.push(showLaunch());
        else {
          const side = a === lead ? 1 : a.side;
          a.facing = side;
          a.moves.push(showWait(0.14));
          showBounds(a, [side * (edge + 20), a.home[1]], [a.x, a.home[1]], { each: 0.3, high: 24 });
        }
      });
    });
    if (S.turtle) at(time + 0.6, () => S.turtle.moves.push(showSlideOff(lead)));
    time += Math.max(S.turtle ? 2.15 : plan.leave === 'run' ? 2 : 1.65, wide > 600 && plan.leave === 'run' ? 2.6 : 0);
    at(time, () => { S.ending = S.ending || S.t; });
    S.todo.sort((a, b) => a.time - b.time);
  }

  /* Runs beside the camera in long leaps */
  function showRun(length) {
    return (a, now) => {
      const p = Math.min(1, now / 1.5);
      const k = 1 - (1 - p) ** 2.4;
      a.x = mix(a.runFrom[0], a.runTo[0], k) + 5 * wave(now, 1.7, a.runAt * 6);
      const step = (now / a.runPace + a.runAt) % 1;
      const up = Math.max(0, (step - 0.16) / 0.84);
      a.want.stand = 1;
      if (a.fly) {
        a.y = 16 + 6 * wave(now, 3, a.runAt * 6);
        Object.assign(a.want, { air: 1, rise: 0.1 });
      } else {
        a.y = 4 * 21 * up * (1 - up);
        Object.assign(a.want, { air: 1, squash: up ? 0 : 0.5, rise: up ? 0.9 * (1 - 2 * up) : 0 });
        if (step < a.runStep) showPuff(a.x - 14, a.z, 3, 1.1);
        a.runStep = step;
      }
      return now >= length;
    };
  }
  /* Brakes: comes down, leans back and skids to a stop in a spray of snow */
  function showBrake(length) {
    let from = null;
    return (a, now) => {
      if (!from) from = { x: a.x, y: a.y };
      const p = Math.min(1, now / length);
      const flies = a.fly && a.up;
      a.y = mix(from.y, flies ? a.up : 0, glide(now / 0.14));
      a.x = from.x + 26 * (1 - (1 - p) ** 2);
      a.lean = -13 * glide(now / 0.12) * (1 - glide((p - 0.55) / 0.45));
      Object.assign(a.want, { air: a.fly && p < 0.7 ? 1 : flies ? 1 : 0, rise: 0, stand: 1, squash: a.fly ? 0 : 0.7 * (1 - p) });
      if (!a.fly && p < 0.7 && show.rand() < 0.8) showPuff(a.x + 16, a.z, 1, 1.3);
      if (p < 1) return false;
      a.lean = 0;
      return true;
    };
  }
  /* The turtle slides in on its shell, comes to rest and pops out */
  function showSlide(to) {
    let from = null;
    return (a, now) => {
      if (from === null) from = a.x;
      const slid = 1 - Math.min(1, now / 1);
      const s = a.state;
      a.x = mix(to, from, slid ** 2.2);
      const stopped = now - 0.9;
      s.rock = stopped < 0 ? 1.5 * Math.sin(now * 26) * slid : -5 * Math.sin(stopped * 15) * Math.exp(-stopped * 7);
      s.tuck = 1 - backOut(Math.min(1, Math.max(0, (now - 1.15) / 0.4)));
      if (slid > 0.15 && show.rand() < 0.5) showPuff(a.x - 30, a.z, 1, 1.2);
      if (now < 1.6) return false;
      Object.assign(s, { tuck: 0, rock: 0 });
      return true;
    };
  }
  /* Pulls back a little, then shoots away with its rider */
  function showSlideOff(rider) {
    let from = null;
    return (a, now) => {
      if (from === null) from = a.x;
      const s = a.state;
      s.tuck = glide(now / 0.28);
      const go = Math.max(0, now - 0.5);
      s.rock = 1.5 * Math.sin(now * 26) * Math.min(1, go * 3);
      a.x = from - 11 * glide((now - 0.15) / 0.35) + 420 * go * go;
      rider.lean = 5 * bump(now, 0.15, 0.55) - 11 * glide(go / 0.2);
      if (go && go < 0.9) showPuff(a.x - 40, a.z, 1, 1.4);
      return a.x > show.wide / 2 + 90;
    };
  }
  /* A small jump on the spot, for whoever stands on something */
  function showHop(time, high) {
    let from = null;
    return (a, now) => {
      if (from === null) from = a.y;
      a.want.squash = now < 0.2 ? 0.9 : 0;
      const p = Math.min(1, Math.max(0, (now - 0.2) / time));
      a.y = from + 4 * high * p * (1 - p);
      Object.assign(a.want, { air: p && p < 0.9 ? 1 : 0, rise: p && p < 0.82 ? 1 - 2 * p : 0 });
      if (p < 1) return false;
      a.y = from;
      Object.assign(a.want, { air: 0, rise: 0 });
      a.state.speed.squash = 24;
      return true;
    };
  }
  /* Shoots up into the sky */
  function showLaunch() {
    let from = null;
    return (a, now) => {
      if (from === null) from = { x: a.x, y: a.y };
      a.want.stand = 1;
      a.want.squash = now < 0.2 ? 1 : 0;
      const p = Math.max(0, now - 0.2) / 0.6;
      if (!p) return false;
      Object.assign(a.want, { air: 1, rise: 1 });
      if (!a.launched) { a.launched = true; showPuff(a.x, a.z, 8, 1.4); }
      a.x = from.x + a.side * 34 * p;
      a.y = from.y + 260 * p * (0.35 + 0.65 * p);
      if (p > 1.05) a.seenWant = 0;
      return p > 1.2;
    };
  }

  /* ---------- One frame ---------- */
  function showFrame(now) {
    const S = show;
    if (!S) return;
    const passed = (now - (S.last || now)) / 1000;
    S.last = now;
    /* On a slow phone the poses are redrawn in turns, while everyone keeps moving on every frame. If that is not
       enough, the scenery gets coarser. */
    S.slow += ((passed > 0.026 ? 1 : 0) - S.slow) * 0.06;
    if (S.slow > 0.8 && !S.plain) { S.plain = true; showSize(); }
    /* A late frame is made up for in small steps, so the show never drags */
    const steps = Math.max(1, Math.ceil(Math.min(0.3, passed) / 0.034));
    let on = true;
    for (let i = 1; on && i <= steps; i += 1) on = showStep(S, Math.max(0, Math.min(0.3, passed)) / steps, i === steps);
    if (on) S.frame = requestAnimationFrame(showFrame);
    else endShow();
  }

  function showStep(S, dt, draw = true) {
    S.t += dt;
    S.tick += 1;
    if (mascotsGone || calm.matches || !S.el.isConnected) S.ending = S.ending || S.t;
    while (S.todo.length && S.todo[0].time <= S.t) S.todo.shift().what();
    /* The stage opens and closes. Once it has been scrolled past it closes at once, and the page stays where it was. */
    if (S.ending && S.el.getBoundingClientRect().bottom < api.siteTop()) return false;
    const open = S.ending ? 1 - glide((S.t - S.ending) / 0.55) : glide(S.t / 0.55);
    if (S.open !== open) {
      S.open = open;
      S.el.style.height = `${num(S.high * open)}px`;
      S.el.style.marginBottom = `${num(12 * open)}px`;
      S.el.style.opacity = num(Math.min(1, open * 1.6));
      const header = document.querySelector('#turtle-walker > svg');
      if (S.turtle && header) header.style.opacity = num(1 - open); // there is only one turtle
    }
    if (S.ending && S.t - S.ending >= 0.55) return false;

    S.camSpeed += (S.camWant - S.camSpeed) * (1 - Math.exp(-dt * 6));
    S.cam += S.camSpeed * dt;
    S.dark += (S.darkWant - S.dark) * (1 - Math.exp(-dt * 5));
    S.zoom += (S.zoomWant - S.zoom) * (1 - Math.exp(-dt * 6));
    S.shake *= Math.exp(-dt * 6);
    if (S.orbit) {
      const p = Math.min(1, (S.t - S.orbit.from) / S.orbit.long);
      const turned = Math.PI * 2 * glide(p);
      S.turn += (turned - (S.orbit.turned || 0)) * 120; // the far mountains pass by, the ground hardly moves
      S.orbit.turned = turned;
    }
    S.cast.concat(S.turtle || []).forEach((a, i) => showActorStep(S, a, dt, draw && (S.slow < 0.4 || (S.tick + i) % 2 === 0)));
    S.bits = S.bits.filter(p => {
      p.age += dt;
      p.vy += p.g * dt;
      if (p.drag) { p.vx *= Math.exp(-dt * p.drag); p.vy = Math.min(p.vy, 62); }
      p.x += (p.vx - (p.flip ? 0 : S.camSpeed)) * dt;
      p.y += p.vy * dt;
      return p.age < p.life;
    });
    S.trails = S.trails.filter(w => { if (w.landed) w.age += dt; return w.age < 0.3; });
    S.rings = S.rings.filter(r => { r.age += dt; return r.age < 0.6; });
    S.whirls = S.whirls.filter(w => { w.age += dt; return w.age < w.length; });
    if (!draw) return true;
    showBackdrop(S);
    showForeground(S);
    const bang = S.shake * 5 * S.k;
    S.scene.style.transform = `translate(${num(bang * wave(S.t, 61))}px, ${num(bang * wave(S.t, 47, 1))}px) scale(${num((S.zoom + 0.03 * Math.min(1, S.shake * 3)) * 1000) / 1000})`;
    return true;
  }

  function showActorStep(S, a, dt, draw) {
    const { state: s, want } = a;
    if (a.moves.length) {
      a.since += dt;
      if (a.moves[0](a, a.since, dt)) { a.moves.shift(); a.since = 0; }
    } else a.since = 0;
    if (S.orbit && a.angle !== undefined) {
      const now = a.angle - (S.orbit.turned || 0);
      a.x = a.ring * Math.cos(now);
      a.z = 0.5 + 0.5 * Math.sin(now);
      /* Looks outward in front and at the sides. Behind the others it keeps looking the way it came, and at the end inward. */
      const side = Math.sign(Math.cos(now)) || 1;
      if (a.z > 0.2) a.facing = side;
      else if (S.t > S.orbit.from + S.orbit.long * 0.8) a.facing = -side;
    }
    if (a.spin) {
      a.turn = Math.cos(a.spinAt || 0);
    } else {
      a.turnSpeed += (196 * (a.facing - a.turn) - 28 * a.turnSpeed) * dt;
      a.turn += a.turnSpeed * dt;
    }
    a.seen += Math.sign(a.seenWant - a.seen) * Math.min(Math.abs(a.seenWant - a.seen), dt * 5);
    if (a.seen < 0.01) { a.el.style.visibility = 'hidden'; return; }
    easeMascot(a.who, s, want, dt, 0);
    if (draw) a.rig.pose(s);
    const bob = a.up && !a.moves.length && want.air ? 2.6 * wave(s.t, 3.2) : 0;
    if (a.on) a.x = a.on.x - 7 * Math.max(0, a.on.state.tuck || 0);
    const low = a.on ? 6 * Math.max(0, a.on.state.tuck || 0) : 0; // the shell sinks when the turtle pulls in its legs
    const depth = showDepth(a.z);
    const side = Math.min(1, Math.abs(a.turn));
    const x = (S.wide / 2 + a.x) * S.k - a.wide / 2;
    const y = (showGround(a.z) - a.y - bob + low) * S.k - a.high * (a.who.turtle ? 1 : 0.97);
    const style = a.el.style;
    style.visibility = 'visible';
    style.opacity = num(a.seen);
    style.zIndex = a.on ? 111 : Math.round(a.z * 100) + 1;
    style.transform = `translate(${num(x)}px, ${num(y)}px) rotate(${num(a.lean)}deg) scale(${num((a.turn < 0 ? -1 : 1) * (0.45 + 0.55 * side) * depth * 1000) / 1000}, ${num(depth * 1000) / 1000})`;
  }

  /* Takes the stage away and gives the visitor's mascot back to the page */
  function endShow() {
    const S = show;
    if (!S) return;
    show = null;
    cancelAnimationFrame(S.frame);
    window.removeEventListener('resize', showSize);
    const above = S.el.getBoundingClientRect().bottom < api.siteTop() ? S.el.offsetHeight + parseFloat(S.el.style.marginBottom || 0) : 0;
    const before = document.querySelector('.masthead').nextElementSibling === S.el ? S.el.nextElementSibling : null;
    const was = above && before ? before.getBoundingClientRect().top : 0;
    S.el.remove();
    if (was) window.scrollBy(0, before.getBoundingClientRect().top - was);
    const header = document.querySelector('#turtle-walker > svg');
    if (header) header.style.opacity = '';
    host.leaving = false;
    if (!host.el) return;
    host.el.getAnimations({ subtree: true }).forEach(m => m.cancel());
    host.el.classList.add('hidden');
    host.spot = null;
    if (!mascotsGone) petRoam(host);
    callPal(PAL_TIMES.again);
  }

  /* Decides once a day whether this visitor is lucky, and remembers when the show has been seen */
  function showLuck() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(SHOW_KEY)); } catch (e) {}
    if (saved && saved.day === today()) return saved.lucky;
    const lucky = Math.random() < SHOW_CHANCE;
    try { localStorage.setItem(SHOW_KEY, JSON.stringify({ day: today(), lucky })); } catch (e) {}
    return lucky;
  }

  /* Waits for a quiet moment at the top of the page in the first minute of a visit, so nothing moves under a finger. Five
     quick taps on the small line above the title call the team at any time. */
  function setupShow() {
    let quiet = Date.now();
    ['pointerdown', 'keydown', 'wheel', 'touchmove', 'scroll'].forEach(name => window.addEventListener(name, () => { quiet = Date.now(); }, { passive: true }));
    const started = Date.now();
    const timer = setInterval(() => {
      if (Date.now() - started > 60000) { clearInterval(timer); return; }
      if (Date.now() - quiet < (SHOW_ASKED ? 600 : 3000) || !host.el || host.bubble || petHidden() || !showInView() || /^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)) return;
      if (!document.getElementById('guests-menu').classList.contains('hidden')) return;
      if (mascotsGone || calm.matches || !(SHOW_ASKED || showLuck())) { clearInterval(timer); return; }
      if (!startShow()) return;
      clearInterval(timer);
      if (SHOW_ASKED) return;
      try { localStorage.setItem(SHOW_KEY, JSON.stringify({ day: today(), lucky: false })); } catch (e) {}
    }, 500);
    let taps = [];
    document.querySelector('.masthead .eyebrow').addEventListener('click', () => {
      taps = taps.filter(at => Date.now() - at < 2500).concat(Date.now());
      if (taps.length < 5) return;
      taps = [];
      startShow();
    });
  }
  /* The guide's own address with ?assemble at the end always brings the team, to show it to someone */
  const SHOW_ASKED = new URLSearchParams(window.location.search).has('assemble');
  function showInView() {
    const under = document.querySelector('.masthead').getBoundingClientRect().bottom;
    return under > api.siteTop() + 60 && under < window.innerHeight - coveredStrip() - 160;
  }


  return { renderTurtle, renderMascot, fitTurtleSign, sendTurtleAway, turtleGone, setupGuests, setupMascot };
};
