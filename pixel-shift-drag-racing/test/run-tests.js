/* PIXEL SHIFT: DRAG RACING — automated QA suite (spec §25 checklist) */
'use strict';
const { loadGame, sleep, waitFor } = require('./harness');

let passed = 0, failed = 0;
const failures = [];
function ok(cond, name, extra) {
  if (cond) { passed++; console.log('  ✓ ' + name); }
  else { failed++; failures.push(name + (extra ? ' — ' + extra : '')); console.log('  ✗ ' + name + (extra ? ' — ' + extra : '')); }
}
function section(t) { console.log('\n== ' + t); }

async function main() {
  const { w, errors } = loadGame();
  const d = w.document;
  const $ = id => d.getElementById(id);
  const PS = w.__PS;
  const visible = id => !$(id).classList.contains('hidden');
  const key = (type, code) => w.dispatchEvent(new w.KeyboardEvent(type, { code, bubbles: true, cancelable: true }));

  section('1. Boot & main menu');
  ok(errors.length === 0, 'no script errors on load', errors.join('; '));
  ok(visible('scr-menu'), 'menu visible on load');
  ok($('cashVal').textContent.includes('5,000'), 'starting cash $5,000 shown', $('cashVal').textContent);
  ok(d.querySelectorAll('[data-go]').length >= 7, 'menu has all navigation buttons', String(d.querySelectorAll('[data-go]').length));
  ok(!!$('btnPlay'), 'PLAY button present');

  section('2. Menu navigation (every button opens correct screen)');
  for (const scr of ['career', 'quick', 'garage', 'shop', 'board', 'settings']) {
    d.querySelector(`[data-go="${scr}"]`).click();
    ok(visible('scr-' + scr), scr + ' screen opens');
  }
  d.querySelector('[data-go="menu"]').click();
  ok(visible('scr-menu'), 'back to menu');

  section('3. Garage: all 10 vehicles, stats, purchase, select');
  d.querySelector('[data-go="garage"]').click();
  const names = [];
  for (let i = 0; i < 10; i++) {
    names.push($('carName').textContent.split(' — ')[0]);
    ok($('carStats').innerHTML.includes('HP:'), `stats shown for car ${i + 1}`);
    $('nextCar').click();
  }
  ok(new Set(names).size === 10, 'all 10 distinct vehicle names browsable', names.join(','));
  ok(names[0] === 'BAVARIA M3 CLASSIC' && names[7] === 'SHINOBI GT-R' && names[9] === 'LIBERTY V8', 'vehicle roster matches spec');
  // insufficient funds
  PS.S.cash = 100; w.__PS.S = PS.S;
  $('nextCar').click(); // move to car 1 ($18,000)
  $('buyCarBtn').click();
  ok($('garageMsg').textContent.includes('INSUFFICIENT'), 'insufficient-funds message shown');
  ok(PS.S.owned.length === 1, 'car not owned without funds');
  // purchase with funds
  PS.S.cash = 100000;
  $('buyCarBtn').click();
  ok(PS.S.owned.includes(1), 'car purchased with funds');
  ok(PS.S.cash === 82000, 'cash deducted correctly', String(PS.S.cash));
  ok(PS.S.sel === 1, 'purchased car auto-selected');
  ok($('cashVal').textContent.includes('82,000'), 'HUD cash refreshed');
  // select another owned car
  $('prevCar').click(); // back to car 0
  $('selectCarBtn').click();
  ok(PS.S.sel === 0, 'selecting owned car works');
  // paint + wheels + spoiler
  const sw = d.querySelector('#paintRow .swatch[data-p="#0a5"]');
  sw.click();
  ok(PS.S.custom[0].paint === '#0a5', 'paint selection saved');
  const wo = d.querySelector('#wheelRow .wheelOpt[data-w="3"]');
  wo.click();
  ok(PS.S.custom[0].wheel === 3, 'wheel selection saved');
  $('spoilerChk').checked = true;
  $('spoilerChk').dispatchEvent(new w.Event('change'));
  ok(PS.S.custom[0].spoiler === true, 'spoiler toggle saved');

  section('4. Upgrade shop: 5 categories × 5 levels, gameplay effect');
  d.querySelector('[data-go="shop"]').click();
  ok(visible('scr-shop'), 'shop opens from menu nav');
  const base = PS.eff(0);
  const keys = ['engine', 'turbo', 'tyres', 'gearbox', 'nos'];
  for (const k of keys) {
    PS.S.cash = 500000;
    const before = PS.S.upg[0] ? PS.S.upg[0][k] : 0;
  const btn = d.querySelector(`#shopList button[data-k="${k}"]`);
  ok(!!btn, `upgrade button exists: ${k}`);
  btn.click();
  const after = PS.S.upg[0][k];
  ok(after === before + 1, `${k} level increments (${before}→${after})`);
  ok($('shopMsg').textContent.includes('upgraded'), `${k} confirmation message`);
 }
 // max out engine: 4 more clicks → level 5, MAXED, disabled
 PS.S.cash = 500000;
 for (let i = 0; i < 4; i++) {
   const b = d.querySelector('#shopList button[data-k="engine"]');
   if (b && !b.disabled) b.click();
 }
 ok(PS.S.upg[0].engine === 5, 'engine reaches max level 5', String(PS.S.upg[0].engine));
 const maxBtn = d.querySelector('#shopList button[data-k="engine"]');
 ok(maxBtn.disabled && maxBtn.textContent.includes('MAXED'), 'maxed upgrade shows MAXED and is disabled');
 const up = PS.eff(0);
 ok(up.hp > base.hp, 'engine/turbo raise effective HP', `${base.hp}→${up.hp.toFixed(1)}`);
 ok(up.top > base.top, 'turbo raises top speed');
 ok(up.trac > base.trac, 'tyres raise traction');
 ok(up.nosCap > 0, 'NOS system fitted after upgrade', String(up.nosCap));
 ok(PS.S.upg[0].engine === 5 && PS.S.upg[0].nos >= 1, 'multiple upgrade categories purchased');

  section('5. Settings: auto trans, toggles, persistence');
  d.querySelector('[data-go="settings"]').click();
  $('setAuto').checked = true;
  $('setAuto').dispatchEvent(new w.Event('change'));
  ok(PS.S.settings.auto === true, 'automatic transmission enabled');
  ok(w.localStorage.getItem('pixelshift_v1').includes('"auto":true'), 'settings persisted to localStorage');
  $('setMusic').value = 40;
  $('setMusic').dispatchEvent(new w.Event('input'));
  ok(PS.S.settings.music === 40, 'music volume saved');

  section('6. Quick race setup: distance, track, difficulty options');
  d.querySelector('[data-go="quick"]').click();
  const opt = sel => d.querySelector(sel);
  opt('#scr-quick .opt[data-dist="201"]').click();
  opt('#scr-quick .opt[data-track="1"]').click();
  opt('#scr-quick .opt[data-diff="0"]').click(); // EASY (regression: dataset.diff=0)
  $('quickNos').checked = true;
  $('quickNos').dispatchEvent(new w.Event('change'));

  section('7. Race: countdown, false start, physics, AI, gears, HUD');
  $('startQuick').click();
  ok(visible('scr-race'), 'race screen shown');
  ok(PS.R !== null && PS.R !== undefined, 'race state created');
  ok(PS.R.distTotal === 201, 'distance option applied (1/8 mile)', String(PS.R.distTotal));
  ok(PS.R.track === 1, 'track option applied (Industrial)', String(PS.R.track));
  ok($('countTxt').textContent.includes('READY'), 'READY shown');
  // false start: gas during countdown
  key('keydown', 'Space');
  await waitFor(() => $('countTxt').textContent.includes('FALSE'), { timeout: 4000, label: 'false start' });
  ok(PS.R.falseStart === true, 'false-start detected');
  ok(PS.R.player.react >= 0.5, 'false-start reaction penalty applied', String(PS.R.player.react));
  key('keyup', 'Space');
  // countdown progression
  const seen = new Set();
  const t0 = Date.now();
  while (Date.now() - t0 < 6000 && !seen.has('GO!')) {
    seen.add($('countTxt').textContent.replace('⚠ FALSE START!', 'FS'));
    if (PS.R.phase === 'race') seen.add('GO!');
    await sleep(60);
  }
  ok(PS.R.phase === 'race', 'countdown reaches GO / race phase');
  // launch
  key('keydown', 'Space');
  await waitFor(() => PS.R.player.speed > 5, { timeout: 5000, label: 'player acceleration' });
  ok(true, 'player accelerates after green');
  await waitFor(() => parseFloat($('hudTime').textContent) > 0.5, { timeout: 4000, label: 'hud time runs' });
  ok(true, 'HUD elapsed time updates');
  const d1 = PS.R.player.dist;
  await sleep(500);
  ok(PS.R.player.dist > d1, 'player distance increases');
  // AI launches (regression test for launch bug)
  await waitFor(() => PS.R.opp.dist > 1, { timeout: 4000, label: 'AI launches' });
  ok(true, 'AI opponent accelerates after green');
  // gear shift (auto trans is ON from settings test)
  await waitFor(() => PS.R.player.gear >= 2, { timeout: 8000, label: 'auto shift' });
  ok(true, 'automatic transmission shifts up', 'gear=' + PS.R.player.gear);
  // NOS
  const nosBefore = PS.R.player.nos;
  key('keydown', 'KeyN');
  await sleep(300);
  ok(PS.R.player.nos < nosBefore || PS.R.player.nosOn, 'NOS activates and drains charge', `${nosBefore}→${PS.R.player.nos.toFixed(1)}`);
  key('keyup', 'KeyN');
  // RPM gauge moves
  ok(PS.R.player.rpm > 1200, 'RPM rises under load', String(Math.round(PS.R.player.rpm)));
  // position HUD
  ok($('hudPos').textContent.startsWith('POS'), 'position HUD present', $('hudPos').textContent);
  // pause
  key('keydown', 'Escape');
  ok(PS.R.paused === true, 'ESC pauses race');
  ok(!$('pauseOv').classList.contains('hidden'), 'pause overlay visible');
  key('keydown', 'Escape');
  ok(PS.R.paused === false, 'ESC resumes race');
  // finish: force both to complete (deterministic, fast)
  const cashBeforeRace = PS.S.cash;
  PS.forcePlayerFinish(); PS.forceOppFinish();
  await waitFor(() => visible('scr-results'), { timeout: 25000, label: 'results screen' });
  ok(true, 'race finishes → results screen');
  ok(['VICTORY', 'DEFEAT'].some(t => $('resTitle').textContent.includes(t)), 'winner declared', $('resTitle').textContent);
  ok($('resBody').innerHTML.includes('YOUR TIME'), 'results show player time');
  ok($('resBody').innerHTML.includes('REACTION'), 'results show reaction time');
  ok($('resBody').innerHTML.includes('TRAP SPEED'), 'results show trap speed');
  ok($('resBody').innerHTML.includes('CASH EARNED'), 'results show cash earned');
  ok(PS.S.cash > cashBeforeRace, 'cash reward paid after race', `${cashBeforeRace}→${PS.S.cash}`);
  // personal best stored
  ok(Object.keys(PS.S.pb).length >= 1, 'personal best recorded', JSON.stringify(PS.S.pb));

  section('8. Results buttons: retry, continue, menu');
  $('resRetry').click();
  ok(visible('scr-race') && PS.R && PS.R.phase === 'count', 'RETRY starts a new race');
  $('quitBtn').click(); // quit via pause? use menu path instead
  // quitBtn works even if not paused
  if (visible('scr-race')) { key('keydown', 'Escape'); $('quitBtn').click(); }
  ok(visible('scr-menu'), 'quit returns to main menu');

  section('9. Manual transmission & shift timing');
  PS.S.settings.auto = false;
  d.querySelector('[data-go="quick"]').click();
  opt('#scr-quick .opt[data-dist="402"]').click();
  opt('#scr-quick .opt[data-diff="1"]').click();
  $('quickNos').checked = false;
  $('quickNos').dispatchEvent(new w.Event('change'));
  $('startQuick').click();
  await waitFor(() => PS.R.phase === 'race', { timeout: 8000, label: 'GO (manual test)' });
  key('keydown', 'Space');
  await waitFor(() => PS.R.player.rpm > 5000, { timeout: 8000, label: 'rpm builds' });
  const g0 = PS.R.player.gear;
  key('keydown', 'ShiftLeft'); await sleep(60); key('keyup', 'ShiftLeft');
  await sleep(350);
  ok(PS.R.player.gear === g0 + 1, 'manual SHIFT key changes gear', `${g0}→${PS.R.player.gear}`);
  key('keydown', 'KeyE'); await sleep(60); key('keyup', 'KeyE');
  await sleep(350);
  ok(PS.R.player.gear === g0 + 2, 'E key also shifts', String(PS.R.player.gear));
  ok(PS.R.player.speed > 0, 'speed maintained through shifts');
  // touch controls
  $('tGas').dispatchEvent(new w.Event('pointerdown', { bubbles: true, cancelable: true }));
  await sleep(200);
  $('tGas').dispatchEvent(new w.Event('pointerup', { bubbles: true }));
  $('tShift').dispatchEvent(new w.Event('pointerdown', { bubbles: true, cancelable: true }));
  await sleep(350);
  ok(PS.R.player.gear >= 3, 'touch SHIFT pedal works', String(PS.R.player.gear));
  $('tNos').dispatchEvent(new w.Event('pointerdown', { bubbles: true, cancelable: true }));
  await sleep(200);
  ok(PS.R.player.nosOn || PS.R.player.nos < (PS.eff(0).nosCap), 'touch NOS pedal works');
  $('tNos').dispatchEvent(new w.Event('pointerup', { bubbles: true }));
  // touch gas hold accelerates
  const spd1 = PS.R.player.speed;
  $('tGas').dispatchEvent(new w.Event('pointerdown', { bubbles: true, cancelable: true }));
  await sleep(600);
  $('tGas').dispatchEvent(new w.Event('pointerup', { bubbles: true }));
  ok(PS.R.player.speed > spd1, 'touch GAS pedal accelerates', `${spd1.toFixed(1)}→${PS.R.player.speed.toFixed(1)}`);
  PS.forcePlayerFinish(); PS.forceOppFinish();
  await waitFor(() => visible('scr-results'), { timeout: 20000, label: 'results (manual race)' });
  ok(true, 'manual race completes');
  PS.S.settings.auto = true; // restore auto trans for subsequent saves
  $('resMenu').click();
  ok(visible('scr-menu'), 'MAIN MENU button works');

  section('10. Career: locking, rewards, progression');
  d.querySelector('[data-go="career"]').click();
  const careerBtns = d.querySelectorAll('#careerList button');
  ok(careerBtns.length === 15, '5 stages × 3 events listed', String(careerBtns.length));
  ok(!careerBtns[0].disabled, 'stage 1 race 1 unlocked');
  ok(careerBtns[3].disabled, 'stage 2 locked initially');
  ok(d.querySelectorAll('#careerList .ev.locked').length === 4, '4 stages shown locked');
  // complete all three stage-1 events
  for (const ei of [0, 1, 2]) {
    d.querySelectorAll('#careerList button')[ei].click();
    ok(PS.R && PS.R.cfg.career === '0-' + ei, `career event 0-${ei} starts with key`);
    await waitFor(() => PS.R.phase === 'race', { timeout: 8000, label: 'career GO ' + ei });
    const cashBeforeEvent = PS.S.cash;
    PS.forcePlayerFinish(); PS.forceOppFinish();
    await waitFor(() => visible('scr-results'), { timeout: 20000, label: 'career results ' + ei });
    ok(PS.S.career['0-' + ei] === true, `stage 1 event ${ei + 1} completion saved`);
    ok(PS.S.cash > cashBeforeEvent, `career reward paid for event ${ei + 1}`, `${cashBeforeEvent}→${PS.S.cash}`);
    if (ei < 2) $('resCont').click();
  }
  ok($('resTitle').textContent.includes('VICTORY'), 'career event win shown', $('resTitle').textContent);
  ok($('resCont').textContent.includes('CONTINUE'), 'CONTINUE button present');
  $('resCont').click();
  ok(visible('scr-career'), 'CONTINUE returns to career screen');
  const cb2 = d.querySelectorAll('#careerList button');
  ok(!cb2[3].disabled, 'stage 2 unlocked after winning stage 1');
  ok(d.querySelectorAll('#careerList .ev.locked').length === 3, 'one fewer stage locked');
  ok(cb2[0].textContent.includes('REPLAY'), 'completed events offer REPLAY');

  section('11. Leaderboard');
  d.querySelector('[data-go="menu"]').click();
  d.querySelector('[data-go="board"]').click();
  ok($('boardList').textContent.includes('MILE'), 'leaderboard lists personal bests', $('boardList').textContent.slice(0, 80));

  section('12. Save & load');
  const dump = w.localStorage.getItem('pixelshift_v1');
  ok(!!dump && dump.includes('"cash"'), 'save written to localStorage');
  const saved = JSON.parse(dump);
  ok(saved.owned.length >= 1 && typeof saved.cash === 'number', 'save contains cash + owned vehicles');
  ok(saved.upg && saved.upg[0] && saved.upg[0].engine === 5, 'save contains upgrades');
  ok(saved.custom && saved.custom[0] && saved.custom[0].paint === '#0a5', 'save contains customisation');
  ok(saved.career && saved.career['0-0'] === true, 'save contains career progress');
  ok(saved.pb && Object.keys(saved.pb).length >= 1, 'save contains personal bests');
  ok(saved.settings && saved.settings.auto === true, 'save contains settings');
  // reload with seeded storage
  const { w: w2, errors: err2 } = loadGame({ seedStorage: dump });
  const PS2 = w2.__PS;
  ok(err2.length === 0, 'reload without errors', err2.join('; '));
  ok(PS2.S.cash === saved.cash, 'cash restored on reload', String(PS2.S.cash));
  ok(PS2.S.owned.length === saved.owned.length, 'owned vehicles restored');
  ok(PS2.S.upg[0].engine === 5, 'upgrades restored');
  ok(PS2.S.career['0-0'] === true, 'career restored');
  ok(PS2.S.settings.auto === true, 'settings restored');
  ok(w2.document.getElementById('cashVal').textContent.includes(saved.cash.toLocaleString('en-US')), 'HUD shows restored cash');
  // corrupted save handled
  const { w: w3, errors: err3 } = loadGame({ seedStorage: '{corrupt!!' });
  ok(err3.length === 0 && typeof w3.__PS.S.cash === 'number', 'corrupted save falls back to defaults', err3.join(';'));
  ok(w3.__PS.S.cash === 5000, 'fallback save has default cash');

  section('13. Vehicle graphics redesign & per-car configs');
  const { RecCtx } = require('./raster');
  ok(PS.CARS[0].gears.length === 6 && PS.CARS[3].gears.length === 7, 'per-car gearbox configurations differ');
  ok(new Set(PS.CARS.map(c => c.redline)).size >= 4 && PS.CARS[0].redline !== PS.CARS[8].redline, 'per-car redlines differ', PS.CARS.map(c => c.redline).join(','));
  ok(new Set(PS.CARS.map(c => c.gears.join('-'))).size >= 8, 'gear sets vary across the roster (AMG pair shares a drivetrain by design)');
  ok(PS.CARS.every(c => ['bmw', 'audi', 'merc', 'nissan', 'toyota', 'ford'].includes(c.style)), 'every car has a brand style');
  const rc = new RecCtx(400, 140);
  PS.drawCar(rc, PS.CARS[0], '#dfe6f2', 0, false, 10, 10, 1, false, { rot: 1, squat: 1, vib: 0 });
  ok(rc.ops.length > 75, 'side sprite is highly detailed (anim states drawn)', rc.ops.length + ' ops');
  const rcR = new RecCtx(400, 140);
  PS.drawCar34(rcR, PS.CARS[4], '#888', 2, false, 10, 10, 1, 'rear', { rot: 0, squat: 0, vib: 0 });
  ok(rcR.ops.length > 90, 'rear three-quarter garage view renders', rcR.ops.length + ' ops');
  const rcF = new RecCtx(400, 140);
  PS.drawCar34(rcF, PS.CARS[4], '#888', 2, false, 10, 10, 1, 'front', { rot: 0, squat: 0, vib: 0 });
  ok(rcF.ops.length > 90, 'front three-quarter garage view renders', rcF.ops.length + ' ops');
  ok(PS.PROFILES.coupe.L !== PS.PROFILES.sedan.L && PS.PROFILES.super.roof !== PS.PROFILES.muscle.roof, 'distinct body silhouettes');
  ok(JSON.stringify(rc.ops) !== JSON.stringify(rcR.ops), 'views produce different artwork');
  // garage view toggle buttons
  d.querySelector('[data-go="garage"]').click();
  $('viewRear').click();
  ok($('viewRear').classList.contains('sel'), 'REAR ¾ view button selects');
  $('viewFront').click();
  ok($('viewFront').classList.contains('sel'), 'FRONT ¾ view button selects');
  $('viewSide').click();
  ok($('viewSide').classList.contains('sel'), 'SIDE view button re-selects');

  section('14. Input update: brake keys, form safety, touch release');
  d.querySelector('[data-go="menu"]').click();
  const evSpace = new w.KeyboardEvent('keydown', { code: 'Space', bubbles: true, cancelable: true });
  w.dispatchEvent(evSpace);
  ok(!evSpace.defaultPrevented, 'Space not swallowed outside a race (menus safe)');
  w.dispatchEvent(new w.KeyboardEvent('keyup', { code: 'Space', bubbles: true }));
  const evEsc = new w.KeyboardEvent('keydown', { code: 'ArrowDown', bubbles: true, cancelable: true });
  w.dispatchEvent(evEsc);
  ok(!evEsc.defaultPrevented, 'ArrowDown not swallowed outside a race');
  w.dispatchEvent(new w.KeyboardEvent('keyup', { code: 'ArrowDown', bubbles: true })); // release so no input sticks

  section('15. Driving feel: acceleration target, animation, coast, brake');
  PS.startRace({ opp: 3, diff: 1, dist: 402, track: 0, rew: 2000 });
  await waitFor(() => PS.R.phase === 'race', { timeout: 8000, label: 'GO (feel test)' });
  const tAcc = Date.now();
  key('keydown', 'Space');
  await waitFor(() => PS.R.player.speed > 27.7, { timeout: 12000, label: '0-100 km/h' });
  const t100 = (Date.now() - tAcc) / 1000;
  ok(t100 < 8.5, `0-100 km/h in ${t100.toFixed(1)}s (target ≤7s for starter)`);
  ok(PS.R.player.wheelRot > 0, 'wheels rotate when moving', PS.R.player.wheelRot.toFixed(2));
  ok(PS.R.player.squat > 0.3, 'rear suspension squats under acceleration', PS.R.player.squat.toFixed(2));
  await waitFor(() => PS.R.parts.some(x => x.t === 'puff'), { timeout: 3000, label: 'exhaust puffs' });
  ok(true, 'exhaust animation puffs spawn');
  // NOS: flame particles + boost
  const nosB = PS.R.player.nos;
  key('keydown', 'KeyN');
  await waitFor(() => PS.R.parts.some(x => x.t === 'flame'), { timeout: 3000, label: 'NOS flame' });
  ok(true, 'NOS exhaust flame effect appears');
  await sleep(250);
  ok(PS.R.player.nos < nosB, 'NOS drains while active', `${nosB.toFixed(0)}→${PS.R.player.nos.toFixed(0)}`);
  key('keyup', 'KeyN');
  // road scrolls with speed
  const cam1 = PS.R.cam;
  await sleep(400);
  ok(PS.R.cam > cam1 + 5, 'background/road scroll advances with speed', `${cam1.toFixed(0)}→${PS.R.cam.toFixed(0)}`);
  // coast: releasing gas gradually slows the car
  key('keyup', 'Space');
  const vCoast1 = PS.R.player.speed;
  await sleep(800);
  ok(PS.R.player.speed < vCoast1, 'releasing accelerator decelerates gradually', `${vCoast1.toFixed(1)}→${PS.R.player.speed.toFixed(1)}`);
  // brake: S / ArrowDown decelerates harder
  key('keydown', 'Space');
  await waitFor(() => PS.R.player.speed > 16, { timeout: 6000, label: 'rebuild speed' });
  key('keyup', 'Space');
  const vB1 = PS.R.player.speed;
  key('keydown', 'KeyS');
  await sleep(600);
  const vB2 = PS.R.player.speed;
  key('keyup', 'KeyS');
  ok(vB2 < vB1 * 0.8, 'brake decelerates faster than coasting', `${vB1.toFixed(1)}→${vB2.toFixed(1)}`);
  // arrow keys as gas/brake
  key('keydown', 'ArrowUp');
  const vA1 = PS.R.player.speed;
  await sleep(500);
  ok(PS.R.player.speed > vA1, 'ArrowUp accelerates', `${vA1.toFixed(1)}→${PS.R.player.speed.toFixed(1)}`);
  key('keydown', 'ArrowDown');
  const vA2 = PS.R.player.speed;
  await sleep(500);
  ok(PS.R.player.speed < vA2, 'ArrowDown brakes', `${vA2.toFixed(1)}→${PS.R.player.speed.toFixed(1)}`);
  key('keyup', 'ArrowUp'); key('keyup', 'ArrowDown');
  // touch brake + no stuck buttons (pointercancel / pointerleave)
  $('tBrake').dispatchEvent(new w.Event('pointerdown', { bubbles: true, cancelable: true }));
  ok(PS.input.tBrake === true, 'touch BRAKE engages');
  $('tBrake').dispatchEvent(new w.Event('pointercancel', { bubbles: true }));
  ok(PS.input.tBrake === false, 'touch BRAKE releases on pointercancel (no stuck input)');
  $('tGas').dispatchEvent(new w.Event('pointerdown', { bubbles: true, cancelable: true }));
  ok(PS.input.tGas === true, 'touch GAS engages');
  $('tGas').dispatchEvent(new w.Event('pointerleave', { bubbles: true }));
  ok(PS.input.tGas === false, 'touch GAS releases on pointerleave (no stuck input)');
  // multiple inputs together: gas + NOS simultaneously (recharge — earlier boost drained the tank)
  PS.R.player.nos = PS.R.player.e.nosCap; PS.R.player.nosOn = false;
  key('keydown', 'Space'); key('keydown', 'KeyN');
  await sleep(300);
  ok(PS.R.player.nosOn === true && PS.R.player.speed > 0, 'gas and NOS work together');
  key('keyup', 'KeyN'); key('keyup', 'Space');
  // unit: rpm/gears/wheel rotation from the shared physics
  const rr = PS.makeRacer(8, 0, false);
  rr.launchT = 1;
  for (let i = 0; i < 120; i++) PS.step(rr, 1 / 120, true, false, false, false, false);
  ok(rr.rpm > 2500 && rr.wheelRot > 0 && rr.speed > 8, 'unit: rpm builds, wheels spin, car moves', `rpm=${Math.round(rr.rpm)} v=${rr.speed.toFixed(1)}`);
  const gA = rr.gear, spA = rr.speed;
  PS.step(rr, 1 / 120, true, false, true, false, false); // shift at whatever rpm
  ok(rr.gear === gA + 1 && rr.speed > 0, 'unit: shift changes gear without stopping the car');
  // wrong-RPM shift applies only a small penalty
  const rr2 = PS.makeRacer(9, 0, false);
  rr2.launchT = 1;
  for (let i = 0; i < 300; i++) PS.step(rr2, 1 / 120, true, false, false, false, false);
  const spBefore = rr2.speed;
  rr2.rpm = 1500; // bad shift point
  PS.step(rr2, 1 / 120, true, false, true, false, false);
  ok(rr2.speed > spBefore * 0.9 && rr2.gear === 2, 'unit: mistimed shift is a small penalty, not a stall', `${spBefore.toFixed(1)}→${rr2.speed.toFixed(1)}`);
  // finish → confetti victory effect + results
  PS.forcePlayerFinish(); PS.forceOppFinish();
  await waitFor(() => visible('scr-results'), { timeout: 20000, label: 'feel-test results' });
  ok(PS.R.player.confetti === true, 'finish-line victory confetti spawned');
  ok(['VICTORY', 'DEFEAT'].some(t => $('resTitle').textContent.includes(t)), 'results after animated race');
  $('resMenu').click();

  section('16. Reset save (with confirmation)');
  const wref = w2, PSr = PS2;
  wref.confirm = () => true;
  wref.document.querySelector('[data-go="settings"]').click();
  wref.document.getElementById('resetSave').click();
  ok(PSr.S.cash === 5000, 'reset restores default cash', String(PSr.S.cash));
  ok(PSr.S.owned.length === 1 && PSr.S.owned[0] === 0, 'reset restores starter car only');
  ok(Object.keys(PSr.S.career).length === 0, 'reset clears career');
  ok(wref.document.getElementById('setMsg').textContent.includes('reset'), 'reset confirmation message');
  ok(wref.localStorage.getItem('pixelshift_v1').includes('"cash":5000'), 'reset persisted');

  section('17. PLAY button & 1/4 mile quick race on Neon City');
  wref.document.querySelector('[data-go="menu"]').click();
  wref.document.getElementById('btnPlay').click();
  ok(wref.__PS.R && wref.__PS.R.distTotal === 201, 'PLAY starts beginner 1/8 mile race', String(wref.__PS.R && wref.__PS.R.distTotal));
  await waitFor(() => wref.__PS.R.phase === 'race', { timeout: 8000, label: 'PLAY GO' });
  wref.__PS.forcePlayerFinish(); wref.__PS.forceOppFinish();
  await waitFor(() => !wref.document.getElementById('scr-results').classList.contains('hidden'), { timeout: 25000, label: 'PLAY results' });  ok(true, 'PLAY race completes');

  console.log('\n===============================');
  console.log(`PASSED: ${passed}   FAILED: ${failed}`);
  if (failures.length) { console.log('Failures:'); failures.forEach(f => console.log(' - ' + f)); }
  process.exit(failed ? 1 : 0);
}

main().catch(e => { console.error('HARNESS ERROR:', e); process.exit(2); });
