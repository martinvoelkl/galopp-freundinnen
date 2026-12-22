'use strict';
// ===================== Pferd in hoher Qualität (o.hq): Gangarten, Muskeln, Strähnen =====================
let HQ = false; // gilt nur, während drawHorse mit o.hq läuft
const GAITS = [ // Versatz je Bein, Ausschlag hinten/vorne, Beugung hinten/vorne
  { o: [0, 3.14, 1.57, 4.71], a: [.36, .36], k: [.55, .8] },   // Schritt (Viertakt)
  { o: [0, 3.14, 3.14, 6.28], a: [.44, .46], k: [.95, 1.35] }, // Trab (diagonal)
  { o: [0, .62, 2.35, 3.0], a: [.58, .66], k: [1.15, 1.75] },  // Galopp
  { o: [0, .5, 2.45, 2.95], a: [.68, .78], k: [1.3, 1.95] },   // Renngalopp
  { o: [0, .42, 2.55, 2.95], a: [.76, .88], k: [1.4, 2.05] }   // Turbo
];
// tiefster Huf dieser Haltung (Abstand zum Boden), damit das Pferd nicht schwebt
function hoofGap(L) {
  let m = -99; for (const k in L) { const g = LEG[k[0]], a = L[k][0], b = a + L[k][1], d = b + L[k][2]; m = Math.max(m, g.y + Math.cos(a) * g.L[0] + Math.cos(b) * g.L[1] + Math.cos(d) * g.L[2] + 4.4); }
  return -m;
}
const LK = ['hf', 'hn', 'ff', 'fn'];
const JUMPK = {
  up: { hf: [-.98, .34, .3], hn: [-1.1, .36, .3], ff: [1.02, -2.1, .6], fn: [1.2, -2.3, .6] },
  mid: { hf: [-.5, -.72, .9], hn: [-.62, -.62, .85], ff: [1.1, -2.0, .55], fn: [1.22, -2.2, .55] },
  down: { hf: [-.72, -.55, .8], hn: [-.86, -.42, .75], ff: [.62, -.2, .3], fn: [.84, -.28, .3] }
};
const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
function legPoseHQ(o, ph) {
  const g = clamp(o.gait == null ? 2 : o.gait, 0, 4), i = Math.min(3, Math.floor(g)), u = g - i, A = GAITS[i], B = GAITS[i + 1], R = {};
  LK.forEach((k, n) => {
    const p = ph + lerp(A.o[n], B.o[n], u), s = Math.sin(p), up = Math.max(0, Math.cos(p)), f = n > 1 ? 1 : 0, am = lerp(A.a[f], B.a[f], u), kb = lerp(A.k[f], B.k[f], u);
    R[k] = f ? [.1 + am * s, -kb * Math.pow(up, 1.15) - .03, .42 + .75 * up] : [-.38 + am * s * .95, .42 - kb * up, .42 + .55 * up];
  });
  const j = o.jb || 0;
  if (j > 0) { const v = clamp(o.jv || 0, -1, 1); LK.forEach(k => { const J = v >= 0 ? lerp3(JUMPK.mid[k], JUMPK.up[k], v) : lerp3(JUMPK.mid[k], JUMPK.down[k], -v); R[k] = lerp3(R[k], J, j); }); }
  return R;
}
// Umriss mit wechselnder Breite: [x, y, Breite links, Breite rechts]
function limbShape(c, P) {
  const L = [], Q = [];
  P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; L.push([p[0] + nx * p[2], p[1] + ny * p[2]]); Q.push([p[0] - nx * p[3], p[1] - ny * p[3]]); });
  const O = L.concat(Q.reverse()), n = O.length; c.beginPath(); c.moveTo((O[n - 1][0] + O[0][0]) / 2, (O[n - 1][1] + O[0][1]) / 2);
  for (let i = 0; i < n; i++) { const q = O[(i + 1) % n]; c.quadraticCurveTo(O[i][0], O[i][1], (O[i][0] + q[0]) / 2, (O[i][1] + q[1]) / 2); } c.closePath();
}
function legHQ(c, hind, x0, y0, x1, y1, x2, y2, x3, y3, col, far, sock) {
  const m = (a, b, u) => a + (b - a) * u;
  const P = hind
    ? [[x0 - 3, y0 - 15, 9, 9], [x0 - 1, y0 - 6, 11, 11.5], [m(x0, x1, .45), m(y0, y1, .45), 7.6, 8], [m(x0, x1, .82), m(y0, y1, .82), 4.6, 4.6], [x1, y1, 5, 3.5], [m(x1, x2, .3), m(y1, y2, .3), 3, 2.6], [m(x1, x2, .75), m(y1, y2, .75), 2.5, 2.4], [x2, y2, 3.6, 2.9], [m(x2, x3, .5), m(y2, y3, .5), 2.3, 2.3], [x3, y3, 2.9, 2.9]]
    : [[x0 + 1, y0 - 14, 8, 7], [x0, y0 - 4, 8, 7.6], [m(x0, x1, .4), m(y0, y1, .4), 5.6, 5.4], [m(x0, x1, .8), m(y0, y1, .8), 3.7, 3.9], [x1, y1, 3.7, 4.3], [m(x1, x2, .3), m(y1, y2, .3), 2.7, 2.5], [m(x1, x2, .75), m(y1, y2, .75), 2.4, 2.3], [x2, y2, 3.5, 2.8], [m(x2, x3, .5), m(y2, y3, .5), 2.2, 2.2], [x3, y3, 2.8, 2.8]];
  const cs = c.createLinearGradient(0, y0 - 14, 0, 0);
  if (far) { cs.addColorStop(0, col); cs.addColorStop(1, col); } else { const n = rgbOf(col); cs.addColorStop(0, css3(n, 0)); cs.addColorStop(.26, css3(n, 1)); cs.addColorStop(.6, css3(mix3(n, [20, 8, 4], .08))); cs.addColorStop(1, css3(mix3(n, [20, 8, 4], .24))); }
  limbShape(c, P); c.fillStyle = cs; c.fill();
  c.save(); c.clip();
  if (sock) { c.fillStyle = far ? '#cfc8be' : '#f6f1ea'; tube(c, m(x1, x2, .45), m(y1, y2, .45), 9, x3, y3, 10); }
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = `rgba(30,10,4,${far ? .2 : .22})`; c.lineWidth = 3.4; c.beginPath(); P.forEach((p, i) => { if (i < 2) return; const q = p[0] - p[2] * .95; i === 2 ? c.moveTo(q, p[1]) : c.lineTo(q, p[1]); }); c.stroke();
  if (!far) { c.strokeStyle = 'rgba(255,240,215,.26)'; c.lineWidth = 1.7; c.beginPath(); P.forEach((p, i) => { if (i < 2) return; const q = p[0] + p[3] * .55; i === 2 ? c.moveTo(q, p[1]) : c.lineTo(q, p[1]); }); c.stroke(); c.strokeStyle = 'rgba(30,10,4,.16)'; c.lineWidth = .8; seg(c, m(x1, x2, .12) - 1, m(y1, y2, .12), m(x1, x2, .85) - 1.2, m(y1, y2, .85)); }
  c.restore();
}
function rgbOf(col) { if (col[0] === '#') return rgb3(col); const m = col.match(/[\d.]+/g); return m ? m.slice(0, 3).map(Number) : [150, 100, 60]; }
// Haarsträhne mit laufender Welle
function lockHQ(c, x, y, a, l, w, ph, curl) {
  const N = 5, L = [], Q = []; let px = x, py = y, an = a;
  for (let i = 0; i <= N; i++) { const u = i / N, ww = w * (i === 0 ? .7 : Math.pow(1 - u, .75)) / 2 + .12, nx = -Math.sin(an), ny = Math.cos(an); L.push([px + nx * ww, py + ny * ww]); Q.push([px - nx * ww, py - ny * ww]); an = a + Math.sin(ph - u * 3.4) * curl * (.25 + u); px += Math.cos(an) * l / N; py += Math.sin(an) * l / N; }
  c.beginPath(); c.moveTo(L[0][0], L[0][1]); for (let i = 1; i < N; i++) c.quadraticCurveTo(L[i][0], L[i][1], (L[i][0] + L[i + 1][0]) / 2, (L[i][1] + L[i + 1][1]) / 2); c.lineTo(L[N][0], L[N][1]); for (let i = N - 1; i > 0; i--) c.quadraticCurveTo(Q[i][0], Q[i][1], (Q[i][0] + Q[i - 1][0]) / 2, (Q[i][1] + Q[i - 1][1]) / 2); c.lineTo(Q[0][0], Q[0][1]); c.closePath(); c.fill();
}
function hairTones(maneC) { if (typeof maneC !== 'string') return [maneC, maneC, maneC, maneC]; const n = rgbOf(maneC), lt = lum(maneC) > .5; return [css3(mix3(n, [40, 18, 6], .45)), css3(mix3(n, [60, 28, 8], .22)), css3(n), css3(mix3(n, [255, 246, 220], lt ? .55 : .28))]; }
function tailHQ(c, o, maneC, t, ph, flow, long, lite) {
  const H4 = hairTones(maneC), n = lite ? 13 : 26, base = lerp(1.75, 2.98, flow), len = (long ? 60 : 48) * lerp(.92, 1.12, flow), sp = lerp(2, 8, flow);
  c.save(); c.translate(-47, -60);
  for (let i = 0; i < n; i++) { const u = hash(i * 3 + 1), k = Math.floor(i / n * 4); c.fillStyle = H4[k]; lockHQ(c, 1 + u * 1.5, -2 + hash(i) * 6, base + (u - .5) * lerp(.35, .5, flow) - lerp(0, .12, flow), len * (.72 + hash(i + 40) * .36), lite ? 6.5 : 4.6, t * sp + ph * .25 - u * 1.4, lerp(.14, .42, flow)); }
  c.restore();
}
function maneHQ(c, o, maneC, t, ph, flow, long, lite) {
  const H4 = hairTones(maneC), n = lite ? 22 : 46, sp = lerp(1.8, 9, flow);
  for (let k = 0; k < 4; k++) for (let i = k; i < n; i += 4) {
    const u = i / (n - 1), [mx, my] = bez(CREST[0], CREST[1], CREST[2], CREST[3], u), r = hash(i * 7 + k), len = (long ? 27 : 19) * (.62 + .42 * Math.sin(u * 3.0)) * (.8 + r * .4) * (u < .3 ? .5 + u * 1.65 : 1);
    c.fillStyle = H4[k]; lockHQ(c, mx + 1.2, my - .6 + r, lerp(1.95, 2.86, flow) + (r - .5) * .38 + u * .16, len, lite ? 6 : 4.4, t * sp + i * .33 + ph * .3, lerp(.12, .36, flow));
  }
}
function bodyShadeHQ(c, coat) {
  const lt = lum(coat) > .82, hiC = mix3(coat, [255, 238, 205], .6), dkC = mix3(coat, [28, 8, 4], .75);
  const soft = (x, y, rx, ry, rot, col, a) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, css3(col, a)); g.addColorStop(.5, css3(col, a * .55)); g.addColorStop(1, css3(col, 0)); c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore(); };
  c.save(); bodyPath(c); c.clip();
  soft(-6, -31, 50, 13, 0, dkC, .62); soft(-52, -46, 11, 20, .2, dkC, .4);
  soft(-37, -57, 17, 12, -.35, hiC, .46); soft(24, -56, 12, 15, .35, hiC, .36); soft(-8, -61, 26, 6, .05, hiC, .5); soft(-6, -49, 17, 8, 0, hiC, .2);
  soft(14, -48, 4.5, 15, .22, dkC, .34); soft(-23, -47, 5, 15, -.32, dkC, .32); soft(-41, -46, 10, 6, .5, dkC, .18); soft(28, -44, 9, 5, -.4, dkC, .22);
  c.strokeStyle = css3(dkC, .035); c.lineWidth = 2.4; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-26 + i * 7.5, -51, 11, -.75, .85); c.stroke(); }
  if (!lt) { soft(-40, -63.5, 9, 2.6, -.42, [255, 250, 235], .32); soft(27, -61, 4.2, 6.5, .5, [255, 250, 235], .18); soft(-9, -63, 13, 1.7, .06, [255, 250, 235], .3); }
  c.restore();
  c.save(); neckPath(c); c.clip(); soft(14, -62, 13, 9, -.9, dkC, .22); soft(33, -76, 7, 18, .5, hiC, .42); soft(20, -78, 7, 17, .75, dkC, .3); soft(24, -58, 13, 8, .2, hiC, .22); c.restore();
}
function headShadeHQ(c, coat) {
  const hi = mix3(coat, [255, 240, 210], .6), dk = mix3(coat, [28, 8, 4], .7);
  c.strokeStyle = css3(hi, .6); c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(6, -6.6); c.quadraticCurveTo(17, -7, 26, -3.6); c.stroke();
  const g = c.createRadialGradient(1, 4, 1, 1, 4, 9.5); g.addColorStop(0, css3(hi, .3)); g.addColorStop(.75, css3(dk, .05)); g.addColorStop(1, css3(dk, .34)); c.fillStyle = g; circ(c, 1, 4, 9.5);
  c.strokeStyle = css3(dk, .28); c.lineWidth = 1.1; c.beginPath(); c.moveTo(10, 2.5); c.lineTo(20, 3.6); c.stroke(); c.fillStyle = css3(dk, .25); ell(c, 14, 11, 12, 2.4, -.05);
}
// Rumpf und Hals ändern sich nicht: einmal pro Fell malen, danach nur noch kopieren
const BODYC = new Map();
function bodyHQ(c, H, coat) {
  const key = [H.id, coat, H.pat, H.pc].join('|'); let v = BODYC.get(key);
  if (!v) {
    const r = 4; v = mkCv(108 * r, 78 * r); const q = v.getContext('2d'); q.setTransform(r, 0, 0, r, 58 * r, 104 * r);
    q.fillStyle = vgrad(q, -68, -33, shade(coat, .1), shade(coat, -.12)); bodyPath(q); q.fill();
    q.fillStyle = vgrad(q, -98, -50, shade(coat, .08), coat); neckPath(q); q.fill();
    if (H.pat && !['plain', 'blaze', 'socks'].includes(H.pat)) {
      q.save(); bodyPath(q); q.save(); q.clip(); patternCoat(q, H, -52, -70, 88, 38); q.restore();
      neckPath(q); q.clip(); if (H.pat === 'dots' || H.pat === 'dapple' || H.pat === 'zebra') patternCoat(q, H, 0, -98, 50, 50); q.restore();
    }
    bodyShadeHQ(q, coat); if (BODYC.size > 14) BODYC.clear(); BODYC.set(key, v);
  }
  c.drawImage(v, -58, -104, 108, 78);
}
