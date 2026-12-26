'use strict';
// ===================== Legendäre Optik: Auren, Flügel, Horn, Spezial-Mähnen, Kronen, Umhänge =====================
// Aura hinter Pferd und Reiterin (in Pferde-Koordinaten). r = höchste Seltenheit, glow = Farbe (Bosspferde), asc = Sterne, n = Anzahl legendärer Teile (mehr Teile, mehr Glanz)
function drawAura(c, r, glow, asc, t, cnt) {
  const pw = glow || cnt == null ? 1 : .22 + .78 * Math.min(1, cnt / 9);
  const col = glow || (r >= 5 ? null : r >= 4 ? '#ffb300' : null);
  if (col || r >= 5) {
    const p = (.75 + Math.sin(t * 2.2) * .25) * pw, g = c.createRadialGradient(-4, -62, 8, -4, -62, 86);
    if (r >= 5 && !glow) { const h = (t * 40) % 360; g.addColorStop(0, `hsla(${h},100%,75%,${.38 * p})`); g.addColorStop(.6, `hsla(${(h + 80) % 360},100%,70%,${.16 * p})`); g.addColorStop(1, 'hsla(0,0%,100%,0)'); }
    else { g.addColorStop(0, rgba(col, .4 * p)); g.addColorStop(.6, rgba(col, .14 * p)); g.addColorStop(1, rgba(col, 0)); }
    c.save(); c.translate(-4, -62); c.scale(1, .84); c.translate(4, 62); c.fillStyle = g; circ(c, -4, -62, 86); c.restore();
  }
  const n = r >= 4 ? Math.round(2 + pw * (r >= 5 ? 8 : 6)) : r >= 3 ? 2 : 0;
  for (let i = 0; i < n; i++) {
    const a = t * 1.3 + i * TAU / n, x = -4 + Math.cos(a) * 62, y = -60 + Math.sin(a) * 26, k = (Math.sin(t * 4 + i) + 1) / 2;
    if (Math.sin(a) < -.2) continue;
    sparkle(c, x, y, 1.6 + k * 2.4, r >= 5 ? RAINBOW[i % 6] : r >= 4 ? '#ffe066' : glow || '#d9b8ff');
  }
  for (let i = 0; i < (asc || 0); i++) { const a = -t * .9 + i * TAU / asc; c.fillStyle = '#ffd23f'; starPath(c, -6 + Math.cos(a) * 44, -112 + Math.sin(a) * 7, 3.4); }
}
// Flügel (Pegasus): back = hinterer Flügel
function drawWings(c, col, mode, t, back) {
  const flap = mode === 'jump' ? Math.sin(t * 14) * .35 - .25 : mode === 'run' ? Math.sin(t * 9) * .18 : Math.sin(t * 1.4) * .05 + .25;
  c.save(); c.translate(back ? 6 : 2, -66); c.rotate(-.35 + flap + (back ? -.12 : 0));
  const base = back ? shade(col, -.18) : col, edge = back ? shade(col, -.3) : shade(col, -.12);
  for (let i = 0; i < 7; i++) {
    const k = i / 6, len = 30 + k * 26, ang = -2.25 + k * .82;
    c.save(); c.rotate(ang); c.fillStyle = i % 2 ? base : shade(col, back ? -.1 : .06);
    c.beginPath(); c.moveTo(0, -3); c.quadraticCurveTo(len * .55, -8 - k * 3, len, 0); c.quadraticCurveTo(len * .55, 6, 0, 4); c.fill();
    c.strokeStyle = edge; c.lineWidth = .7; c.stroke(); c.restore();
  }
  c.fillStyle = base; ell(c, 6, -2, 14, 7, -.4);
  if (!back) { c.fillStyle = 'rgba(255,255,255,.45)'; ell(c, 4, -4, 8, 3, -.4); }
  c.restore();
}
// Einhorn-Horn (in Kopf-Koordinaten)
function drawHorn(c, t) {
  c.save(); c.translate(1, -6.5); c.rotate(-.42);
  const g = c.createLinearGradient(0, 0, 0, -24); g.addColorStop(0, '#ffd23f'); g.addColorStop(.6, '#fff3b0'); g.addColorStop(1, '#ffffff');
  c.fillStyle = g; c.beginPath(); c.moveTo(-3.4, 0); c.lineTo(0, -25); c.lineTo(3.4, 0); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(200,140,40,.7)'; c.lineWidth = .8; for (let i = 1; i < 5; i++) { const y = -i * 4.6, w = 3.4 * (1 - i / 5.4); seg(c, -w, y + 1.2, w, y - 1); }
  sparkle(c, 0, -25, 2 + (Math.sin(t * 5) + 1) * 1.4, '#ffffff');
  c.restore();
}
// Mähnen-Farbe für Spezial-Mähnen
function legendManeFill(c, fx, t) {
  if (fx === 'flame') { const g = c.createLinearGradient(0, -100, -40, -40); g.addColorStop(0, '#ffe066'); g.addColorStop(.5, '#ff8a2a'); g.addColorStop(1, '#e63946'); return g; }
  if (fx === 'aurora') { const g = c.createLinearGradient(-40, -100, 45, -40), h = (t * 30) % 360; g.addColorStop(0, `hsl(${h},85%,65%)`); g.addColorStop(.5, `hsl(${(h + 90) % 360},85%,68%)`); g.addColorStop(1, `hsl(${(h + 180) % 360},85%,70%)`); return g; }
  if (fx === 'starmane') return '#2a1a5e';
  if (fx === 'frost') return '#e6f6ff';
  if (fx === 'blossom') return '#ffc7da';
  return null;
}
function legendMane(c, md, t) {
  const fx = md.fx;
  for (let i = 1; i <= 11; i += (fx === 'blossom' ? 2 : 1)) {
    const [mx, my] = bez(CREST[0], CREST[1], CREST[2], CREST[3], i / 12);
    if (fx === 'flame') { const k = (t * 3 + i * .37) % 1; c.fillStyle = `rgba(255,${150 + (1 - k) * 90},60,${1 - k})`; circ(c, mx - 4 - k * 10, my - 2 - k * 12, 1.6 * (1 - k) + .5); }
    if (fx === 'frost' && i % 2) { c.fillStyle = 'rgba(200,240,255,.95)'; c.beginPath(); c.moveTo(mx - 3, my + 1); c.lineTo(mx - 1.5, my + 8 + (i % 3) * 2); c.lineTo(mx, my + 1); c.fill(); }
    if (fx === 'starmane' && i % 2) { const a = (Math.sin(t * 3 + i * 1.7) + 1) / 2; c.fillStyle = `rgba(255,240,170,${.4 + a * .6})`; starPath(c, mx - 4, my + 3, 1.4 + a * 1.4); }
    if (fx === 'blossom') { c.fillStyle = i % 4 === 1 ? '#ff8fbf' : '#ffffff'; for (let k = 0; k < 5; k++) circ(c, mx - 3 + Math.cos(k * 1.26) * 2.1, my + Math.sin(k * 1.26) * 2.1, 1.5); c.fillStyle = '#ffe066'; circ(c, mx - 3, my, 1); }
  }
  if (fx === 'blossom') for (let i = 0; i < 3; i++) { const k = (t * .4 + i / 3) % 1; c.fillStyle = `rgba(255,190,215,${1 - k})`; ell(c, 10 - k * 60, -80 + k * 60 + Math.sin(t * 3 + i) * 3, 2.2, 1.3, t * 2 + i); }
  if (fx === 'aurora') sparkles(c, 18, -82, 18, 14, 4, t, '#ffffff', 5);
  if (fx === 'frost') sparkles(c, 18, -82, 16, 14, 3, t, '#e6f8ff', 6);
}
// Schabracken
const LEGPAD = { aurora: 1, flame: 1, wave: 1, pearl: 1, tulips: 1, galaxy: 1 };
function legendPad(c, pd, t) {
  const fx = pd.fx;
  if (fx === 'galaxy') { c.fillStyle = vgrad(c, -64, -38, '#2a1a5e', '#0d1440'); c.fillRect(-22, -66, 40, 30); for (let i = 0; i < 9; i++) { const a = (Math.sin(t * 3 + i * 1.9) + 1) / 2; c.fillStyle = i % 3 ? `rgba(255,255,240,${.4 + a * .6})` : `rgba(255,143,209,${.4 + a * .6})`; circ(c, -17 + hash(i + 3) * 30, -61 + hash(i + 9) * 20, .7 + a * .9); } c.fillStyle = 'rgba(180,140,255,.35)'; ell(c, -3, -52, 12, 4, -.3); }
  if (fx === 'aurora') { c.fillStyle = vgrad(c, -64, -38, '#1b2b5a', '#2a4a7a'); c.fillRect(-22, -66, 40, 30); for (let b = 0; b < 3; b++) { c.fillStyle = b === 1 ? 'rgba(200,140,255,.5)' : 'rgba(120,255,200,.5)'; c.beginPath(); for (let x = -22; x <= 18; x += 3) c.lineTo(x, -60 + b * 6 + Math.sin(x * .25 + t * 2 + b) * 2.5); for (let x = 18; x >= -22; x -= 3) c.lineTo(x, -56 + b * 6 + Math.sin(x * .25 + t * 2 + b) * 2.5); c.fill(); } }
  if (fx === 'flame') { c.fillStyle = vgrad(c, -64, -38, '#7a1a10', '#c0392b'); c.fillRect(-22, -66, 40, 30); for (let i = 0; i < 6; i++) { const x = -18 + i * 6.5, f = Math.sin(t * 9 + i * 1.7) * 2; c.fillStyle = '#ff8a2a'; c.beginPath(); c.moveTo(x - 3, -38); c.quadraticCurveTo(x - 2, -48 + f, x, -54 + f); c.quadraticCurveTo(x + 2, -48 - f, x + 3, -38); c.fill(); c.fillStyle = '#ffe066'; c.beginPath(); c.moveTo(x - 1.5, -38); c.quadraticCurveTo(x, -44 + f, x + 1.5, -38); c.fill(); } }
  if (fx === 'wave') { c.fillStyle = vgrad(c, -64, -38, '#6bd3ff', '#1f8fd0'); c.fillRect(-22, -66, 40, 30); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.4; for (let r = 0; r < 3; r++) { c.beginPath(); for (let x = -22; x <= 18; x += 2) c.lineTo(x, -58 + r * 7 + Math.sin(x * .4 + t * 3 + r) * 1.6); c.stroke(); } }
  if (fx === 'pearl') { const h = (t * 25) % 360; c.fillStyle = `hsl(${h},70%,92%)`; c.fillRect(-22, -66, 40, 30); c.fillStyle = `hsla(${(h + 120) % 360},80%,85%,.6)`; ell(c, -8, -54, 14, 6, .4); c.fillStyle = '#ffffff'; for (let i = 0; i < 8; i++) circ(c, -16 + i * 4.2, -41.5, 1.6); }
  if (fx === 'tulips') { for (let i = 0; i < 6; i++) { const x = -16 + i * 6, y = -52 + (i % 2) * 6; c.strokeStyle = '#3c8a3a'; c.lineWidth = 1; seg(c, x, y, x, y + 8); c.fillStyle = ['#ff6b9a', '#ffd23f', '#ff8a2a'][i % 3]; c.beginPath(); c.moveTo(x - 2.4, y); c.lineTo(x - 2.4, y - 3); c.lineTo(x - 1, y - 1.6); c.lineTo(x, y - 3.4); c.lineTo(x + 1, y - 1.6); c.lineTo(x + 2.4, y - 3); c.lineTo(x + 2.4, y); c.fill(); } }
}
// Sattel-Extras
function legendSaddle(c, sd, t) {
  if (sd.fx === 'scarab') { c.fillStyle = '#3d8bd9'; ell(c, -1, -66, 3.4, 2.6); c.fillStyle = '#9fd6ff'; ell(c, -1.8, -66.8, 1.2, .9); c.strokeStyle = '#ffd23f'; c.lineWidth = .8; seg(c, -5, -66, -8, -68); seg(c, 3, -66, 6, -68); }
  if (sd.fx === 'jewel') { [['#e63946', -8], ['#3cc46b', -1], ['#3d8bd9', 6]].forEach(([col, x]) => { c.fillStyle = col; c.beginPath(); c.moveTo(x, -66.5); c.lineTo(x + 1.6, -64.5); c.lineTo(x, -62.5); c.lineTo(x - 1.6, -64.5); c.fill(); }); sparkles(c, -1, -65, 9, 2, 2, t, '#fff', 4); }
  if (sd.fx === 'storm') { c.fillStyle = 'rgba(240,244,255,.95)'; cloud(c, -14, -68, .32); cloud(c, 2, -69, .28); if (Math.sin(t * 2.3) > .85) { c.strokeStyle = '#ffe066'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-2, -60); c.lineTo(1, -55); c.lineTo(-1, -54); c.lineTo(2, -48); c.stroke(); } }
}
// Trense-Extras (Kopf-Koordinaten)
function legendBridle(c, tr, t) {
  if (tr.fx === 'jewel') { c.fillStyle = '#e63946'; c.beginPath(); c.moveTo(-3, -9); c.lineTo(-1, -6.5); c.lineTo(-3, -4); c.lineTo(-5, -6.5); c.fill(); sparkle(c, -3.5, -8, 1.5 + Math.sin(t * 6), '#fff'); }
  if (tr.fx === 'wind') { for (let i = 0; i < 2; i++) { c.fillStyle = i ? '#ffffff' : tr.c1; const w = Math.sin(t * 10 + i) * 2; c.beginPath(); c.moveTo(-5, -6); c.quadraticCurveTo(-14, -10 + w + i * 3, -22, -4 + w * 1.5 + i * 3); c.quadraticCurveTo(-14, -6 + i * 3, -5, -4); c.fill(); } }
}
// Gamaschen-Muster
function legendWrap(c, wrap, x1, y1, x2, y2, far, t) {
  const fx = wrap.fx, L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
  if (fx === 'zebra') { c.strokeStyle = far ? '#555' : '#1d1c24'; c.lineWidth = 1.6; for (let i = 1; i < 5; i++) { const px = x1 + ux * L * (.12 + i * .17), py = y1 + uy * L * (.12 + i * .17); seg(c, px - 3.6, py - .4, px + 3.6, py + 1); } }
  if (fx === 'scales') { c.strokeStyle = far ? shade(wrap.c2, -.3) : wrap.c2; c.lineWidth = .8; for (let i = 0; i < 4; i++) for (let j = -1; j <= 1; j++) { const px = x1 + ux * L * (.2 + i * .18) + j * 2.4, py = y1 + uy * L * (.2 + i * .18); c.beginPath(); c.arc(px, py, 1.6, 0, Math.PI); c.stroke(); } }
  if (fx === 'lightning' && !far) { c.strokeStyle = wrap.c2 || '#ffe066'; c.lineWidth = 1.2; const px = (x1 + x2) / 2, py = (y1 + y2) / 2; c.beginPath(); c.moveTo(px - 2, py - 5); c.lineTo(px + 1.5, py - 1); c.lineTo(px - 1.5, py); c.lineTo(px + 2, py + 5); c.stroke(); if (Math.sin(t * 7 + x1) > .6) sparkle(c, px + 3, py - 4, 2, '#fff3b0'); }
}
// Hufe, die leuchten (Spur-Hufeisen)
const HOOF_GLOW = { fire: '#ff8a2a', frost: '#bfefff', thunder: '#ffe066', sun: '#ffd23f', stardust: '#ffffff' };
function hoofGlow(c, fx, t) { const col = HOOF_GLOW[fx] || BIG_HOOF[fx]; if (!col) return; const a = .35 + (Math.sin(t * 6) + 1) * .15; c.fillStyle = rgba(col === '#ffffff' ? '#fff3b0' : col, a); ell(c, .3, 3.6, 7, 3); }
// Helme & Kronen (zusätzlich zur Helmschale)
function legendHelm(c, hm, hdx, hdy, t) {
  const fx = hm.fx;
  if (fx === 'starcrown') { for (let i = 0; i < 5; i++) { const a = -t * 1.6 + i * TAU / 5, x = hdx + Math.cos(a) * 11, y = hdy - 13 + Math.sin(a) * 2.8; c.fillStyle = Math.sin(a) > 0 ? '#ffe066' : 'rgba(255,224,102,.55)'; starPath(c, x, y, 2.6); } c.fillStyle = hm.c1; c.fillRect(hdx - 6, hdy - 11.5, 12, 2.4); }
  if (fx === 'frostcrown') { c.fillStyle = 'rgba(210,245,255,.95)'; for (let i = 0; i < 5; i++) { const x = hdx - 7 + i * 3.5, h = 5 + (i % 2 ? 2 : 5); c.beginPath(); c.moveTo(x - 1.6, hdy - 9); c.lineTo(x, hdy - 9 - h); c.lineTo(x + 1.6, hdy - 9); c.fill(); } sparkles(c, hdx, hdy - 14, 8, 4, 2, t, '#fff', 9); }
  if (fx === 'suncrown') { c.save(); c.translate(hdx, hdy - 10); c.rotate(t * .4); c.fillStyle = '#ffb300'; for (let i = 0; i < 9; i++) { c.rotate(TAU / 9); c.beginPath(); c.moveTo(-1.4, -5); c.lineTo(0, -10); c.lineTo(1.4, -5); c.fill(); } c.restore(); c.fillStyle = '#ffe066'; circ(c, hdx, hdy - 10, 4.2); }
  if (fx === 'plume' || fx === 'phoenix') { const w = Math.sin(t * 6) * 1.5; for (let i = 0; i < 3; i++) { c.fillStyle = fx === 'phoenix' ? ['#ff6a2a', '#ffb34d', '#ffe066'][i] : [hm.c1, hm.c2, '#ffffff'][i]; c.beginPath(); c.moveTo(hdx - 2, hdy - 9); c.quadraticCurveTo(hdx - 10 - i * 3, hdy - 22 + w, hdx - 18 - i * 3, hdy - 16 + w + i * 2); c.quadraticCurveTo(hdx - 9, hdy - 14, hdx, hdy - 9); c.fill(); } if (fx === 'phoenix') for (let i = 0; i < 2; i++) { const k = (t * 2 + i * .5) % 1; c.fillStyle = `rgba(255,170,60,${1 - k})`; circ(c, hdx - 16 - k * 6, hdy - 18 - k * 10, 1.3); } }
  if (fx === 'shell') { c.fillStyle = '#ffb3c6'; c.beginPath(); c.moveTo(hdx - 1, hdy - 8); c.lineTo(hdx - 7, hdy - 15); c.quadraticCurveTo(hdx - 1, hdy - 20, hdx + 5, hdy - 15); c.closePath(); c.fill(); c.strokeStyle = '#ff8fa8'; c.lineWidth = .7; for (let i = -1; i <= 1; i++) seg(c, hdx - 1, hdy - 8, hdx - 1 + i * 4, hdy - 17); c.fillStyle = '#fff'; circ(c, hdx + 5, hdy - 9, 1.4); circ(c, hdx - 6, hdy - 9, 1.2); }
  if (fx === 'thistle') { c.fillStyle = '#5a8a4a'; ell(c, hdx + 1, hdy - 11, 3, 2.4); c.strokeStyle = hm.c2; c.lineWidth = 1.2; for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .3; seg(c, hdx + 1, hdy - 12, hdx + 1 + Math.cos(a) * 6, hdy - 12 + Math.sin(a) * 6); } }
  if (fx === 'edelweiss') { for (const [ox, s] of [[-4, 1], [3, .85]]) { c.fillStyle = '#ffffff'; for (let k = 0; k < 6; k++) ell(c, hdx + ox + Math.cos(k * 1.05) * 2.6 * s, hdy - 11 + Math.sin(k * 1.05) * 2.6 * s, 1.8 * s, 1 * s, k * 1.05); c.fillStyle = '#ffe066'; circ(c, hdx + ox, hdy - 11, 1.1 * s); } }
}
// Accessoires am Kopf
function legendAccHead(c, a, hdx, hdy, t) {
  if (a.fx === 'halo') { const y = hdy - 15 + Math.sin(t * 2) * 1; c.strokeStyle = `rgba(255,236,140,${.75 + Math.sin(t * 3) * .2})`; c.lineWidth = 2; c.beginPath(); c.ellipse(hdx, y, 8, 2.4, 0, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = .8; c.stroke(); sparkles(c, hdx, y, 9, 3, 2, t, '#fff7c2', 3); }
  if (a.fx === 'moon') { c.fillStyle = a.c1; c.beginPath(); c.arc(hdx + 1, hdy - 13, 4.4, 0, TAU); c.fill(); c.fillStyle = a.c2; circ(c, hdx + 3, hdy - 14.4, 3.8); c.fillStyle = '#fff'; c.fillRect(hdx - 6, hdy - 10, 12, 1.6); sparkle(c, hdx + 7, hdy - 16, 1.6 + Math.sin(t * 4), '#fff'); }
}
// Umhang mit Sternen (hinter der Reiterin)
function drawStarCape(c, a, sx, sy, hx, hy, flow, t) {
  const w = Math.sin(t * 7) * 2.5 * flow;
  c.fillStyle = a.c1; c.beginPath(); c.moveTo(sx - 2, sy); c.quadraticCurveTo(sx - 22 - 8 * flow, sy + 10 + w, hx - 20 - 10 * flow, hy + 8 - 8 * flow + w); c.lineTo(hx - 4, hy + 2); c.fill();
  c.save(); c.clip(); for (let i = 0; i < 7; i++) { const k = (Math.sin(t * 3 + i * 1.3) + 1) / 2; c.fillStyle = `rgba(255,224,102,${.4 + k * .6})`; starPath(c, sx - 6 - hash(i) * 22, sy + 2 + hash(i + 4) * 16, 1.2 + k); } c.restore();
}
