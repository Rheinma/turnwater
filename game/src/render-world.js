// World rendering: oblique valley, horizon ridge, terrain regions,
// roads, water basins and the giant sluice wheel that rules them.

import { WORLD, LANDMARKS, LAKE, MARSH, WATER_SCALES, ROADS, RIVER, seededScatter, terrainAt } from './world-data.js';

export const SQUASH = 0.78;
export function project(cam, x, y) {
  return [640 + (x - cam.cx) * cam.scale, 360 + (y - cam.cy) * cam.scale * SQUASH];
}

const TREES = seededScatter(185, 12345, (x, y) => {
  const t = terrainAt(x, y, 1);
  return (t === 'forest' || t === 'field' || t === 'terrace') && LANDMARKS.every((l) => Math.hypot(l.x - x, l.y - y) > 150);
});
const SPECKS = seededScatter(700, 777, () => true);
const REEDS = seededScatter(90, 4242, (x, y) => terrainAt(x, y, 1) === 'mud');

function blob(ctx, cam, cx, cy, rx, ry, wobble, seed) {
  ctx.beginPath();
  for (let i = 0; i <= 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const w = 1 + wobble * Math.sin(a * 3 + seed) + wobble * 0.6 * Math.sin(a * 5 + seed * 2);
    const [sx, sy] = project(cam, cx + Math.cos(a) * rx * w, cy + Math.sin(a) * ry * w);
    i === 0 ? ctx.moveTo(sx, sy) : ctx.lineTo(sx, sy);
  }
  ctx.closePath();
}

export function drawSkyAndHorizon(ctx, cam, dawn) {
  const sky = ctx.createLinearGradient(0, 0, 0, 720);
  if (dawn) { sky.addColorStop(0, '#f7c873'); sky.addColorStop(0.45, '#f2a56b'); sky.addColorStop(1, '#7d9b76'); }
  else { sky.addColorStop(0, '#a8d3e8'); sky.addColorStop(0.4, '#cfe8dd'); sky.addColorStop(1, '#8fb573'); }
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 720);
  // Sun disc, low at dawn, high at midday: the ending flip reads in shape.
  ctx.fillStyle = dawn ? '#fff3c4' : '#fff8d6';
  ctx.beginPath(); ctx.arc(dawn ? 760 : 760, dawn ? 150 : 84, dawn ? 64 : 42, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,244,190,0.35)';
  ctx.beginPath(); ctx.arc(dawn ? 760 : 760, dawn ? 150 : 84, dawn ? 96 : 66, 0, 7); ctx.fill();
  // Distant ridge with landmark silhouettes pulling the eye forward.
  ctx.fillStyle = dawn ? '#6d7f63' : '#6f9279';
  ctx.beginPath(); ctx.moveTo(0, 210);
  for (let x = 0; x <= 1280; x += 64) ctx.lineTo(x, 168 - 46 * Math.abs(Math.sin(x / 210 + cam.cx / 900)) - 18 * Math.sin(x / 90));
  ctx.lineTo(1280, 260); ctx.lineTo(0, 260); ctx.closePath(); ctx.fill();
  ctx.fillStyle = dawn ? '#57684f' : '#587a63';
  ctx.beginPath(); ctx.moveTo(0, 250);
  for (let x = 0; x <= 1280; x += 64) ctx.lineTo(x, 222 - 30 * Math.abs(Math.cos(x / 260 + cam.cx / 1200)));
  ctx.lineTo(1280, 320); ctx.lineTo(0, 320); ctx.closePath(); ctx.fill();
}

export function drawTerrain(ctx, cam, waterLevel, waterBlend, time) {
  const s = cam.scale;
  // Valley floor plate with a dark rim, so the world reads as one place.
  const [x0, y0] = project(cam, -80, -40), [x1, y1] = project(cam, WORLD.w + 80, WORLD.h + 60);
  ctx.fillStyle = '#5d7d4a';
  ctx.beginPath(); ctx.roundRect(x0, y0 + 14 * s, x1 - x0, y1 - y0, 60 * s); ctx.fill();
  const floor = ctx.createLinearGradient(0, y0, 0, y1);
  floor.addColorStop(0, '#93b96b'); floor.addColorStop(0.55, '#a9c46e'); floor.addColorStop(1, '#c2c173');
  ctx.fillStyle = floor;
  ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, y1 - y0, 60 * s); ctx.fill();

  // Field stripes west, terraces east, pine forest north.
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, y1 - y0, 60 * s); ctx.clip();
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(214,178,84,0.5)' : 'rgba(140,175,84,0.45)';
    const [fx, fy] = project(cam, 60 + i * 130, 760);
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(0.5);
    ctx.fillRect(-60 * s, -420 * s, 120 * s, 840 * s); ctx.restore();
  }
  for (let i = 0; i < 6; i++) {
    ctx.strokeStyle = 'rgba(122,96,58,0.55)'; ctx.lineWidth = 10 * s;
    blob(ctx, cam, 2330, 820, 300 + i * 90, 420 + i * 80, 0.05, i); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(62,102,66,0.5)';
  blob(ctx, cam, 1750, 380, 760, 300, 0.12, 3); ctx.fill();
  blob(ctx, cam, 330, 380, 430, 280, 0.12, 7); ctx.fill();
  // Rock ridge cap.
  ctx.fillStyle = '#8d9291';
  ctx.beginPath();
  for (let x = -80; x <= WORLD.w + 80; x += 130) {
    const [sx, sy] = project(cam, x, 300 - 60 * Math.sin(x / 420) - 40 * Math.abs(Math.sin(x / 170)));
    x === -80 ? ctx.moveTo(sx, sy) : ctx.lineTo(sx, sy);
  }
  const [, ry] = project(cam, 0, -60);
  ctx.lineTo(x1, ry); ctx.lineTo(x0, ry); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let x = 120; x < WORLD.w; x += 260) {
    const [sx, sy] = project(cam, x, 210 - 50 * Math.abs(Math.sin(x / 170)));
    ctx.beginPath(); ctx.moveTo(sx - 34 * s, sy + 26 * s); ctx.lineTo(sx, sy - 22 * s); ctx.lineTo(sx + 34 * s, sy + 26 * s); ctx.closePath(); ctx.fill();
  }
  // Speckle texture.
  for (const p of SPECKS) {
    const [sx, sy] = project(cam, p.x, p.y);
    if (sx < -10 || sx > 1290 || sy < -10 || sy > 730) continue;
    ctx.fillStyle = p.r > 0.5 ? 'rgba(70,110,52,0.35)' : 'rgba(240,230,170,0.35)';
    ctx.beginPath(); ctx.ellipse(sx, sy, 7 * s, 3.5 * s, 0, 0, 7); ctx.fill();
  }
  // Mud rings show where water used to be: the transformation leaves a trace.
  for (const basin of [LAKE, MARSH]) {
    ctx.fillStyle = '#b39a68'; blob(ctx, cam, basin.x, basin.y, basin.rx * 1.18, basin.ry * 1.18, 0.05, basin.x); ctx.fill();
    ctx.fillStyle = '#c8b183'; blob(ctx, cam, basin.x, basin.y, basin.rx, basin.ry, 0.05, basin.x); ctx.fill();
  }
  // Roads: pale packed earth with a darker centre line.
  for (const road of ROADS) {
    for (const [w, col] of [[46, '#d9c08d'], [30, '#e6d2a2']]) {
      ctx.strokeStyle = col; ctx.lineWidth = w * s; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.beginPath();
      road.forEach(([px, py], i) => { const [sx, sy] = project(cam, px, py); i ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy); });
      ctx.stroke();
    }
  }
  // Water basins at the blended level, with moving sparkle.
  const sc = WATER_SCALES[waterLevel], prev = WATER_SCALES[Math.max(0, waterLevel - 1)];
  const mix = (a, b) => a + (b - a) * waterBlend;
  for (const [basin, k] of [[LAKE, mix(prev.lake, sc.lake)], [MARSH, mix(prev.marsh, sc.marsh)]]) {
    const grad = ctx.createRadialGradient(...project(cam, basin.x - 120, basin.y - 80), 10, ...project(cam, basin.x, basin.y), basin.rx * s);
    grad.addColorStop(0, '#7fc7d9'); grad.addColorStop(0.7, '#3f8fb5'); grad.addColorStop(1, '#2c6e96');
    ctx.fillStyle = grad;
    blob(ctx, cam, basin.x, basin.y, basin.rx * k, basin.ry * k, 0.04, basin.y); ctx.fill();
    ctx.strokeStyle = 'rgba(240,252,255,0.8)'; ctx.lineWidth = 3 * s;
    blob(ctx, cam, basin.x, basin.y, basin.rx * k, basin.ry * k, 0.04, basin.y); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.4 * s;
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4 + time * 0.25, rr = 0.25 + 0.6 * ((i * 37) % 10) / 10;
      const [sx, sy] = project(cam, basin.x + Math.cos(a) * basin.rx * k * rr, basin.y + Math.sin(a) * basin.ry * k * rr);
      ctx.beginPath(); ctx.moveTo(sx - 16 * s, sy); ctx.quadraticCurveTo(sx, sy - 5 * s, sx + 16 * s, sy); ctx.stroke();
    }
  }
  // River channel east of the dam.
  if (waterLevel > 0) {
    ctx.strokeStyle = 'rgba(63,143,181,0.85)'; ctx.lineWidth = 44 * s; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath();
    RIVER.forEach(([px, py], i) => { const [sx, sy] = project(cam, px, py); i ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy); });
    ctx.stroke();
  }
  ctx.restore();
}

export function drawRoutePath(ctx, cam, points, color, width, dash, arrows) {
  if (!points || points.length < 2) return;
  const s = cam.scale;
  ctx.save();
  ctx.strokeStyle = color; ctx.lineWidth = width * s; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.setLineDash(dash.map((d) => d * s));
  ctx.beginPath();
  points.forEach((p, i) => { const [sx, sy] = project(cam, p[0], p[1]); i ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy); });
  ctx.stroke();
  ctx.setLineDash([]);
  if (arrows) for (let i = 6; i < points.length; i += 7) {
    const [sx, sy] = project(cam, points[i][0], points[i][1]);
    const [px, py] = project(cam, points[i - 2][0], points[i - 2][1]);
    const a = Math.atan2(sy - py, sx - px);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(sx + Math.cos(a) * 15 * s, sy + Math.sin(a) * 15 * s);
    ctx.lineTo(sx + Math.cos(a + 2.5) * 12 * s, sy + Math.sin(a + 2.5) * 12 * s);
    ctx.lineTo(sx + Math.cos(a - 2.5) * 12 * s, sy + Math.sin(a - 2.5) * 12 * s);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export function treeDrawables() { return TREES; }
export function reedDrawables() { return REEDS; }

export function drawTree(ctx, cam, tree) {
  const s = cam.scale, [sx, sy] = project(cam, tree.x, tree.y);
  if (sx < -60 || sx > 1340 || sy < -80 || sy > 780) return;
  const h = (52 + tree.r * 34) * s;
  ctx.fillStyle = 'rgba(40,60,35,0.3)';
  ctx.beginPath(); ctx.ellipse(sx + 8 * s, sy, 22 * s, 7 * s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#6b4a2f'; ctx.fillRect(sx - 3 * s, sy - h * 0.32, 6 * s, h * 0.32);
  const greens = ['#3e6b3a', '#4f8547', '#67a356'];
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = greens[i];
    ctx.beginPath();
    ctx.arc(sx + (i - 1) * 13 * s, sy - h * (0.45 + i * 0.17), (24 - i * 4) * s, 0, 7);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,240,180,0.5)';
  ctx.beginPath(); ctx.arc(sx - 9 * s, sy - h * 0.72, 8 * s, 0, 7); ctx.fill();
}

export function drawReeds(ctx, cam, reed, time) {
  const s = cam.scale, [sx, sy] = project(cam, reed.x, reed.y);
  if (sx < -30 || sx > 1310 || sy < -40 || sy > 750) return;
  ctx.strokeStyle = '#7a9a4e'; ctx.lineWidth = 2.6 * s;
  for (let i = -2; i <= 2; i++) {
    const sway = Math.sin(time * 1.6 + reed.r * 9 + i) * 3 * s;
    ctx.beginPath(); ctx.moveTo(sx + i * 5 * s, sy);
    ctx.quadraticCurveTo(sx + i * 6 * s, sy - 20 * s, sx + i * 7 * s + sway, sy - 36 * s); ctx.stroke();
  }
}
