/* Capture key game frames as PNGs for visual QA. */
'use strict';
const fs = require('fs');
const path = require('path');
const { loadGame, sleep, waitFor } = require('./harness');
const { RecCtx, rasterize, pngEncode } = require('./raster');

async function main() {
  const outDir = path.join(__dirname, 'frames');
  fs.mkdirSync(outDir, { recursive: true });
  const { w } = loadGame();
  const d = w.document;
  const $ = id => d.getElementById(id);

  // replace getContext with recorder
  const frames = {};
  w.HTMLCanvasElement.prototype.getContext = function () {
    if (!this._rec) this._rec = new RecCtx(this.width || 960, this.height || 540);
    return this._rec;
  };
  const snap = (name, id) => {
    const cv = $(id); const rec = cv._rec;
    if (!rec) { console.log('no frame for', id); return; }
    const png = pngEncode(rasterize(rec.ops, rec.W, rec.H), rec.W, rec.H);
    fs.writeFileSync(path.join(outDir, name + '.png'), png);
    console.log('wrote', name + '.png', rec.ops.length, 'ops');
  };

  // 1. menu (re-render with recorder attached)
  w.__PS.S.settings.auto = true;
  d.querySelector('[data-go="garage"]').click();
  d.querySelector('[data-go="menu"]').click();
  await sleep(100);
  snap('01-menu', 'menuCar');

  // 2. garage — browse to SHINOBI (paint pink default) and customise
  d.querySelector('[data-go="garage"]').click();
  for (let i = 0; i < 7; i++) $('nextCar').click();
  snap('02-garage-gtr', 'garageCar');
  const sw = d.querySelector('#paintRow .swatch[data-p="#0a5"]');
  if (sw) sw.click();
  const wo = d.querySelector('#wheelRow .wheelOpt[data-w="2"]');
  if (wo) wo.click();
  $('spoilerChk').checked = true;
  $('spoilerChk').dispatchEvent(new w.Event('change'));
  snap('03-garage-custom', 'garageCar');

  // 3. race countdown — Neon City
  w.__PS.S.sel = 0;
  d.querySelector('[data-go="menu"]').click();
  w.__PS.startRace({ opp: 3, diff: 1, dist: 402, track: 0, rew: 2000, aiNos: true });
  await waitFor(() => w.__PS.R && w.__PS.R.countStep >= 2, { timeout: 5000, label: 'count 2' });
  snap('04-race-countdown', 'raceCv');

  // 4. mid race — player accelerating, opponent close
  await waitFor(() => w.__PS.R.phase === 'race', { timeout: 6000, label: 'GO' });
  w.dispatchEvent(new w.KeyboardEvent('keydown', { code: 'Space', bubbles: true }));
  await waitFor(() => w.__PS.R.player.dist > 60, { timeout: 10000, label: '60m' });
  // put opponent slightly ahead for a good shot
  w.__PS.R.opp.dist = w.__PS.R.player.dist + 12;
  await sleep(150);
  snap('05-race-neon', 'raceCv');
  w.dispatchEvent(new w.KeyboardEvent('keyup', { code: 'Space', bubbles: true }));

  // 5. industrial track, near finish
  w.__PS.startRace({ opp: 7, diff: 2, dist: 402, track: 1, rew: 2000 });
  await waitFor(() => w.__PS.R.phase === 'race', { timeout: 6000, label: 'GO2' });
  w.dispatchEvent(new w.KeyboardEvent('keydown', { code: 'Space', bubbles: true }));
  await waitFor(() => w.__PS.R.player.dist > 300, { timeout: 20000, label: '300m' });
  w.__PS.R.opp.dist = w.__PS.R.player.dist - 8;
  await sleep(150);
  snap('06-race-industrial', 'raceCv');
  w.dispatchEvent(new w.KeyboardEvent('keyup', { code: 'Space', bubbles: true }));

  console.log('done');
  process.exit(0);
}
main().catch(e => { console.error(e); process.exit(1); });
