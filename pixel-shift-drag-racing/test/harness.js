/* Test harness: loads index.html + game.js in jsdom with canvas/audio stubs. */
'use strict';
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');

const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const gameJs = fs.readFileSync(path.join(ROOT, 'game.js'), 'utf8');

function makeCtx() {
  const grad = { addColorStop() {} };
  return new Proxy({}, {
    get(t, p) {
      if (p === 'canvas') return null;
      if (p === 'createLinearGradient' || p === 'createRadialGradient') return () => grad;
      if (p === 'measureText') return () => ({ width: 0 });
      if (p === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) });
      if (typeof p === 'symbol') return undefined;
      return () => undefined;
    },
    set() { return true; }
  });
}

class FakeParam { constructor() { this.value = 0; } exponentialRampToValueAtTime() {} setValueAtTime() {} linearRampToValueAtTime() {} }
class FakeNode {
  constructor() { this.frequency = new FakeParam(); this.gain = new FakeParam(); this.Q = new FakeParam(); this.type = ''; this.detune = new FakeParam(); }
  connect() {} start() {} stop() {} disconnect() {}
}
class FakeAC {
  constructor() { this.state = 'running'; this.currentTime = 0; this.destination = new FakeNode(); }
  resume() { return Promise.resolve(); }
  suspend() { return Promise.resolve(); }
  createOscillator() { return new FakeNode(); }
  createGain() { return new FakeNode(); }
  createBiquadFilter() { return new FakeNode(); }
  createDynamicsCompressor() { const n = new FakeNode(); n.threshold = new FakeParam(); n.knee = new FakeParam(); n.ratio = new FakeParam(); n.attack = new FakeParam(); n.release = new FakeParam(); return n; }
}

function loadGame({ seedStorage } = {}) {
  const vc = new VirtualConsole();
  const errors = [];
  vc.on('jsdomError', e => errors.push(String(e && e.message || e)));
  vc.on('error', (...a) => errors.push(a.join(' ')));
  const dom = new JSDOM(html, {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'http://localhost:8765/',
    virtualConsole: vc
  });
  const w = dom.window;
  w.HTMLCanvasElement.prototype.getContext = function () { return makeCtx(); };
  w.AudioContext = FakeAC;
  w.webkitAudioContext = FakeAC;
  w.confirm = () => true;
  w.alert = () => {};
  if (seedStorage != null) w.localStorage.setItem('pixelshift_v1', seedStorage);
  w.eval(gameJs);
  return { dom, w, errors };
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitFor(fn, { timeout = 20000, interval = 50, label = 'condition' } = {}) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    let v; try { v = fn(); } catch (e) { v = false; }
    if (v) return v;
    await sleep(interval);
  }
  throw new Error('timeout waiting for ' + label);
}

module.exports = { loadGame, sleep, waitFor, ROOT };
