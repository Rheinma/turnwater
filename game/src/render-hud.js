// HUD: task ribbon, a minimap that matches the world, the one hero
// flood-or-drain forecast line, water gauge, and the ending catalogue.

import { WORLD, LANDMARKS, LAKE, MARSH, WATER_SCALES, ROADS } from './world-data.js';

const INK = '#2c3a34', PARCH = 'rgba(253,246,223,0.94)', EDGE = '#8a6a44';

function panel(ctx, x, y, w, h, r = 12) {
  ctx.fillStyle = 'rgba(44,58,52,0.25)';
  ctx.beginPath(); ctx.roundRect(x + 3, y + 5, w, h, r); ctx.fill();
  ctx.fillStyle = PARCH;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = EDGE; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.stroke();
}

function text(ctx, str, x, y, size, color = INK, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px Georgia, serif`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function drawTaskRibbon(ctx, task, step, total, minutesLeft) {
  panel(ctx, 22, 20, 610, 86);
  text(ctx, `TASK ${step}/${total}`, 44, 42, 19, '#3e7d8c');
  text(ctx, task, 44, 76, task.length > 36 ? 21.5 : 24);
  // Dawn clock: a sun sliding along a track, readable without numbers.
  const t = Math.max(0, Math.min(1, minutesLeft / 90));
  ctx.strokeStyle = '#c8b183'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(468, 62); ctx.lineTo(600, 62); ctx.stroke();
  ctx.fillStyle = '#ffb84d';
  ctx.beginPath(); ctx.arc(468 + t * 132, 62, 11, 0, 7); ctx.fill();
  text(ctx, `${Math.max(0, Math.ceil(minutesLeft))} MIN TO DAWN`, 600, 42, 14.5, '#7a5c2e', 'right');
}

// Minimap drawn from the same data as the world, so map and terrain agree.
export function drawMinimap(ctx, state, x = 948, y = 20, w = 310, h = 206) {
  panel(ctx, x, y, w, h);
  const px = (wx) => x + 14 + (wx / WORLD.w) * (w - 28);
  const py = (wy) => y + 30 + (wy / WORLD.h) * (h - 44);
  text(ctx, 'TURNWATER VALLEY', x + w / 2, y + 16, 16, '#3e7d8c', 'center');
  ctx.fillStyle = '#a9c46e';
  ctx.beginPath(); ctx.roundRect(x + 10, y + 28, w - 20, h - 38, 8); ctx.fill();
  ctx.fillStyle = '#6f9279';
  ctx.fillRect(x + 10, y + 28, w - 20, 22);
  const sc = WATER_SCALES[state.waterLevel];
  for (const [basin, k] of [[LAKE, sc.lake], [MARSH, sc.marsh]]) {
    ctx.fillStyle = '#3f8fb5';
    ctx.beginPath();
    ctx.ellipse(px(basin.x), py(basin.y), (basin.rx * k / WORLD.w) * (w - 28), (basin.ry * k / WORLD.h) * (h - 44), 0, 0, 7);
    ctx.fill();
  }
  ctx.strokeStyle = '#e6d2a2'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([rx, ry], i) => i ? ctx.lineTo(px(rx), py(ry)) : ctx.moveTo(px(rx), py(ry)));
    ctx.stroke();
  }
  if (state.route && state.route.length > 1) {
    ctx.strokeStyle = '#fdf6df'; ctx.lineWidth = 3.4; ctx.setLineDash([6, 5]);
    ctx.beginPath();
    state.route.forEach((p, i) => i ? ctx.lineTo(px(p[0]), py(p[1])) : ctx.moveTo(px(p[0]), py(p[1])));
    ctx.stroke(); ctx.setLineDash([]);
  }
  for (const lm of LANDMARKS) {
    ctx.fillStyle = state.visited.has(lm.id) ? '#ffb84d' : '#fdf6df';
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(px(lm.x), py(lm.y), lm.kind === 'wheel' ? 8 : 6, 0, 7); ctx.fill(); ctx.stroke();
  }
  // Bram red, Wren teal with a white ring: findable at any size.
  ctx.fillStyle = '#c4533a';
  ctx.beginPath(); ctx.arc(px(state.bram.x), py(state.bram.y), 7, 0, 7); ctx.fill();
  ctx.fillStyle = '#1f7a72'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(px(state.hero.x), py(state.hero.y), 7.5, 0, 7); ctx.fill(); ctx.stroke();
}

export function drawWaterGauge(ctx, waterLevel, x = 1216, y = 250) {
  panel(ctx, x - 26, y - 16, 58, 262, 12);
  text(ctx, 'WATER', x + 3, y - 2, 13, '#3e7d8c', 'center');
  // Full bar to empty bar: the level reads as shape alone.
  ctx.fillStyle = '#e3d5ae';
  ctx.beginPath(); ctx.roundRect(x - 13, y + 16, 32, 196, 8); ctx.fill();
  const frac = [0.16, 0.55, 1][waterLevel];
  const grad = ctx.createLinearGradient(0, y + 212, 0, y + 16);
  grad.addColorStop(0, '#2c6e96'); grad.addColorStop(1, '#7fc7d9');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(x - 13, y + 16 + 196 * (1 - frac), 32, 196 * frac, 8); ctx.fill();
  text(ctx, WATER_SCALES[waterLevel].label, x + 3, y + 228, 12.5, INK, 'center');
}

// One hero A/B line, priced by the route solver. Nothing else competes.
export function drawForecastPanel(ctx, forecast, bramMinutes) {
  panel(ctx, 190, 552, 900, 150);
  text(ctx, 'TURN THE WHEEL — EVERY ROAD IS A RIVER ASLEEP', 640, 578, 24, INK, 'center');
  text(ctx, '6 LANDMARKS · 3 WATER LEVELS · 2 CROSSINGS · 9 TASK STEPS', 640, 604, 16.5, '#3e7d8c', 'center');
  const f = forecast.flood, d = forecast.drain;
  ctx.fillStyle = '#dceef5';
  ctx.beginPath(); ctx.roundRect(214, 620, 412, 62, 10); ctx.fill();
  ctx.strokeStyle = '#3f8fb5'; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, `A  FLOOD · RAFT ${f.minutes ?? '—'} MIN`, 420, 642, 24, '#1d5a78', 'center');
  text(ctx, f.wet.length ? `under water: ${f.wet.join(' + ')}` : 'no village under water', 420, 668, 17, '#3a6a82', 'center', 400);
  ctx.fillStyle = '#f3e8c8';
  ctx.beginPath(); ctx.roundRect(654, 620, 412, 62, 10); ctx.fill();
  ctx.strokeStyle = '#b08a3e'; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, `B  DRAIN · WALK ${d.minutes ?? '—'} MIN`, 860, 642, 24, '#7a5c1e', 'center');
  text(ctx, 'every village stays dry', 860, 668, 17, '#8a6a44', 'center', 400);
  // Bram's intent as a deadline number, hero size, on his own colour.
  ctx.fillStyle = '#c4533a';
  ctx.beginPath(); ctx.roundRect(22, 448, 248, 84, 12); ctx.fill();
  text(ctx, 'BRAM REACHES', 146, 472, 19, '#ffe9dd', 'center');
  text(ctx, `THE WHEEL IN ${bramMinutes} MIN`, 146, 504, 23, '#fff', 'center');
}

export function drawScopeStrip(ctx) {
  panel(ctx, 22, 636, 640, 62);
  const items = [['6', 'LANDMARKS'], ['3', 'WATER LEVELS'], ['2', 'CROSSINGS'], ['9', 'TASK STEPS']];
  items.forEach(([n, label], i) => {
    const x = 58 + i * 158;
    text(ctx, n, x, 667, 40, '#1f7a72', 'center');
    text(ctx, label, x + 52, 667, 16.5, INK, 'left');
  });
}

export function drawControlsHint(ctx, line) {
  panel(ctx, 22, 636, 780, 62);
  text(ctx, line, 44, 667, 21);
}

export function drawDialogue(ctx, name, line) {
  panel(ctx, 290, 596, 700, 96);
  text(ctx, name, 322, 622, 20, '#3e7d8c');
  text(ctx, line, 322, 656, 23, INK, 'left', 400);
}

// Full map mode: narrowing made visible — dry landmarks lit, flooded
// ones dark under blue, the chosen route the only bright line.
export function drawFullMap(ctx, state, forecast) {
  ctx.fillStyle = 'rgba(29,43,51,0.72)'; ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 90, 46, 1100, 628, 18);
  text(ctx, 'TURNWATER VALLEY — THE MAP IS THE WORLD', 640, 86, 30, INK, 'center');
  const px = (wx) => 140 + (wx / WORLD.w) * 1000;
  const py = (wy) => 120 + (wy / WORLD.h) * 470;
  ctx.fillStyle = '#a9c46e';
  ctx.beginPath(); ctx.roundRect(130, 112, 1020, 486, 14); ctx.fill();
  ctx.fillStyle = '#6f9279'; ctx.fillRect(130, 112, 1020, 66);
  ctx.fillStyle = '#7d8b84';
  ctx.beginPath();
  for (let x = 0; x <= WORLD.w; x += 160) {
    const sx = px(x), sy = py(300 - 60 * Math.sin(x / 420));
    x === 0 ? ctx.moveTo(sx, sy) : ctx.lineTo(sx, sy);
  }
  ctx.lineTo(px(WORLD.w), 112); ctx.lineTo(px(0), 112); ctx.closePath(); ctx.fill();
  const sc = WATER_SCALES[state.waterLevel];
  for (const [basin, k] of [[LAKE, sc.lake], [MARSH, sc.marsh]]) {
    ctx.fillStyle = '#3f8fb5';
    ctx.beginPath();
    ctx.ellipse(px(basin.x), py(basin.y), (basin.rx * k / WORLD.w) * 1000, (basin.ry * k / WORLD.h) * 470, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = 'rgba(240,252,255,0.85)'; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.strokeStyle = '#e6d2a2'; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([rx, ry], i) => i ? ctx.lineTo(px(rx), py(ry)) : ctx.moveTo(px(rx), py(ry)));
    ctx.stroke();
  }
  if (state.route && state.route.length > 1) {
    ctx.strokeStyle = '#1f7a72'; ctx.lineWidth = 6; ctx.setLineDash([12, 9]);
    ctx.beginPath();
    state.route.forEach((p, i) => i ? ctx.lineTo(px(p[0]), py(p[1])) : ctx.moveTo(px(p[0]), py(p[1])));
    ctx.stroke(); ctx.setLineDash([]);
  }
  for (const lm of LANDMARKS) {
    const wet = state.wetIds.has(lm.id);
    ctx.fillStyle = wet ? '#2c6e96' : state.visited.has(lm.id) ? '#ffb84d' : '#fdf6df';
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(px(lm.x), py(lm.y), lm.kind === 'wheel' ? 17 : 13, 0, 7); ctx.fill(); ctx.stroke();
    text(ctx, lm.name.toUpperCase(), px(lm.x), py(lm.y) - 30, 18, wet ? '#1d5a78' : INK, 'center');
    if (wet) text(ctx, 'UNDER WATER', px(lm.x), py(lm.y) + 30, 15, '#1d5a78', 'center');
  }
  ctx.fillStyle = '#c4533a';
  ctx.beginPath(); ctx.arc(px(state.bram.x), py(state.bram.y), 12, 0, 7); ctx.fill();
  text(ctx, 'BRAM', px(state.bram.x), py(state.bram.y) - 26, 17, '#c4533a', 'center');
  ctx.fillStyle = '#1f7a72'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(px(state.hero.x), py(state.hero.y), 12, 0, 7); ctx.fill(); ctx.stroke();
  text(ctx, 'WREN', px(state.hero.x), py(state.hero.y) - 26, 17, '#1f7a72', 'center');
  const dry = LANDMARKS.filter((l) => !state.wetIds.has(l.id)).length;
  text(ctx, `WATER ${WATER_SCALES[state.waterLevel].label} · ${dry} OF 6 LANDMARKS DRY · RAFT ${forecast.flood.minutes ?? '—'} MIN / WALK ${forecast.drain.minutes ?? '—'} MIN`,
    640, 640, 23, INK, 'center');
}

// Ending catalogue: six pictured stamps, not a text ledger.
export function drawCatalogue(ctx, state) {
  panel(ctx, 150, 520, 980, 172, 16);
  text(ctx, 'THE SEEDHEART IS PLANTED — DAWN OVER TURNWATER', 640, 552, 27, INK, 'center');
  LANDMARKS.forEach((lm, i) => {
    const x = 238 + i * 162, y = 622, got = state.visited.has(lm.id);
    ctx.fillStyle = got ? '#ffe3a1' : '#e8e0c8';
    ctx.strokeStyle = got ? '#b08a3e' : '#b9ac8a'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(x, y, 46, 0, 7); ctx.fill(); ctx.stroke();
    ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.arc(x, y, 38, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    drawStampIcon(ctx, lm.kind, x, y, got ? '#7a5c1e' : '#a99a76');
    text(ctx, lm.name.split(' ').slice(-1)[0].toUpperCase(), x, y + 62, 15, INK, 'center');
  });
}

function drawStampIcon(ctx, kind, x, y, col) {
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  if (kind === 'wheel') {
    ctx.beginPath(); ctx.arc(x, y, 24, 0, 7); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI;
      ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * 24, y - Math.sin(a) * 24);
      ctx.lineTo(x + Math.cos(a) * 24, y + Math.sin(a) * 24); ctx.stroke();
    }
  } else if (kind === 'mill') {
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x + Math.cos(a) * 26, y - 6 + Math.sin(a) * 26); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(x - 12, y + 26); ctx.lineTo(x, y - 2); ctx.lineTo(x + 12, y + 26); ctx.closePath(); ctx.fill();
  } else if (kind === 'orchard') {
    ctx.beginPath(); ctx.arc(x, y - 10, 20, 0, 7); ctx.fill();
    ctx.fillRect(x - 3, y + 6, 6, 20);
  } else if (kind === 'market') {
    ctx.beginPath(); ctx.moveTo(x - 26, y - 2); ctx.lineTo(x, y - 26); ctx.lineTo(x + 26, y - 2); ctx.closePath(); ctx.fill();
    ctx.fillRect(x - 20, y + 2, 40, 18);
  } else if (kind === 'kiln') {
    ctx.beginPath(); ctx.moveTo(x - 20, y + 24); ctx.quadraticCurveTo(x + 24, y - 6, x + 8, y - 26);
    ctx.lineTo(x - 8, y - 26); ctx.quadraticCurveTo(x - 24, y - 4, x - 20, y + 24); ctx.fill();
  } else {
    ctx.fillRect(x - 24, y - 24, 10, 48); ctx.fillRect(x + 14, y - 24, 10, 48);
    ctx.fillRect(x - 30, y - 32, 60, 10);
  }
}
