# makefun-point-click-game

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/IndraPangestuu/makefun-point-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/IndraPangestuu/makefun-point-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

The Tin Lantern of Vell Harbor: a point and click adventure in one harbor night. The lamp has been cold for three nights and three boats are lost in the fog. Pell has until the midnight bell to light it.

Puzzles come from the story, not from combining everything with everything:

- Open the crate on the pier. It holds an oil can and a rusty key.
- Miren, the net-mender, lost her spectacles. Whether you help her is your choice, and she remembers it.
- The spectacles hang on a nail under the tide board. Miren rewards you with her grandfather's lens cloth.
- The rusty key opens the lighthouse door.
- In the lamp room, oil the lamp and clean its lens. Whichever comes second lights it.

Controls: left click walks or acts, right click looks, click an inventory item then a thing to use it. Keys: arrows walk, Tab picks a thing, Enter acts, L looks, 1 to 5 pick an item, 1 and 2 answer a question, R restarts after the ending.

Everything is drawn in code with the canvas API. No image, sound or font file is loaded, and the game makes no network request.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Build the dossier the way the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` loads the classic scripts in `game/src/`, one job each: `config.js` numbers, `art.js` pictures, `world.js` flags and inventory, `data.js` items, scenes and puzzles, `dialogue.js` the line box, `inventory.js` the item strip, `player.js` walking, `input.js` mouse and keys, `game.js` the loop.
- `main.ts` copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `vendor/makefun-game.ts` is make.fun's library, unchanged.
- `screenshots/` holds four real renders from the game, taken in the browser.

Licensed under the MIT License (see `LICENSE`).
