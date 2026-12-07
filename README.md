# Kopi Terakhir — The Last Cup

[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/mrpseudonym404/makefun-point-and-click-20261206/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/mrpseudonym404/makefun-point-and-click-20261206/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![competition](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

A point-and-click game. Warung Senja, a roadside coffee stall in Yogyakarta,
2:47 AM on a rainy night — its last night before demolition at dawn. Sari, 24,
must brew Pak Darno, 71, the exact coffee his late wife ordered. The recipe
lives only in three memories he shares if she listens.

Three puzzles, all solved by listening — never by combining items:

1. **The song** — tune the old radio to keroncong 92.1 FM, the song from 1978.
2. **The drawer** — show Darno the 1978 photo, then knock twice, gently, like
   his wife did. The drawer has been rain-swollen shut since the 2019 flood.
3. **The brew** — read the recipe card and brew it: two sugars, one slice of
   ginger, stir once with wood, clockwise. Darno corrects every wrong choice
   with a memory, so you can never get stuck.

Darno remembers your mistakes and your kindnesses. Play the dangdut station
once and he will bring it up at the ending.

## How to play

- Click a hotspot — Sari walks there and acts, in one click.
- Click an inventory item (or press `1` / `2`) to pick it up, then click
  Pak Darno to use it on him. Foto Lama shows him the photo; Sendok Kayu
  brews the coffee once the recipe card has been read.
- `Tab` cycles hotspots, `Space` or click advances dialogue, `Esc` closes it.
- Inventory: exactly two starting items, Foto Lama and Sendok Kayu. Neither
  combines with anything; each has exactly one use.

## Run it

```sh
node serve.ts --port 8901   # serves game/ at http://127.0.0.1:8901
```

## Hand it in

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
```

## Files

- `game/src/config.js` — pitch, palette, geometry, hotspots, items, dialogue
- `game/src/random.js` — seeded RNG (mulberry32)
- `game/src/scene.js` — the room as data: layers, decor, hotspot definitions
- `game/src/paint.js` — the canvas painter: backdrop, characters, hotspot glow
- `game/src/hud.js` — dialogue bar, inventory strip, hover tooltip, cursor
- `game/src/world.js` — pure state machine: flags, puzzles, win condition
- `game/src/dialogue.js` — dialogue lines, queue, typewriter
- `game/src/input.js` — pointer hit-testing, keyboard
- `game/src/staging.js` — deterministic `?shot=` staging for screenshots
- `game/src/main.js` — boot + fixed-step loop + shot hook
- `main.ts` — hand-in program (copies game/ + screenshots/, writes dossier)
- `vendor/makefun-game.ts` — the kit's dossier library, copied unchanged
