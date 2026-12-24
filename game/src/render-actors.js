// Actors and landmarks: named people at their sprites, six distinct
// landmark silhouettes, and the giant wheel with its dam and rush of water.

import { project } from './render-world.js';

function shadow(ctx, sx, sy, s, w) {
  ctx.fillStyle = 'rgba(35,50,32,0.32)';
  ctx.beginPath(); ctx.ellipse(sx + 6 * s, sy, w * s, w * 0.3 * s, 0, 0, 7); ctx.fill();
}

export function drawNamePlate(ctx, sx, sy, s, text, dark) {
  ctx.font = `700 ${Math.max(11, 21 * s)}px Georgia, serif`;
  const w = ctx.measureText(text).width + 16 * s, h = 27 * s;
  ctx.fillStyle = dark ? 'rgba(74,32,24,0.88)' : 'rgba(38,54,48,0.88)';
  ctx.beginPath(); ctx.roundRect(sx - w / 2, sy - h, w, h, 7 * s); ctx.fill();
  ctx.fillStyle = '#fdf6df'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, sx, sy - h / 2 + 1);
}

// A person with weight: cloak, hat, swinging legs, contact shadow.
// Bram is drawn 1.35x Wren's height wherever both appear.
export function drawPerson(ctx, cam, person, time) {
  const s = cam.scale * person.size;
  const [sx, sy] = project(cam, person.x, person.y);
  const bob = person.moving ? Math.abs(Math.sin(time * 9 + person.phase)) * 4 * s : Math.sin(time * 2 + person.phase) * 1.4 * s;
  const h = 74 * s;
  shadow(ctx, sx, sy, s, 24);
  const swing = person.moving ? Math.sin(time * 9 + person.phase) * 13 * s : 0;
  ctx.strokeStyle = '#3a2f28'; ctx.lineWidth = 8 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(sx - 5 * s, sy - h * 0.34 - bob); ctx.lineTo(sx - 7 * s + swing, sy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(sx + 5 * s, sy - h * 0.34 - bob); ctx.lineTo(sx + 7 * s - swing, sy); ctx.stroke();
  // Cloak: one strong colour mass per person.
  const cloak = ctx.createLinearGradient(sx, sy - h, sx, sy);
  cloak.addColorStop(0, person.cloakLight); cloak.addColorStop(1, person.cloak);
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(sx, sy - h * 0.94 - bob);
  ctx.quadraticCurveTo(sx + 24 * s, sy - h * 0.62 - bob, sx + 19 * s, sy - h * 0.26 - bob);
  ctx.quadraticCurveTo(sx, sy - h * 0.18 - bob, sx - 19 * s, sy - h * 0.26 - bob);
  ctx.quadraticCurveTo(sx - 24 * s, sy - h * 0.62 - bob, sx, sy - h * 0.94 - bob);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,200,0.75)'; ctx.lineWidth = 2.4 * s;
  ctx.beginPath(); ctx.moveTo(sx - 13 * s, sy - h * 0.8 - bob); ctx.lineTo(sx - 16 * s, sy - h * 0.3 - bob); ctx.stroke();
  // Arms; Bram carries the great key, Wren carries the Seedheart glow.
  ctx.strokeStyle = person.cloak; ctx.lineWidth = 8 * s;
  ctx.beginPath(); ctx.moveTo(sx + 13 * s, sy - h * 0.72 - bob);
  ctx.lineTo(sx + 24 * s, sy - h * 0.44 - bob + swing * 0.4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(sx - 13 * s, sy - h * 0.72 - bob);
  ctx.lineTo(sx - 24 * s, sy - h * 0.44 - bob - swing * 0.4); ctx.stroke();
  if (person.key) {
    ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 5 * s;
    const kx = sx + 30 * s, ky = sy - h * 0.4 - bob;
    ctx.beginPath(); ctx.arc(kx, ky - 14 * s, 9 * s, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(kx, ky - 5 * s); ctx.lineTo(kx, ky + 22 * s);
    ctx.moveTo(kx, ky + 14 * s); ctx.lineTo(kx + 11 * s, ky + 14 * s);
    ctx.moveTo(kx, ky + 22 * s); ctx.lineTo(kx + 9 * s, ky + 22 * s); ctx.stroke();
  }
  if (person.seedheart) {
    const gx = sx - 27 * s, gy = sy - h * 0.46 - bob;
    ctx.fillStyle = 'rgba(255,214,110,0.45)';
    ctx.beginPath(); ctx.arc(gx, gy, 17 * s, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffb84d';
    ctx.beginPath(); ctx.ellipse(gx, gy, 8 * s, 11 * s, 0.4, 0, 7); ctx.fill();
    ctx.strokeStyle = '#5d8a3c'; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(gx, gy - 10 * s); ctx.quadraticCurveTo(gx + 7 * s, gy - 19 * s, gx + 13 * s, gy - 17 * s); ctx.stroke();
  }
  // Head and hat.
  ctx.fillStyle = '#f0c297';
  ctx.beginPath(); ctx.arc(sx, sy - h * 0.94 - bob, 13 * s, 0, 7); ctx.fill();
  ctx.fillStyle = person.hat;
  ctx.beginPath(); ctx.ellipse(sx, sy - h * 1.0 - bob, 21 * s, 6 * s, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(sx - 12 * s, sy - h * 1.0 - bob);
  ctx.quadraticCurveTo(sx, sy - h * 1.3 - bob, sx + 12 * s, sy - h * 1.0 - bob); ctx.closePath(); ctx.fill();
  drawNamePlate(ctx, sx, sy - h * 1.34 - bob, cam.scale, person.name, person.rival);
}

export function drawRaft(ctx, cam, x, y, time, occupied) {
  const s = cam.scale, [sx, sy] = project(cam, x, y + Math.sin(time * 2.2) * 3);
  shadow(ctx, sx, sy + 6 * s, s, 52);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? '#9a6b3f' : '#b07f4c';
    ctx.beginPath(); ctx.roundRect(sx - 52 * s, sy - 16 * s + i * 9 * s, 104 * s, 8 * s, 4 * s); ctx.fill();
  }
  ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.moveTo(sx + 34 * s, sy - 14 * s); ctx.lineTo(sx + 58 * s, sy + 30 * s); ctx.stroke();
  if (!occupied) drawNamePlate(ctx, sx, sy - 34 * s, s, 'RAFT', false);
}

// The giant rule object: a sluice wheel taller than the mill, on a stone
// dam. Its paddles dip in the lake; turning it is the game's one verb.
export function drawGreatWheel(ctx, cam, angle, rushing, time) {
  const s = cam.scale;
  const [bx, by] = project(cam, 1300, 880);
  const R = 215 * s, cx = bx, cy = by - R * 0.92;
  // Dam arc.
  ctx.fillStyle = '#7e8587';
  ctx.beginPath();
  ctx.moveTo(bx - 300 * s, by + 26 * s); ctx.lineTo(bx - 250 * s, by - 120 * s);
  ctx.lineTo(bx + 250 * s, by - 120 * s); ctx.lineTo(bx + 300 * s, by + 26 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#98a0a2';
  ctx.fillRect(bx - 258 * s, by - 132 * s, 516 * s, 16 * s);
  ctx.strokeStyle = 'rgba(60,66,68,0.5)'; ctx.lineWidth = 2 * s;
  for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(bx + i * 58 * s, by - 116 * s); ctx.lineTo(bx + i * 64 * s, by + 22 * s); ctx.stroke(); }
  // Support towers.
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#6b4a2f';
    ctx.beginPath();
    ctx.moveTo(cx + side * R * 0.86, by - 110 * s); ctx.lineTo(cx, cy);
    ctx.lineTo(cx + side * R * 0.62, by - 110 * s); ctx.closePath(); ctx.fill();
  }
  // Rim, spokes, paddles.
  ctx.strokeStyle = '#7c5228'; ctx.lineWidth = 17 * s;
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#96682f'; ctx.lineWidth = 9 * s;
  ctx.beginPath(); ctx.arc(cx, cy, R * 0.8, 0, 7); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = angle + (i / 8) * Math.PI * 2;
    ctx.strokeStyle = '#8a5f2e'; ctx.lineWidth = 11 * s;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); ctx.stroke();
    ctx.save();
    ctx.translate(cx + Math.cos(a) * R, cy + Math.sin(a) * R); ctx.rotate(a + Math.PI / 2);
    ctx.fillStyle = i % 2 ? '#a9763c' : '#bd8a48';
    ctx.beginPath(); ctx.roundRect(-34 * s, -13 * s, 68 * s, 26 * s, 5 * s); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#5d3f1e';
  ctx.beginPath(); ctx.arc(cx, cy, 34 * s, 0, 7); ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.arc(cx, cy, 15 * s, 0, 7); ctx.fill();
  // Rope from hub down to the turning capstan where Wren stands.
  ctx.strokeStyle = 'rgba(90,64,36,0.85)'; ctx.lineWidth = 4 * s; ctx.setLineDash([8 * s, 6 * s]);
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(bx - 190 * s, by - 60 * s); ctx.stroke();
  ctx.setLineDash([]);
  if (rushing) {
    // Water bursting through the sluice: white arcs and foam.
    for (let i = 0; i < 26; i++) {
      const t = ((time * 1.4 + i / 26) % 1);
      const fx = bx + 120 * s + t * 330 * s, fy = by - 90 * s + t * t * 150 * s + Math.sin(i * 7) * 14 * s;
      ctx.fillStyle = `rgba(240,252,255,${0.85 - t * 0.6})`;
      ctx.beginPath(); ctx.ellipse(fx, fy, (16 + t * 30) * s, (7 + t * 10) * s, 0.3, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(190,235,250,0.9)'; ctx.lineWidth = 13 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx + 90 * s, by - 105 * s);
    ctx.quadraticCurveTo(bx + 300 * s, by - 60 * s, bx + 470 * s, by + 66 * s); ctx.stroke();
  }
}

function house(ctx, sx, sy, s, w, h, wall, roof) {
  shadow(ctx, sx, sy, s, w * 0.62);
  const grad = ctx.createLinearGradient(sx, sy - h, sx, sy);
  grad.addColorStop(0, wall); grad.addColorStop(1, shade(wall, -28));
  ctx.fillStyle = grad;
  ctx.fillRect(sx - w / 2 * s, sy - h * s, w * s, h * s);
  ctx.fillStyle = shade(wall, -45);
  ctx.fillRect(sx + w * 0.22 * s, sy - h * s, w * 0.28 * s, h * s);
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(sx - w * 0.62 * s, sy - h * s); ctx.lineTo(sx, sy - (h + w * 0.42) * s);
  ctx.lineTo(sx + w * 0.62 * s, sy - h * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.moveTo(sx - w * 0.62 * s, sy - h * s); ctx.lineTo(sx, sy - (h + w * 0.42) * s);
  ctx.lineTo(sx - w * 0.1 * s, sy - h * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4a3421';
  ctx.beginPath(); ctx.roundRect(sx - 13 * s, sy - 46 * s, 26 * s, 46 * s, 10 * s); ctx.fill();
  ctx.fillStyle = '#ffd977';
  ctx.fillRect(sx - w * 0.36 * s, sy - h * 0.68 * s, 17 * s, 20 * s);
  ctx.fillRect(sx + w * 0.2 * s, sy - h * 0.68 * s, 17 * s, 20 * s);
  ctx.strokeStyle = 'rgba(74,52,33,0.8)'; ctx.lineWidth = 2 * s;
  ctx.strokeRect(sx - w * 0.36 * s, sy - h * 0.68 * s, 17 * s, 20 * s);
  ctx.strokeRect(sx + w * 0.2 * s, sy - h * 0.68 * s, 17 * s, 20 * s);
}

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, v + amt));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
}

export function drawLandmark(ctx, cam, lm, time, wet) {
  const s = cam.scale, [sx, sy] = project(cam, lm.x, lm.y);
  if (sx < -260 || sx > 1540 || sy < -320 || sy > 900) return;
  if (lm.kind === 'mill') {
    house(ctx, sx, sy, s, 120, 130, '#e8dcc0', '#9a4f35');
    const hx = sx + 58 * s, hy = sy - 158 * s;
    for (let i = 0; i < 4; i++) {
      const a = time * 0.7 + (i / 4) * Math.PI * 2;
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(a);
      ctx.fillStyle = '#f4ecd4';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(15 * s, -14 * s); ctx.lineTo(88 * s, -8 * s); ctx.lineTo(88 * s, 10 * s); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 3 * s; ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#5d3f1e'; ctx.beginPath(); ctx.arc(hx, hy, 10 * s, 0, 7); ctx.fill();
    // Water gauge post: three bands, the middle one lit at current level.
    ctx.fillStyle = '#6b4a2f'; ctx.fillRect(sx - 96 * s, sy - 92 * s, 12 * s, 92 * s);
    ['#3f8fb5', '#7fc7d9', '#c8b183'].forEach((col, i) => {
      ctx.fillStyle = col; ctx.fillRect(sx - 102 * s, sy - 92 * s + i * 28 * s, 24 * s, 22 * s);
    });
  } else if (lm.kind === 'orchard') {
    for (let row = 0; row < 3; row++) for (let i = 0; i < 4; i++) {
      const tx = sx - 120 * s + i * 76 * s + row * 22 * s, ty = sy - row * 44 * s;
      ctx.fillStyle = 'rgba(40,60,35,0.3)';
      ctx.beginPath(); ctx.ellipse(tx + 6 * s, ty, 26 * s, 8 * s, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#6b4a2f'; ctx.fillRect(tx - 3 * s, ty - 30 * s, 7 * s, 30 * s);
      ctx.fillStyle = row % 2 ? '#5d9450' : '#4f8547';
      ctx.beginPath(); ctx.arc(tx, ty - 52 * s, 34 * s, 0, 7); ctx.fill();
      ctx.fillStyle = '#e8873a';
      for (let f = 0; f < 7; f++) {
        const a = f * 2.3 + row;
        ctx.beginPath(); ctx.arc(tx + Math.cos(a) * 22 * s, ty - 52 * s + Math.sin(a) * 20 * s, 5.5 * s, 0, 7); ctx.fill();
      }
    }
    house(ctx, sx + 150 * s, sy + 6 * s, s, 84, 76, '#efe3c8', '#7d9b4e');
  } else if (lm.kind === 'market') {
    const awnings = ['#c4533a', '#3e7d8c', '#d9a441'];
    for (let i = 0; i < 3; i++) {
      const mx = sx - 130 * s + i * 128 * s, my = sy - (i % 2) * 34 * s;
      shadow(ctx, mx, my, s, 62);
      ctx.fillStyle = '#8a6a44'; ctx.fillRect(mx - 52 * s, my - 44 * s, 104 * s, 44 * s);
      ctx.fillStyle = awnings[i];
      ctx.beginPath();
      ctx.moveTo(mx - 64 * s, my - 44 * s); ctx.lineTo(mx, my - 96 * s); ctx.lineTo(mx + 64 * s, my - 44 * s);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (let stripe = -2; stripe <= 2; stripe += 2) {
        ctx.beginPath();
        ctx.moveTo(mx + stripe * 18 * s, my - 44 * s);
        ctx.lineTo(mx + stripe * 6 * s, my - 92 * s);
        ctx.lineTo(mx + (stripe * 6 + 12) * s, my - 92 * s);
        ctx.lineTo(mx + (stripe * 18 + 18) * s, my - 44 * s);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = ['#e8873a', '#7fc7d9', '#a9c46e'][i];
      for (let g = 0; g < 5; g++) { ctx.beginPath(); ctx.arc(mx - 36 * s + g * 18 * s, my - 52 * s, 8 * s, 0, 7); ctx.fill(); }
    }
  } else if (lm.kind === 'kiln') {
    house(ctx, sx - 60 * s, sy, s, 104, 92, '#dcc7a8', '#6e5540');
    ctx.fillStyle = '#9a5a40';
    ctx.beginPath();
    ctx.moveTo(sx + 40 * s, sy); ctx.quadraticCurveTo(sx + 130 * s, sy - 120 * s, sx + 96 * s, sy - 168 * s);
    ctx.lineTo(sx + 58 * s, sy - 168 * s); ctx.quadraticCurveTo(sx + 30 * s, sy - 110 * s, sx + 6 * s, sy);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3a2a20';
    ctx.beginPath(); ctx.ellipse(sx + 77 * s, sy - 168 * s, 20 * s, 8 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#ff9a3d';
    ctx.beginPath(); ctx.ellipse(sx + 62 * s, sy - 34 * s, 17 * s, 24 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd977';
    ctx.beginPath(); ctx.ellipse(sx + 62 * s, sy - 30 * s, 9 * s, 15 * s, 0, 0, 7); ctx.fill();
    for (let i = 0; i < 4; i++) {
      const t = (time * 0.22 + i / 4) % 1;
      ctx.fillStyle = `rgba(245,245,240,${0.55 - t * 0.45})`;
      ctx.beginPath(); ctx.arc(sx + 77 * s + t * 46 * s, sy - 180 * s - t * 84 * s, (13 + t * 22) * s, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#b5764a';
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(sx - 130 * s + i * 24 * s, sy + 4 * s, 10 * s, 13 * s, 0, 0, 7); ctx.fill(); }
  } else if (lm.kind === 'shrine') {
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = shade('#9aa0a2', -i * 8);
      ctx.fillRect(sx - (150 - i * 26) * s, sy - i * 17 * s, (300 - i * 52) * s, 18 * s);
    }
    for (const side of [-1, 1]) {
      ctx.fillStyle = '#7e8587';
      ctx.fillRect(sx + side * 96 * s - 17 * s, sy - 218 * s, 34 * s, 160 * s);
      ctx.fillStyle = '#98a0a2';
      ctx.fillRect(sx + side * 96 * s - 17 * s, sy - 218 * s, 12 * s, 160 * s);
    }
    ctx.fillStyle = '#6d7476';
    ctx.beginPath(); ctx.roundRect(sx - 150 * s, sy - 252 * s, 300 * s, 40 * s, 9 * s); ctx.fill();
    ctx.fillStyle = '#8d9496';
    ctx.beginPath(); ctx.roundRect(sx - 118 * s, sy - 282 * s, 236 * s, 34 * s, 9 * s); ctx.fill();
    // Seedheart hollow, glowing once planted.
    ctx.fillStyle = '#4c565a';
    ctx.beginPath(); ctx.ellipse(sx, sy - 66 * s, 34 * s, 15 * s, 0, 0, 7); ctx.fill();
  } else if (lm.kind === 'wheel') {
    house(ctx, sx + 385 * s, sy - 215 * s, s, 96, 84, '#e8dcc0', '#3e7d8c');
    // Turning capstan.
    ctx.fillStyle = '#6b4a2f';
    ctx.beginPath(); ctx.ellipse(sx - 190 * s, sy - 6 * s, 34 * s, 13 * s, 0, 0, 7); ctx.fill();
    ctx.fillRect(sx - 200 * s, sy - 58 * s, 20 * s, 54 * s);
    ctx.strokeStyle = '#8a5f2e'; ctx.lineWidth = 8 * s; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const a = time * 0.4 + (i / 4) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(sx - 190 * s, sy - 52 * s);
      ctx.lineTo(sx - 190 * s + Math.cos(a) * 52 * s, sy - 52 * s + Math.sin(a) * 16 * s); ctx.stroke();
    }
  }
  if (wet) {
    ctx.fillStyle = 'rgba(63,143,181,0.4)';
    ctx.beginPath(); ctx.ellipse(sx, sy + 8 * s, 130 * s, 30 * s, 0, 0, 7); ctx.fill();
  }
  drawNamePlate(ctx, sx, sy - (lm.kind === 'shrine' ? 306 : lm.kind === 'mill' ? 268 : 196) * s, s, lm.name.toUpperCase(), false);
}

export function drawPlantedSeedheart(ctx, cam, time) {
  const s = cam.scale, [sx, sy] = project(cam, 2290, 740);
  const grow = 1 + Math.sin(time * 2) * 0.05;
  ctx.fillStyle = 'rgba(255,214,110,0.4)';
  ctx.beginPath(); ctx.arc(sx, sy - 120 * s, 92 * s * grow, 0, 7); ctx.fill();
  ctx.strokeStyle = '#5d8a3c'; ctx.lineWidth = 10 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(sx, sy - 62 * s);
  ctx.quadraticCurveTo(sx + 8 * s, sy - 140 * s, sx, sy - 196 * s); ctx.stroke();
  for (const [dx, dy, r, col] of [[-52, -150, 40, '#67a356'], [52, -162, 44, '#4f8547'], [0, -212, 52, '#7ab564']]) {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(sx + dx * s, sy + dy * s, r * s * grow, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#ffb84d';
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4;
    ctx.beginPath(); ctx.arc(sx + Math.cos(a) * 58 * s, sy - 180 * s + Math.sin(a) * 42 * s, 9 * s, 0, 7); ctx.fill();
  }
}
