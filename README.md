# The Last Lighthouse — a point-and-click adventure

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/kuntinku/the-last-lighthouse-2/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/kuntinku/the-last-lighthouse-2/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

**The Last Lighthouse** is a complete, original point-and-click adventure that plays
offline in a desktop browser from its own files. It was built for the
[make.fun "Make the best point and click game" bounty](https://make.fun/c/best-point-and-click-game-20261206-2000).

## The story

The lamp has gone out on the worst night of the year, and the *Meridian* is coming
in blind. You are **Wren**, the lighthouse keeper's apprentice, and you have one
night to relight the great lamp before the ship reaches the rocks.

Talk to **Old Tam**, the keeper, who remembers everything you have done — and tells
a tale of the old days when you chat with nothing to show him. Fetch the oil, find
the key under the doormat, coax Marmalade the cat off the crank handle, walk down
to the jetty for a spare wick — the old one is burnt to a stump — then slip through
the trapdoor into the cellar, where a rusty key in a barrel opens the chest that
holds the spare prism, because the lens is cracked and no match will light it
without one. Clean the sooty glass, fit the wick and the prism, strike a match,
and haul the burning lamp into the lens, while the ship draws closer on the horizon
and thunder rolls in from the sea.

When the light is up, climb to the jetty once more and hoist the green flag, and
the *Meridian* will answer with her own lamp.

## How to play

- **Click** a person or a thing: Wren walks there and uses it.
- **Right-click** (or press `L`) to look at something and read about it.
- **Click an object in your pack**, then click a thing in the world to use it on that.
- **Arrow keys / A D** walk, **Tab** cycles hotspots, **Enter** uses the hovered one,
  **Esc** puts an item away, **M** mutes.
- The **? Hint** button asks Tam what to do next. The **Meridian meter** at the top
  shows how close the ship is — if she reaches the rocks, you get one more try.
- Five places to explore: the cliff, the cottage, the cellar, the jetty, and the
  lamp room. Sixteen steps stand between Wren and a lit lamp.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network, no assets: every picture and every sound is drawn and
synthesised in code (plain canvas 2D and WebAudio) — wind, gulls, water, distant
thunder and the drip in the cellar. The screenshots in `screenshots/` are real
renders of the game, staged with `?shot=cliff|cottage|jetty|lamproom` (see
`shots.json`).

## The code

| File | One job |
| --- | --- |
| `game/src/main.js` | Boot, the game loop, the screens in between |
| `game/src/world.js` | Scenes, hotspots, items and the puzzle chain |
| `game/src/dialogue.js` | Every word, and how Tam remembers what you did |
| `game/src/art.js` | Every picture: the cliff, the cottage, the cellar, the jetty, the lamp room, the dawn |
| `game/src/render.js` | The frame: scene, actors, dialogue box, inventory strip |
| `game/src/input.js` | Pointer and keyboard, and what the cursor says |
| `game/src/inventory.js` | The pack: what Wren carries, what is selected |
| `game/src/audio.js` | Wind, gulls, thunder, drips and chimes, all synthesised |
| `game/src/config.js` | Tuning, palette and layout constants |
| `game/src/random.js` | Seeded random, so the screenshots are the same every run |
| `game/src/shots.js` | The deterministic screenshot scenes |
| `main.ts` | Hands the game in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` |

## License

MIT — see [LICENSE](LICENSE).
