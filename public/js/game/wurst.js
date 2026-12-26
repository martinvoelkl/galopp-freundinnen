'use strict';
// ===================== Fliegende Würstchen (Wurstwelt und Wurstfabrik) =====================
// Sie kommen in kleinen Schwärmen entgegengeflogen. Gezählt wird über alle Rennen (S.st.wurst),
// beim 222. Würstchen gibt es den Wurstwelt-Pulli.
const WURST_GOAL = 222, WURST_ITEM = 'xWurst', WURST_GOLD = 5;
const wurstN = () => (S && S.st.wurst) || 0;
// Flugformationen: Abstand zum ersten Würstchen und Höhe
const WURST_FORM = [
  [[0, 132], [46, 140], [92, 140], [138, 132]], // Reihe: abspringen und mitnehmen
  [[0, 70], [44, 118], [88, 146], [132, 118], [176, 70]], // Bogen über einem Sprung
  [[0, 62], [48, 88], [96, 114], [144, 140]], // Treppe
  [[0, 64], [50, 82], [100, 64], [150, 82]], // tief: im Galopp erreichbar
  [[0, 58], [0, 96], [0, 134], [52, 78], [52, 118], [104, 58], [104, 96], [104, 134]] // Schwarm, nur in der Fabrik
];
function flyWaves(I, obs, seed) {
  const lvl = I.w.wurst; if (!lvl) return null; const r = rng(seed * 131 + 77), out = [], step = lvl === 2 ? 1300 : 2100; let next = 1100, id = 0;
  // Immer in die Lücken zwischen den Hindernissen, damit Fangen und Springen zusammenpassen
  const free = []; let e = 700; for (const o of obs) { if (o.x - e > 330) free.push([e, o.x]); e = Math.max(e, o.x + o.w); } free.push([e, I.len - 300]);
  for (const [a, b] of free) {
    if (a < next || a > I.len - 1300) continue; const f = WURST_FORM[Math.floor(r() * (lvl === 2 ? 5 : 4))], w = Math.max(...f.map(q => q[0])), x0 = clamp((a + b) / 2 - w / 2 + 60, a + 110, Math.max(a + 110, b - w - 40)), v = 34 + r() * 34, gold = r() < (lvl === 2 ? .3 : .22) ? Math.floor(r() * f.length) : -1;
    f.forEach(([dx, y], i) => out.push({ x: x0 + dx, y0: y, ph: i * .7 + id, v, w: id, gold: i === gold })); id++; next = a + step * (.8 + r() * .4);
  }
  out.sort((a, b) => a.x - b.x); const n = {}; out.forEach(f => n[f.w] = (n[f.w] || 0) + 1); return { l: out, n, got: {}, c: 0, tot: out.length, v: 0, booked: false };
}
function updFly(dt) {
  const F = R.fly; if (!F || R.fin || R.over) return; const cxp = R.px + 8;
  for (const f of F.l) {
    if (f.got) continue; if (f.x > R.px + 900) break; if (f.x < R.px - 120) continue;
    if (f.x - R.px < 640) f.x -= f.v * dt; f.y = f.y0 + Math.sin(R.t * 3.2 + f.ph) * 7;
    if (R.mag > 0 && Math.abs(f.x - cxp) < 170) { f.x += (cxp - f.x) * Math.min(1, dt * 6); f.y0 += (R.y + 60 - f.y0) * Math.min(1, dt * 6); }
    if (Math.abs(f.x - cxp) > 31 || f.y < R.y - 6 || f.y > R.y + 118) continue;
    f.got = true; const n = f.gold ? WURST_GOLD : 1; F.c += n; F.got[f.w] = (F.got[f.w] || 0) + 1; let v = 0;
    if (!R.live) { v = COIN_V * (f.gold ? 6 : 1.5) * R.I.cv * TIERS[R.tier].m * R.P.coin * (R.dbl > 0 ? 2 : 1); F.v += v; }
    SFX.pop(); if (f.gold) SFX.gem(); else SFX.coin();
    R.fl.push({ x: f.x, y: f.y + 12, txt: f.gold ? `Goldwürstchen! +${n}` : ['Haps!', 'Schnapp!', 'Wurst!', 'Lecker!', 'Hab dich!'][F.c % 5], col: f.gold ? '#ffe066' : '#ffd9b8', t: f.gold ? 1.2 : .7, big: f.gold });
    for (let i = 0; i < (f.gold ? 14 : 6); i++) R.fx.push({ x: f.x, y: f.y, vx: (Math.random() - .5) * 170, vy: (Math.random() - .3) * 150, t: .6, m: .6, k: 'spark', c: f.gold ? '#ffe066' : i % 2 ? '#ffffff' : '#ffb27a' });
    if (F.got[f.w] === F.n[f.w]) { F.c += 2; SFX.power(); float('Ganzer Schwarm! +2', '#fff3b0', 46, 1); }
  }
}
function drawFly(c, T, camX, vw, gy, t) { const F = R.fly; if (!F) return; for (const f of F.l) { if (f.got) continue; const x = f.x - camX; if (x > vw + 40) { if (f.x > R.px + 900) break; continue; } if (x < -40) continue; flyWurst(c, T, x, gy - (f.y == null ? f.y0 : f.y), 1.12, t + f.ph, f.gold ? 1 : 0); } }
function hudFly(c, y) { const F = R.fly; if (!F) return; c.font = '800 16px "Baloo 2",sans-serif'; const s = String(F.c), w = c.measureText(s).width; c.fillStyle = 'rgba(59,31,74,.6)'; rrect(c, 10, y, w + 48, 26, 13); c.fill(); flyWurst(c, TODS.mittag, 28, y + 15, .62, 1.1, 0); c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(s, 48, y + 18.6); }
// Nach dem Rennen: gefangene Würstchen gutschreiben, beim Ziel gibt es den Pulli. Zählt auch, wenn das Rennen nicht beendet wurde.
function bookFly() {
  const F = R.fly; if (!F || F.booked) return null; F.booked = true; const a = wurstN(); if (F.c) track('wurst', F.c); const b = wurstN(), had = !!S.owned[WURST_ITEM];
  const won = !had && b >= WURST_GOAL; if (won) { grantItem(WURST_ITEM, 5); chron('pulli', 'Der Wurstwelt-Pulli gehört dir!', 'gift'); }
  return { n: F.c, v: F.v, a, b, won, had };
}
function flyLine(w) { if (!w || w.had) return ''; if (w.won) return `<div class="wbar full"><img alt="" src="${wurstImg()}"><div class="grow"><b>${WURST_GOAL} Würstchen gefangen!</b><br><span class="small">${R.live ? 'Der Wurstwelt-Pulli liegt jetzt in deinem Schrank!' : 'Deine Überraschung wartet gleich auf dich …'}</span></div></div>`; return `<div class="wbar"><img alt="" src="${wurstImg()}"><div class="grow"><b>${fmt(w.b)} von ${WURST_GOAL} Würstchen</b><div class="bar"><i style="width:${Math.min(100, w.b / WURST_GOAL * 100)}%;background:#e8902a"></i></div><span class="small muted">Bei ${WURST_GOAL} gibt es etwas ganz Besonderes zum Anziehen.</span></div></div>`; }
let WIMG = ''; function wurstImg() { if (!WIMG) { const g = [G.sc, G.dpr]; G.sc = 1.5; G.dpr = 2; const v = mkCv(144, 132), c = v.getContext('2d'); c.scale(2, 2); flyWurst(c, TODS.mittag, 36, 38, 1.1, 1.1, 0); [G.sc, G.dpr] = g; WIMG = v.toDataURL(); } return WIMG; }
// Großer Auftritt für den Pulli
function pulliModal() {
  modal(`<div class="center pulli"><h2>Der Wurstwelt-Pulli!</h2><canvas width="640" height="560"></canvas><p>${WURST_GOAL} fliegende Würstchen hast du gefangen. Dafür gibt es ein Stück, das man nirgends kaufen kann: 14 Zweien und ein echter Wurstwelt-Schriftzug.</p>
    <div class="acts two"><button class="btn" data-m="on">Gleich anziehen</button><button class="btn ghost" data-m="ok">Später</button></div></div>`,
    { dismiss: false, open: m => { SFX.fanfare(); const cv = m.querySelector('canvas'), c = cv.getContext('2d'); let n = 0; const f = () => { if (!m.isConnected) return; n++; c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, 320, 280); c.save(); c.translate(160, 140); for (let i = 0; i < 14; i++) { c.rotate(TAU / 14); poly2(c, i % 2 ? 'rgba(255,206,46,.28)' : 'rgba(255,240,190,.5)', [[0, 0], [-34, -260], [34, -260]]); } c.restore(); drawPulli(c, 160, 146 + Math.sin(n * .05) * 3, 1.3); for (let i = 0; i < 9; i++) sparkle(c, 30 + hash(i) * 260, 24 + hash(i * 3) * 230, 3 + Math.sin(n * .08 + i * 2) * 3, i % 2 ? '#ffffff' : '#ffd23f'); requestAnimationFrame(f); }; f(); },
      on: k => { if (k === 'on') { wearItem(WURST_ITEM); delete S.look.jacke; save(); updTop(); toast('Steht dir ausgezeichnet!'); refreshView(); } } });
}
