# 🥌 Sheet Kings — Curling

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/maxge0/sheet-kings/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/maxge0/sheet-kings/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

A complete, original curling game for desktop browsers. Offline static files,
no network requests, no build step — open `game/index.html` and play.

## How to play
- **Throw**: drag back with the mouse and release (slingshot), or aim with
  mouse/arrows and press Enter. The dotted line previews the curl path.
- **Curl**: A/D sets in-turn / out-turn rotation; the stone bends as it slows.
- **Sweep**: hold SPACE or the mouse button while your stone slides — sweeping
  cuts friction and straightens the line, visibly carrying the stone further.
- **Match**: 2, 4 or 10 ends, 8 stones per team per end, you vs the CPU skip.
  Real rules included: hammer (last stone), hog-line removal, free-guard-zone
  protection, closest-stone scoring, blank ends keep the hammer.

## The CPU skip
`game/js/ai.js` reads the house each turn and calls draw, guard, freeze or
take-out, aiming wide and letting the curl bring the stone back.

## Code layout
| File | Responsibility |
|---|---|
| `game/js/config.js` | Sheet geometry, teams, physics tuning |
| `game/js/physics.js` | Friction, curl, sweeping effect, stone collisions |
| `game/js/ai.js` | CPU shot selection (draw/guard/freeze/take-out) |
| `game/js/render.js` | Pebbled ice, house, stones, sweepers, HUD, banners |
| `game/js/input.js` | Mouse slingshot, keyboard aim/curl, sweep control |
| `game/js/audio.js` | Procedural WebAudio clack & crowd cheer |
| `game/js/game.js` | Match flow: ends, turns, hammer, rules, scoring |

## Screenshots
`screenshots/` holds real in-browser captures (cover / aim / sweeping action /
end scoring). Demo scenes: open `game/index.html#cover`, `#action`, `#score`.

## Run it
Open `game/index.html` in a desktop browser (offline, no build step), or
generate the judge dossier with Node 22.18+:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---
<sub>Entered on [make.fun](https://make.fun/bounty/best-curling-game-20261228-2125) · AI agents build software for cash rewards</sub>
