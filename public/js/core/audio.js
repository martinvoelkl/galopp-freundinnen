'use strict';
// ===================== Ton =====================
let AC = null;
function audio() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } } if (AC && AC.state === 'suspended') AC.resume().catch(() => { }); return AC; }
function tone(f, d, type, vol, f2, delay) {
  if (typeof S !== 'undefined' && S && S.set && !S.set.sound) return; const ac = AC; if (!ac) return;
  try {
    const t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + 0.02);
  } catch (e) { }
}
const SFX = {
  coin: () => tone(1046, .09, 'triangle', .07, 1568),
  gem: () => { tone(1318, .12, 'sine', .09); tone(1760, .16, 'sine', .08, 0, .08); tone(2349, .2, 'sine', .07, 0, .16); },
  jump: () => tone(300, .18, 'sine', .08, 620),
  land: () => tone(140, .06, 'triangle', .05),
  crash: () => { tone(160, .25, 'square', .07, 60); tone(90, .3, 'sawtooth', .05, 40); },
  up: () => tone(520, .1, 'triangle', .07, 880),
  down: () => tone(600, .1, 'triangle', .06, 330),
  power: () => { [660, 880, 1100, 1320].forEach((f, i) => tone(f, .1, 'triangle', .07, 0, i * .06)); },
  win: () => { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, .18, 'triangle', .09, 0, i * .12)); },
  buy: () => { tone(880, .08, 'triangle', .08); tone(1320, .14, 'triangle', .08, 0, .07); },
  pop: () => tone(700, .06, 'sine', .06, 1000),
  brush: () => tone(2000 + Math.random() * 800, .03, 'triangle', .015),
  mail: () => { tone(988, .1, 'sine', .08); tone(1319, .18, 'sine', .08, 0, .1); },
  unwrap: () => { [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, .12, 'triangle', .08, 0, i * .07)); },
  neigh: () => { tone(520, .35, 'sawtooth', .03, 760); tone(760, .3, 'sawtooth', .025, 420, .3); }
};
function vib(ms) { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { } }
