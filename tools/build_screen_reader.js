/* Writes data/screen-reader.json, the digit shapes and icons that screen-reader.js compares with.
     node tools/build_screen_reader.js <folder>
   The folder holds screenshots and truth.json, and stays out of the repository because it shows a player's stock:
     { "file.png": { "rows": { "gems": ["12.34K", "56.78K"], "general": "20d5h30m", ... } }, "other.png": { "cells": { "fc": "2,345" }, "digits": { "0,2": "678" } } }
   "rows" run from top to bottom. "digits" are other items, named by row and column, for more digit samples.
   Only shapes and icons are kept, never the numbers. Needs the npm package sharp. */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { build: B } = require('../screen-reader.js');

const dir = process.argv[2];
const truth = JSON.parse(fs.readFileSync(path.join(dir, 'truth.json')));
const samples = { panel: {}, cell: {}, units: {} };
const out = { panel: [], cell: [], units: [], rows: [], cells: [] };
const b64 = v => Buffer.from(v).toString('base64');

function add(set, c, ink, g, gw, gh) {
  const v = B.shape(ink, g, gw, gh, g.ids);
  (samples[set][c] = samples[set][c] || []).push({ v, r: (g.x1 - g.x0 + 1) / (g.y1 - g.y0 + 1) });
}
function learn(set, ink, list, text, where) {
  if (list.length !== text.length) throw new Error(`${where}: ${list.length} shapes for "${text}"`);
  [...text].forEach((c, i) => { if (!/[.,]/.test(c)) add(set, c, ink, list[i], B.GW, B.GH); });
}

(async () => {
  for (const [file, want] of Object.entries(truth)) {
    const { data, info } = await sharp(path.join(dir, file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const img = { data, width: info.width, height: info.height };
    if (want.rows) {
      const rows = B.findRows(img);
      const ids = Object.keys(want.rows);
      if (rows.length !== ids.length) throw new Error(`${file}: ${rows.length} rows, expected ${ids.length}`);
      rows.forEach((row, i) => {
        const text = want.rows[ids[i]];
        out.rows.push([ids[i], b64(B.icon(img, B.iconBox(row)))]);
        if (Array.isArray(text)) {
          text.forEach((t, k) => {
            if (!t) return;
            const ink = B.rowInk(img, row, ...(k ? [0.655, 0.985] : [0.4, 0.655]));
            learn('panel', ink, B.letters(ink, 12), t, `${file} ${ids[i]}`);
          });
        } else {
          const ink = B.rowInk(img, row, 0.52, 0.99);
          const spelled = text.replace('d', 'day(s)').replace('h', 'hr(s)').replace(/m$/, 'min');
          const list = B.letters(ink, 12);
          learn('panel', ink, list, spelled, `${file} ${ids[i]}`);
          let at = 0;
          spelled.split(/(\d+)/).filter(Boolean).forEach(part => {
            const gs = list.slice(at, at += part.length);
            if (/\d/.test(part)) return;
            const word = { x0: gs[0].x0, x1: gs[gs.length - 1].x1, y0: Math.min(...gs.map(g => g.y0)), y1: Math.max(...gs.map(g => g.y1)) };
            add('units', part[0], ink, word, B.UW, B.UH);
          });
        }
      });
    }
    if (want.cells) {
      const cells = B.findCells(img).sort((a, b) => a.y - b.y || a.x - b.x);
      const base = cells[0];
      Object.entries(want.cells).forEach(([id, text], i) => {
        const c = cells[want.first + i];
        /* The lower part shows the player's number and is never compared, so it is blanked */
        out.cells.push([id, b64(B.icon(img, c).map((v, k) => (k >= 14 * 20 * 3 ? 0 : v)))]);
        const ink = B.cellInk(img, c);
        learn('cell', ink, B.cellGroups(ink), text, `${file} ${id}`);
      });
      Object.entries(want.digits || {}).forEach(([at, text]) => {
        const [r, c] = at.split(',').map(Number);
        const cell = { ...base, x: Math.round(want.grid.x + c * want.grid.dx), y: Math.round(want.grid.y + r * want.grid.dy) };
        const ink = B.cellInk(img, cell);
        const list = B.cellGroups(ink);
        /* Bright pictures behind the digits make some items unreadable */
        if (list.length === text.length) learn('cell', ink, list, text, `${file} ${at}`);
        else console.log(`left out: ${file} ${at}`);
      });
    }
  }
  ['panel', 'cell'].forEach(set => [...'0123456789'].forEach(c => { if (!samples[set][c]) throw new Error(`${set}: no sample of ${c}`); }));
  /* One average shape for each character */
  const average = (set, scale) => Object.entries(samples[set]).map(([c, list]) => {
    const mean = list[0].v.map((_, i) => list.reduce((sum, s) => sum + s.v[i], 0) / list.length);
    const low = Math.min(...mean);
    const high = Math.max(...mean);
    return [c, +(list.reduce((sum, s) => sum + s.r, 0) / list.length).toFixed(3), b64(mean.map(x => Math.round((x - low) / (high - low) * 255)))];
  });
  ['panel', 'cell', 'units'].forEach(set => { out[set] = average(set); });
  fs.writeFileSync(path.join(__dirname, '../data/screen-reader.json'), JSON.stringify(out));
  Object.entries(samples).forEach(([set, all]) => console.log(set, Object.entries(all).map(([c, l]) => `${c}:${l.length}`).join(' ')));
})();
