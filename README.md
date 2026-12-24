# TURNWATER

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/Rheinma/turnwater/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/Rheinma/turnwater/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

**Every road here is a river asleep. Wake one, and two villages go under.**

Carry the Seedheart from Orchard Steps to the Stone Shrine before dawn.
One verb rules the valley: turn the Great Wheel. Flood it and the marsh
road becomes a river you raft in minutes — while Millrace Mill and the
Market of Reeds go under water. Drain it and you walk the dry lakebed,
every village safe, while Bram the keeper strides dry-shod to turn the
wheel back. The forecast panel prices both crossings with a real route
solver over the same terrain your feet and raft obey, and the map is
drawn from the same data as the world, so map and terrain always agree.

Six landmarks, three water levels, two crossings, nine task steps:
take the Seedheart, read Sella's gauge, choose flood or drain, turn
the wheel, cross what your choice made, trade with Pim, take Rook's
warm stone, outrun Bram, and plant the heart as the dawn breaks.

## Controls

- **WASD / arrow keys** — move · **Shift** — run
- **E** — talk, take, board or leave the raft, plant the Seedheart
- **1 / 2** at the wheel (or click the panel) — flood / drain
- **M** — full valley map

## Layout

- `game/index.html` — opens in desktop Chrome, plays offline, no network
- `game/src/world-data.js` — landmarks, basins, roads, terrain truth
- `game/src/route-forecast.js` — Dijkstra route solver behind the forecast
- `game/src/render-world.js` — valley, horizon, water, route paths
- `game/src/render-actors.js` — named people, landmarks, the Great Wheel
- `game/src/render-hud.js` — task ribbon, minimap, forecast, catalogue
- `game/src/game-state.js` — the nine-step chain and Bram's intent
- `game/src/main.js` — loop, input, camera, staged screenshot states
- `main.ts` — copies `game/` and `screenshots/` to the output directory

Screenshots show staged moments of real play states: the choice at the
wheel, the flood crossing, the narrowing map, and the dawn catalogue.
