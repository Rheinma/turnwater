// Turnwater — every road is a river asleep.
// Carry the Seedheart east: read the gauge, choose flood or drain at
// the Great Wheel, cross what your choice made, and plant it at dawn
// before Bram the keeper turns the wheel back. WASD/arrows move,
// Shift runs, E talks and takes, 1/2 choose at the wheel, M is the map.

import { LANDMARKS } from './world-data.js';
import { drawSkyAndHorizon, drawTerrain, drawRoutePath, drawTree, drawReeds, treeDrawables, reedDrawables, project } from './render-world.js';
import { drawPerson, drawRaft, drawGreatWheel, drawLandmark, drawPlantedSeedheart } from './render-actors.js';
import { drawTaskRibbon, drawMinimap, drawWaterGauge, drawForecastPanel, drawScopeStrip, drawControlsHint, drawDialogue, drawFullMap, drawCatalogue } from './render-hud.js';
import { createState, currentTask, refreshRoutes, updateState, interact, turnWheelTo, nearLandmark } from './game-state.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const state = createState();
const cam = { cx: 640, cy: 1100, scale: 0.78 };
const input = { left: false, right: false, up: false, down: false, run: false };
let mapOpen = false, frozenTime = null;

function stageShot(name) {
  // Staged moments of real play states: same code, same rules, set down
  // at the decision, the flood, the map and the dawn.
  if (name === 'cover') {
    Object.assign(state.hero, { x: 1095, y: 905, seedheart: true });
    Object.assign(state.bram, { x: 1830, y: 600 });
    state.step = 2; state.visited = new Set(['orchard', 'mill']);
    state.minutesToDawn = 64;
    Object.assign(cam, { cx: 1300, cy: 718, scale: 0.45 });
    frozenTime = 4.2;
  } else if (name === 'flood') {
    Object.assign(state.hero, { x: 1545, y: 1105, seedheart: true, moving: true });
    Object.assign(state.bram, { x: 1585, y: 760 });
    Object.assign(state.raft, { x: 1545, y: 1135, aboard: true });
    state.waterLevel = 2; state.turning = 2.4; state.turnTarget = 2; state.choice = 'flood';
    state.step = 4; state.visited = new Set(['orchard', 'mill', 'wheel']);
    state.minutesToDawn = 48;
    Object.assign(cam, { cx: 1430, cy: 990, scale: 0.94 });
    frozenTime = 7.7;
  } else if (name === 'map') {
    Object.assign(state.hero, { x: 1600, y: 1060, seedheart: true });
    Object.assign(state.bram, { x: 1640, y: 700 });
    state.waterLevel = 2; state.step = 5;
    state.visited = new Set(['orchard', 'mill', 'wheel', 'market']);
    state.minutesToDawn = 41; mapOpen = true;
    Object.assign(cam, { cx: 1300, cy: 900, scale: 0.462 });
    frozenTime = 3.1;
  } else if (name === 'dawn') {
    Object.assign(state.hero, { x: 2180, y: 830 });
    Object.assign(state.bram, { x: 2010, y: 960 });
    state.waterLevel = 0; state.planted = true; state.step = 8;
    state.visited = new Set(LANDMARKS.map((l) => l.id));
    state.minutesToDawn = 6;
    Object.assign(cam, { cx: 2050, cy: 850, scale: 0.72 });
    frozenTime = 9.4;
  }
  refreshRoutes(state);
  if ((name === 'cover' || name === 'flood' || name === 'map') && state.forecast.flood.path)
    state.route = state.forecast.flood.path;
  if (name === 'dawn') { state.route = null; state.bramRoute = null; }
}
if (shot) stageShot(shot); else refreshRoutes(state);

const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down' };
addEventListener('keydown', (e) => {
  if (KEYS[e.code]) input[KEYS[e.code]] = true;
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') input.run = true;
  if (e.repeat) return;
  if (e.code === 'KeyE') interact(state);
  if (e.code === 'KeyM') mapOpen = !mapOpen;
  if (nearLandmark(state, 'wheel', 340)) {
    if (e.code === 'Digit1') turnWheelTo(state, 2);
    if (e.code === 'Digit2') turnWheelTo(state, 0);
  }
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
});
addEventListener('keyup', (e) => {
  if (KEYS[e.code]) input[KEYS[e.code]] = false;
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') input.run = false;
});
canvas.addEventListener('click', (e) => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * (1280 / r.width), y = (e.clientY - r.top) * (720 / r.height);
  if (nearLandmark(state, 'wheel', 340) && y > 620 && y < 690) {
    if (x > 214 && x < 626) turnWheelTo(state, 2);
    if (x > 654 && x < 1066) turnWheelTo(state, 0);
  }
});

function drawBanner(time) {
  if (!state.banner || state.elapsed > (state.bannerUntil || 0)) return;
  ctx.fillStyle = 'rgba(44,58,52,0.92)';
  ctx.beginPath(); ctx.roundRect(290, 122, 700, 54, 12); ctx.fill();
  ctx.font = '700 23px Georgia, serif'; ctx.fillStyle = '#fdf6df';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(state.banner, 640, 150);
}

function render(time) {
  const dawn = state.planted || shot === 'dawn';
  drawSkyAndHorizon(ctx, cam, dawn);
  drawTerrain(ctx, cam, state.waterLevel, state.waterBlend, time);
  // Bram's intent first (red, physical), then Wren's chosen route.
  if (!state.planted) drawRoutePath(ctx, cam, state.bramRoute, 'rgba(196,83,58,0.95)', 8, [16, 12], true);
  drawRoutePath(ctx, cam, state.route, 'rgba(253,246,223,0.95)', 7, [18, 13], true);
  // Everything upright, sorted by ground position.
  const drawables = [];
  for (const t of treeDrawables()) drawables.push({ y: t.y, draw: () => drawTree(ctx, cam, t) });
  for (const r of reedDrawables()) drawables.push({ y: r.y, draw: () => drawReeds(ctx, cam, r, time) });
  for (const lm of LANDMARKS) {
    if (lm.kind === 'wheel') continue;
    drawables.push({ y: lm.y, draw: () => drawLandmark(ctx, cam, lm, time, state.wetIds.has(lm.id)) });
  }
  drawables.push({ y: 855, draw: () => drawGreatWheel(ctx, cam, state.wheelAngle, state.turning > 0, time) });
  drawables.push({ y: 900, draw: () => drawLandmark(ctx, cam, LANDMARKS[2], time, false) });
  drawables.push({ y: state.raft.y, draw: () => drawRaft(ctx, cam, state.raft.x, state.raft.y, time, state.raft.aboard) });
  if (state.planted) drawables.push({ y: 745, draw: () => drawPlantedSeedheart(ctx, cam, time) });
  drawables.push({ y: state.bram.y, draw: () => drawPerson(ctx, cam, state.bram, time) });
  drawables.push({ y: state.hero.y, draw: () => drawPerson(ctx, cam, state.hero, time) });
  drawables.sort((a, b) => a.y - b.y).forEach((d) => d.draw());

  if (dawn) { ctx.fillStyle = 'rgba(255,150,60,0.13)'; ctx.fillRect(0, 0, 1280, 720); }
  drawTaskRibbon(ctx, currentTask(state), Math.min(state.step + 1, 9), 9, state.minutesToDawn);
  drawMinimap(ctx, state);
  drawWaterGauge(ctx, state.waterLevel);
  drawBanner(time);
  if (mapOpen) { drawFullMap(ctx, state, state.forecast); return; }
  if (state.planted) { drawCatalogue(ctx, state); return; }
  const atWheel = nearLandmark(state, 'wheel', 340);
  if (atWheel && state.step <= 3) drawForecastPanel(ctx, state.forecast, state.bramMinutes || 9);
  else if (shot === 'cover') drawScopeStrip(ctx);
  else if (state.dialogue) drawDialogue(ctx, state.dialogue.name, state.dialogue.line);
  else drawControlsHint(ctx, 'WASD move · Shift run · E talk / take / raft · M map · 1 flood · 2 drain');
}

let last = performance.now(), routeTimer = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (frozenTime === null) {
    updateState(state, dt, input);
    cam.cx += (state.hero.x - cam.cx) * Math.min(1, dt * 3.2);
    cam.cy += (state.hero.y - cam.cy) * Math.min(1, dt * 3.2);
    cam.cx = Math.max(560, Math.min(2040, cam.cx));
    cam.cy = Math.max(430, Math.min(1330, cam.cy));
    routeTimer -= dt;
    if (routeTimer <= 0) { routeTimer = 1.6; if (!mapOpen) refreshRoutes(state); }
    render(now / 1000);
  } else {
    render(frozenTime);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
