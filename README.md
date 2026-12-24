# TURNWATER

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/Rheinma/turnwater/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/Rheinma/turnwater/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

**Every road in the valley is a river asleep. Wake one, and two villages go under.**

Wren has to carry the Seedheart across the watershed and plant it at
the Stone Shrine before Bram turns the Great Wheel back. The choice
sits at the wheel: flood the valley and raft the fast water while the
Mill and the Market drown, drain it and walk the dry road with every
village safe, detour through the sluice, spend a sluice charge to
lock a low village dry, or simply hold the wheel and lose time.

There are twelve valleys and three tides, six landmarks in each, and
none of it is decoration. A route solver searches the same graph the
forecast panel prices, and proves before you commit that every one of
the 36 runs can be finished with zero villages lost. The watershed
atlas, the riverman's codex and the dawn ledger are working screens
fed by that simulation: scope counts, landmark states and run
telemetry all come from the run itself.

## How to play

Walk with **WASD** or the arrow keys, hold **Shift** to run, and use
**E** to interact — at the Stone Shrine, E plants the Seedheart.
Decisions live on the number row: **1** floods and rafts, **2** drains
and walks, **3** takes the detour, **4** locks the sluice, **5** holds
the wheel. **M** opens the watershed atlas, **K** the riverman's
codex, and **F** toggles the forecast panel. Cards and dock buttons
accept clicks too.

## Repository layout

The game ships as one page, `game/index.html`, with three.js vendored
beside it at `game/vendor/three.min.js`, so it opens in desktop Chrome
and plays fully offline. `main.ts` is the staging step: it copies
`game/` and `screenshots/` to the output directory and writes the
entry dossier there.
