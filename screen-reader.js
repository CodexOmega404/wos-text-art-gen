/* Reads Whiteout Survival screenshots for the SvS Points Planner. Runs in the player's browser; nothing is sent anywhere.
   It knows two screens: the Backpack (Fire Crystals and shards) and its Resource & Speedup Summary (both tabs).
   Rows and items are found by their colours and icons and numbers by their digit shapes, so the words on screen don't matter.
   Whatever is not clearly readable comes back without a value. How it works and its limits: docs/SCREEN_READER.md.
   A picture is { data, width, height } with four bytes a pixel, as canvas getImageData gives it. */
(function (root) {
  'use strict';
  const GW = 14; const GH = 20; // digit shapes are compared on a grid this size
  const UW = 40; const UH = 16; // unit words, such as "day(s)"
  const ICON = 20; // icons
  const ROWS = [[186, 205, 233], [200, 215, 237]]; // the two row colours of the Summary
  const ORANGE = [245, 156, 96]; // frame of the Fire Crystal items
  const MIN_LIST = 330; // the Summary's list in pixels; smaller text can't be told apart safely
  const KINDS = { meat: 'res', wood: 'res', coal: 'res', iron: 'res', steel: 'res', general: 'time', train: 'time', build: 'time', research: 'time', learn: 'time', fc: 'count', rfc: 'count', fcs: 'count' };

  const near = (d, i, c, tol) => Math.abs(d[i] - c[0]) <= tol && Math.abs(d[i + 1] - c[1]) <= tol && Math.abs(d[i + 2] - c[2]) <= tol;

  /* Connected groups of marked points, with their boxes */
  function groups(mask, w, h, min) {
    const label = new Int32Array(w * h);
    const stack = new Int32Array(w * h);
    const list = [];
    for (let s = 0; s < mask.length; s += 1) {
      if (!mask[s] || label[s]) continue;
      const g = { id: list.length + 1, x0: w, y0: h, x1: 0, y1: 0, n: 0 };
      let top = 0;
      stack[top++] = s;
      label[s] = g.id;
      while (top) {
        const p = stack[--top];
        const x = p % w;
        const y = (p - x) / w;
        g.n += 1;
        if (x < g.x0) g.x0 = x;
        if (x > g.x1) g.x1 = x;
        if (y < g.y0) g.y0 = y;
        if (y > g.y1) g.y1 = y;
        for (let yy = Math.max(0, y - 1); yy <= Math.min(h - 1, y + 1); yy += 1) {
          for (let xx = Math.max(0, x - 1); xx <= Math.min(w - 1, x + 1); xx += 1) {
            const q = yy * w + xx;
            if (mask[q] && !label[q]) { label[q] = g.id; stack[top++] = q; }
          }
        }
      }
      list.push(g);
    }
    return { label, list: list.filter(g => g.n >= min) };
  }

  /* A part of the picture as brightness from 0 to 1 through `ink`, enlarged by `scale` */
  function inkMap(img, box, scale, ink) {
    const w = Math.max(1, Math.round(box.w * scale));
    const h = Math.max(1, Math.round(box.h * scale));
    const map = new Float32Array(w * h);
    const at = (x, y) => ink((Math.min(img.height - 1, Math.max(0, y)) * img.width + Math.min(img.width - 1, Math.max(0, x))) * 4);
    for (let y = 0; y < h; y += 1) {
      const sy = box.y + (y + 0.5) / scale - 0.5;
      const y0 = Math.floor(sy);
      const fy = sy - y0;
      for (let x = 0; x < w; x += 1) {
        const sx = box.x + (x + 0.5) / scale - 0.5;
        const x0 = Math.floor(sx);
        const fx = sx - x0;
        map[y * w + x] = (at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx) * (1 - fy) + (at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx) * fy;
      }
    }
    return { map, w, h };
  }

  /* The average of a box of the map on a gw x gh grid, ready to compare: mean 0, length 1. `keep` limits it to some groups. */
  function shape(ink, box, gw, gh, keep) {
    const out = new Float32Array(gw * gh);
    const bw = box.x1 - box.x0 + 1;
    const bh = box.y1 - box.y0 + 1;
    const S = 3;
    for (let gy = 0; gy < gh; gy += 1) {
      for (let gx = 0; gx < gw; gx += 1) {
        let sum = 0;
        for (let k = 0; k < S * S; k += 1) {
          const x = box.x0 + Math.min(bw - 1, Math.floor((gx + (k % S + 0.5) / S) / gw * bw));
          const y = box.y0 + Math.min(bh - 1, Math.floor((gy + (Math.floor(k / S) + 0.5) / S) / gh * bh));
          const p = y * ink.w + x;
          if (!keep || !ink.label[p] || keep.has(ink.label[p])) sum += ink.map[p];
        }
        out[gy * gw + gx] = sum / (S * S);
      }
    }
    return unit(out);
  }
  function unit(v) {
    let mean = 0;
    v.forEach(x => { mean += x; });
    mean /= v.length;
    let len = 0;
    v.forEach((x, i) => { v[i] = x - mean; len += v[i] * v[i]; });
    len = Math.sqrt(len) || 1;
    v.forEach((x, i) => { v[i] = x / len; });
    return v;
  }
  const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);

  /* Groups of ink from left to right. Parts above each other, like the dot of an i, count as one unless `apart`. */
  function letters(ink, min, apart, cut = 0.5) {
    const mask = new Uint8Array(ink.map.length);
    ink.map.forEach((v, i) => { mask[i] = v > cut ? 1 : 0; });
    const { label, list } = groups(mask, ink.w, ink.h, min);
    ink.label = label;
    const out = [];
    list.sort((a, b) => a.x0 - b.x0).forEach(g => {
      const last = out[out.length - 1];
      const over = last ? Math.min(last.x1, g.x1) - Math.max(last.x0, g.x0) + 1 : 0;
      if (!apart && last && over > 0.6 * Math.min(last.x1 - last.x0 + 1, g.x1 - g.x0 + 1)) {
        last.x1 = Math.max(last.x1, g.x1);
        last.y0 = Math.min(last.y0, g.y0);
        last.y1 = Math.max(last.y1, g.y1);
        last.ids.add(g.id);
      } else out.push({ x0: g.x0, x1: g.x1, y0: g.y0, y1: g.y1, ids: new Set([g.id]) });
    });
    return out;
  }

  /* Which character a group is: { c, score, second } */
  function character(ink, g, set) {
    const mine = shape(ink, g, GW, GH, g.ids);
    const ratio = (g.x1 - g.x0 + 1) / (g.y1 - g.y0 + 1);
    let best = { c: '', score: -1 };
    let second = -1;
    set.forEach(t => {
      const score = dot(mine, t.v) - 0.35 * Math.abs(Math.log(ratio / t.r));
      if (score > best.score) {
        if (t.c !== best.c) second = best.score;
        best = { c: t.c, score };
      } else if (t.c !== best.c && score > second) second = score;
    });
    return { ...best, second };
  }
  const SURE = 0.84; // likeness a digit needs
  const LEAD = 0.035; // and by how much it has to beat every other character
  const sure = r => r.score >= SURE && r.score - r.second >= LEAD;

  /* One character, or two that touch. Null when it isn't clear. */
  function charactersOf(ink, g, set) {
    const whole = character(ink, g, set);
    if (sure(whole)) return [whole];
    const w = g.x1 - g.x0 + 1;
    const h = g.y1 - g.y0 + 1;
    if (w < 0.8 * h) return null;
    let best = null;
    for (let x = g.x0 + Math.round(0.25 * h); x < g.x1 - 0.25 * h; x += 1) {
      const pair = [{ ...g, x1: x }, { ...g, x0: x + 1 }].map(part => character(ink, part, set));
      const score = Math.min(pair[0].score, pair[1].score);
      if (pair.every(sure) && (!best || score > best.score)) best = { pair, score };
    }
    return best && best.pair;
  }

  /* "2.30B", "950" or "12,345" from the groups of one number. Null when anything is in doubt. */
  function number(ink, list, set) {
    if (!list.length) return null;
    const tall = Math.max(...list.map(g => g.y1 - g.y0 + 1));
    let text = '';
    let score = 1;
    for (const g of list) {
      const h = g.y1 - g.y0 + 1;
      if (h < 0.5 * tall) {
        const line = list.find(o => o.y1 - o.y0 + 1 >= 0.8 * tall);
        if (g.y0 < line.y0 + 0.6 * tall) return null; // a mark, but not at the foot of the line
        text += '.';
        continue;
      }
      const parts = h < 0.85 * tall ? null : charactersOf(ink, g, set);
      if (!parts || parts.some(r => !/[0-9KMB]/.test(r.c))) return null;
      parts.forEach(r => { score = Math.min(score, r.score); text += r.c; });
    }
    return { text, score };
  }

  /* The value of a number's text, or null when it isn't written the way the game does: always two decimals before K, M or B */
  function valueOf(text) {
    const m = text.match(/^(\d{1,4})\.(\d\d)([KMB])$/);
    if (m) return { n: `${m[1]}.${m[2]}`, unit: m[3], total: +`${m[1]}.${m[2]}` * { K: 1e3, M: 1e6, B: 1e9 }[m[3]] };
    if (/^(0|[1-9]\d{0,2}(\.\d{3})*)$/.test(text)) return { n: text.replace(/\./g, ''), unit: '', total: +text.replace(/\./g, '') };
    return null;
  }

  function icon(img, box) {
    const v = new Float32Array(ICON * ICON * 3);
    for (let y = 0; y < ICON; y += 1) {
      for (let x = 0; x < ICON; x += 1) {
        for (let k = 0; k < 9; k += 1) {
          const px = Math.min(img.width - 1, Math.floor(box.x + (x + (k % 3 + 0.5) / 3) / ICON * box.w));
          const py = Math.min(img.height - 1, Math.floor(box.y + (y + (Math.floor(k / 3) + 0.5) / 3) / ICON * box.h));
          for (let c = 0; c < 3; c += 1) v[(y * ICON + x) * 3 + c] += img.data[(py * img.width + px) * 4 + c] / 9;
        }
      }
    }
    return v;
  }
  /* The most similar icon by average colour difference. Null when none is close or two are about as close. */
  function match(v, icons, limit) {
    const list = icons.map(t => {
      let sum = 0;
      let n = 0;
      for (let i = 0; i < v.length; i += 1) if (!t.skip || !t.skip(Math.floor(i / 3))) { sum += Math.abs(v[i] - t.v[i]); n += 1; }
      return { id: t.id, off: sum / n };
    }).sort((a, b) => a.off - b.off);
    return list[0].off <= limit && (!list[1] || list[0].off < 0.75 * list[1].off) ? list[0].id : null;
  }

  /* The list of the Summary: one large block in the two row colours, and its full rows */
  function findRows(img) {
    const step = Math.max(1, Math.floor(img.width / 500));
    const w = Math.floor(img.width / step);
    const h = Math.floor(img.height / step);
    const mask = new Uint8Array(w * h);
    for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
      const i = (y * step * img.width + x * step) * 4;
      if (near(img.data, i, ROWS[0], 11) || near(img.data, i, ROWS[1], 11)) mask[y * w + x] = 1;
    }
    const big = groups(mask, w, h, 400).list.sort((a, b) => b.n - a.n)[0];
    if (!big) return [];
    const x0 = big.x0 * step;
    const lw = (big.x1 - big.x0 + 1) * step;
    if (lw < MIN_LIST || (big.y1 - big.y0 + 1) * step < 0.13 * lw) return [];
    /* Down the free strip between the icons and the names */
    const x = Math.round(x0 + 0.134 * lw);
    const rows = [];
    let run = null;
    for (let y = big.y0 * step; y <= Math.min(img.height - 1, (big.y1 + 1) * step); y += 1) {
      /* The average of a few points, because compressed pictures have noise */
      const p = [0, 0, 0];
      for (let k = -2; k <= 2; k += 1) for (let q = 0; q < 3; q += 1) p[q] += img.data[(y * img.width + x + Math.round(k * 0.0025 * lw)) * 4 + q] / 5;
      const off = ROWS.map(c => Math.abs(p[0] - c[0]) + Math.abs(p[1] - c[1]) + Math.abs(p[2] - c[2]));
      const c = Math.min(...off) > 30 ? -1 : off[0] < off[1] ? 0 : 1;
      const back = rows.length > 1 && run.c !== c && run.y1 - run.y0 + 1 < 0.02 * lw && rows[rows.length - 2].c === c;
      if (back) { rows.pop(); run = rows[rows.length - 1]; run.y1 = y; } // a speck inside a row
      else if (!run || run.c !== c) { run = { c, y0: y, y1: y }; rows.push(run); } else run.y1 = y;
    }
    return rows.filter(r => r.c >= 0 && Math.abs((r.y1 - r.y0 + 1) / lw - 0.143) < 0.016).map(r => ({ x: x0, y: r.y0, w: lw, h: r.y1 - r.y0 + 1, c: r.c }));
  }

  /* Text of a row between two shares of its width, as ink on the row colour */
  function rowInk(img, row, from, to) {
    const box = { x: Math.round(row.x + from * row.w), y: Math.round(row.y + 0.12 * row.h), w: Math.round((to - from) * row.w), h: Math.round(0.76 * row.h) };
    const paper = ROWS[row.c];
    const d = img.data;
    const ink = inkMap(img, box, 1200 / row.w, i => Math.min(1, Math.max(0, ((paper[0] - d[i]) + (paper[1] - d[i + 1]) + (paper[2] - d[i + 2])) / 305)));
    ink.box = box;
    return ink;
  }
  const iconBox = row => ({ x: row.x + 0.0175 * row.w, y: row.y + (row.h - 0.1075 * row.w) / 2, w: 0.1075 * row.w, h: 0.1075 * row.w });

  /* "20 day(s)5 hr(s)30 min" as digits and the words between them */
  function timeParts(ink, set) {
    const list = letters(ink, 12);
    if (!list.length) return null;
    const H = list[0].y1 - list[0].y0 + 1; // the first character is a digit
    const parts = [];
    let score = 1;
    for (const g of list) {
      const flat = Math.abs(g.y1 - g.y0 + 1 - H) <= 0.13 * H && Math.abs(g.y1 - list[0].y1) <= 0.1 * H;
      const r = flat ? character(ink, g, set) : null;
      const digit = r && /\d/.test(r.c);
      /* A digit that is only almost certain must not pass as part of a word */
      if (digit && !sure(r) && r.score > 0.7) return null;
      const last = parts[parts.length - 1];
      if (digit && sure(r)) {
        score = Math.min(score, r.score);
        if (last && !last.word) last.digits += r.c;
        else parts.push({ digits: r.c, word: null });
      } else {
        if (!last) return null;
        if (!last.word) last.word = { x0: g.x0, x1: g.x1, y0: g.y0, y1: g.y1 };
        else { last.word.x1 = g.x1; last.word.y0 = Math.min(last.word.y0, g.y0); last.word.y1 = Math.max(last.word.y1, g.y1); }
      }
    }
    if (parts.length > 3 || parts.some(p => !p.word || p.digits.length > 5)) return null;
    parts.forEach(p => { p.v = shape(ink, p.word, UW, UH); p.r = (p.word.x1 - p.word.x0 + 1) / (p.word.y1 - p.word.y0 + 1); });
    return { parts, score };
  }

  /* Minutes from the parts. `words` holds the unit words of other rows and the English ones. A row with three parts is days,
     hours and minutes in any language; every word must still look like the same word somewhere else, or a digit may hide in it. */
  function minutesOf(parts, words) {
    const units = parts.map((p, i) => {
      const list = words.filter(t => t.row !== parts).map(t => ({ u: t.u, s: dot(p.v, t.v) - 0.8 * Math.abs(Math.log(p.r / t.r)) })).sort((a, b) => b.s - a.s);
      if (!list.length || list[0].s < 0.8) return '';
      const other = list.find(t => t.u !== list[0].u);
      if (other && list[0].s - other.s < 0.1) return '';
      return parts.length < 3 || list[0].u === 'dhm'[i] ? list[0].u : '';
    });
    if (units.some(u => !u) || units.some((u, i) => i && 'dhm'.indexOf(u) <= 'dhm'.indexOf(units[i - 1]))) return null;
    let total = 0;
    for (let i = 0; i < parts.length; i += 1) {
      const n = +parts[i].digits;
      if (parts[i].digits.length > 1 && parts[i].digits[0] === '0') return null;
      if (i && ((units[i] === 'h' && n > 23) || (units[i] === 'm' && n > 59))) return null;
      total += n * { d: 1440, h: 60, m: 1 }[units[i]];
    }
    return total;
  }

  const pad = (img, x0, y0, x1, y1) => {
    const x = Math.max(0, Math.floor(x0));
    const y = Math.max(0, Math.floor(y0));
    return { x, y, w: Math.min(img.width, Math.ceil(x1)) - x, h: Math.min(img.height, Math.ceil(y1)) - y };
  };

  function readSummary(img, ref) {
    const found = [];
    const times = [];
    findRows(img).forEach(row => {
      const id = match(icon(img, iconBox(row)), ref.rows, 16);
      if (!id || !KINDS[id]) { if (id) found.push({ id, known: false }); return; }
      const item = { id, known: true, crop: pad(img, row.x + (KINDS[id] === 'res' ? 0.68 : 0.57) * row.w, row.y + 0.2 * row.h, row.x + (KINDS[id] === 'res' ? 0.96 : 1) * row.w, row.y + 0.8 * row.h) };
      found.push(item);
      if (KINDS[id] === 'res') {
        const ink = rowInk(img, row, 0.655, 0.985);
        const list = letters(ink, 12);
        const text = number(ink, list, ref.panel);
        const value = text && valueOf(text.text);
        /* The total can't be lower than what the items alone hold */
        const itemInk = rowInk(img, row, 0.4, 0.655);
        const itemText = number(itemInk, letters(itemInk, 12), ref.panel);
        const items = itemText && valueOf(itemText.text);
        if (value && !(items && items.total > value.total * 1.01)) Object.assign(item, { value: value.n, unit: value.unit, score: text.score });
      } else {
        const time = timeParts(rowInk(img, row, 0.52, 0.99), ref.panel);
        if (time) times.push({ item, ...time });
      }
    });
    const taught = times.filter(t => t.parts.length === 3).flatMap(t => t.parts.map((p, i) => ({ row: t.parts, u: 'dhm'[i], v: p.v, r: p.r })));
    times.forEach(t => {
      const min = minutesOf(t.parts, taught.concat(ref.units));
      if (min !== null) Object.assign(t.item, { value: String(min), unit: 'm', score: t.score });
    });
    return found;
  }

  /* Square orange frames of the Backpack */
  function findCells(img) {
    const { width: W, height: H, data } = img;
    const mask = new Uint8Array(W * H);
    for (let i = 0; i < mask.length; i += 1) if (near(data, i * 4, ORANGE, 34)) mask[i] = 1;
    return groups(mask, W, H, 60).list.map(g => ({ x: g.x0, y: g.y0, w: g.x1 - g.x0 + 1, h: g.y1 - g.y0 + 1, n: g.n }))
      .filter(c => c.w >= 60 && c.w < 0.5 * Math.max(W, H) && Math.abs(c.w / c.h - 1) < 0.06 && c.n > 1.2 * c.w);
  }
  function cellInk(img, c) {
    const box = { x: Math.round(c.x + 0.03 * c.w), y: Math.round(c.y + 0.7 * c.h), w: Math.round(0.94 * c.w), h: Math.round(0.25 * c.h) };
    const d = img.data;
    /* The digits are the only near-white thing with a dark edge; everything bright behind them is redder */
    const ink = inkMap(img, box, 270 / c.w, i => Math.min(1, Math.max(0, (Math.min(d[i], d[i + 1], d[i + 2]) - 165 - Math.max(0, d[i] - d[i + 1] - 12)) / 65)));
    ink.box = box;
    return ink;
  }
  /* The number at the lower right of an item, read from the right until something else begins */
  function cellGroups(ink, cut) {
    const all = letters(ink, 10, true, cut);
    const tall = all.filter(g => { const h = (g.y1 - g.y0 + 1) / 270; return h > 0.1 && h < 0.17; });
    const last = tall[tall.length - 1];
    if (!last || last.x1 < 0.91 * ink.w) return []; // the number always ends at the edge, or its last digit was missed
    const H = last.y1 - last.y0 + 1;
    const out = [];
    let edge = ink.w;
    for (const g of all.slice().reverse()) {
      const digit = Math.abs(g.y1 - g.y0 + 1 - H) <= 0.15 * H && Math.abs(g.y1 - last.y1) <= 0.12 * H;
      const mark = g.y1 - g.y0 + 1 < 0.6 * H && g.y0 > last.y0 + 0.55 * H;
      if (g.x0 > last.x1) continue;
      if (edge - g.x1 > 0.55 * H && out.length) break;
      if (!digit && !mark) {
        if (g.y1 < last.y0 || g.y0 > last.y1) continue;
        return []; // something bright right beside the digits may hide another one
      }
      out.unshift(g);
      edge = g.x0;
    }
    /* Faint ink just left of the number may be a digit that broke up */
    let faint = 0;
    let seen = 0;
    for (let y = last.y0; y <= last.y1; y += 1) for (let x = Math.max(0, Math.round(edge - 0.8 * H)); x < edge - 0.12 * H; x += 1) { seen += 1; if (ink.map[y * ink.w + x] > 0.4) faint += 1; }
    return faint > 0.08 * seen ? [] : out;
  }
  function readBackpack(img, ref) {
    return findCells(img).flatMap(c => {
      const id = match(icon(img, c), ref.cells, 20);
      if (!id) return [];
      if (!KINDS[id]) return [{ id, known: false }];
      const item = { id, known: true, crop: pad(img, c.x, c.y, c.x + c.w, c.y + c.h) };
      const ink = cellInk(img, c);
      /* In small pictures neighbouring digits run into each other, and a higher cut parts them */
      let text = null;
      let value = null;
      [0.5, 0.7, 0.85].forEach(cut => {
        if (value) return;
        text = number(ink, cellGroups(ink, cut), ref.cell);
        value = text && valueOf(text.text);
      });
      if (value && !value.unit) Object.assign(item, { value: value.n, unit: '', score: text.score });
      return [item];
    });
  }

  /* Reference shapes from data/screen-reader.json */
  function prepare(json) {
    const bytes = s => (typeof atob === 'function' ? Uint8Array.from(atob(s), c => c.charCodeAt(0)) : Uint8Array.from(Buffer.from(s, 'base64')));
    const glyphs = list => list.map(([c, r, s]) => ({ c, r, v: unit(Float32Array.from(bytes(s))) }));
    /* The number covers the lower part of an item, so only the upper part counts */
    const skip = p => Math.floor(p / ICON) >= 0.68 * ICON;
    return {
      panel: glyphs(json.panel), cell: glyphs(json.cell),
      units: json.units.map(([u, r, s]) => ({ u, r, v: unit(Float32Array.from(bytes(s))) })),
      rows: json.rows.map(([id, s]) => ({ id, v: bytes(s) })),
      cells: json.cells.map(([id, s]) => ({ id, v: bytes(s), skip }))
    };
  }

  /* Everything found in one screenshot: [{ id, value, unit, score, crop }]. No value means it was seen but not clear.
     Unit: K, M or B, 'm' for minutes, '' for a plain count. */
  function read(img, ref) {
    const summary = readSummary(img, ref);
    const list = summary.length ? summary : readBackpack(img, ref);
    return { screen: list.length ? (summary.length ? 'summary' : 'backpack') : '', items: list.filter(i => i.known) };
  }

  const api = { read, prepare, build: { findRows, findCells, iconBox, icon, rowInk, cellInk, cellGroups, letters, shape, GW, GH, UW, UH } };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ScreenReader = api;
}(typeof self === 'undefined' ? this : self));
