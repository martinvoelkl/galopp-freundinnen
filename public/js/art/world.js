'use strict';
// ===================== Landschaften =====================
function ridgeH(st, x, A, s) {
  switch (st) {
    case 'hills': return A * (.55 + .28 * Math.sin(x * .0042 + s) + .17 * Math.sin(x * .011 + s * 2));
    case 'peaks': { const p = Math.abs(((x * .0046 + s) % 2 + 2) % 2 - 1); return A * (.22 + .78 * (1 - p)) * (.72 + .28 * Math.sin(x * .0017 + s)); }
    case 'dunes': return A * (.42 + .38 * Math.pow(Math.sin(x * .005 + s), 2) + .2 * Math.sin(x * .013 + s));
    case 'mesa': { const v = Math.sin(x * .0035 + s) + .4 * Math.sin(x * .009); return A * (.28 + .64 * clamp((v - .15) * 5, 0, 1)); }
    case 'fuji': { const p = ((x + s * 300) % 1700 + 1700) % 1700 - 850; return Math.max(A * .12, Math.min(A * .94, A * (1 - Math.abs(p) / 540))); }
    case 'kili': { const p = ((x + s * 300) % 1900 + 1900) % 1900 - 950; return Math.max(A * .15, Math.min(A * .82, A * (1 - Math.abs(p) / 720))); }
    case 'jungle': return A * (.6 + .18 * Math.sin(x * .02 + s) + .14 * Math.sin(x * .047 + s) + .08 * Math.sin(x * .09));
    case 'city': { const k = Math.floor((x + s * 50) / 34); return A * (.28 + .72 * hash(k * 7 + 3)); }
    case 'karst': return A * (.25 + .75 * Math.pow(Math.abs(Math.sin(x * .0085 + s)), 3) * (.6 + .4 * Math.sin(x * .0021 + s * 3)) + .15 * Math.pow(Math.abs(Math.sin(x * .021 + s)), 4));
    case 'clouds': return A * (.5 + .28 * Math.abs(Math.sin(x * .018 + s)) + .22 * Math.abs(Math.sin(x * .041 + s * 2)));
    default: return A;
  }
}
function drawRidge(c, Ly, par, camX, vw, gy, off, seed, w) {
  const x0 = camX * par, st = Ly.st;
  if (st === 'sea') {
    const g = vgrad(c, gy - off - Ly.A, gy, shade(Ly.c, .15), shade(Ly.c, -.12)); c.fillStyle = g; c.fillRect(0, gy - off - Ly.A, vw, Ly.A + off + 4);
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5;
    for (let r = 0; r < 4; r++) { c.beginPath(); for (let sx = -20; sx <= vw + 20; sx += 10) { const wx = sx + x0 * (1 + r * .3); c.lineTo(sx, gy - off - Ly.A + 8 + r * 9 + Math.sin(wx * .05 + r) * 1.5); } c.stroke(); }
    return;
  }
  if (st === 'tulips') {
    const top = gy - off - Ly.A, cols = ['#ff6b9a', '#ffd23f', '#ff8a2a', '#c58cff', '#ffffff'];
    for (let r = 0; r < 4; r++) { c.fillStyle = cols[(r + Math.floor(x0 / 600)) % cols.length]; c.fillRect(0, top + r * Ly.A / 4, vw, Ly.A / 4 - 2); c.fillStyle = Ly.c; c.fillRect(0, top + (r + 1) * Ly.A / 4 - 2, vw, 2); }
    return;
  }
  const top = gy - off - Ly.A;
  c.fillStyle = st === 'clouds' ? vgrad(c, top, gy, '#ffffff', Ly.c) : vgrad(c, top, gy, shade(Ly.c, .06), shade(Ly.c, -.06));
  c.beginPath(); c.moveTo(-2, gy + 2);
  for (let sx = -2; sx <= vw + 8; sx += 6) c.lineTo(sx, gy - off - ridgeH(st, sx + x0, Ly.A, seed));
  c.lineTo(vw + 8, gy + 2); c.closePath(); c.fill();
  if (st === 'peaks' || st === 'karst') { // Schattenseite
    c.save(); c.clip(); c.fillStyle = 'rgba(0,0,30,.08)';
    for (let sx = -2; sx <= vw + 8; sx += 6) { const h1 = ridgeH(st, sx + x0, Ly.A, seed), h2 = ridgeH(st, sx + 6 + x0, Ly.A, seed); if (h2 < h1) c.fillRect(sx, gy - off - h1, 6.5, h1); }
    c.restore();
  }
  if (st === 'city') {
    c.fillStyle = w.night ? 'rgba(255,220,130,.75)' : 'rgba(255,255,255,.3)';
    const k0 = Math.floor((x0 - 40 + seed * 50) / 34);
    for (let k = k0; k < k0 + vw / 34 + 3; k++) { const bx = k * 34 - seed * 50 - x0, h = Ly.A * (.28 + .72 * hash(k * 7 + 3)); for (let wy = gy - off - h + 8; wy < gy - off - 6; wy += 11) for (let wx = 5; wx < 30; wx += 9) if (hash(k * 131 + wy * 3 + wx) > .45) c.fillRect(bx + wx, wy, 4, 5); }
  }
  if (Ly.snow) {
    c.save(); c.beginPath(); c.moveTo(-2, gy + 2);
    for (let sx = -2; sx <= vw + 8; sx += 6) c.lineTo(sx, gy - off - ridgeH(st, sx + x0, Ly.A, seed));
    c.lineTo(vw + 8, gy + 2); c.closePath(); c.clip(); c.fillStyle = Ly.snow;
    c.beginPath(); c.moveTo(-2, 0);
    for (let sx = -2; sx <= vw + 8; sx += 6) { const wx = sx + x0; c.lineTo(sx, gy - off - Ly.A * (st === 'peaks' ? .62 : .7) + Math.sin(wx * .09) * 4); }
    c.lineTo(vw + 8, 0); c.closePath(); c.fill(); c.restore();
  }
}
function drawSky(c, w, vw, gy, t, camX) {
  const top = Math.max(0, gy - 420);
  c.fillStyle = w.sky[0]; c.fillRect(0, 0, vw, gy);
  c.fillStyle = vgrad(c, top, gy, w.sky[0], w.sky[1]); c.fillRect(0, top, vw, gy - top + 30);
  if (w.night) {
    for (let i = 0; i < 90; i++) { const a = .3 + .7 * Math.abs(Math.sin(t * 1.5 + i)); c.fillStyle = `rgba(255,255,240,${a})`; circ(c, hash(i) * vw, top + hash(i + 99) * (gy - top) * .7, hash(i + 5) * 1.3 + .4); }
    const mx = vw * .8, my = top + (gy - top) * .2, rg = c.createRadialGradient(mx, my, 10, mx, my, 70); rg.addColorStop(0, 'rgba(255,250,220,.35)'); rg.addColorStop(1, 'rgba(255,250,220,0)'); c.fillStyle = rg; c.fillRect(mx - 70, my - 70, 140, 140);
    c.fillStyle = w.sun; circ(c, mx, my, 18); c.fillStyle = w.sky[0]; circ(c, mx + 8, my - 4, 15);
  } else {
    const sx = vw * .8, sy = top + (gy - top) * .26, rg = c.createRadialGradient(sx, sy, 8, sx, sy, 100);
    rg.addColorStop(0, rgba(w.sun, .9)); rg.addColorStop(1, rgba(w.sun, 0)); c.fillStyle = rg; c.fillRect(sx - 100, sy - 100, 200, 200);
    sunRays(c, w, vw, gy, t);
    c.fillStyle = w.sun; circ(c, sx, sy, 22); c.fillStyle = 'rgba(255,255,255,.55)'; circ(c, sx - 6, sy - 6, 7);
  }
  if (w.rainbow) { c.save(); c.globalAlpha = .45; const rx = vw * .35 - (camX * .02) % 200, ry = gy - 10; RAINBOW.forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 7; c.beginPath(); c.arc(rx, ry, 190 - i * 7, Math.PI, TAU); c.stroke(); }); c.restore(); }
  if (w.aurora) {
    for (let b = 0; b < 3; b++) {
      c.beginPath(); const y0 = top + (gy - top) * (.16 + b * .08);
      for (let sx = 0; sx <= vw; sx += 12) c.lineTo(sx, y0 + Math.sin(sx * .012 + t * .6 + b) * 18 + Math.sin(sx * .031 - t * .4) * 8);
      for (let sx = vw; sx >= 0; sx -= 12) c.lineTo(sx, y0 + 40 + Math.sin(sx * .012 + t * .6 + b) * 18);
      c.fillStyle = b === 1 ? 'rgba(160,110,255,.16)' : 'rgba(80,255,170,.18)'; c.fill();
    }
  }
  for (let i = 0; i < 5; i++) { const span = vw + 240, x = ((i * 290 - camX * .04 - t * 5) % span + span) % span - 120; shadedCloud(c, x, top + 30 + hash(i * 3) * (gy - top) * .35, .7 + hash(i) * .6, w.night); }
  drawFlock(c, w, vw, gy, t);
}
// Wahrzeichen (ferne Ebene)
function landmark(c, k, x, y, w, t) {
  c.save(); c.translate(x, y);
  switch (k) {
    case 'church': c.fillStyle = '#f2ece2'; c.fillRect(-14, -40, 28, 40); c.fillRect(-7, -64, 14, 26); c.fillStyle = '#c0392b'; c.beginPath(); c.moveTo(-17, -40); c.lineTo(0, -52); c.lineTo(17, -40); c.fill(); c.fillStyle = '#3c7a4a'; ell(c, 0, -70, 8, 9); c.fillRect(-1, -86, 2, 10); c.fillStyle = '#3b2a3a'; c.fillRect(-3, -58, 6, 8); break;
    case 'pyramid': case 'pyramid2': { const s = k === 'pyramid' ? 1 : .65; c.fillStyle = '#e0a860'; c.beginPath(); c.moveTo(-80 * s, 0); c.lineTo(0, -90 * s); c.lineTo(80 * s, 0); c.fill(); c.fillStyle = '#c98f4f'; c.beginPath(); c.moveTo(0, -90 * s); c.lineTo(80 * s, 0); c.lineTo(18 * s, 0); c.fill(); break; }
    case 'lighthouse': c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-9, 0); c.lineTo(-6, -70); c.lineTo(6, -70); c.lineTo(9, 0); c.fill(); c.fillStyle = '#e63946'; c.fillRect(-8, -24, 16, 10); c.fillRect(-7, -52, 14, 10); c.fillStyle = '#3b1f4a'; c.fillRect(-7, -80, 14, 10); c.fillStyle = '#ffe066'; c.fillRect(-5, -78, 10, 6); break;
    case 'boat': c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-20, -6); c.lineTo(20, -6); c.lineTo(14, 2); c.lineTo(-14, 2); c.fill(); c.fillStyle = '#ff6b9a'; c.beginPath(); c.moveTo(0, -8); c.lineTo(0, -40); c.lineTo(16, -10); c.fill(); break;
    case 'castle': c.fillStyle = '#7d7890'; c.fillRect(-40, -46, 80, 46); c.fillRect(-52, -70, 22, 70); c.fillRect(30, -64, 22, 64); for (let i = -40; i < 40; i += 10) c.fillRect(i, -52, 6, 8); c.fillStyle = '#5d5870'; c.beginPath(); c.moveTo(-54, -70); c.lineTo(-41, -88); c.lineTo(-28, -70); c.fill(); c.fillStyle = '#3d3850'; c.fillRect(-8, -24, 16, 24); break;
    case 'tower': c.fillStyle = '#e6d3b3'; c.rotate(.07); c.fillRect(-10, -90, 20, 90); c.fillStyle = '#c9b08a'; for (let i = 0; i < 6; i++) c.fillRect(-11, -86 + i * 15, 22, 2); break;
    case 'eiffel':
      c.fillStyle = '#2a1e3e'; c.beginPath(); c.moveTo(-42, 0); c.quadraticCurveTo(-12, -60, -3, -170); c.lineTo(3, -170); c.quadraticCurveTo(12, -60, 42, 0); c.lineTo(30, 0); c.quadraticCurveTo(0, -40, -30, 0); c.closePath(); c.fill();
      c.fillRect(-26, -50, 52, 5); c.fillRect(-14, -100, 28, 4); c.fillRect(-1.5, -190, 3, 22);
      for (let i = 0; i < 14; i++) { const a = (Math.sin(t * 4 + i * 2) + 1) / 2; c.fillStyle = `rgba(255,225,140,${.3 + a * .7})`; circ(c, (hash(i) - .5) * (60 - i * 3.5), -8 - i * 12, 1.4); }
      break;
    case 'volcano': c.fillStyle = '#5a5a62'; c.beginPath(); c.moveTo(-110, 0); c.lineTo(-22, -110); c.lineTo(22, -110); c.lineTo(110, 0); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-34, -94); c.lineTo(-22, -110); c.lineTo(22, -110); c.lineTo(34, -94); c.lineTo(10, -100); c.lineTo(-8, -92); c.fill(); for (let i = 0; i < 4; i++) { const a = ((t * .3 + i * .25) % 1); c.fillStyle = `rgba(200,200,210,${.5 * (1 - a)})`; circ(c, Math.sin(i) * 8, -118 - a * 60, 10 + a * 18); } break;
    case 'cliffs': c.fillStyle = '#8a7a6a'; c.beginPath(); c.moveTo(-120, 0); c.lineTo(-100, -70); c.lineTo(-20, -80); c.lineTo(40, -64); c.lineTo(60, 0); c.fill(); c.fillStyle = '#4fae4a'; c.beginPath(); c.moveTo(-102, -70); c.lineTo(-20, -82); c.lineTo(42, -66); c.lineTo(40, -60); c.lineTo(-20, -74); c.lineTo(-100, -64); c.fill(); c.fillStyle = '#4f86a8'; c.fillRect(60, -8, 140, 8); break;
    case 'windmillBig': drawWindmill(c, 0, 0, 1.8, t); break;
    case 'matterhorn': c.fillStyle = '#8a9ab8'; c.beginPath(); c.moveTo(-120, 0); c.lineTo(-20, -150); c.lineTo(-6, -170); c.lineTo(10, -140); c.lineTo(120, 0); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-44, -112); c.lineTo(-20, -150); c.lineTo(-6, -170); c.lineTo(10, -140); c.lineTo(30, -112); c.lineTo(8, -122); c.lineTo(-14, -110); c.fill(); break;
    case 'temple': c.fillStyle = '#f2ece0'; c.fillRect(-54, -8, 108, 8); c.fillRect(-50, -14, 100, 6); for (let i = 0; i < 7; i++) c.fillRect(-46 + i * 15, -58, 7, 44); c.beginPath(); c.moveTo(-56, -58); c.lineTo(0, -80); c.lineTo(56, -58); c.fill(); c.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 7; i++) c.fillRect(-41 + i * 15, -58, 2, 44); break;
    case 'uluru': c.fillStyle = '#c0532b'; c.beginPath(); c.moveTo(-140, 0); c.bezierCurveTo(-130, -70, -60, -76, 0, -74); c.bezierCurveTo(70, -72, 120, -60, 140, 0); c.fill(); c.strokeStyle = 'rgba(80,20,0,.25)'; c.lineWidth = 3; for (let i = 0; i < 6; i++) seg(c, -100 + i * 40, -60, -96 + i * 40, -10); break;
    case 'taj': c.fillStyle = '#fff6f0'; c.fillRect(-50, -40, 100, 40); c.beginPath(); c.arc(0, -40, 26, Math.PI, 0); c.fill(); c.beginPath(); c.moveTo(-4, -66); c.lineTo(0, -80); c.lineTo(4, -66); c.fill(); for (const sx of [-70, 70]) { c.fillRect(sx - 4, -70, 8, 70); ell(c, sx, -72, 6, 5); } c.fillStyle = '#e8c8b8'; c.fillRect(-12, -30, 24, 30); break;
    case 'fairycastle': c.fillStyle = '#e8d0ff'; c.fillRect(-30, -50, 60, 50); for (const [sx, h] of [[-40, 80], [40, 70], [0, 100]]) { c.fillStyle = '#f0e0ff'; c.fillRect(sx - 9, -h, 18, h); c.fillStyle = '#ff8fd1'; c.beginPath(); c.moveTo(sx - 12, -h); c.lineTo(sx, -h - 26); c.lineTo(sx + 12, -h); c.fill(); } sparkles(c, 0, -60, 50, 40, 6, t, '#fff3b0', 4); break;
    case 'islands': for (const [ix, iy, s] of [[-80, -90, 1], [60, -130, .7]]) { c.fillStyle = '#7fdc8c'; ell(c, ix, iy, 40 * s, 10 * s); c.fillStyle = '#c9a7f0'; c.beginPath(); c.moveTo(ix - 38 * s, iy); c.lineTo(ix, iy + 34 * s); c.lineTo(ix + 38 * s, iy); c.fill(); c.fillStyle = 'rgba(190,240,255,.8)'; c.fillRect(ix + 14 * s, iy, 3, 60 * s); } break;
  }
  c.restore();
}
function drawWindmill(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#7a5a4a'; c.beginPath(); c.moveTo(-12, 0); c.lineTo(-8, -40); c.lineTo(8, -40); c.lineTo(12, 0); c.fill();
  c.fillStyle = '#5a3a2a'; c.beginPath(); c.moveTo(-10, -40); c.lineTo(0, -50); c.lineTo(10, -40); c.fill();
  c.fillStyle = '#ffffff'; c.fillRect(-3, -14, 6, 14);
  c.translate(0, -42); c.rotate(t * .8);
  for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.fillStyle = '#f2ece2'; c.fillRect(-2.5, 2, 5, 28); c.strokeStyle = '#8a6a5a'; c.lineWidth = .6; for (let k = 6; k < 30; k += 4) seg(c, -2.5, k, 2.5, k); }
  c.fillStyle = '#3a2a22'; circ(c, 0, 0, 2.5);
  c.restore();
}
function tree(c, col, r, trunk) {
  c.fillStyle = trunk || '#7a5236'; c.fillRect(-3.5, -30, 7, 30);
  c.fillStyle = shade(col, -.15); circ(c, 4, -42, r); circ(c, -12, -34, r * .7); circ(c, 14, -34, r * .7);
  c.fillStyle = col; circ(c, 0, -46, r * .92); circ(c, -13, -37, r * .62);
  c.fillStyle = 'rgba(255,255,255,.18)'; circ(c, -6, -54, r * .38);
}
// Kulisse (nahe Ebene)
function decor(c, k, x, y, t, w) {
  c.save(); c.translate(x, y);
  switch (k) {
    case 'barn': c.fillStyle = '#c0392b'; c.fillRect(-34, -44, 68, 44); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(14, -44, 20, 44); c.fillStyle = '#8e2a20'; c.beginPath(); c.moveTo(-40, -42); c.lineTo(0, -70); c.lineTo(40, -42); c.fill(); c.fillStyle = '#fff'; c.fillRect(-12, -30, 24, 30); c.strokeStyle = '#c0392b'; c.lineWidth = 2.5; seg(c, -12, -30, 12, 0); seg(c, 12, -30, -12, 0); c.fillStyle = '#fff'; c.fillRect(-6, -56, 12, 9); break;
    case 'tree': tree(c, w && w.night ? '#3d6a4a' : '#4f9d3d', 22); break;
    case 'appletree': tree(c, '#58a843', 22); c.fillStyle = '#e63946'; circ(c, 8, -42, 2.6); circ(c, -10, -48, 2.6); circ(c, 2, -58, 2.6); circ(c, -16, -36, 2.4); break;
    case 'hay': c.fillStyle = '#e9c46a'; circ(c, 0, -16, 16); c.fillStyle = 'rgba(0,0,0,.1)'; c.beginPath(); c.arc(0, -16, 16, -.5, 2); c.fill(); c.strokeStyle = '#c9a040'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, -16, 10, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, -16, 4, 0, TAU); c.stroke(); break;
    case 'maypole': c.fillStyle = '#fff'; c.fillRect(-2.5, -110, 5, 110); c.strokeStyle = '#3d8bd9'; c.lineWidth = 2.5; for (let i = 0; i < 12; i++) seg(c, -2.5, -100 + i * 8, 2.5, -96 + i * 8); c.fillStyle = '#3c7a4a'; c.beginPath(); c.moveTo(-10, -104); c.lineTo(0, -126); c.lineTo(10, -104); c.fill(); for (let i = 0; i < 3; i++) { c.fillStyle = '#fff'; c.fillRect(-14 + i * 2, -84 + i * 22, 28 - i * 4, 6); c.fillStyle = '#3d8bd9'; c.fillRect(-14 + i * 2, -84 + i * 22, 7, 6); } break;
    case 'yurt': c.fillStyle = '#f4f0e6'; c.beginPath(); c.moveTo(-30, 0); c.lineTo(-30, -24); c.quadraticCurveTo(0, -50, 30, -24); c.lineTo(30, 0); c.fill(); c.fillStyle = 'rgba(0,0,0,.07)'; c.fillRect(12, -26, 18, 26); c.strokeStyle = '#c0392b'; c.lineWidth = 3; seg(c, -30, -22, 30, -22); c.fillStyle = '#e8902a'; c.fillRect(-7, -18, 14, 18); c.strokeStyle = '#3d8bd9'; c.lineWidth = 2; seg(c, -30, -12, -8, -12); seg(c, 8, -12, 30, -12); break;
    case 'grass': c.strokeStyle = w ? shade(w.gr.top, -.2) : '#4f9d3d'; c.lineWidth = 2; for (let i = -4; i <= 4; i++) { const sw = Math.sin(t * 2 + i + x * .01) * 3; seg(c, i * 3, 0, i * 4 + sw, -14 + Math.abs(i) * 1.5); } break;
    case 'ovoo': c.fillStyle = '#9b8d7e'; c.beginPath(); c.moveTo(-18, 0); c.lineTo(0, -30); c.lineTo(18, 0); c.fill(); c.strokeStyle = '#3d8bd9'; c.lineWidth = 2; seg(c, 0, -30, 0, -52); ['#3d8bd9', '#fff', '#e63946', '#3cc46b', '#ffd23f'].forEach((col, i) => { c.fillStyle = col; c.fillRect(0, -50 + i * 4, 8 + Math.sin(t * 5 + i) * 2, 3); }); break;
    case 'horsefar': c.scale(.45, .45); drawHorse(c, { x: 0, y: 0, h: HORSE.mongol, mode: 'stand', t, noShadow: 1 }); break;
    case 'palm': c.strokeStyle = '#8a5a2b'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(8, -40, 2, -78); c.stroke(); for (let i = 0; i < 6; i++) { c.save(); c.translate(2, -78); c.rotate(-2.6 + i * 1.04 + Math.sin(t * 1.5 + i) * .05); c.fillStyle = i % 2 ? '#2e9b55' : '#3cb464'; ell(c, 20, 0, 22, 5, .25); c.restore(); } c.fillStyle = '#6b4423'; circ(c, 0, -76, 4); circ(c, 6, -74, 4); break;
    case 'camel': c.fillStyle = '#c99a5a'; ell(c, 0, -30, 20, 10); ell(c, -6, -40, 8, 7); ell(c, 8, -39, 7, 6); c.lineWidth = 4; c.strokeStyle = '#c99a5a'; for (const lx of [-12, -6, 8, 14]) seg(c, lx, -24, lx, 0); seg(c, 18, -32, 26, -50); ell(c, 29, -50, 6, 4); break;
    case 'rockd': c.fillStyle = w && (w.id === 'west' || w.id === 'outback') ? '#b5563c' : '#c9a070'; c.beginPath(); c.moveTo(-22, 0); c.lineTo(-16, -18); c.lineTo(-2, -26); c.lineTo(14, -18); c.lineTo(22, 0); c.fill(); c.fillStyle = 'rgba(0,0,0,.12)'; c.beginPath(); c.moveTo(-2, -26); c.lineTo(14, -18); c.lineTo(22, 0); c.lineTo(4, 0); c.fill(); break;
    case 'umbrella': c.strokeStyle = '#fff'; c.lineWidth = 2.5; seg(c, 0, 0, 2, -46); c.fillStyle = '#ff6b9a'; c.beginPath(); c.moveTo(-26, -42); c.quadraticCurveTo(2, -66, 30, -40); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-8, -50); c.quadraticCurveTo(2, -62, 10, -50); c.lineTo(2, -46); c.fill(); break;
    case 'hut': c.fillStyle = '#d9b07a'; c.fillRect(-20, -28, 40, 28); c.fillStyle = '#b5893a'; c.beginPath(); c.moveTo(-28, -26); c.lineTo(0, -48); c.lineTo(28, -26); c.fill(); c.fillStyle = '#7a5236'; c.fillRect(-6, -18, 12, 18); break;
    case 'heather': for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#b07ad0' : '#9a5fbf'; circ(c, -16 + i * 4, -6 - Math.sin(i) * 4, 5); } c.fillStyle = '#5c8b45'; c.fillRect(-18, -3, 36, 3); break;
    case 'stonewall': for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#a39d92' : '#8f897e'; rrect(c, -36 + i * 12 + j * 6, -10 - j * 9, 11, 9, 3); c.fill(); } break;
    case 'pine': case 'pineS': c.fillStyle = '#6b4423'; c.fillRect(-3, -14, 6, 14); for (let i = 0; i < 3; i++) { c.fillStyle = k === 'pineS' ? (i % 2 ? '#2f5f4f' : '#3a6f5a') : (i % 2 ? '#2f6f45' : '#3a8050'); c.beginPath(); c.moveTo(-20 + i * 4, -10 - i * 18); c.lineTo(0, -40 - i * 18); c.lineTo(20 - i * 4, -10 - i * 18); c.fill(); } if (k === 'pineS') { c.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-8 + i * 2, -30 - i * 18); c.lineTo(0, -40 - i * 18); c.lineTo(8 - i * 2, -30 - i * 18); c.fill(); } } break;
    case 'cabin': c.fillStyle = '#a63a2a'; c.fillRect(-26, -30, 52, 30); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-32, -28); c.lineTo(0, -50); c.lineTo(32, -28); c.fill(); c.fillStyle = '#ffd86b'; c.fillRect(-16, -22, 10, 9); c.fillRect(6, -22, 10, 9); break;
    case 'cypress': c.fillStyle = '#2f5a3a'; ell(c, 0, -40, 7, 40); c.fillStyle = 'rgba(255,255,255,.1)'; ell(c, -2, -46, 3, 26); c.fillStyle = '#6b4423'; c.fillRect(-1.5, -4, 3, 4); break;
    case 'villa': c.fillStyle = '#f0d9b5'; c.fillRect(-30, -34, 60, 34); c.fillStyle = '#c8664a'; c.beginPath(); c.moveTo(-34, -32); c.lineTo(0, -46); c.lineTo(34, -32); c.fill(); c.fillStyle = '#5a8a6a'; for (let i = 0; i < 3; i++) c.fillRect(-22 + i * 17, -26, 10, 12); break;
    case 'vines': c.strokeStyle = '#7a5236'; c.lineWidth = 2; for (let i = 0; i < 4; i++) seg(c, -24 + i * 16, 0, -24 + i * 16, -22); c.fillStyle = '#6a9a3a'; for (let i = 0; i < 7; i++) circ(c, -26 + i * 8, -20 + Math.sin(i) * 2, 5); c.fillStyle = '#6b2a5a'; circ(c, -10, -14, 2.5); circ(c, 14, -15, 2.5); break;
    case 'olive': c.fillStyle = '#7a6a52'; c.fillRect(-3, -20, 6, 20); c.fillStyle = '#9aa86a'; ell(c, 0, -30, 22, 13); c.fillStyle = '#b0bc80'; ell(c, -5, -34, 12, 6); break;
    case 'cactus': c.fillStyle = '#3f9a5a'; rrect(c, -5, -52, 10, 52, 5); c.fill(); rrect(c, -18, -36, 7, 20, 3.5); c.fill(); rrect(c, 11, -42, 7, 22, 3.5); c.fill(); c.fillRect(-14, -20, 10, 5); c.fillRect(4, -24, 10, 5); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-2, -50, 2, 46); break;
    case 'ranch': c.strokeStyle = '#8a5a2b'; c.lineWidth = 4; seg(c, -30, 0, -30, -40); seg(c, 30, 0, 30, -40); seg(c, -36, -40, 36, -40); c.fillStyle = '#8a5a2b'; c.fillRect(-22, -36, 44, 10); c.fillStyle = '#ffd86b'; c.font = '800 8px sans-serif'; c.textAlign = 'center'; c.fillText('RANCH', 0, -28.5); break;
    case 'sakura': c.strokeStyle = '#5a3a2a'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-4, -26, 4, -40); c.stroke(); c.fillStyle = '#f4a0bf'; circ(c, 2, -50, 20); circ(c, -14, -40, 14); circ(c, 18, -42, 15); c.fillStyle = '#ffc7da'; circ(c, -2, -54, 17); circ(c, -16, -44, 11); c.fillStyle = '#ffe2ec'; circ(c, -6, -60, 8); circ(c, 10, -50, 6); break;
    case 'pagoda': c.fillStyle = '#c8403a'; for (let i = 0; i < 3; i++) { c.fillRect(-14 + i * 3, -22 - i * 22, 28 - i * 6, 18); c.fillStyle = '#3b2a3a'; c.beginPath(); c.moveTo(-26 + i * 4, -22 - i * 22); c.quadraticCurveTo(0, -30 - i * 22, 26 - i * 4, -22 - i * 22); c.lineTo(18 - i * 4, -26 - i * 22); c.lineTo(-18 + i * 4, -26 - i * 22); c.fill(); c.fillStyle = '#c8403a'; } c.fillRect(-1.5, -96, 3, 14); break;
    case 'torii': c.fillStyle = '#e0452f'; c.fillRect(-26, -54, 7, 54); c.fillRect(19, -54, 7, 54); c.fillRect(-32, -60, 64, 7); c.fillRect(-26, -46, 52, 5); c.fillStyle = '#2a2a2a'; c.fillRect(-34, -64, 68, 4); break;
    case 'acacia': c.strokeStyle = '#6b4423'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(-2, -34); c.moveTo(-2, -26); c.lineTo(-14, -40); c.moveTo(-2, -30); c.lineTo(12, -42); c.stroke(); c.fillStyle = '#5a7a2a'; ell(c, 0, -44, 34, 7); c.fillStyle = '#6e8e36'; ell(c, -4, -48, 22, 5); break;
    case 'giraffe': c.fillStyle = '#e8b04a'; ell(c, 0, -32, 13, 7); c.lineWidth = 3; c.strokeStyle = '#e8b04a'; for (const lx of [-9, -5, 6, 10]) seg(c, lx, -28, lx, 0); c.lineWidth = 5; seg(c, 10, -34, 18, -62); ell(c, 21, -64, 6, 3.5, .3); c.fillStyle = '#8a5a2b'; for (let i = 0; i < 6; i++) circ(c, -8 + i * 3.5, -33 + (i % 2) * 3, 1.8); break;
    case 'elephant': c.fillStyle = '#8f8a8a'; ell(c, 0, -26, 22, 15); c.fillRect(-16, -16, 8, 16); c.fillRect(8, -16, 8, 16); ell(c, 22, -30, 9, 9); c.lineWidth = 5; c.strokeStyle = '#8f8a8a'; c.beginPath(); c.moveTo(28, -26); c.quadraticCurveTo(34, -10, 30, -2); c.stroke(); c.fillStyle = '#7a7575'; ell(c, 16, -30, 6, 9); if (w && w.id === 'india') { c.fillStyle = '#e8457a'; c.fillRect(-12, -40, 20, 10); c.fillStyle = '#ffd23f'; for (let i = 0; i < 4; i++) circ(c, -10 + i * 5, -30, 1.5); } break;
    case 'jtree': case 'jtreeM': { const m = k === 'jtreeM'; c.fillStyle = m ? '#4a3a5a' : '#5a3a22'; c.fillRect(-5, -70, 10, 70); c.fillStyle = m ? '#6a4a9a' : '#2f8a4a'; circ(c, 0, -82, 26); circ(c, -20, -70, 16); circ(c, 20, -72, 18); c.fillStyle = m ? '#8a6aca' : '#3fa05a'; circ(c, -4, -88, 16); c.strokeStyle = m ? '#b48cff' : '#3f9a3a'; c.lineWidth = 2; seg(c, -18, -66, -16, -20); seg(c, 18, -68, 22, -28); if (m) sparkles(c, 0, -80, 26, 20, 5, t, '#fff3b0', 3); else { c.fillStyle = '#e8352f'; ell(c, 14, -60, 3, 5); c.fillStyle = '#ffd23f'; circ(c, 14, -64, 1.5); } break; }
    case 'fern': for (let i = -3; i <= 3; i++) { c.save(); c.rotate(i * .35 + Math.sin(t * 1.5 + i) * .04); c.fillStyle = i % 2 ? '#3a9a4a' : '#4aae5a'; ell(c, 0, -16, 4, 17); c.restore(); } break;
    case 'waterfall': c.fillStyle = '#6a8a6a'; c.fillRect(-28, -70, 56, 70); c.fillStyle = '#bfefff'; c.fillRect(-12, -70, 24, 70); c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 5; i++) c.fillRect(-10 + i * 5, -70 + ((t * 60 + i * 13) % 60), 2, 10); c.fillStyle = '#fff'; ell(c, 0, -2, 18, 4); break;
    case 'lamp': c.fillStyle = '#2a2a3a'; c.fillRect(-2, -62, 4, 62); c.fillRect(-6, -4, 12, 4); c.beginPath(); c.moveTo(-7, -62); c.lineTo(7, -62); c.lineTo(4, -72); c.lineTo(-4, -72); c.fill(); { const rg = c.createRadialGradient(0, -66, 2, 0, -66, 30); rg.addColorStop(0, 'rgba(255,225,140,.85)'); rg.addColorStop(1, 'rgba(255,225,140,0)'); c.fillStyle = rg; c.fillRect(-30, -96, 60, 60); } c.fillStyle = '#ffe08a'; c.fillRect(-4, -70, 8, 7); break;
    case 'bench': c.fillStyle = '#6b4a2b'; c.fillRect(-20, -14, 40, 4); c.fillRect(-20, -24, 40, 3); c.fillStyle = '#2a2a3a'; c.fillRect(-18, -14, 3, 14); c.fillRect(15, -14, 3, 14); break;
    case 'cafe': c.fillStyle = '#f0e0c8'; c.fillRect(-34, -44, 68, 44); for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#fff' : '#e63946'; c.fillRect(-34 + i * 10, -36, 10, 9); } c.fillStyle = '#ffd86b'; c.fillRect(-26, -24, 18, 14); c.fillRect(8, -24, 18, 14); break;
    case 'church': landmark(c, 'church', 0, 0, w, t); break;
    // Expedition
    case 'geysir': { c.fillStyle = '#8a8a90'; ell(c, 0, -2, 18, 5); const ph = (t * .5 + x * .001) % 3; if (ph < 1.3) { const h = Math.sin(ph / 1.3 * Math.PI) * 70; c.fillStyle = 'rgba(220,245,255,.85)'; c.beginPath(); c.moveTo(-5, -2); c.quadraticCurveTo(-8, -h / 2, -2, -h); c.lineTo(2, -h); c.quadraticCurveTo(8, -h / 2, 5, -2); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; circ(c, 0, -h, 8); } else { c.fillStyle = 'rgba(230,240,245,.5)'; circ(c, Math.sin(t) * 3, -10 - (t * 10 % 20), 6); } break; }
    case 'lavarock': c.fillStyle = '#3a3a40'; c.beginPath(); c.moveTo(-20, 0); c.lineTo(-14, -14); c.lineTo(0, -18); c.lineTo(16, -12); c.lineTo(20, 0); c.fill(); c.fillStyle = '#7aaa5a'; ell(c, -4, -16, 10, 3); break;
    case 'turfhouse': c.fillStyle = '#f2ece2'; c.fillRect(-22, -22, 44, 22); c.fillStyle = '#6a9a4a'; c.beginPath(); c.moveTo(-28, -20); c.quadraticCurveTo(0, -46, 28, -20); c.fill(); c.fillStyle = '#c0392b'; c.fillRect(-5, -14, 10, 14); break;
    case 'cottage': c.fillStyle = '#fbf6ea'; c.fillRect(-26, -24, 52, 24); c.fillStyle = '#c9a060'; c.beginPath(); c.moveTo(-32, -22); c.quadraticCurveTo(0, -48, 32, -22); c.fill(); c.fillStyle = '#c0392b'; c.fillRect(-4, -16, 8, 16); c.fillStyle = '#5a8ab0'; c.fillRect(-18, -16, 8, 7); c.fillRect(10, -16, 8, 7); break;
    case 'sheepD': for (let i = 0; i < 7; i++) { c.fillStyle = '#f4f1ea'; circ(c, -8 + (i % 4) * 5, -12 + Math.floor(i / 4) * 5, 5); } c.fillStyle = '#2b2b2b'; ell(c, -14, -12, 4, 3.5); c.fillRect(-6, -6, 2, 6); c.fillRect(6, -6, 2, 6); break;
    case 'windmill': drawWindmill(c, 0, 0, 1, t); break;
    case 'tulips': for (let i = 0; i < 9; i++) { const col = ['#ff6b9a', '#ffd23f', '#ff8a2a', '#c58cff'][i % 4]; c.strokeStyle = '#3c8a3a'; c.lineWidth = 1.5; seg(c, -20 + i * 5, 0, -20 + i * 5, -10); c.fillStyle = col; ell(c, -20 + i * 5, -12, 2.6, 3.4); } break;
    case 'chalet': c.fillStyle = '#a86a3a'; c.fillRect(-28, -32, 56, 32); c.fillStyle = '#f6f0e2'; c.fillRect(-28, -10, 56, 10); c.fillStyle = '#6a3a22'; c.beginPath(); c.moveTo(-36, -30); c.lineTo(0, -52); c.lineTo(36, -30); c.fill(); c.fillStyle = '#ff6b9a'; for (let i = 0; i < 5; i++) circ(c, -20 + i * 10, -22, 2.5); c.fillStyle = '#ffd86b'; c.fillRect(-6, -30, 12, 6); break;
    case 'cow': c.fillStyle = '#ffffff'; ell(c, 0, -18, 16, 9); c.fillStyle = '#2b2b2b'; ell(c, -6, -20, 5, 4); ell(c, 8, -16, 4, 3); ell(c, 18, -22, 6, 5); c.fillStyle = '#ffb3c6'; ell(c, 22, -20, 3, 2.5); c.fillStyle = '#ffd23f'; circ(c, 15, -14, 2.2); c.fillStyle = '#2b2b2b'; for (const lx of [-11, -6, 6, 11]) c.fillRect(lx, -10, 3, 10); break;
    case 'alpflowers': for (let i = 0; i < 7; i++) { c.fillStyle = ['#ffffff', '#c58cff', '#ffd23f'][i % 3]; for (let p = 0; p < 5; p++) circ(c, -15 + i * 5 + Math.cos(p * 1.26) * 1.8, -5 - (i % 2) * 4 + Math.sin(p * 1.26) * 1.8, 1.3); } break;
    case 'whitehouse': c.fillStyle = '#ffffff'; c.fillRect(-22, -26, 44, 26); c.fillStyle = 'rgba(0,0,0,.06)'; c.fillRect(8, -26, 14, 26); c.fillStyle = '#1f6fd0'; c.beginPath(); c.arc(-6, -26, 11, Math.PI, 0); c.fill(); c.fillRect(-2, -14, 8, 14); c.fillRect(-18, -18, 6, 6); break;
    case 'maple': tree(c, '#d8592a', 22, '#6b4423'); c.fillStyle = '#f0a030'; circ(c, -8, -50, 8); circ(c, 12, -38, 7); break;
    case 'moose': c.fillStyle = '#6a4a32'; ell(c, 0, -24, 16, 9); c.fillRect(-12, -18, 3, 18); c.fillRect(-5, -18, 3, 18); c.fillRect(6, -18, 3, 18); c.fillRect(11, -18, 3, 18); ell(c, 18, -32, 7, 5, .4); c.strokeStyle = '#d8c8a8'; c.lineWidth = 2.5; seg(c, 16, -36, 10, -46); seg(c, 20, -36, 26, -46); seg(c, 12, -42, 8, -44); seg(c, 24, -42, 28, -44); break;
    case 'ombu': c.fillStyle = '#7a5a3a'; c.beginPath(); c.moveTo(-12, 0); c.quadraticCurveTo(-6, -20, -4, -30); c.lineTo(4, -30); c.quadraticCurveTo(6, -20, 12, 0); c.fill(); c.fillStyle = '#4f8a3a'; ell(c, 0, -42, 36, 16); c.fillStyle = '#5f9a44'; ell(c, -6, -46, 22, 9); break;
    case 'estancia': c.fillStyle = '#ffffff'; c.fillRect(-34, -22, 68, 22); c.fillStyle = '#c0532b'; c.fillRect(-38, -26, 76, 6); c.fillStyle = '#6a4a32'; for (let i = 0; i < 5; i++) c.fillRect(-28 + i * 13, -16, 6, 10); break;
    case 'eucalyptus': c.strokeStyle = '#e8e0d0'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-4, -30, 2, -60); c.stroke(); c.fillStyle = '#8aaa8a'; ell(c, 4, -64, 18, 10); ell(c, -10, -52, 12, 7); c.fillStyle = '#a0bca0'; ell(c, 8, -68, 9, 5); break;
    case 'kangaroo': c.fillStyle = '#b8784a'; ell(c, 0, -18, 7, 12, -.3); ell(c, 6, -32, 4.5, 4); c.beginPath(); c.moveTo(4, -36); c.lineTo(3, -42); c.lineTo(6, -36); c.fill(); c.lineWidth = 4; c.strokeStyle = '#b8784a'; c.beginPath(); c.moveTo(-5, -10); c.quadraticCurveTo(-18, -4, -22, 0); c.stroke(); c.fillRect(-2, -4, 10, 4); break;
    case 'palace': c.fillStyle = '#fff2e6'; c.fillRect(-20, -26, 40, 26); c.beginPath(); c.arc(0, -26, 12, Math.PI, 0); c.fill(); c.fillStyle = '#e8457a'; c.fillRect(-6, -16, 12, 16); c.fillStyle = '#ffd23f'; circ(c, 0, -40, 2); break;
    case 'bambooD': for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#6aa84a' : '#7fb85a'; c.fillRect(-12 + i * 6, -70 - (i % 3) * 8, 4, 70 + (i % 3) * 8); c.fillStyle = '#4a8a3a'; for (let j = 1; j < 6; j++) c.fillRect(-12 + i * 6, -j * 13, 4, 1.5); } c.fillStyle = '#5a9a3a'; ell(c, 6, -72, 10, 3, -.4); ell(c, -8, -66, 9, 3, .4); break;
    case 'lanterns': c.fillStyle = '#5a3a2a'; c.fillRect(-36, -56, 3, 56); c.fillRect(33, -56, 3, 56); c.strokeStyle = '#5a3a2a'; c.lineWidth = 1; c.beginPath(); c.moveTo(-34, -54); c.quadraticCurveTo(0, -40, 34, -54); c.stroke(); for (let i = 0; i < 5; i++) { const lx = -24 + i * 12, ly = -50 + Math.sin((i + .5) / 5 * Math.PI) * 8; const a = (Math.sin(t * 3 + i) + 1) / 2; c.fillStyle = w && w.night ? `rgba(255,${120 + a * 60},80,1)` : '#e8352f'; ell(c, lx, ly + 6, 4, 5); c.fillStyle = '#ffd23f'; c.fillRect(lx - 2, ly + 11, 4, 2); } break;
    case 'mushroom': { const g = (Math.sin(t * 2 + x) + 1) / 2; c.fillStyle = '#f0e6d8'; c.fillRect(-4, -18, 8, 18); c.fillStyle = `rgba(255,111,168,${.85 + g * .15})`; c.beginPath(); c.arc(0, -18, 16, Math.PI, 0); c.fill(); c.fillStyle = '#fff'; circ(c, -6, -24, 2.5); circ(c, 5, -28, 2); circ(c, 8, -21, 1.6); const rg = c.createRadialGradient(0, -20, 2, 0, -20, 34); rg.addColorStop(0, `rgba(255,160,220,${.25 * g})`); rg.addColorStop(1, 'rgba(255,160,220,0)'); c.fillStyle = rg; c.fillRect(-34, -54, 68, 60); break; }
    case 'crystal': { c.fillStyle = '#a78bff'; for (const [cx2, h, a] of [[-8, 30, -.2], [2, 40, 0], [10, 24, .25]]) { c.save(); c.translate(cx2, 0); c.rotate(a); c.beginPath(); c.moveTo(-4, 0); c.lineTo(-4, -h + 6); c.lineTo(0, -h); c.lineTo(4, -h + 6); c.lineTo(4, 0); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(-3, -h + 6, 2, h - 8); c.fillStyle = '#a78bff'; c.restore(); } sparkles(c, 0, -26, 14, 14, 3, t, '#fff', 5); break; }
    case 'cloudcastle': c.fillStyle = '#ffffff'; cloud(c, -30, -8, .9); c.fillStyle = '#ffe8f8'; c.fillRect(-18, -50, 36, 34); c.fillRect(-24, -62, 10, 46); c.fillRect(14, -58, 10, 42); c.fillStyle = '#ff8fd1'; c.beginPath(); c.moveTo(-26, -62); c.lineTo(-19, -76); c.lineTo(-12, -62); c.fill(); c.beginPath(); c.moveTo(12, -58); c.lineTo(19, -72); c.lineTo(26, -58); c.fill(); break;
    case 'rainbowD': RAINBOW.forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 34 - i * 3, Math.PI, TAU); c.stroke(); }); c.fillStyle = '#fff'; cloud(c, -44, -4, .5); cloud(c, 22, -4, .5); break;
    case 'starlamp': c.fillStyle = '#e8d8f8'; c.fillRect(-2, -54, 4, 54); c.fillStyle = '#ffd23f'; starPath(c, 0, -60, 9 + Math.sin(t * 3) * 1.5); break;
    // Event-Deko
    case 'xmastree': c.fillStyle = '#6b4423'; c.fillRect(-3, -12, 6, 12); for (let i = 0; i < 3; i++) { c.fillStyle = '#2f7a4a'; c.beginPath(); c.moveTo(-22 + i * 5, -10 - i * 16); c.lineTo(0, -40 - i * 16); c.lineTo(22 - i * 5, -10 - i * 16); c.fill(); } for (let i = 0; i < 8; i++) { const a = (Math.sin(t * 3 + i) + 1) / 2; c.fillStyle = ['#ffd23f', '#e63946', '#6bd3ff', '#ff8fbf'][i % 4]; c.globalAlpha = .6 + a * .4; circ(c, -14 + hash(i) * 28 * (1 - Math.floor(i / 3) * .25), -16 - Math.floor(i / 3) * 16 - hash(i + 3) * 8, 2); c.globalAlpha = 1; } c.fillStyle = '#ffd23f'; starPath(c, 0, -74, 6); break;
    case 'pumpkinD': c.fillStyle = '#ff8a2a'; ell(c, -6, -10, 8, 10); ell(c, 6, -10, 8, 10); ell(c, 0, -10, 9, 11); c.fillStyle = '#3c7a3a'; c.fillRect(-1.5, -24, 3, 5); if (w && w.night) { c.fillStyle = '#ffe066'; c.beginPath(); c.moveTo(-6, -14); c.lineTo(-3, -10); c.lineTo(-9, -10); c.fill(); c.beginPath(); c.moveTo(6, -14); c.lineTo(9, -10); c.lineTo(3, -10); c.fill(); c.fillRect(-5, -6, 10, 2); } break;
    case 'sunflower': c.strokeStyle = '#3c8a3a'; c.lineWidth = 3; seg(c, 0, 0, 0, -44); c.fillStyle = '#ffd23f'; for (let i = 0; i < 10; i++) ell(c, Math.cos(i * .63) * 8, -46 + Math.sin(i * .63) * 8, 5, 2.4, i * .63); c.fillStyle = '#6b4423'; circ(c, 0, -46, 5.5); break;
    case 'bonfire': { c.fillStyle = '#6b4423'; c.save(); c.rotate(.3); c.fillRect(-14, -4, 28, 5); c.restore(); c.save(); c.rotate(-.3); c.fillRect(-14, -4, 28, 5); c.restore(); const f = Math.sin(t * 12) * 2; c.fillStyle = '#ff8a2a'; c.beginPath(); c.moveTo(-12, -4); c.quadraticCurveTo(-8, -26 + f, 0, -38); c.quadraticCurveTo(8, -26 - f, 12, -4); c.fill(); c.fillStyle = '#ffe066'; c.beginPath(); c.moveTo(-6, -4); c.quadraticCurveTo(-3, -16, 0, -24 + f); c.quadraticCurveTo(3, -16, 6, -4); c.fill(); break; }
    case 'balloon': for (let i = 0; i < 3; i++) { const bx = -10 + i * 10, by = -50 - i % 2 * 10 + Math.sin(t * 1.5 + i) * 3; c.strokeStyle = '#ccc'; c.lineWidth = .8; seg(c, 0, 0, bx, by + 8); c.fillStyle = ['#ff5fa2', '#ff8fbf', '#e8457a'][i]; heartPath(c, bx, by, 8); } break;
    case 'eggD': for (let i = 0; i < 3; i++) { c.fillStyle = ['#c9a7f0', '#9fe6d2', '#ffd1e3'][i]; ell(c, -12 + i * 12, -8, 6, 8); c.strokeStyle = '#ffe066'; c.lineWidth = 1.5; seg(c, -17 + i * 12, -8, -7 + i * 12, -8); } break;
    case 'snowmanD': c.fillStyle = '#fff'; circ(c, 0, -10, 10); circ(c, 0, -26, 7); c.fillStyle = '#ff8a2a'; c.beginPath(); c.moveTo(2, -27); c.lineTo(9, -26); c.lineTo(2, -25); c.fill(); c.fillStyle = '#e63946'; c.fillRect(-7, -20, 14, 3); break;
  }
  c.restore();
}
// ganze Szene
function drawScene(c, w, camX, vw, vh, gy, t, opts) {
  opts = opts || {};
  drawSky(c, w, vw, gy, t, camX);
  drawRidge(c, w.far, .08, camX, vw, gy, 34, 1.3, w);
  if (w.land_m && w.land_m.length) {
    const sp = 1300, x0 = camX * .16, k0 = Math.floor((x0 - 300) / sp);
    for (let k = k0; k <= k0 + Math.ceil(vw / sp) + 2; k++) { const lx = k * sp + hash(k + 5) * 500 - x0; if (lx > -260 && lx < vw + 260) landmark(c, w.land_m[((k % w.land_m.length) + w.land_m.length) % w.land_m.length], lx, gy - 26, w, t); }
  }
  drawRidge(c, w.mid, .22, camX, vw, gy, 14, 4.1, w);
  const sp = 150, x0 = camX * .55, k0 = Math.floor((x0 - 120) / sp);
  for (let k = k0; k <= k0 + Math.ceil(vw / sp) + 2; k++) {
    if (hash(k * 3 + 11) < .22) continue;
    const dx = k * sp + hash(k) * 70 - x0; if (dx < -90 || dx > vw + 90) continue;
    decor(c, w.decor[Math.floor(hash(k + 77) * w.decor.length)], dx, gy - 12, t, w);
  }
  drawCritters(c, w, camX, vw, gy, t);
  // Boden
  c.fillStyle = w.gr.top; c.fillRect(0, gy - 14, vw, 14);
  c.fillStyle = w.gr.top2; for (let i = 0; i < vw / 9 + 2; i++) { const xx = ((i * 9 - camX) % 9 + 9) % 9 + i * 9 - 9; c.beginPath(); c.moveTo(xx, gy - 12); c.lineTo(xx + 3, gy - 19 - hash(Math.floor((i * 9 + camX) / 9)) * 4); c.lineTo(xx + 6, gy - 12); c.fill(); }
  c.fillStyle = vgrad(c, gy - 4, gy + 14, shade(w.gr.track, .06), shade(w.gr.track, -.06)); c.fillRect(0, gy - 4, vw, 18);
  c.fillStyle = shade(w.gr.track, -.1); for (let i = -1; i < vw / 46 + 2; i++) { const k = Math.floor(camX / 46) + i, xx = k * 46 - camX; c.fillRect(xx + hash(k) * 30, gy + 2 + hash(k + 9) * 8, 6 + hash(k + 3) * 8, 2); }
  if (w.part === 'rain') trackPuddles(c, w, camX, vw, gy, t);
  c.fillStyle = w.gr.dirt; c.fillRect(0, gy + 14, vw, 7);
  c.fillStyle = vgrad(c, gy + 21, vh, w.gr.top2, shade(w.gr.top2, -.12)); c.fillRect(0, gy + 21, vw, vh - gy - 21);
  if (opts.rail !== false) {
    const ry = gy + 32, rc = w.night ? '#d8d0ea' : '#ffffff';
    c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(0, ry + 13, vw, 3);
    c.fillStyle = rc; c.fillRect(0, ry - 2, vw, 4); c.fillRect(0, ry + 6, vw, 3);
    for (let i = -1; i < vw / 96 + 2; i++) { const k = Math.floor(camX / 96) + i, xx = k * 96 - camX; c.fillStyle = rc; c.fillRect(xx, ry - 4, 4, 18); if (k % 10 === 0) { c.fillStyle = '#e8457a'; c.fillRect(xx - 1, ry - 8, 6, 5); } railBunting(c, xx, ry, k, t, w.night); }
  }
  if (vh - gy > 60) {
    const fx0 = camX * 1.15;
    for (let i = -1; i < vw / 38 + 2; i++) {
      const k = Math.floor(fx0 / 38) + i, xx = k * 38 - fx0 + hash(k) * 20, yy = gy + 56 + hash(k + 4) * (Math.min(vh - gy, 300) - 66), r = hash(k + 8);
      if (w.night && w.id !== 'ev_laterne') { c.fillStyle = 'rgba(255,255,255,.12)'; circ(c, xx, yy, 2); continue; }
      if (['desert', 'beach', 'west', 'outback', 'greece'].includes(w.id)) { c.fillStyle = shade(w.gr.top2, -.1); ell(c, xx, yy, 6 + r * 6, 2); if (w.id === 'beach' && r > .7) { c.fillStyle = '#ffb3c6'; c.beginPath(); c.arc(xx, yy, 4, Math.PI, 0); c.fill(); } continue; }
      if (w.snow) { c.fillStyle = '#ffffff'; ell(c, xx, yy, 8, 2.5); continue; }
      if (w.id === 'clouds') { c.fillStyle = 'rgba(255,255,255,.8)'; cloud(c, xx, yy, .25); continue; }
      const ps = 1 + Math.max(0, yy - gy - 60) / 110;
      c.strokeStyle = shade(w.gr.top2, -.18); c.lineWidth = 1.6 * ps; seg(c, xx, yy, xx - 2 * ps, yy - 8 * ps); seg(c, xx, yy, xx + 3 * ps, yy - 7 * ps);
      if (r > .55) { c.fillStyle = ['#ffffff', '#ffd23f', '#ff8fbf', '#c58cff'][Math.floor(r * 10) % 4]; circ(c, xx, yy - 8 * ps, 2.4 * ps); }
    }
  }
  if (opts.rail !== false) drawForeground(c, w, camX, vw, vh, gy, t);
}
