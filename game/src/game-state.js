// Game state and the nine-step task chain. One verb turns the wheel;
// every later step is a consequence of the water that verb moved.

import { LANDMARKS, TASK_CHAIN, terrainAt, floodedLandmarks, landmarkById } from './world-data.js';
import { solveRoute, forecastFloodOrDrain } from './route-forecast.js';

export function createState() {
  return {
    hero: { x: 545, y: 1195, size: 1, moving: false, phase: 0, name: 'WREN', cloak: '#1f7a72', cloakLight: '#35a294', hat: '#e8c96a', seedheart: false },
    bram: { x: 1980, y: 640, size: 1.35, moving: true, phase: 2, name: 'BRAM', cloak: '#a03c28', cloakLight: '#c4533a', hat: '#4a3421', key: true, rival: true },
    raft: { x: 1420, y: 1010, aboard: false },
    waterLevel: 1, waterBlend: 1, turning: 0, wheelAngle: 0.4,
    step: 0, visited: new Set(['orchard']), wetIds: new Set(),
    route: null, bramRoute: null, forecast: null,
    dialogue: null, banner: null, planted: false, bramFlipped: false,
    minutesToDawn: 90, choice: null, elapsed: 0,
  };
}

export function currentTask(state) { return TASK_CHAIN[Math.min(state.step, TASK_CHAIN.length - 1)]; }

export function objectivePoint(state) {
  const ids = ['orchard', 'mill', 'wheel', 'wheel', 'market', 'market', 'kiln', 'shrine', 'shrine'];
  const lm = landmarkById(ids[Math.min(state.step, ids.length - 1)]);
  return [lm.x, lm.y];
}

export function refreshRoutes(state) {
  const [ox, oy] = objectivePoint(state);
  const byRaft = state.raft.aboard || state.waterLevel === 2;
  const route = solveRoute(state.hero.x, state.hero.y, ox, oy, state.waterLevel, byRaft)
    || solveRoute(state.hero.x, state.hero.y, ox, oy, state.waterLevel, !byRaft);
  state.route = route ? route.path : null;
  const wheel = landmarkById('wheel');
  const bram = solveRoute(state.bram.x, state.bram.y, wheel.x + 190, wheel.y + 40, state.waterLevel, false);
  state.bramRoute = bram ? bram.path : [[state.bram.x, state.bram.y], [wheel.x + 190, wheel.y + 40]];
  state.bramMinutes = bram ? Math.max(1, bram.minutes) : 9;
  state.forecast = forecastFloodOrDrain(state.hero.x, state.hero.y);
  state.wetIds = new Set(floodedLandmarks(state.waterLevel).map((l) => l.id));
}

export function nearLandmark(state, id, radius = 190) {
  const lm = landmarkById(id);
  return Math.hypot(state.hero.x - lm.x, state.hero.y - lm.y) < radius;
}

export function turnWheelTo(state, level) {
  if (state.turning > 0 || level === state.waterLevel) return false;
  state.turning = 3.2;
  state.turnTarget = level;
  state.choice = level === 2 ? 'flood' : 'drain';
  return true;
}

export function interact(state) {
  const say = (name, line) => { state.dialogue = { name, line, until: state.elapsed + 5 }; };
  if (nearLandmark(state, 'orchard') && state.step === 0) {
    state.hero.seedheart = true; state.step = 1;
    say('OLD TAM', 'Carry it east, Wren. Every road is a river asleep — mind which one you wake.');
  } else if (nearLandmark(state, 'mill') && state.step === 1) {
    state.step = 2;
    say('SELLA', 'Gauge says half. Flood it and my mill drowns; drain it and Bram walks dry-shod to the wheel.');
  } else if (nearLandmark(state, 'market') && state.step <= 5) {
    state.step = Math.max(state.step, 6);
    say('PIM', 'A reed token for the shrine, and dry socks if your flood spared us.');
  } else if (nearLandmark(state, 'kiln') && state.step <= 6) {
    state.step = Math.max(state.step, 7);
    say('ROOK', 'One warm stone. Plant the heart before Bram turns that wheel back, hear?');
  } else if (nearLandmark(state, 'shrine') && state.hero.seedheart && !state.planted) {
    state.planted = true; state.step = 8; state.hero.seedheart = false;
    say('WREN', 'There. Grow, and keep the roads honest.');
  } else if (Math.hypot(state.hero.x - state.raft.x, state.hero.y - state.raft.y) < 120) {
    state.raft.aboard = !state.raft.aboard;
    say('WREN', state.raft.aboard ? 'Raft it is. Hold on, Seedheart.' : 'Dry feet again.');
  }
  refreshRoutes(state);
}

export function updateState(state, dt, input) {
  state.elapsed += dt;
  state.minutesToDawn = Math.max(0, state.minutesToDawn - dt / 6);
  // Hero movement with terrain weight: mud drags, roads carry, water bars.
  const speed = (input.run ? 330 : 215) * (state.raft.aboard ? 1.25 : 1);
  let vx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  let vy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  const len = Math.hypot(vx, vy) || 1;
  state.hero.moving = !!(vx || vy);
  if (state.hero.moving) {
    const nx = state.hero.x + (vx / len) * speed * dt;
    const ny = state.hero.y + (vy / len) * speed * dt;
    const ground = terrainAt(nx, ny, state.waterLevel);
    const blocked = ground === 'rock' || (ground === 'water' && !state.raft.aboard);
    if (!blocked && nx > 60 && nx < 2540 && ny > 130 && ny < 1640) {
      state.hero.x = nx; state.hero.y = ny;
    }
    if (state.raft.aboard) { state.raft.x = state.hero.x; state.raft.y = state.hero.y + 26; }
  }
  for (const lm of LANDMARKS)
    if (Math.hypot(state.hero.x - lm.x, state.hero.y - lm.y) < 210) state.visited.add(lm.id);
  if (state.step === 4 && (nearLandmark(state, 'market', 260) || state.hero.x > 1600)) state.step = 5;
  // Wheel turning: water blends to the new level while it rushes.
  if (state.turning > 0) {
    state.turning -= dt;
    state.wheelAngle += dt * 2.6;
    if (state.turning <= 0) {
      state.waterLevel = state.turnTarget;
      state.waterBlend = 1;
      if (state.step === 2 || state.step === 3) state.step = 4;
      state.banner = state.choice === 'flood'
        ? 'THE MARSH ROAD IS A RIVER NOW — RAFT IT'
        : 'THE LAKEBED IS DRY — WALK IT BEFORE BRAM COMES';
      state.bannerUntil = state.elapsed + 5;
      refreshRoutes(state);
    } else {
      state.waterBlend = Math.min(1, 1 - state.turning / 3.2);
      if (state.waterLevel !== state.turnTarget && state.turning < 1.6) {
        state.waterLevel = state.turnTarget;
        refreshRoutes(state);
      }
    }
  } else {
    state.wheelAngle += dt * 0.12;
  }
  // Bram walks his intent path to the wheel; arriving first, he flips
  // the water once against you. His path is drawn, so it is never unfair.
  if (!state.planted && state.bramRoute && state.bramRoute.length > 2) {
    const target = state.bramRoute[Math.min(3, state.bramRoute.length - 1)];
    const dx = target[0] - state.bram.x, dy = target[1] - state.bram.y;
    const d = Math.hypot(dx, dy);
    if (d > 8) {
      const bs = 46;
      state.bram.x += (dx / d) * bs * dt;
      state.bram.y += (dy / d) * bs * dt;
      state.bram.moving = true;
    }
    if (Math.hypot(state.bram.x - 1490, state.bram.y - 870) < 90 && !state.bramFlipped && state.step >= 4) {
      state.bramFlipped = true;
      turnWheelTo(state, state.waterLevel === 2 ? 0 : 2);
      state.banner = 'BRAM TURNED THE WHEEL BACK — THE ROADS CHANGED AGAIN';
      state.bannerUntil = state.elapsed + 5;
    }
  }
  if (state.dialogue && state.elapsed > state.dialogue.until) state.dialogue = null;
}
