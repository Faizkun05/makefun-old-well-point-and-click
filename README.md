# The Old Well: Whispers of the Bucket

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Faizkun05/makefun-old-well-point-and-click/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Faizkun05/makefun-old-well-point-and-click/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

An original light horror-comedy point & click adventure, built for the
[make.fun "Make the best point and click game" bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

*Sumur Tua: Bisikan Ember* — Jang hears whispering from the family well at
midnight and meets Nyi Ember, a friendly ghost whose head has been stuck
inside a wooden bucket since 1962. Free her with cooking oil (guarded by
Momo the cat, who accepts cracker bribes), find the brass key hidden in the
bucket, open the hallway cabinet, wake Dad with a bucket drum solo, and put
the torn family photo back together so Nyi Ember can come home.

## Play

Serve the static game and open it in desktop Chrome — no build step, no
network requests, everything is drawn and synthesized in code:

```sh
node serve.ts
# open http://localhost:8080
```

- Click the ground to walk, double-click to hurry
- Click sparkling hotspots to look, talk and take; hover shows their names
- Select an inventory item, then click where it belongs
- Arrow keys / WASD walk, `E` uses the nearest hotspot, `1`–`8` select items
- `H` shows every hotspot labelled with a contextual hint, `M` mutes

## What's inside

- 3 procedurally painted rooms: the moonlit well yard, Mom's kitchen and
  the dark hallway (with a flashlight beam)
- A story-driven puzzle chain: crackers → cat → cooking oil → bucket →
  brass key → cabinet → sleeping Dad → family photo → ending
- An NPC who remembers what you did, dialogue choices, typewriter text
- Procedural WebAudio sound: crickets, drips, a cat meow, a bucket pop
- Source split by job under `game/src/`: `story.js` (items, rooms,
  hotspots), `state.js`, `logic.js` (puzzles and conversations),
  `paint-rooms.js`, `paint-actors.js`, `render.js`, `audio.js`,
  `shots.js`, `main.js` (input and loop)

## Handing it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored `vendor/makefun-game.ts` from the make.fun kit, unchanged.

## License

MIT — see [LICENSE](LICENSE).
