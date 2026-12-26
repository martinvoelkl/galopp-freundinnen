'use strict';
// ===================== 2.3: Leuchten einzelner legendärer Teile und Effekte für volle Sets =====================
// Leuchten wird erst nach Licht und Schatten gemalt (siehe litSprite), damit es nachts strahlt und keinen Schatten wirft.
let GLOWQ = null;
function glowCall(c, fn) { if (GLOWQ) GLOWQ.push([c.getTransform(), fn]); else { c.save(); fn(c); c.restore(); } }
function glowFlush(c, list) { for (const [m, fn] of list) { c.save(); c.setTransform(m); fn(c); c.restore(); } }
// Schimmer und Funkeln an einem Teil. it.r: 4 = legendär (gold), 5 = mythisch (Regenbogen)
function pieceGlow(c, it, x, y, rx, ry, t, seed) {
  if (!it || !(it.r >= 4) || (it.big && it.r < 5)) return; // die großen Sets leuchten erst mit der letzten Meisterstufe
  const my = it.r >= 5, hue = (t * 70 + seed * 40) % 360;
  glowCall(c, q => {
    const p = .62 + .38 * Math.sin(t * 2.3 + seed), ga = q.globalAlpha;
    q.translate(x, y); q.save(); q.scale(1, ry / rx);
    // farbiger Schein rund um das Teil (auch auf hellem Himmel sichtbar), dann Licht auf dem Teil selbst
    const R2 = rx * 1.38, e = q.createRadialGradient(0, 0, rx * .3, 0, 0, R2), ec = (d, a) => my ? `hsla(${(hue + d) % 360},100%,66%,${a * p})` : `rgba(255,${218 - d * .25},${96 - d * .4},${a * p})`;
    e.addColorStop(0, ec(0, 0)); e.addColorStop(.52, ec(40, .28)); e.addColorStop(.74, ec(80, .3)); e.addColorStop(1, ec(120, 0)); q.fillStyle = e; q.beginPath(); q.arc(0, 0, R2, 0, TAU); q.fill();
    q.globalCompositeOperation = 'lighter'; const g = q.createRadialGradient(0, 0, 0, 0, 0, rx);
    if (my) { g.addColorStop(0, `hsla(${hue},100%,68%,${.3 * p})`); g.addColorStop(.55, `hsla(${(hue + 60) % 360},100%,62%,${.2 * p})`); g.addColorStop(1, `hsla(${(hue + 120) % 360},100%,60%,0)`); }
    else { g.addColorStop(0, `rgba(255,190,50,${.24 * p})`); g.addColorStop(.55, `rgba(255,160,20,${.16 * p})`); g.addColorStop(1, 'rgba(255,160,20,0)'); }
    q.fillStyle = g; q.beginPath(); q.arc(0, 0, rx, 0, TAU); q.fill(); q.restore();
    q.globalCompositeOperation = 'source-over';
    for (let i = 0; i < (my ? 3 : 2); i++) { // Funkeln wandert über das Teil
      const u = t * .85 + seed * .37 + i * .5, n = Math.floor(u), k = Math.sin((u - n) * Math.PI), sx = (hash(n * 7 + seed * 3 + i) - .5) * rx * 1.25, sy = (hash(n * 11 + seed + i * 5) - .5) * ry * 1.25;
      q.globalAlpha = ga * k; sparkle(q, sx, sy, 1.4 + k * 2.9, i % 2 ? '#ffffff' : my ? `hsl(${(hue + i * 90) % 360},100%,82%)` : '#fff0a8');
    }
  });
}
// Ein Teilchen eines Set-Effekts
function setBit(c, k, x, y, s, rot, a, i) {
  const ga = c.globalAlpha; c.globalAlpha = ga * a;
  switch (k) {
    case 'heart': c.fillStyle = i % 2 ? '#ff5fa2' : '#ff9ec7'; heartPath(c, x, y, s); break;
    case 'star': c.fillStyle = i % 3 ? '#ffe066' : '#ffffff'; starPath(c, x, y, s * 1.15); break;
    case 'gold': c.fillStyle = '#ffc53d'; starPath(c, x, y, s * 1.05, .62); c.fillStyle = '#fff3b0'; circ(c, x - s * .2, y - s * .2, s * .28); break;
    case 'snow': c.strokeStyle = '#ffffff'; c.lineWidth = Math.max(.7, s * .26); for (let j = 0; j < 3; j++) { const an = rot + j * Math.PI / 3; seg(c, x - Math.cos(an) * s, y - Math.sin(an) * s, x + Math.cos(an) * s, y + Math.sin(an) * s); } break;
    case 'petal': c.fillStyle = i % 2 ? '#ffb3d1' : '#fff0f6'; ell(c, x, y, s * 1.1, s * .62, rot); c.fillStyle = 'rgba(255,95,162,.5)'; ell(c, x, y, s * .5, s * .2, rot); break;
    case 'leaf': c.fillStyle = ['#e8761c', '#d8432c', '#ffc53d'][i % 3]; c.save(); c.translate(x, y); c.rotate(rot); c.beginPath(); c.moveTo(-s * 1.2, 0); c.quadraticCurveTo(0, -s, s * 1.2, 0); c.quadraticCurveTo(0, s, -s * 1.2, 0); c.fill(); c.strokeStyle = 'rgba(90,40,10,.6)'; c.lineWidth = .6; seg(c, -s, 0, s, 0); c.restore(); break;
    case 'bubble': c.fillStyle = 'rgba(200,240,255,.34)'; circ(c, x, y, s * 1.1); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = .8; c.beginPath(); c.arc(x, y, s * 1.1, 0, TAU); c.stroke(); c.fillStyle = '#ffffff'; circ(c, x - s * .4, y - s * .4, s * .26); break;
    case 'rainbow': c.fillStyle = RAINBOW[i % 6]; circ(c, x, y, s * .8); c.fillStyle = 'rgba(255,255,255,.55)'; circ(c, x - s * .2, y - s * .25, s * .25); break;
    case 'bolt': c.strokeStyle = i % 2 ? '#ffe066' : '#ffffff'; c.lineWidth = Math.max(.9, s * .36); c.beginPath(); c.moveTo(x - s * .4, y - s * 1.3); c.lineTo(x + s * .4, y - s * .2); c.lineTo(x - s * .3, y + s * .1); c.lineTo(x + s * .4, y + s * 1.3); c.stroke(); break;
    case 'fire': c.fillStyle = '#ff7a2a'; circ(c, x, y, s); c.fillStyle = '#ffe066'; circ(c, x, y + s * .15, s * .55); break;
    default: sparkle(c, x, y, s * 1.3, i % 2 ? '#ffffff' : '#ffe9a8');
  }
  c.globalAlpha = ga;
}
// Ring aus Teilchen um das Pferd: hintere Hälfte hinter, vordere Hälfte vor dem Pferd
function drawSetRing(c, k, t, front, lift) {
  const N = 14, up = k === 'fire' || k === 'bubble' || k === 'heart';
  for (let i = 0; i < N; i++) {
    const a = t * .75 + i * TAU / N; if ((Math.sin(a) >= 0) !== front) continue;
    const v = (t * .16 + hash(i + 5)) % 1, w = up ? 1 - v : v; // steigt auf oder rieselt herab
    const x = -2 + Math.cos(a) * (60 + hash(i + 11) * 12), y = -118 + w * 112 + Math.sin(a) * 9, al = Math.min(1, Math.sin(v * Math.PI) * 1.7);
    setBit(c, k, x, y + (lift || 0), 2.5 + hash(i + 21) * 1.9, t * 1.4 + i, al * (front ? .95 : .6), i);
  }
}
function wornFx(E, R) { const eq = {}; for (const k in E) if (E[k]) eq[k] = E[k].id; if (R) for (const k in R) if (R[k]) eq[k] = R[k].id; const key = Object.values(eq).join(); if (wornFx.k !== key) { wornFx.k = key; wornFx.v = setFxOf(eq); } return wornFx.v; }
