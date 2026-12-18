# PIXEL SHIFT: DRAG RACING
Complete 2D pixel-art drag racing game (HTML5 Canvas + vanilla JS, no dependencies).

## Launch
```
cd pixel-shift-drag-racing
python3 -m http.server 8000
# open http://localhost:8000
```
Or open `index.html` directly in a browser.

## Features
- 10 fictional vehicles (Bavaria M3/M4, Ingolstadt RS, Stuttgart AMG, Shinobi GT-R, Apex Supra, Liberty V8) with distinct detailed pixel sprites, per-brand identities (kidney grilles, single-frame grilles, luxury front ends — original fictional designs, no real logos), unique stats, prices, gearboxes (6–7 gears per car) and redlines
- **Vehicle graphics drawn entirely in code** (no image loading — sprite-sheet light and fast on mobile): bumpers, headlights/taillights, windows, mirrors, rims/tyres with rotating spokes + brake calipers, grilles, diffusers, exhausts, skirts, door lines, panel shading, reflections
- **Animation states**: idle (exhaust puffs, headlight beams, engine vibration, suspension float), acceleration (rear squat, wheel rotation), high speed (faster wheel spin, faster background scroll, motion lines), gear shift (acceleration dip, RPM animation, shift flash), NOS (exhaust flame, speed lines, HUD indicator), tyre spin (smoke, reduced traction), finish (confetti + results)
- Garage: large **rear three-quarter** car preview with side / rear / front view toggles; buy/select, 12 paints, 5 wheel styles, spoiler — all saved
- Upgrade shop: Engine / Turbo / Tyres / Gearbox / NOS, 5 levels each, all noticeably affect race physics (power, traction/launch, top speed, shift performance, boost)
- Career: 5 stages × 3 events, locked progression, cash rewards
- Quick Race: 1/8 or 1/4 mile, 2 tracks (Neon City / Industrial), 3 difficulties
- **Faster arcade physics** with per-car acceleration/top speed/weight/traction/gear ratios/RPM/launch/NOS differences; sim-tuned so the speedometer matches actual movement (speedo, tach, gears, sound, background scroll and wheel rotation all driven by the same physics); coasting deceleration, speed-dependent braking
- Racing: staging countdown (READY→3→2→1→GO), false-start penalty, reaction time, RPM green/yellow/red zones, shift timing bonus/penalty, automatic or manual transmission, NOS with charge meter, AI using identical physics
- HUD: position, distance, time, opponent, tachometer with needle + SHIFT light, gear, speed, NOS bar, brake indicator
- Results: winner, times, reaction, trap speed, cash, personal bests + Leaderboard
- Sound: WebAudio synth 2-oscillator engine tone that follows RPM (with lowpass filter + NOS layer), beeps/music, volume + mute in Settings
- Save: localStorage (cash, cars, upgrades, customisation, career, PBs, settings) + reset with confirmation

## Controls
| Action | Keyboard | Touch |
| --- | --- | --- |
| Gas | `W` / `↑` / `SPACE` | **GAS** (large) |
| Brake | `S` / `↓` | **BRAKE** (large) |
| Shift up | `SHIFT` / `E` | **SHIFT** |
| NOS | `N` | **NOS** |
| Pause | `ESC` | **⏸** (small) |

Held inputs stay held while pressed and release cleanly (`pointerup` / `pointercancel` /
`pointerleave`, multi-touch safe, no stuck buttons). Menu typing and navigation never
have their keys swallowed — race-only shortcuts are only active during a race.

## Testing
Automated QA suite (jsdom, **175 assertions** covering the full spec checklist —
navigation, countdown/false start, physics, AI launch, gears, NOS, purchases,
upgrades, career unlocking, save/load/corrupt-save/reset, touch + keyboard,
**vehicle graphics & per-car configs**, **input safety**, and **driving feel**
(0-100 target, animation states, coasting, braking, NOS)):
```
cd test && npm install && npm test
```
`npm run capture` (in test/) renders key frames to `test/frames/*.png` for
visual inspection via a built-in canvas→PNG rasterizer (no browser needed).
