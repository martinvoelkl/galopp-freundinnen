'use strict';
// ===================== 3.1: Aussehen der vier großen Sets (Falke, Luchs, Bär, Fuchs) =====================
// Jede Funktion bekommt das Teil (it) und malt nur, was zum Set gehört. big(it) = Kürzel des Sets oder ''.
const big = it => it && it.fx && it.fx[0] === 'b' && it.fx[1] === '_' ? it.fx.slice(2) : '';
function feather(c, x, y, len, w, ang, a, b) { // Feder mit Kiel, Spitze in Richtung ang
  c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = a; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * .4, -w, len, 0); c.quadraticCurveTo(len * .4, w, 0, 0); c.fill();
  c.fillStyle = b; c.beginPath(); c.moveTo(len * .66, -w * .42); c.quadraticCurveTo(len * .9, -w * .2, len, 0); c.quadraticCurveTo(len * .9, w * .2, len * .66, w * .42); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = Math.max(.4, w * .16); seg(c, 0, 0, len * .9, 0); c.restore();
}
function furEdge(c, pts, n, len, col, seed) { // Fellbüschel entlang einer Linie aus Punkten
  c.fillStyle = col;
  for (let i = 0; i < n; i++) { const u = i / (n - 1) * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(u)), f = u - k, x = lerp(pts[k][0], pts[k + 1][0], f), y = lerp(pts[k][1], pts[k + 1][1], f), a = pts[k][2] + (hash(i + (seed || 0)) - .5) * .7; strand(c, x, y, Math.cos(a) * len, Math.sin(a) * len, len * .75, .4); }
}
const spotsAt = (c, col, list) => { c.fillStyle = col; list.forEach(([x, y, r]) => ell(c, x, y, r, r * .78, x)); };
function pine(c, x, y, h, col) { c.fillStyle = col; for (let i = 0; i < 3; i++) { const w = h * (.2 + i * .1), yy = y - h + i * h * .27; c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy + h * .4); c.lineTo(x - w, yy + h * .4); c.fill(); } }
function mapleLeaf(c, x, y, s, rot, col) { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * TAU / 10, r = i % 2 ? s * .46 : s; c.lineTo(Math.cos(a) * r, Math.sin(a) * r * .95); } c.fill(); c.strokeStyle = col; c.lineWidth = s * .16; seg(c, 0, 0, 0, s * 1.3); c.restore(); }

// ---------- Helm ----------
function bigHelm(c, it, x, y, t) {
  const k = big(it); if (!k) return; const w = Math.sin(t * 6) * .05;
  if (k === 'falke') {
    for (let i = 0; i < 4; i++) feather(c, x - 2 - i * 1.6, y - 8.6 + i * 1.5, 13 + (3 - i) * 1.6, 2.5, Math.PI + .52 - i * .24 + w, i % 2 ? it.c3 : it.c1, i % 2 ? it.c1 : it.c2);
    c.fillStyle = shade(it.c1, -.22); c.beginPath(); c.moveTo(x - 5, y - 1.6); c.quadraticCurveTo(x + 3, y - 8.4, x + 10.4, y - 3); c.lineTo(x + 9.4, y - .4); c.quadraticCurveTo(x + 2, y - 3.6, x - 5, y - 1.6); c.fill();
    c.fillStyle = it.c2; c.beginPath(); c.moveTo(x + 7.4, y - 5.6); c.quadraticCurveTo(x + 15, y - 6, x + 14.4, y + 2.2); c.quadraticCurveTo(x + 12, y - 1, x + 7.6, y - 1); c.closePath(); c.fill();
    c.fillStyle = shade(it.c2, .35); c.beginPath(); c.moveTo(x + 8, y - 5); c.quadraticCurveTo(x + 13, y - 5.4, x + 13.6, y - 1.6); c.quadraticCurveTo(x + 11, y - 4, x + 8, y - 3.6); c.fill();
    c.fillStyle = it.c3; circ(c, x + 4.6, y - 5, 1.7); c.fillStyle = '#1d1c24'; circ(c, x + 5, y - 5, .95);
  }
  if (k === 'luchs') {
    [[-4.6, -.42, .8], [3.6, .16, 1]].forEach(([dx, r, b]) => { c.save(); c.translate(x + dx, y - 8.2); c.rotate(r); c.fillStyle = b < 1 ? shade(it.c1, -.2) : it.c1; c.beginPath(); c.moveTo(-3.6, 1); c.quadraticCurveTo(-2.6, -6, .4, -9.4); c.quadraticCurveTo(3, -5, 3.6, 1); c.fill(); c.fillStyle = it.c3; c.beginPath(); c.moveTo(-1.6, .4); c.quadraticCurveTo(-1, -4, .3, -6.4); c.quadraticCurveTo(1.7, -3.6, 2, .4); c.fill(); c.strokeStyle = it.c2; c.lineWidth = 1.2; c.lineCap = 'round'; seg(c, .4, -8.6, -.4, -12.6); seg(c, .4, -8.6, 1.5, -12.4); c.restore(); });
    spotsAt(c, it.c2, [[x - 5.4, y - 5, 1], [x - 1.4, y - 8, 1.1], [x + 3, y - 5.4, .9], [x - 2, y - 4, .8], [x + 6, y - 3.4, .7]]);
    furEdge(c, [[x - 8.6, y - .6, 1.9], [x - 6.4, y + 1, 2]], 5, 5.5, it.c3, 3);
    c.fillStyle = it.c3; ell(c, x + 8, y - 1.6, 4.8, 1.4, .1);
  }
  if (k === 'baer') {
    [[-5, .8], [4.4, 1]].forEach(([dx, b]) => { c.fillStyle = b < 1 ? shade(it.c1, -.2) : it.c1; circ(c, x + dx, y - 9.6, 3.6); c.fillStyle = it.c3; circ(c, x + dx + .4, y - 9.3, 1.8); });
    furEdge(c, [[x - 9.4, y - 1.4, 1.75], [x - 2, y - 1.8, 1.55], [x + 8.6, y - 1.6, 1.3]], 12, 3.6, shade(it.c1, .12), 5);
    c.fillStyle = '#8d96a3'; c.beginPath(); c.moveTo(x - 2, y - 9.8); c.lineTo(x + 5.6, y - 8); c.lineTo(x + 8.6, y - 2.4); c.lineTo(x + 3, y - 3.4); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.moveTo(x - 1, y - 9.4); c.lineTo(x + 5, y - 7.8); c.lineTo(x + 4, y - 6.8); c.fill();
    c.fillStyle = it.c2; circ(c, x + 4.2, y - 5.6, 1.6); c.fillStyle = 'rgba(255,255,255,.7)'; circ(c, x + 3.8, y - 6.1, .5);
  }
  if (k === 'fuchs') {
    [[-4.8, -.5, .8], [3.8, .2, 1]].forEach(([dx, r, b]) => { c.save(); c.translate(x + dx, y - 7.8); c.rotate(r + w); c.fillStyle = b < 1 ? shade(it.c1, -.2) : it.c1; c.beginPath(); c.moveTo(-4.4, 1.4); c.quadraticCurveTo(-3, -7, .6, -12); c.quadraticCurveTo(4, -6, 4.4, 1.4); c.fill(); c.fillStyle = it.c3; c.beginPath(); c.moveTo(-1.4, -7.2); c.quadraticCurveTo(-.4, -10.4, .6, -12); c.quadraticCurveTo(2, -9.6, 2.7, -6.8); c.fill(); c.fillStyle = it.c2; c.beginPath(); c.moveTo(-1.8, .8); c.quadraticCurveTo(-1, -4, .6, -6.4); c.quadraticCurveTo(2.2, -3.6, 2.4, .8); c.fill(); c.restore(); });
    c.fillStyle = it.c2; c.beginPath(); c.moveTo(x + 1.6, y - 2.8); c.quadraticCurveTo(x + 6, y - 7.6, x + 13.4, y - 2.6); c.quadraticCurveTo(x + 7, y - .8, x + 1.6, y - 2.8); c.fill();
    c.fillStyle = it.c1; c.beginPath(); c.moveTo(x + 2, y - 4.4); c.quadraticCurveTo(x + 8, y - 9, x + 13.4, y - 3); c.quadraticCurveTo(x + 8, y - 5.6, x + 2, y - 4.4); c.fill(); c.fillStyle = '#1d1c24'; circ(c, x + 13, y - 2.9, 1.2);
  }
}
// ---------- Umhang, Pelz, Fuchsschwanz (hinter der Reiterin) ----------
function bigCape(c, it, sx, sy, hx, hy, flow, t) {
  const k = big(it); if (!k) return; const w = Math.sin(t * 7) * 2 * flow, back = [hx - 17 - 9 * flow, hy + 7 - 9 * flow + w];
  if (k === 'fuchs') { // buschiger Schwanz am Gürtel
    const bx = hx - 5, by = hy - 2, tx = hx - 26 - 7 * flow, ty = hy + 6 - 13 * flow + w * 1.4 + Math.sin(t * 2.4) * 1.5;
    c.fillStyle = it.c1; c.beginPath(); c.moveTo(bx, by - 2); c.bezierCurveTo(bx - 9, by - 13 + w, tx + 8, ty - 14, tx, ty); c.bezierCurveTo(tx + 9, ty + 7, bx - 6, by + 10, bx + 1, by + 3); c.fill();
    c.fillStyle = shade(it.c1, .18); c.beginPath(); c.moveTo(bx - 4, by - 3); c.bezierCurveTo(bx - 10, by - 9 + w, tx + 12, ty - 9, tx + 6, ty - 2); c.bezierCurveTo(tx + 12, ty - 3, bx - 8, by, bx - 4, by - 3); c.fill();
    c.fillStyle = it.c2; c.beginPath(); c.moveTo(tx + 8.6, ty - 6.6); c.quadraticCurveTo(tx + 3, ty - 5, tx, ty); c.quadraticCurveTo(tx + 5, ty + 4, tx + 9.6, ty + 3.4); c.lineTo(tx + 6.6, ty + 1); c.lineTo(tx + 9.4, ty - .8); c.lineTo(tx + 6.4, ty - 3); c.fill(); return;
  }
  const cape = col => { c.fillStyle = col; c.beginPath(); c.moveTo(sx - 1, sy - 1); c.quadraticCurveTo(sx - 17 - 7 * flow, sy + 6 + w, back[0], back[1]); c.quadraticCurveTo(hx - 10, hy + 7, hx - 2, hy + 2); c.closePath(); };
  if (k === 'falke') {
    cape(shade(it.c1, -.25)); c.fill();
    for (let r = 2; r >= 0; r--) for (let i = 0; i < 5; i++) { const u = .3 + r * .3, v = i / 4, ax = lerp(sx - 3, hx - 3, v), ay = lerp(sy + 1, hy + 1, v), ex = lerp(back[0] + 4, back[0] + 8, v), ey = lerp(back[1] - 8, back[1] + 3, v), px = lerp(ax, ex, u - .22), py = lerp(ay, ey, u - .22); feather(c, px, py, 10.5, 2.9, Math.atan2(ey - ay, ex - ax), (r + i) % 2 ? it.c1 : shade(it.c1, .22), r === 2 ? it.c2 : it.c3); }
  }
  if (k === 'luchs') { cape(it.c1); c.fill(); c.save(); c.clip(); spotsAt(c, it.c2, [[sx - 7, sy + 5, 1.6], [sx - 12, sy + 8, 1.4], [hx - 8, hy - 6, 1.7], [hx - 14, hy - 3 + w, 1.5], [sx - 15, sy + 12, 1.3], [hx - 5, hy - 1, 1.4], [hx - 19, hy - 5 + w, 1.4]]); c.restore(); furEdge(c, [[back[0], back[1], 2.6], [hx - 10, hy + 6, 2], [hx - 2, hy + 2, 1.5]], 11, 4, it.c3, 7); }
  if (k === 'baer') { cape(it.c1); c.fill(); furEdge(c, [[sx - 6, sy + 3, 2.6], [sx - 15 - 5 * flow, sy + 9 + w, 2.5], [back[0], back[1], 2.3], [hx - 10, hy + 6, 1.8], [hx - 2, hy + 2, 1.5]], 20, 5, shade(it.c1, .16), 11); furEdge(c, [[sx - 5, sy + 7, 2.5], [hx - 12, hy - 5 + w, 2.3]], 8, 4.6, shade(it.c1, -.2), 13); }
}
// ---------- Kragen des Umhangs (vor dem Oberkörper) ----------
function bigCollar(c, it, sx, sy, lean) {
  const k = big(it); if (!k || k === 'fuchs') return;
  if (k === 'falke') { for (let i = 0; i < 4; i++) feather(c, sx + 3 - i * 2.6, sy - .6 + i * .5, 7, 2, 1.35 + i * .28, i % 2 ? it.c1 : it.c3, it.c2); c.fillStyle = it.c2; circ(c, sx + 4, sy + 1.4, 1.5); return; }
  furEdge(c, [[sx + 5, sy + .6, 1.2], [sx - 1, sy + .4, 1.7], [sx - 6, sy + 2.4, 2.3]], 9, 4.6, k === 'luchs' ? it.c3 : shade(it.c1, .2), 17); c.fillStyle = k === 'luchs' ? it.c2 : it.c2; circ(c, sx + 4.2, sy + 2, 1.5);
}
// ---------- Wams (im Koordinatensystem des Oberkörpers, schon ausgeschnitten) ----------
function bigJacket(c, it, t) {
  const k = big(it); if (!k) return; const dark = shade(it.c1, -.28);
  c.fillStyle = dark; c.fillRect(-9, -4.4, 18, 3); c.fillStyle = it.c2; rrect(c, .6, -5, 4, 4.2, 1); c.fill();
  if (k === 'falke') { c.fillStyle = it.c3; c.beginPath(); c.moveTo(6.6, -22); c.lineTo(8, -6); c.quadraticCurveTo(1, -11, 1.4, -22); c.fill(); for (let r = 0; r < 3; r++) for (let i = 0; i < 2; i++) { c.fillStyle = it.c1; ell(c, 3.4 + i * 2.6 + (r % 2), -17.5 + r * 3.4, .9, 1.4); } for (let i = 0; i < 3; i++) feather(c, -5 + i, -19 + i * 4.4, 7, 1.9, 1.9, shade(it.c1, .2), it.c2); }
  if (k === 'luchs') { c.fillStyle = it.c3; c.beginPath(); c.moveTo(7, -22); c.lineTo(8, -5); c.quadraticCurveTo(2.4, -10, 2.4, -22); c.fill(); spotsAt(c, it.c2, [[-4, -18, 1.4], [-1, -14, 1.5], [-4.6, -11, 1.3], [0, -9, 1.2], [1.2, -18.6, 1.1], [-2, -7, 1]]); }
  if (k === 'baer') { c.strokeStyle = it.c3; c.lineWidth = 1.3; seg(c, 6, -20, -5, -6); seg(c, -5, -20, 6, -6); c.fillStyle = '#8d96a3'; circ(c, .5, -13, 3.1); c.fillStyle = it.c2; circ(c, .5, -13, 1.8); }
  if (k === 'fuchs') { c.fillStyle = it.c2; c.beginPath(); c.moveTo(7.6, -22); c.lineTo(8, -4); c.quadraticCurveTo(0, -9, -.4, -22); c.fill(); c.strokeStyle = it.c3; c.lineWidth = .9; for (let i = 0; i < 3; i++) seg(c, 1.6 + i * .7, -18 + i * 4, 5.4, -18.4 + i * 4); mapleLeaf(c, -3.4, -14, 2.4, .3, '#ffc53d'); }
}
function bigShoulder(c, it, sx, sy) {
  const k = big(it); if (!k) return;
  if (k === 'falke') { for (let i = 0; i < 3; i++) feather(c, sx + 1.6 - i, sy + .6 + i * 1.6, 8 - i, 2.3, 1.9 + i * .1, i % 2 ? it.c3 : it.c1, it.c2); return; }
  if (k === 'baer') { c.fillStyle = '#8d96a3'; ell(c, sx + 1, sy + 2.6, 4.6, 3.6, .3); c.fillStyle = 'rgba(255,255,255,.35)'; ell(c, sx + .4, sy + 1.4, 2.8, 1.2, .3); c.strokeStyle = it.c2; c.lineWidth = .9; c.beginPath(); c.ellipse(sx + 1, sy + 2.6, 4.6, 3.6, .3, .2, 2.8); c.stroke(); return; }
  furEdge(c, [[sx + 4, sy + 1.4, 1.2], [sx - 2, sy + 2.4, 1.9]], 5, 4.6, k === 'luchs' ? it.c3 : it.c2, 21);
}
// ---------- Hose, Stiefel, Handschuh ----------
function bigLeg(c, it, hx, hy, kx, ky) {
  const k = big(it); if (!k) return;
  if (k === 'luchs') spotsAt(c, it.c2, [[lerp(hx, kx, .25), lerp(hy, ky, .25) - 1.4, 1.1], [lerp(hx, kx, .55), lerp(hy, ky, .55) + 1.2, 1.2], [lerp(hx, kx, .8), lerp(hy, ky, .8) - 1.4, 1]]);
  else { c.strokeStyle = k === 'fuchs' ? it.c2 : it.c3; c.lineWidth = 1.5; seg(c, hx + 1, hy - .6, kx - 1, ky - .4); }
  c.fillStyle = k === 'baer' ? '#8d96a3' : it.c2; ell(c, kx + .6, ky, 3, 2.7, .5); c.fillStyle = 'rgba(255,255,255,.35)'; ell(c, kx + 1, ky - 1, 1.5, .8, .5);
}
function bigBoot(c, it, kx, ky, fx, fy) {
  const k = big(it); if (!k) return; const tx = lerp(kx, fx, .34) - 1.4, ty = lerp(ky, fy, .34);
  if (k === 'falke') { feather(c, tx - 2, ty + 1, 9, 2, -2.5, it.c3, it.c2); feather(c, tx - 2, ty + 3, 8, 1.8, -2.9, it.c1, it.c2); c.fillStyle = it.c2; c.save(); c.translate(tx, ty); c.rotate(-.3); c.fillRect(-4.2, -1, 8.6, 2.2); c.restore(); return; }
  furEdge(c, [[tx - 4.2, ty - .4, 1.8], [tx + 4.4, ty - 1.2, 1.3]], 6, 3.6, k === 'baer' ? it.c3 : k === 'fuchs' ? it.c2 : it.c3, 23);
  if (k === 'luchs') spotsAt(c, it.c2, [[fx + 1, fy - 4, 1], [fx - 1.4, fy - 1.4, .9]]); if (k === 'baer') { c.strokeStyle = it.c2; c.lineWidth = 1; seg(c, fx - 2.6, fy - 3.4, fx + 3.4, fy - 4.4); }
}
function bigGlove(c, it, x, y) {
  const k = big(it); if (!k) return; c.fillStyle = k === 'falke' ? it.c2 : it.c3; c.save(); c.translate(x - 3.6, y); c.rotate(.2); rrect(c, -1.6, -3.4, 3.2, 6.8, 1.2); c.fill(); c.restore();
  if (k === 'baer' || k === 'luchs') { c.fillStyle = '#fff'; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(x + 2, y + i * 1.7 - .6); c.lineTo(x + 4.4, y + i * 1.9); c.lineTo(x + 2, y + i * 1.7 + .6); c.fill(); } }
}
// ---------- Mähne ----------
function bigMane(c, it, t) {
  const k = big(it); if (!k) return;
  for (let i = 1; i <= 9; i += 2) {
    const [mx, my] = bez(CREST[0], CREST[1], CREST[2], CREST[3], i / 10), w = Math.sin(t * 5 + i) * .12;
    if (k === 'falke') { feather(c, mx - 1, my + 1, 13, 2.6, 2.5 + w, i % 4 === 1 ? it.c1 : it.c3, it.c2); c.fillStyle = it.c2; circ(c, mx - 1, my + .6, 1.4); }
    if (k === 'luchs') { c.fillStyle = it.c1; for (let j = 0; j < 4; j++) ell(c, mx - 3 - j * 1.6, my + 1.5 + j * 3 + w * j * 4, 2.2 - j * .25, 1.9, .6); c.fillStyle = it.c2; ell(c, mx - 9, my + 13.4 + w * 14, 1.5, 2.6, .5); c.fillStyle = it.c3; circ(c, mx - 7.8, my + 10.4 + w * 12, 1.2); }
    if (k === 'baer') { c.strokeStyle = it.c3; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(mx - 1, my); c.quadraticCurveTo(mx - 6, my + 5, mx - 6 + w * 9, my + 11); c.stroke(); c.fillStyle = '#8d96a3'; ell(c, mx - 5.6 + w * 5, my + 7.4, 2.3, 1.5, .2); c.fillStyle = it.c2; circ(c, mx - 1.4, my + .6, 1.9); }
    if (k === 'fuchs') { c.strokeStyle = i % 4 === 1 ? it.c1 : it.c2; c.lineWidth = 2; c.beginPath(); for (let a = 0; a < 7; a += .5) { const r = 3.4 * (1 - a / 9); c.lineTo(mx - 5 + Math.cos(a) * r, my + 4 + Math.sin(a) * r + w * 6); } c.stroke(); mapleLeaf(c, mx - 1.6, my + .4, 2.5, w * 3 + i, i % 4 === 1 ? '#ffc53d' : '#c8321e'); }
  }
}
// ---------- Schabracke (ausgeschnitten) ----------
function bigPad(c, it, t) {
  const k = big(it); if (!k) return;
  if (k === 'falke') { c.fillStyle = vgrad(c, -64, -38, shade(it.c1, .3), it.c1); c.fillRect(-24, -66, 42, 32); c.save(); c.translate(-3, -51); c.fillStyle = it.c3; c.beginPath(); c.moveTo(0, 4); c.quadraticCurveTo(-5, -2, -15, -6); c.quadraticCurveTo(-10, 0, -11, 1.4); c.quadraticCurveTo(-7, 2, -7, 4); c.quadraticCurveTo(-3, 4, 0, 8); c.quadraticCurveTo(3, 4, 7, 4); c.quadraticCurveTo(7, 2, 11, 1.4); c.quadraticCurveTo(10, 0, 15, -6); c.quadraticCurveTo(5, -2, 0, 4); c.fill(); circ(c, 0, 1, 2.3); c.fillStyle = it.c2; c.beginPath(); c.moveTo(1.6, .4); c.lineTo(4.4, 1.6); c.lineTo(1.6, 2.2); c.fill(); c.restore(); }
  if (k === 'luchs') { c.fillStyle = vgrad(c, -64, -38, '#8fa6b8', '#5a6b7c'); c.fillRect(-24, -66, 42, 32); c.fillStyle = '#e8eef4'; c.beginPath(); c.moveTo(-24, -40); c.lineTo(-13, -58); c.lineTo(-6, -48); c.lineTo(1, -60); c.lineTo(18, -40); c.fill(); c.fillStyle = '#7a8a9a'; c.beginPath(); c.moveTo(-24, -36); c.lineTo(-13, -54); c.lineTo(-5, -45); c.lineTo(2, -56); c.lineTo(20, -36); c.fill(); c.fillStyle = it.c1; c.fillRect(-24, -43.4, 44, 8); spotsAt(c, it.c2, [[-16, -41, 1.3], [-10, -41.6, 1.2], [-4, -40.8, 1.3], [2, -41.6, 1.2], [8, -41, 1.3]]); }
  if (k === 'baer') { c.fillStyle = vgrad(c, -64, -38, '#2f5a48', '#1e3d33'); c.fillRect(-24, -66, 42, 32); c.fillStyle = '#f6e7b0'; circ(c, 6, -57, 2.4); pine(c, -13, -41, 15, '#4fa37c'); pine(c, -4, -41, 19, '#3d8a68'); pine(c, 6, -41, 13, '#4fa37c'); c.fillStyle = it.c3; c.fillRect(-24, -42.6, 44, 8); }
  if (k === 'fuchs') { c.fillStyle = vgrad(c, -64, -38, '#ffcf7a', '#f0913a'); c.fillRect(-24, -66, 42, 32); [[-13, -56, 3.6, .4, '#c8321e'], [-3, -50, 4.4, -.3, '#a3271c'], [7, -57, 3.4, .9, '#d9622b'], [-12, -46, 3, 1.4, '#fff3e2'], [7, -46, 3.4, .2, '#c8321e']].forEach(a => mapleLeaf(c, ...a)); }
}
// ---------- Sattel, Trense, Gamaschen, Huf ----------
function bigSaddle(c, it, t) {
  const k = big(it); if (!k) return;
  if (k === 'falke') { for (let i = 0; i < 3; i++) feather(c, -13, -69 + i * 2.4, 13 - i * 1.6, 2.6, Math.PI + .3 - i * .28, i % 2 ? it.c3 : it.c1, it.c2); c.strokeStyle = it.c2; c.lineWidth = 1.2; c.beginPath(); c.arc(-1, -55, 4.4, 0, Math.PI); c.stroke(); }
  if (k === 'luchs') { furEdge(c, [[-14, -62, 1.9], [-1, -60.4, 1.57], [12, -62, 1.2]], 12, 4.6, it.c3, 31); spotsAt(c, it.c2, [[-9, -67, 1.2], [-2, -64.6, 1.2], [6, -65.4, 1.1]]); }
  if (k === 'baer') { c.fillStyle = it.c2; rrect(c, -22, -72, 8.6, 8.6, 4.2); c.fill(); c.strokeStyle = it.c3; c.lineWidth = 1.2; c.beginPath(); c.arc(-17.7, -67.7, 2.4, 0, 5); c.stroke(); furEdge(c, [[-14, -62.4, 1.9], [12, -62, 1.3]], 11, 5, shade(it.c1, .18), 37); }
  if (k === 'fuchs') { c.fillStyle = it.c2; c.beginPath(); c.moveTo(-13, -62.6); for (let i = 0; i < 6; i++) { c.lineTo(-11 + i * 4.4, -57.6); c.lineTo(-8.8 + i * 4.2, -62); } c.lineTo(12, -63); c.fill(); mapleLeaf(c, -1, -54.6, 3.4, .2 + Math.sin(t * 2) * .1, '#ffc53d'); }
}
function bigBridle(c, it, t) { // Kopf-Koordinaten
  const k = big(it); if (!k) return; const w = Math.sin(t * 6) * .12;
  if (k === 'falke') { feather(c, -4.6, -7, 12, 2.3, -2.2 + w, it.c1, it.c2); feather(c, -5, -6, 10, 2, -2.6 + w, it.c3, it.c2); c.fillStyle = it.c2; circ(c, -3.4, -6.6, 2.1); }
  if (k === 'luchs') { c.strokeStyle = it.c2; c.lineWidth = 1.7; c.lineCap = 'round'; seg(c, -4, -8, -7, -14 + w * 6); seg(c, -4, -8, -3.4, -14.6 + w * 4); c.fillStyle = it.c3; circ(c, -3.6, -6.8, 2.2); spotsAt(c, it.c2, [[4, 1.8, .9], [9, 4, .9], [14, 5.2, .9]]); }
  if (k === 'baer') { c.fillStyle = it.c3; for (let i = 0; i < 6; i++) circ(c, -3.6 + Math.cos(i * 1.05) * 2.3, -6.6 + Math.sin(i * 1.05) * 2.3, 1.5); c.fillStyle = it.c2; circ(c, -3.6, -6.6, 1.7); furEdge(c, [[2, .4, 1.5], [18, 5.4, 1.5]], 8, 2.8, shade(it.c1, .2), 41); }
  if (k === 'fuchs') { mapleLeaf(c, -3.8, -7, 3.2, .4 + w, '#ffc53d'); [[-5, 8], [-4, 10.6]].forEach(([x, y], i) => { c.fillStyle = i ? it.c2 : it.c1; ell(c, x + w * 6, y, 1.9, 3.4, .2 + w); }); }
}
function bigWrap(c, it, x1, y1, x2, y2, far) {
  const k = big(it); if (!k) return; const at = u => [x1 + (x2 - x1) * u, y1 + (y2 - y1) * u], [ax, ay] = at(.2), [bx, by] = at(.84), dk = v => far ? shade(v, -.22) : v;
  if (k === 'falke') { feather(c, ax - 2, ay + 1, 9, 2, 2.2, dk(it.c3), dk(it.c2)); feather(c, ax - 2, ay + 4, 8, 1.8, 2.4, dk(it.c1), dk(it.c2)); }
  if (k === 'luchs') spotsAt(c, dk(it.c2), [[...at(.3), 1.1], [...at(.52), 1.1], [...at(.74), 1]].map(([x, y, r], i) => [x + (i % 2 ? 1.6 : -1.4), y, r]));
  if (k === 'baer') { c.strokeStyle = dk(it.c2); c.lineWidth = 1.2; [.4, .62].forEach(u => { const [x, y] = at(u); seg(c, x - 3.8, y - .6, x + 3.8, y + 1); }); }
  if (k === 'fuchs') { const [x, y] = at(.62); c.fillStyle = dk(it.c2); tube(c, x, y, 7.4, bx, by, 6.6); }
  if (k !== 'falke') furEdge(c, [[ax - 3.6, ay, 2], [ax + 3.6, ay + .4, 1.2]], 5, 3.4, dk(k === 'fuchs' ? it.c2 : it.c3), 43);
}
const BIG_HOOF = { b_falke: '#9fd0ff', b_luchs: '#ffe0a0', b_baer: '#8ee0b8', b_fuchs: '#ffb070' };
// ---------- Symbole ----------
// Kleines Tierzeichen für Münzen und Symbole, gemalt in einem Feld von 48 mal 48
const BIG_SIGN = {
  falke: '<path d="M24 31c-3-5-8-8-16-10 3 3 4 5 4 7 3 0 4 1 5 3 3 0 5 1 7 5 2-4 4-5 7-5 1-2 2-3 5-3 0-2 1-4 4-7-8 2-13 5-16 10z"/><circle cx="24" cy="22" r="4"/><path d="M27 21l5 2-5 2z"/>',
  luchs: '<path d="M13 20l1-10 7 6h6l7-6 1 10c2 9-4 17-11 17s-13-8-11-17z"/><path d="M14 10l-2-5M34 10l2-5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none"/>',
  baer: '<circle cx="14.5" cy="15" r="5"/><circle cx="33.5" cy="15" r="5"/><path d="M24 13c8 0 13 6 13 13s-6 11-13 11-13-4-13-11 5-13 13-13z"/>',
  fuchs: '<path d="M10 9l9 8h10l9-8c2 9 0 17-5 21-3 3-6 8-9 8s-6-5-9-8C10 26 8 18 10 9z"/>'
};
const BIG_FACE = {
  falke: '', luchs: '<g fill="#fff"><circle cx="19.5" cy="24" r="1.9"/><circle cx="28.500" cy="24" r="1.9"/></g><path d="M22 30h4l-2 2.600z" fill="#fff"/>',
  baer: '<g fill="#fff"><circle cx="19" cy="23" r="1.9"/><circle cx="29" cy="23" r="1.9"/><ellipse cx="24" cy="30.500" rx="5" ry="3.800"/></g>', fuchs: '<g fill="#fff"><path d="M13 22c4 0 8 6 11 14-5 0-10-7-11-14zM35 22c-4 0-8 6-11 14 5 0 10-7 11-14z"/></g>'
};
function coinIco(id) { const B = BIG[id], d = shade(B.c1, -.25), sign = BIG_SIGN[id].replace(/currentColor/g, d); return `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="${shade(B.c1, -.12)}"/><circle cx="24" cy="24" r="19.500" fill="${B.c3}"/><circle cx="24" cy="24" r="17.500" fill="none" stroke="${B.c1}" stroke-width="1.300" stroke-dasharray="2 2"/><g fill="${d}">${sign}</g>${BIG_FACE[id]}</svg>`; }
// Symbol eines Set-Teils: Helm = Tierkopf, Umhang = Fell, Federn oder Schwanz, sonst das übliche Symbol. Unten rechts die kleine Münze.
const BIG_CAPE = {
  falke: '<path d="M24 6c5 0 8 3 9 7l7 25-5-3-3 6-4-5-4 6-4-6-4 5-3-6-5 3 7-25c1-4 4-7 9-7z" fill="A"/><path d="M17 20l3 6 4-6 4 6 3-6M14 29l4 6 6-6 6 6 4-6" fill="none" stroke="C" stroke-width="2.4" stroke-linejoin="round"/><circle cx="24" cy="10" r="3" fill="B"/>',
  luchs: '<path d="M24 6c5 0 8 3 9 7l7 27c-10 4-22 4-32 0l7-27c1-4 4-7 9-7z" fill="A"/><path d="M8 40l3-5 3 6 4-6 3 7 3-7 3 7 3-7 4 6 3-6 3 5c-10 5-22 5-32 0z" fill="C"/><g fill="B"><ellipse cx="19" cy="18" rx="2.200" ry="1.600"/><ellipse cx="28" cy="20" rx="2.200" ry="1.600"/><ellipse cx="17" cy="27" rx="2.200" ry="1.600"/><ellipse cx="25" cy="28" rx="2.200" ry="1.600"/><ellipse cx="32" cy="29" rx="2.200" ry="1.600"/></g>',
  baer: '<path d="M24 6c6 0 9 3 10 7l7 27c-11 4-23 4-34 0l7-27c1-4 4-7 10-7z" fill="A"/><path d="M12 13l3 5 3-5 3 6 3-6 3 6 3-6 3 5 3-5c-2-5-6-7-12-7s-10 2-12 7z" fill="C"/><path d="M7 40l4-6 3 7 4-7 3 8 3-8 3 8 4-8 3 7 4-7 3 6c-11 5-23 5-34 0z" fill="C" opacity=".55"/><circle cx="24" cy="16" r="3.200" fill="B"/>',
  fuchs: '<path d="M38 8c4 14-2 28-15 33-6 2-13 1-16-3 5 0 8-2 10-6 5-9 12-9 21-24z" fill="A"/><path d="M7 38c3 4 10 5 16 3 3-1 5-3 7-5l-6 0 1-4-6 1 0-4c-1 1-1 2-2 3-2 4-5 6-10 6z" fill="B"/>'
};
function bigIco(it) {
  const id = it.big, B = BIG[id]; let s;
  if (it.slot === 'helm') s = `<svg viewBox="0 0 48 48" aria-hidden="true"><g transform="translate(-3 -3) scale(1.120)" fill="${B.c1}">${BIG_SIGN[id].replace(/currentColor/g, B.c2)}${BIG_FACE[id]}</g></svg>`;
  else if (it.slot === 'acc') s = `<svg viewBox="0 0 48 48" aria-hidden="true">${BIG_CAPE[id].replace(/"A"/g, `"${B.c1}"`).replace(/"B"/g, `"${B.c2}"`).replace(/"C"/g, `"${id === 'baer' ? shade(B.c1, .2) : B.c3}"`)}</svg>`;
  else s = ico(it.slot, B.c1, id === 'luchs' ? B.c3 : B.c2);
  return s.replace('</svg>', `<svg x="30" y="30" width="17" height="17" viewBox="0 0 48 48">${coinIco(id).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg></svg>`);
}
