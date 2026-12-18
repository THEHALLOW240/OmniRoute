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
- 10 fictional vehicles (Bavaria M3/M4, Ingolstadt RS, Stuttgart AMG, Shinobi GT-R, Apex Supra, Liberty V8) with unique detailed pixel sprites, stats, prices
- Garage: buy/select, 12 paints, 5 wheel styles, spoiler — all saved
- Upgrade shop: Engine / Turbo / Tyres / Gearbox / NOS, 5 levels each, all affect race physics
- Career: 5 stages × 3 events, locked progression, cash rewards
- Quick Race: 1/8 or 1/4 mile, 2 tracks (Neon City / Industrial), 3 difficulties
- Racing: staging countdown (READY→3→2→1→GO), false-start penalty, reaction time, 7 gears, RPM zones (green/yellow/red), shift timing bonus/penalty, auto-transmission option, NOS with charge meter, AI using identical physics
- HUD: position, distance, time, opponent, tachometer with needle + SHIFT light, gear, speed, NOS bar
- Results: winner, times, reaction, trap speed, cash, personal bests + Leaderboard
- Sound: WebAudio synth engine/beeps/NOS/music, volume + mute in Settings
- Save: localStorage (cash, cars, upgrades, customisation, career, PBs, settings) + reset with confirmation
- Controls: SPACE/W gas, SHIFT/E shift, N NOS, ESC pause; touch GAS/SHIFT/NOS pedals on mobile

## Testing
Automated QA suite (jsdom, 140 assertions covering the full spec checklist —
navigation, countdown/false start, physics, AI launch, gears, NOS, purchases,
upgrades, career unlocking, save/load/corrupt-save/reset, touch + keyboard):
```
cd test && npm install && npm test
```
`npm run capture` (in test/) renders key frames to `test/frames/*.png` for
visual inspection via a built-in canvas→PNG rasterizer (no browser needed).
