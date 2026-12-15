# best-spot-the-difference-game-20261215-0400

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/shieui/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/shieui/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Double Take — Postcard Pairs**, an original spot-the-difference game. Two
near-identical postcards sit side by side; click every difference in either
picture before the clock runs out. Three hand-drawn procedural scenes raise
the stakes: Harbour Market (10 differences), Alpine Village at dusk (12,
smaller and sneakier), and the Observatory Garden by starlight (14).
Differences hide by design — colour swaps, missing gulls and smoke puffs,
price signs that change their number, a shutter swung shut, Saturn losing
its ring. Found differences get a gold ring and a numbered badge on **both**
pictures, a big counter tracks how many remain, wrong clicks cost 8 seconds
and one of five hearts, hints pulse a green ring around a hiding place, and
chaining finds quickly builds a combo multiplier. Keyboard play is fully
supported (arrows + Enter, Tab switches picture, H hint, P pause, R restart,
M mute) and every sound is synthesised with WebAudio — no audio files, no
network, no build step.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 in desktop Chrome
```

Or hand the entry in exactly as the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are reproducible staged renders: open
`game/index.html?shot=cover` (also `alpine`, `observatory`, `complete`,
`title`) — see `shots.json`.

Source layout: `game/src/scenes.js` paints the three postcards,
`differences.js` is the answer key, `render.js` draws the frame and markers,
`input.js` translates mouse and keyboard, `audio.js` synthesises the chimes,
`shots.js` stages screenshot states, and `main.js` holds the rules.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
