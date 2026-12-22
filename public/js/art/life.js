'use strict';
// ===================== Lebendige Welten: Tiere, Vögel, Licht, Wimpel, Zuschauer =====================
const CRIT = {
  farm: ['bunny', 'cat', 'chick', 'duck'], steppe: ['meerkat', 'bird', 'fox'], desert: ['meerkat', 'bird'], beach: ['bird', 'crab'], scot: ['deer', 'bunny', 'bird'],
  tusc: ['cat', 'bird', 'bunny'], norway: ['fox', 'deer', 'bird'], west: ['meerkat', 'bunny', 'bird'], japan: ['cat', 'bird', 'deer'], kenya: ['meerkat', 'bird'],
  jungle: ['frog', 'parrot', 'bird'], paris: ['cat', 'pigeon'], iceland: ['fox', 'bird'], ireland: ['bunny', 'deer', 'bird'], nl: ['duck', 'bunny', 'cat'],
  swiss: ['meerkat', 'bird', 'deer'], greece: ['cat', 'bird'], canada: ['deer', 'squirrel', 'fox'], pampa: ['bird', 'bunny'], outback: ['bird', 'meerkat'],
  india: ['bird', 'cat'], guilin: ['duck', 'bird'], forest: ['bunny', 'deer', 'frog'], clouds: ['bird', 'bunny']
};
function critList(w) { if (CRIT[w.id]) return CRIT[w.id]; const ev = w.ev && EVENTS.find(e => e.id === w.ev); return (ev && CRIT[ev.base]) || ['bird']; }
function drawCritters(c, w, camX, vw, gy, t) {
  const L = critList(w), sp = 260, x0 = camX * .62, k0 = Math.floor((x0 - 100) / sp);
  for (let k = k0; k <= k0 + Math.ceil(vw / sp) + 2; k++) {
    if (hash(k * 5 + 17) > .42) continue;
    const x = k * sp + hash(k + 3) * 120 - x0; if (x < -40 || x > vw + 40) continue;
    drawCritter(c, L[Math.floor(hash(k + 91) * L.length)], x, gy - 13, t + k * 1.7, w, hash(k + 7) < .5 ? 1 : -1, k);
  }
}
function drawFlock(c, w, vw, gy, t) {
  if (w.night) return;
  const top = Math.max(0, gy - 420), cyc = 19, ph = ((t + (w.id || '').length * 3) % cyc) / cyc; if (ph > .45) return;
  const x0 = vw + 60 - ph / .45 * (vw + 200), y0 = top + (gy - top) * .18 + Math.sin(ph * 9) * 8;
  c.strokeStyle = w.id === 'clouds' ? 'rgba(255,255,255,.9)' : 'rgba(60,50,80,.55)'; c.lineWidth = 1.4; c.lineCap = 'round';
  for (let i = 0; i < 5; i++) { const bx = x0 + Math.abs(i - 2) * 14, by = y0 + Math.abs(i - 2) * 7 * (i < 2 ? -1 : 1) * .2 + i * 3, f = Math.sin(t * 9 + i) * 3; c.beginPath(); c.moveTo(bx - 5, by - f); c.quadraticCurveTo(bx - 2, by - 3, bx, by); c.quadraticCurveTo(bx + 2, by - 3, bx + 5, by - f); c.stroke(); }
}
function sunRays(c, w, vw, gy, t) {
  if (w.night) return;
  const top = Math.max(0, gy - 420), sx = vw * .8, sy = top + (gy - top) * .26;
  c.save(); c.translate(sx, sy); c.rotate(t * .04); c.fillStyle = rgba(w.sun || '#ffffff', .045);
  for (let i = 0; i < 8; i++) { c.rotate(TAU / 8); c.beginPath(); c.moveTo(-8, 20); c.lineTo(8, 20); c.lineTo(40, 260); c.lineTo(-40, 260); c.fill(); }
  c.restore();
}
function shadedCloud(c, x, y, s, night) {
  if (night) { c.fillStyle = 'rgba(255,255,255,.08)'; cloud(c, x, y, s); return; }
  c.fillStyle = 'rgba(190,205,230,.6)'; cloud(c, x + 2, y + 4 * s, s);
  c.fillStyle = 'rgba(255,255,255,.95)'; cloud(c, x, y, s);
  c.fillStyle = 'rgba(255,255,255,1)'; circ(c, x + 14 * s, y - 10 * s, 7 * s);
}
function railBunting(c, xx, ry, k, t, night) {
  if (k % 2) return;
  const cols = ['#ff6fa8', '#ffd23f', '#7fdcc4', '#c58cff', '#6bd3ff'];
  c.strokeStyle = night ? 'rgba(220,210,240,.6)' : 'rgba(255,255,255,.85)'; c.lineWidth = 1;
  c.beginPath(); c.moveTo(xx + 2, ry - 3); c.quadraticCurveTo(xx + 50, ry + 6, xx + 98, ry - 3); c.stroke();
  for (let i = 1; i < 6; i++) { const u = i / 6, fx = xx + 2 + u * 96, fy = ry - 3 + Math.sin(u * Math.PI) * 4.4, sw = Math.sin(t * 3 + i + k) * .8; c.fillStyle = cols[(i + k) % 5]; c.beginPath(); c.moveTo(fx - 3, fy); c.lineTo(fx + 3, fy); c.lineTo(fx + sw, fy + 6.5); c.fill(); }
}
function trackPuddles(c, w, camX, vw, gy, t) {
  const sp = 380, k0 = Math.floor((camX - 60) / sp);
  for (let k = k0; k <= k0 + Math.ceil(vw / sp) + 1; k++) {
    if (hash(k * 13 + 5) > .4) continue;
    const x = k * sp + hash(k) * 200 - camX, y = gy + 6 + hash(k + 2) * 5;
    c.fillStyle = 'rgba(90,120,160,.35)'; ell(c, x, y, 16 + hash(k + 4) * 10, 3);
    c.fillStyle = 'rgba(255,255,255,.3)'; ell(c, x - 4, y - .8, 6, .9);
    const rp = (t * .9 + hash(k + 8)) % 1; c.strokeStyle = `rgba(255,255,255,${.5 * (1 - rp)})`; c.lineWidth = .8; c.beginPath(); c.ellipse(x + 4, y, 2 + rp * 8, .6 + rp * 2, 0, 0, TAU); c.stroke();
  }
}
function drawForeground(c, w, camX, vw, vh, gy, t) {
  const sp = 150, x0 = camX * 1.4, k0 = Math.floor((x0 - 80) / sp), base = vh + 6;
  for (let k = k0; k <= k0 + Math.ceil(vw / sp) + 1; k++) {
    if (hash(k * 3 + 29) > .5) continue;
    const x = k * sp + hash(k + 11) * 90 - x0, r = hash(k + 23); if (x < -50 || x > vw + 50) continue;
    if (w.id === 'clouds') { c.fillStyle = 'rgba(255,255,255,.9)'; cloud(c, x - 20, base - 6, .55); continue; }
    if (w.snow) { c.fillStyle = '#ffffff'; ell(c, x, base, 34, 12); c.fillStyle = 'rgba(180,210,240,.5)'; ell(c, x + 8, base + 2, 22, 7); continue; }
    if (w.hot && !['india'].includes(w.id)) { c.fillStyle = shade(w.gr.top2, -.15); ell(c, x, base, 12, 6); c.fillStyle = shade(w.gr.top2, -.3); ell(c, x + 14, base + 1, 7, 4); continue; }
    const sw = Math.sin(t * 1.6 + k) * 3, col = shade(w.gr.top2, -.22);
    c.strokeStyle = col; c.lineWidth = 3; c.lineCap = 'round';
    for (let i = -3; i <= 3; i++) seg(c, x + i * 4, base, x + i * 6 + sw * (1 - Math.abs(i) / 4), base - 26 + Math.abs(i) * 3);
    if (r > .45 && !w.night) { const fc = ['#ffffff', '#ffd23f', '#ff8fbf', '#c58cff'][Math.floor(r * 10) % 4], fx = x + 6 + sw, fy = base - 30; c.strokeStyle = shade(w.gr.top2, -.3); c.lineWidth = 2; seg(c, x + 4, base, fx, fy); c.fillStyle = fc; for (let p = 0; p < 6; p++) ell(c, fx + Math.cos(p * 1.05) * 4.4, fy + Math.sin(p * 1.05) * 4.4, 3.2, 1.9, p * 1.05); c.fillStyle = '#ffc53d'; circ(c, fx, fy, 2.4); }
  }
}
function drawFinishCrowd(c, fx, gy, t, w) {
  const tops = ['#ff6fa8', '#22a596', '#ffd23f', '#7b61ff', '#ff9f43', '#3d8bd9', '#e63946'], skins = ['#f8d6c0', '#e0ac85', '#c08a5f', '#f3cdb3', '#8d5a3b'], hairs = ['#2a1a10', '#f2c95f', '#6b3b22', '#c0532b', '#111'];
  for (let side = -1; side <= 1; side += 2) for (let i = 0; i < 6; i++) {
    const x = fx + side * (72 + i * 19), y = gy - 16 - (i % 2) * 4, k = i + (side > 0 ? 6 : 0), jump = Math.max(0, Math.sin(t * 6 + k * 1.3)) * 3;
    c.fillStyle = tops[k % tops.length]; rrect(c, x - 5, y - 14 - jump, 10, 12, 4); c.fill();
    c.fillStyle = skins[k % skins.length]; circ(c, x, y - 19 - jump, 4.4);
    c.fillStyle = hairs[k % hairs.length]; c.beginPath(); c.arc(x, y - 20 - jump, 4.6, Math.PI, TAU); c.fill();
    c.strokeStyle = skins[k % skins.length]; c.lineWidth = 2; c.lineCap = 'round'; const wave = Math.sin(t * 8 + k) * 3; seg(c, x - 4, y - 12 - jump, x - 8, y - 22 - jump + wave); seg(c, x + 4, y - 12 - jump, x + 8, y - 22 - jump - wave);
    if (k % 3 === 0) { c.strokeStyle = '#8a5a3a'; c.lineWidth = 1; seg(c, x + 8, y - 22 - jump - wave, x + 8, y - 36 - jump); c.fillStyle = k % 2 ? '#ff5fa2' : '#22a596'; c.beginPath(); c.moveTo(x + 8, y - 36 - jump); c.lineTo(x + 18 + Math.sin(t * 9 + k) * 2, y - 33 - jump); c.lineTo(x + 8, y - 30 - jump); c.fill(); }
    if (k % 4 === 1) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = .8; seg(c, x - 8, y - 22 - jump + wave, x - 10, y - 40); c.fillStyle = ['#ff5fa2', '#ffd23f', '#7fdcc4'][k % 3]; ell(c, x - 10, y - 46 + Math.sin(t * 2 + k) * 2, 5, 6); }
  }
}
function duskTint(c, w, vw, gy, p) {
  if (w.night || p <= 0) return;
  const top = Math.max(0, gy - 420), g = c.createLinearGradient(0, top, 0, gy); g.addColorStop(0, `rgba(255,140,90,${.02 * p})`); g.addColorStop(1, `rgba(255,170,100,${.16 * p * p})`);
  c.fillStyle = g; c.fillRect(0, top, vw, gy - top);
}
