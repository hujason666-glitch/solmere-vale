# Solmere Vale — an open-world lantern quest

![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg)
![rank](https://make.fun/badge/best-open-world-game-20261224-0000/hujason666-glitch/solmere-vale/rank.svg)
![reward](https://make.fun/badge/best-open-world-game-20261224-0000/hujason666-glitch/solmere-vale/reward.svg)

An entry for the [make.fun](https://make.fun) competition
[Make the best open world game](https://make.fun/bounty/best-open-world-game-20261224-0000).

A storybook open-world exploration game set in a dusk valley: 8 named regions,
9 landmarks, a road network, villages with named NPCs, and a 5-stage quest
chain that ends with lighting the beacon. Ride your horse Cinder, collect star
shards, read lore stones, and watch the lanterns come on.

## Play

Open `game/index.html` in a desktop browser, or run `node serve.ts` and visit
http://localhost:8080. No build step, no network: plain static files.

- WASD / arrow keys: move (Shift to sprint)
- Mouse click: pathfind, scroll: zoom
- E: interact, F: mount/dismount, M: map, 0: mute

## Layout

- `game/` — the playable game (index.html + src/ modules)
- `screenshots/` — in-game screenshots
- `main.ts` — entrypoint that copies game/ and screenshots/ to the output and
  writes dossier.json
- `vendor/makefun-game.ts` — the kit's library, unchanged

MIT licensed. See LICENSE.
