'use strict';
// ===================== Ton =====================
// Alles sind echte Aufnahmen (public/snd, Herkunft in docs/KLANG.md). Vier Wege führen zum Lautsprecher: Effekte, Hufe, Umgebung und Musik.
let AC = null;
const SND = { buf: {}, busy: {}, bus: {}, voices: 0, last: {}, mus: null, amb: null, want: null, wantA: null, lvl: 0, quiet: 0, rate: 1, coin: null };
const SND_FX = ['coin', 'gem', 'jump', 'land', 'crash', 'up', 'down', 'power', 'win', 'fanfare', 'place', 'buy', 'pop', 'brush1', 'brush2', 'brush3', 'mail', 'unwrap', 'neigh', 'snort1', 'snort2', 'munch', 'drink', 'splash', 'scrape'];
const HOOF_N = ['hg', 'hs', 'hn', 'hp']; // Wiese und Erde, Sand, Schnee, Pflaster
// Länge der Schleifen in Sekunden. Jede Datei hat vorn und hinten .25 s Überhang, dadurch ist die Naht nicht zu hören.
const MUSIC = {
  stall: { v: .68, tr: [['stall', 80]], extra: ['schellen', 20] },
  rennen: { v: .6, tr: [['rennen', 2454261 / 44100], ['rennen-tempo', 2454261 / 44100]] },
  boss: { v: .6, tr: [['boss', 1739836 / 44100]] }
};
// Jedes Land hat sein eigenes Stück (LANDMUSIK in content/musik.js), wieder als Grundspur und Tempo-Spur
const musicOf = id => MUSIC[id] || (LANDMUSIK[id] && { v: .6, tr: [['land/' + id, LANDMUSIK[id].n / 44100], ['land/' + id + '-tempo', LANDMUSIK[id].n / 44100]] });
const AMB_LEN = 24, SND_PRE = .25, FINALE = 2 ** (1 / 12);
const soundOn = () => !(typeof S !== 'undefined' && S && S.set && !S.set.sound), musicOn = () => typeof S !== 'undefined' && S && S.set && S.set.music != null ? S.set.music : soundOn();

// Muss einmal aus einer Berührung heraus aufgerufen werden, sonst bleibt der Browser stumm
function audio() {
  if (!AC) {
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      const out = AC.createDynamicsCompressor(); out.threshold.value = -9; out.knee.value = 8; out.ratio.value = 6; out.attack.value = .004; out.release.value = .18; const end = AC.createGain(); end.gain.value = .85; out.connect(end); end.connect(AC.destination);
      for (const k of ['fx', 'hoof', 'amb', 'mus']) { const g = AC.createGain(); g.connect(out); SND.bus[k] = g; }
      setLevels(0); SND_FX.concat(...HOOF_N.map(h => [1, 2, 3, 4].map(i => h + i))).forEach(n => loadSnd('fx/' + n));
      setTimeout(warmSnd, 15000);
    } catch (e) { AC = null; }
  }
  if (AC && AC.state !== 'running' && !document.hidden) AC.resume().catch(() => { });
  return AC;
}
function setLevels(t) {
  if (!AC) return; const s = soundOn() ? 1 : 0, now = AC.currentTime, L = { fx: s, hoof: s * .85, amb: s, mus: musicOn() ? 1 : 0 };
  for (const k in L) { const p = SND.bus[k].gain; p.cancelScheduledValues(now); if (t) p.setTargetAtTime(L[k], now, t); else p.setValueAtTime(L[k], now); }
}
function loadSnd(n) {
  if (SND.buf[n]) return Promise.resolve(SND.buf[n]); if (SND.busy[n]) return SND.busy[n];
  return SND.busy[n] = fetch('/snd/' + n + '.mp3').then(r => { if (!r.ok) throw new Error(n); return r.arrayBuffer(); }).then(a => new Promise((ok, no) => { const p = AC.decodeAudioData(a, ok, no); if (p && p.catch) p.catch(() => { }); })).then(b => {
    // MP3 beginnt mit ein paar Millisekunden Stille: überspringen, damit jeder Ton sofort da ist
    let at = 0; if (n.startsWith('fx/')) { const d = b.getChannelData(0), m = Math.min(d.length, b.sampleRate * .12); let pk = 0; for (let i = 0; i < d.length; i += 3) pk = Math.max(pk, Math.abs(d[i])); for (at = 0; at < m && Math.abs(d[at]) < pk * .012; at++); at = at >= m ? 0 : Math.max(0, at / b.sampleRate - .001); }
    delete SND.busy[n]; return SND.buf[n] = { b, at };
  }).catch(() => { setTimeout(() => delete SND.busy[n], 20000); return null; });
}
// Nach und nach alles in den Zwischenspeicher holen, damit auch ohne Netz jede Landschaft klingt
const landOf = w => w.ev ? (EVENTS.find(e => e.id === w.ev) || {}).base : w.mus || w.id;
async function warmLand(w) { const id = w && landOf(w); if (!id || !LANDMUSIK[id]) return; for (const t of ['', '-tempo']) try { await fetch(`/snd/musik/land/${id}${t}.mp3`).then(r => r.arrayBuffer()); } catch (e) { return; } }
async function warmSnd() {
  if (S) { const wi = Math.floor(Math.min(S.maxL, NLEV - 1) / LPW); await warmLand(WORLDS[wi]); if (wi + 1 < CITY0) await warmLand(WORLDS[wi + 1]); if (cityOpen()) { const ci = CITY0 + Math.floor(S.maxC / LPW); await warmLand(WORLDS[ci]); await warmLand(WORLDS[ci + 1]); } }
  for (const u of ['musik/rennen', 'musik/rennen-tempo', 'musik/boss', 'musik/stall', ...['meadow', 'forest', 'sea', 'night', 'jungle', 'wind', 'snow', 'rain', 'barn', 'clouds'].map(a => 'amb/' + a)]) try { await fetch('/snd/' + u + '.mp3').then(r => r.arrayBuffer()); } catch (e) { return; }
}

// Einen Klang abspielen. o: g Lautstärke, r Tonhöhe, var zufällige Abweichung, p links/rechts, t Zeitpunkt, bus
function playSnd(n, o) {
  o = o || {}; if (!AC || AC.state !== 'running' || !soundOn() || SND.voices > 26) return; const s = SND.buf['fx/' + n]; if (!s) { loadSnd('fx/' + n); return; }
  try {
    const src = AC.createBufferSource(), g = AC.createGain(), t = Math.max(AC.currentTime, o.t || 0); src.buffer = s.b; src.playbackRate.value = (o.r || 1) * (1 + (Math.random() * 2 - 1) * (o.var || 0)); g.gain.value = o.g == null ? 1 : o.g;
    src.connect(g); let z = g; if (o.p && AC.createStereoPanner) { z = AC.createStereoPanner(); z.pan.value = Math.max(-1, Math.min(1, o.p)); g.connect(z); }
    z.connect(SND.bus[o.bus || 'fx']); SND.voices++; src.onended = () => { SND.voices--; z.disconnect(); }; src.start(t, s.at);
  } catch (e) { }
}
// Münzen in einer Reihe laufen wie ein Glockenspiel die Tonleiter hinauf und wieder hinunter. Die Tonleiter passt immer zum Stück des Landes, lange Reihen werden leiser.
const COIN_ST = [81, 83, 86, 88, 90, 93, 95, 98]; let coinI = 0, coinT = 0;
let hoofI = 0;
const SFX = {
  coin: () => {
    const t = performance.now(), gap = t - coinT; if (gap < 70) return; coinI = gap < 650 ? coinI + 1 : 0; coinT = t;
    const k = coinI % 14, i = k < 8 ? k : 14 - k; playSnd('coin', { r: 2 ** (((SND.coin || COIN_ST)[i] - 86) / 12) * SND.rate, g: Math.max(.3, .8 - coinI * .045), p: (i - 3.5) * .06 });
  },
  gem: () => playSnd('gem'),
  jump: () => playSnd('jump', { var: .08 }),
  land: () => playSnd('land', { var: .05 }),
  crash: () => { playSnd('crash', { var: .06 }); if (Math.random() < .5) playSnd('snort2', { g: .6, var: .06, t: AC ? AC.currentTime + .35 : 0 }); },
  up: () => playSnd('up'), down: () => playSnd('down'),
  power: () => playSnd('power'), win: () => playSnd('win'), buy: () => playSnd('buy'),
  fanfare: () => { endMusic(5.8); playSnd('fanfare'); }, place: () => { endMusic(3.4); playSnd('place'); },
  pop: () => playSnd('pop', { var: .035 }),
  brush: () => { const t = performance.now(); if (t - (SND.last.brush || 0) < 190) return; SND.last.brush = t; playSnd('brush' + (1 + Math.floor(Math.random() * 3)), { var: .07 }); },
  mail: () => playSnd('mail'), unwrap: () => { duckMusic(2.2, .4); playSnd('unwrap'); },
  neigh: () => playSnd('neigh', { var: .08, g: .85 }), snort: () => playSnd(Math.random() < .5 ? 'snort1' : 'snort2', { var: .05 }),
  munch: () => playSnd('munch', { var: .06 }), drink: () => playSnd('drink', { var: .05 }), splash: () => playSnd('splash', { var: .08 }), scrape: () => playSnd('scrape', { var: .08 }),
  hoof: (surf, t, g, p) => { hoofI = (hoofI + 1 + Math.floor(Math.random() * 2)) % 4; playSnd(HOOF_N[surf] + (hoofI + 1), { t, g, p, var: .045, bus: 'hoof' }); }
};

// ---------- Hufschläge ----------
// Untergrund und Umgebung einer Landschaft
function soundOf(w) {
  const id = landOf(w), has = l => l.includes(id);
  const surf = w.snow || id === 'clouds' ? 2 : has(['desert', 'beach', 'outback', 'greece', 'west', 'dubai', 'sydney', 'venedig']) ? 1 : has(['paris', 'nl', 'berlin', 'wien', 'paris2', 'london', 'newyork', 'tokio', 'wurstfabrik']) ? 3 : 0;
  const amb = id === 'clouds' ? 'clouds' : w.snow || w.part === 'snow' ? 'snow' : w.part === 'rain' ? 'rain' : has(['beach', 'greece', 'venedig', 'sydney', 'sanfran']) ? 'sea' : id === 'zauber' ? 'night' : id === 'jungle' || id === 'india' || id === 'rio' ? 'jungle' : w.night || w.part === 'firefly' ? 'night' : has(['steppe', 'desert', 'west', 'kenya', 'iceland', 'pampa', 'outback', 'dubai', 'wurstfabrik']) ? 'wind' : has(['japan', 'canada', 'guilin', 'forest', 'swiss']) ? 'forest' : 'meadow';
  return { surf, amb };
}
// Spielt jeden Huf genau dann, wenn er im Bild aufsetzt: Die Schrittphase wird ein Stück vorausgerechnet und zeitgenau eingeplant.
function hoofSteps(o, rate, surf, gain, pan) {
  if (!AC || AC.state !== 'running' || rate <= 0) { o.hq = null; return; }
  const [A, B, u] = gaitMix(o.gait), n = o.ph / TAU * 12, v = rate / TAU * 12, end = n + v * .06, from = o.hq == null || o.hq < n - 2 || o.hq > end + 2 ? n : o.hq; if (end <= from) return;
  for (let k = 0; k < 4; k++) {
    const l = lerp(A.land[k], B.land[k], u); let x = l + Math.ceil((from - l) / 12) * 12; if (x <= from) x += 12;
    for (; x <= end; x += 12) SFX.hoof(surf, AC.currentTime + Math.max(0, (x - n) / v), gain * [.8, .72, .92, 1][k], (pan || 0) + (k < 2 ? -.12 : .12));
  }
  o.hq = end;
}
function raceSound(slow) {
  const run = R.ground && !R.over && R.spd > 25, sz = HS * (horseDef().size || 1), g = clamp(.45 + R.spd / 420, .5, 1.05), w = R.snd || (R.snd = soundOf(R.w));
  if (run) hoofSteps(R, stepPh(R.spd * slow, R.gait, sz), w.surf, g, 0); else R.hq = null;
  // Mitreiterinnen: leiser und aus ihrer Richtung
  R.rivals.forEach(r => { const d = r.x - R.px, sp = r.sp || r.v || 0; if (r.y > 0 || Math.abs(d) > 420 || !r.gait || r.special || r.ghost) { r.hq = null; return; } hoofSteps(r, stepPh(sp * slow, r.gait), w.surf, .42 * (1 - Math.abs(d) / 460), clamp(d / 260, -.8, .8)); });
  // Musik: je schneller, desto voller spielt das Orchester
  const L = R.fin || R.over ? 0 : [0, .12, .5, .82, 1][R.tier]; if (Math.abs(L - SND.lvl) > .01) { SND.lvl = L; if (SND.mus && SND.mus.g[1]) SND.mus.g[1].gain.setTargetAtTime(L, AC ? AC.currentTime : 0, .45); }
}

// ---------- Musik und Umgebung ----------
function startLoop(n, len, bus, g0, when, rate) {
  const s = SND.buf[n]; if (!s) return null; const src = AC.createBufferSource(), g = AC.createGain(); src.buffer = s.b; src.loop = true; src.loopStart = SND_PRE; src.loopEnd = SND_PRE + len; src.playbackRate.value = rate || 1; g.gain.value = g0; src.connect(g); g.connect(SND.bus[bus]); src.start(when, SND_PRE); return { src, g };
}
function stopLoop(m, t) { if (!m) return; const now = AC.currentTime; m.out.gain.cancelScheduledValues(now); m.out.gain.setTargetAtTime(0, now, t / 4); m.src.forEach(s => { try { s.stop(now + t * 1.5); } catch (e) { } }); setTimeout(() => m.out.disconnect(), t * 1500 + 200); }
// Wählt Musik und Umgebung passend zu dem, was gerade zu sehen ist (wird laufend aufgerufen, tut aber nur bei einem Wechsel etwas)
function soundScene() {
  if (!AC || AC.state !== 'running') return;
  const race = G.mode === 'race', m = CFG.sleeping ? null : race && !R.done ? raceTune() : 'stall';
  const a = CFG.sleeping ? 'night' : race ? (R.snd || (R.snd = soundOf(R.w))).amb : 'barn';
  if (SND.want !== m && performance.now() > SND.quiet) playMusic(m); if (SND.wantA !== a) playAmb(a, race ? .7 : .45);
}
// Bosspferde und der Sternenturm haben eigene Musik, sonst spielt das Land. Das letzte Rennen eines Landes klingt einen Halbton höher und dadurch schneller.
function raceTune() { if (R.X) return R.X.kind === 'boss' || R.X.kind === 'raid' ? 'boss' : 'rennen'; const id = landOf(R.w); return LANDMUSIK[id] ? id : 'rennen'; }
// Rennen vorbei: Die Musik macht Platz für die Fanfare, danach geht es mit der Stallmusik weiter
function endMusic(t) { SND.quiet = performance.now() + t * 1000; if (SND.mus) { stopLoop(SND.mus, .35); SND.mus = null; } }
function raceMusic() { SND.quiet = 0; SND.want = null; const L = LANDMUSIK[raceTune()]; SND.coin = L ? L.coin : null; SND.rate = L && R.I.li === (R.I.ev ? 2 : LPW - 1) ? FINALE : 1; }
async function playMusic(id) {
  SND.want = id; if (SND.mus) { stopLoop(SND.mus, .7); SND.mus = null; } if (!id) return;
  let M = musicOf(id), ns = M.tr.map(x => 'musik/' + x[0]); const rate = LANDMUSIK[id] ? SND.rate : 1, xm = M.extra && new Date().getMonth() === 11 ? 'musik/' + M.extra[0] : null; if (xm) ns.push(xm);
  // nur die gerade gespielte Musik bleibt ausgepackt im Speicher
  for (const k in SND.buf) if (k.startsWith('musik/') && !ns.includes(k)) delete SND.buf[k];
  if (!musicOn()) return; let ok = await Promise.all(ns.map(loadSnd));
  // Landesmusik noch nicht auf dem Handy und kein Netz: dann spielt die allgemeine Rennmusik
  if (!ok[0] && LANDMUSIK[id] && SND.want === id) { M = MUSIC.rennen; ns = M.tr.map(x => 'musik/' + x[0]); ok = await Promise.all(ns.map(loadSnd)); }
  if (SND.want !== id || SND.mus || !musicOn()) return;
  const t = AC.currentTime + .08, out = AC.createGain(); out.gain.value = 0; out.connect(SND.bus.mus); out.gain.setTargetAtTime(M.v, t, id === 'stall' ? .5 : .12); SND.lvl = 0;
  const L = ns.map((n, i) => startLoop(n, n === xm ? M.extra[1] : M.tr[i][1], 'mus', n === xm ? .8 : i ? 0 : 1, t, rate)).filter(Boolean); L.forEach(l => { l.g.disconnect(); l.g.connect(out); });
  if (L.length) SND.mus = { id, out, v: M.v, src: L.map(l => l.src), g: L.map(l => l.g) };
}
async function playAmb(a, v) {
  SND.wantA = a; if (SND.amb) { stopLoop(SND.amb, .8); SND.amb = null; } const n = 'amb/' + a; for (const k in SND.buf) if (k.startsWith('amb/') && k !== n) delete SND.buf[k];
  await loadSnd(n); if (SND.wantA !== a || SND.amb) return; const t = AC.currentTime + .05, out = AC.createGain(); out.gain.value = 0; out.connect(SND.bus.amb); out.gain.setTargetAtTime(v, t, .5);
  const l = startLoop(n, AMB_LEN, 'amb', 1, t); if (l) { l.g.disconnect(); l.g.connect(out); SND.amb = { out, src: [l.src] }; }
}
// Musik für t Sekunden zurücknehmen, damit Fanfaren Platz haben
function duckMusic(t, to) { const m = SND.mus; if (!AC || !m) return; const p = m.out.gain, now = AC.currentTime; p.cancelScheduledValues(now); p.setTargetAtTime(m.v * to, now, .12); p.setTargetAtTime(m.v, now + t, .5); }
function pauseSound(on) { if (SND.mus) SND.mus.out.gain.setTargetAtTime(SND.mus.v * (on ? .35 : 1), AC.currentTime, .15); }
function soundSettings() { setLevels(.05); if (AC && musicOn() && !SND.mus) SND.want = null; if (AC && !musicOn() && SND.mus) { stopLoop(SND.mus, .4); SND.mus = null; } }
document.addEventListener('visibilitychange', () => { if (!AC) return; if (document.hidden) AC.suspend().catch(() => { }); else AC.resume().catch(() => { }); });
['pointerup', 'touchend', 'click', 'keydown'].forEach(k => window.addEventListener(k, () => { if (AC && AC.state !== 'running') audio(); }, true));
function vib(ms) { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { } }
