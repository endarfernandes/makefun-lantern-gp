# LANTERN GP — Night Market Grand Prix

[![make.fun bounty](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/endarfernandes/makefun-lantern-gp/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/endarfernandes/makefun-lantern-gp/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)

Three laps through a lantern-lit coastal night market against seven rival
karts. Drift the corners to charge a boost, grab item boxes, dodge the soap
slicks — and take the podium under the string lights.

## Play

Open `game/index.html` in a desktop browser. No build step, no network,
no external assets — the track, karts and market are painted in canvas code
and every sound is WebAudio synthesis.

## Controls

- Arrows / WASD — steer, gas, brake
- Shift — drift (hold through a turn, release to boost)
- Space / E — use item
- P / Esc — pause · H — help · M — mute
- Touch devices get on-screen pedals and steer buttons

## The race

- 8-kart grid, live position tower, lap counter and course minimap
- Items: Lantern Boost, Chili Pepper, Soap Slick, Bubble Shield
- Drift-charge boost tiers, boost pads, off-road slowdown, kart collisions
- Countdown start, best-lap timing, podium ceremony at the finish

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` and writes `dossier.json` with the vendored
make.fun library in `vendor/makefun-game.ts`.
