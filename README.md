# SALT LINE

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/Rheinma/turnwater/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/Rheinma/turnwater/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

**6 REGIONS · 18 SUBSTATIONS · 6 MODULES · 4 ENDINGS**

Run a 5,400 × 3,600 salt basin reconnecting 18 substations before
harvester DANTE strips them. At every substation your cable only
reaches one lever: **A** powers the outpost (+22 SOULS, DANTE
unhindered) or **B** raises the detour gate (DANTE +220m, the
outpost goes dark). The choice is physical — two levers in the
dirt, cables you can see, consequences that stay on the map.

Six regions — cracked salt flats, old pipe canyon, brine terraces,
terrace mine, reflector woods, crater dam — are webbed by haul
roads. A route solver over that same road graph proves all 18
substations reachable, and DANTE reroutes when a detour gate
blocks his road. Six field modules unlock as the grid grows, and
the campaign ends one of four ways: Whole Network, Kind Peace,
Split Basin, or Harvester Wins.

## How to play

Walk with **WASD** or the arrow keys, throw a lever with **E**,
open the basin atlas with **M**. The HUD keeps one verdict in
front of you — DANTE's distance in metres — with GRID and SOULS
beside it.

## Repository layout

The game ships as one page, `game/index.html`, canvas only, no
libraries and no network, so it opens in desktop Chrome and plays
fully offline. `main.ts` is the staging step: it copies `game/`
and `screenshots/` to the output directory and writes the entry
dossier there.
