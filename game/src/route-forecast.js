// Route solver: Dijkstra over the terrain grid at a given water level.
// The forecast panel prints these numbers, so a promised route is a real one.

import { WORLD, terrainAt, floodedLandmarks, landmarkById } from './world-data.js';

const CELL = 50, COLS = Math.ceil(WORLD.w / CELL), ROWS = Math.ceil(WORLD.h / CELL);
const FOOT_COST = { road: 1, field: 1.7, terrace: 1.9, forest: 2.6, mud: 3.4, water: Infinity, rock: Infinity };
const RAFT_COST = { water: 0.55, mud: 2.2, road: 1.4, field: 2.4, terrace: 2.6, forest: 3.4, rock: Infinity };

export function solveRoute(fromX, fromY, toX, toY, waterLevel, byRaft) {
  const cost = byRaft ? RAFT_COST : FOOT_COST;
  const start = Math.floor(fromY / CELL) * COLS + Math.floor(fromX / CELL);
  const goal = Math.floor(toY / CELL) * COLS + Math.floor(toX / CELL);
  const dist = new Float64Array(COLS * ROWS).fill(Infinity);
  const prev = new Int32Array(COLS * ROWS).fill(-1);
  const heap = [[0, start]]; dist[start] = 0;
  while (heap.length) {
    let bi = 0;
    for (let i = 1; i < heap.length; i++) if (heap[i][0] < heap[bi][0]) bi = i;
    const [d, cell] = heap.splice(bi, 1)[0];
    if (d > dist[cell]) continue;
    if (cell === goal) break;
    const cx = cell % COLS, cy = Math.floor(cell / COLS);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
      const step = cost[terrainAt(nx * CELL + 25, ny * CELL + 25, waterLevel)];
      if (!isFinite(step)) continue;
      const nd = d + step * (dx && dy ? 1.41 : 1);
      const ncell = ny * COLS + nx;
      if (nd < dist[ncell]) { dist[ncell] = nd; prev[ncell] = cell; heap.push([nd, ncell]); }
    }
  }
  if (!isFinite(dist[goal])) return null;
  const path = [];
  for (let c = goal; c !== -1; c = prev[c]) path.push([(c % COLS) * CELL + 25, Math.floor(c / COLS) * CELL + 25]);
  path.reverse();
  return { path, minutes: Math.max(1, Math.round(dist[goal] / 3.4)) };
}

// The one hero A/B line: flood and raft, or drain and walk. Both priced
// by the solver from where Wren stands to the shrine.
export function forecastFloodOrDrain(heroX, heroY) {
  const shrine = landmarkById('shrine');
  const flood = solveRoute(heroX, heroY, shrine.x, shrine.y, 2, true);
  const drain = solveRoute(heroX, heroY, shrine.x, shrine.y, 0, false);
  return {
    flood: { minutes: flood ? flood.minutes : null, path: flood && flood.path, wet: floodedLandmarks(2).map((l) => l.name) },
    drain: { minutes: drain ? drain.minutes : null, path: drain && drain.path, wet: floodedLandmarks(0).map((l) => l.name) },
  };
}

export function routeThroughLandmarks(ids, waterLevel, byRaft) {
  const points = [];
  for (let i = 0; i < ids.length - 1; i++) {
    const a = landmarkById(ids[i]), b = landmarkById(ids[i + 1]);
    const leg = solveRoute(a.x, a.y, b.x, b.y, waterLevel, byRaft);
    if (leg) points.push(...leg.path);
  }
  return points;
}
