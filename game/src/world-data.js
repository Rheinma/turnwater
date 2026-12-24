// Turnwater world data: one valley, six landmarks, three water levels.
// Every road here is a river asleep; the great wheel wakes or drains it.

export const WORLD = { w: 2600, h: 1700 };

export const LANDMARKS = [
  { id: 'orchard', name: 'Orchard Steps', x: 370, y: 1060, kind: 'orchard', keeper: 'Old Tam' },
  { id: 'mill', name: 'Millrace Mill', x: 770, y: 600, kind: 'mill', keeper: 'Sella' },
  { id: 'wheel', name: 'The Great Wheel', x: 1300, y: 830, kind: 'wheel', keeper: 'Bram' },
  { id: 'market', name: 'Market of Reeds', x: 1760, y: 1120, kind: 'market', keeper: 'Pim' },
  { id: 'kiln', name: 'Kiln Yard', x: 1880, y: 500, kind: 'kiln', keeper: 'Rook' },
  { id: 'shrine', name: 'Stone Shrine', x: 2290, y: 740, kind: 'shrine', keeper: '—' },
];

export const LAKE = { x: 1020, y: 920, rx: 430, ry: 310 };
export const MARSH = { x: 1740, y: 1260, rx: 500, ry: 270 };

// Water level scales each basin; level 0 drains roads dry, level 2 floods them.
export const WATER_SCALES = [
  { lake: 0.52, marsh: 0.20, label: 'DRAINED' },
  { lake: 0.86, marsh: 0.68, label: 'HALF' },
  { lake: 1.16, marsh: 1.12, label: 'FLOODED' },
];

export const ROADS = [
  [[370, 1060], [620, 980], [900, 900], [1300, 860], [1560, 980], [1760, 1120], [2050, 980], [2290, 740]],
  [[770, 600], [900, 760], [1300, 830], [1620, 700], [1880, 500], [2150, 600], [2290, 740]],
  [[370, 1060], [520, 820], [770, 600]],
  [[1760, 1120], [1850, 820], [1880, 500]],
];

export const RIVER = [[1020, 920], [1300, 860], [1520, 1010], [1740, 1260], [2100, 1380], [2480, 1420]];

export const TASK_CHAIN = [
  'Take the Seedheart at Orchard Steps',
  'Read the water gauge with Sella at the mill',
  'Choose at the Great Wheel: flood or drain',
  'Turn the wheel and watch the roads change',
  'Cross the valley — raft the flood or walk the lakebed',
  'Trade a reed token with Pim at the market',
  'Take a warm shrine stone from Rook at the kiln',
  'Reach the Stone Shrine before Bram turns the wheel back',
  'Plant the Seedheart and ring in the dawn',
];

export function landmarkById(id) { return LANDMARKS.find((l) => l.id === id); }

export function ellipseField(basin, x, y) {
  const dx = (x - basin.x) / basin.rx, dy = (y - basin.y) / basin.ry;
  return dx * dx + dy * dy;
}

export function distToSegment(px, py, ax, ay, bx, by) {
  const vx = bx - ax, vy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1)));
  const dx = px - (ax + vx * t), dy = py - (ay + vy * t);
  return Math.hypot(dx, dy);
}

export function distToPolyline(points, x, y) {
  let best = Infinity;
  for (let i = 0; i < points.length - 1; i++)
    best = Math.min(best, distToSegment(x, y, points[i][0], points[i][1], points[i + 1][0], points[i + 1][1]));
  return best;
}

// Terrain is a pure function of position and water level, so the map,
// the route solver and the player's feet always agree.
export function terrainAt(x, y, waterLevel) {
  if (Math.abs(x - 1300) < 260 && y > 720 && y < 960) return 'road'; // the dam causeway stays dry
  const s = WATER_SCALES[waterLevel];
  const lake = ellipseField(LAKE, x, y), marsh = ellipseField(MARSH, x, y);
  if (lake < s.lake * s.lake || marsh < s.marsh * s.marsh) return 'water';
  if (lake < 1.35 || marsh < 1.3) return 'mud';
  if (y < 300 - 60 * Math.sin(x / 420)) return 'rock';
  for (const road of ROADS) if (distToPolyline(road, x, y) < 34) return 'road';
  if (distToPolyline(RIVER, x, y) < 40) return waterLevel === 0 ? 'mud' : 'water';
  if ((x > 1500 && y < 620) || (x < 620 && y < 560)) return 'forest';
  if (x > 1980) return 'terrace';
  return 'field';
}

export function floodedLandmarks(waterLevel) {
  return LANDMARKS.filter((l) => l.kind !== 'wheel' && terrainAt(l.x, l.y + 40, waterLevel) === 'water');
}

// Deterministic scatter so trees and speckles never move between frames.
export function seededScatter(count, seed, accept) {
  let state = seed >>> 0;
  const rnd = () => (state = (state * 1664525 + 1013904223) >>> 0) / 4294967296;
  const out = [];
  while (out.length < count) {
    const x = 60 + rnd() * (WORLD.w - 120), y = 120 + rnd() * (WORLD.h - 200);
    if (accept(x, y, rnd)) out.push({ x, y, r: rnd() });
  }
  return out;
}
