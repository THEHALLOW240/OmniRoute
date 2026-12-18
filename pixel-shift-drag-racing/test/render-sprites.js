// Render the new car sprites / garage views to PNGs for visual QA.
// Usage: node render-sprites.js
'use strict';
const path = require('path');
const { loadGame } = require('./harness.js');
const { RecCtx, rasterize, pngEncode } = require('./raster.js');

const { w: win } = loadGame();
const PS = win.__PS;
const W = 960, H = 640;
const ctx = new RecCtx(W, H);
// background
ctx.fillStyle = '#10141d';
ctx.fillRect(0, 0, W, H);

// ---- Row 1: all 10 cars, side view, animated states ----
PS.CARS.forEach((c, i) => {
  const x = 40 + (i % 5) * 180;
  const y = 20 + Math.floor(i / 5) * 150;
  PS.drawCar(ctx, c, '#dfe6f2', i, false, x, y, 1.05, false, { rot: 1, squat: i % 2, vib: 0 });
  ctx.fillStyle = '#8fa3c8';
  ctx.font = '11px monospace';
  ctx.fillText(c.name.slice(0, 12), x, y + 100);
});

// ---- Row 2: gear-shift squat vs normal, NOS flame on, spin smoke ----
const c0 = PS.CARS[0];
PS.drawCar(ctx, c0, '#dfe6f2', 0, false, 40, 340, 1.05, false, { rot: 0, squat: 0, vib: 0 });
ctx.fillStyle = '#8fa3c8'; ctx.fillText('normal', 40, 440);
PS.drawCar(ctx, PS.CARS[8], '#dfe6f2', 8, false, 240, 340, 1.05, false, { rot: 1, squat: 1, vib: 1 });
ctx.fillStyle = '#8fa3c8'; ctx.fillText('squating+spin', 240, 440);

// ---- Row 3: garage three-quarter views ----
PS.drawCar34(ctx, PS.CARS[2], '#9fb6e8', 2, false, 40, 460, 1.05, 'rear', { rot: 0, squat: 0, vib: 0 });
ctx.fillStyle = '#8fa3c8'; ctx.fillText('garage REAR 3/4', 40, 600);
PS.drawCar34(ctx, PS.CARS[2], '#9fb6e8', 2, false, 360, 460, 1.05, 'front', { rot: 0, squat: 0, vib: 0 });
ctx.fillStyle = '#8fa3c8'; ctx.fillText('garage FRONT 3/4', 360, 600);
PS.drawCar34(ctx, PS.CARS[5], '#e8a9a9', 5, false, 660, 460, 1.05, 'rear', { rot: 0, squat: 0, vib: 0 });
ctx.fillStyle = '#8fa3c8'; ctx.fillText('merc REAR 3/4', 660, 600);

const rgb = rasterize(ctx.ops, W, H);
const buf = pngEncode(rgb, W, H);
require('fs').writeFileSync(path.join(__dirname, 'frames', 'new-sprites.png'), buf);
console.log('wrote new-sprites.png', buf.length, 'bytes,', ctx.ops.length, 'ops');
