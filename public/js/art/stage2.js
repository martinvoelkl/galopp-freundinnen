'use strict';
// ===================== Kulisse 2: gemalte Ebenen mit einheitlichem Licht =====================
// Jede Ebene wird beim Rennstart einmal in der passenden Lichtstimmung gemalt und danach nur noch verschoben.
// Welten mit look2 benutzen sie; drawScene() malt nur noch Sticker und kleine Bilder.
const TODS = {
  morgen: { k: 'morgen', sky: ['#5f96cf', '#a9cbe6', '#ffdfc0'], sun: [1.10, .98, .82], amb: [.52, .64, .86], haze: '#ffe4cd', hz: 1.15, disc: '#fff6de', glow: '#ffdca6', rim: '#fff0cc', shade: '#4a5f96', sh: .16, sha: .26, cl: ['#ffffff', '#ffd9c0', '#a9bbd8'], sy: .50, ray: .5 },
  mittag: { k: 'mittag', sky: ['#2f8fe0', '#74bff2', '#d8f0fb'], sun: [1.10, 1.05, .92], amb: [.55, .68, .84], haze: '#d5ebf7', hz: .85, disc: '#fffbe6', glow: '#fff3c4', rim: '#fffbe2', shade: '#3f5f9a', sh: .10, sha: .30, cl: ['#ffffff', '#eef6fd', '#9dbbe0'], sy: .30, ray: .25 },
  nachmittag: { k: 'nachmittag', sky: ['#3f86cc', '#92c3e6', '#ffe9c4'], sun: [1.16, 1.0, .76], amb: [.54, .60, .80], haze: '#ffe8c6', hz: .95, disc: '#fff4d0', glow: '#ffe09a', rim: '#ffeaa8', shade: '#4b5790', sh: .14, sha: .30, cl: ['#fffdf4', '#ffe8c4', '#a3aecf'], sy: .42, ray: .45 },
  abend: { k: 'abend', sky: ['#47549a', '#d98a8c', '#ffc27a'], sun: [1.22, .84, .54], amb: [.50, .44, .66], haze: '#ffb583', hz: 1.05, disc: '#fff0c0', glow: '#ffb35a', rim: '#ffd07a', shade: '#4a3570', sh: .24, sha: .34, cl: ['#ffe2b4', '#ff9f86', '#7c6294'], sy: .60, ray: .75 },
  nacht: { k: 'nacht', sky: ['#070d2e', '#152457', '#3b4f8c'], sun: [.46, .56, .86], amb: [.13, .17, .36], haze: '#34477f', hz: .9, disc: '#f6f2dc', glow: '#93a9ea', rim: '#c3d6ff', shade: '#0d1645', sh: .50, sha: .34, cl: ['#7f92c8', '#4c5e9a', '#1e2a5c'], sy: .28, ray: .16, night: 1 },
  regen: { k: 'regen', sky: ['#6f8296', '#9fb0bf', '#d3dcdf'], sun: [.98, .98, .96], amb: [.60, .66, .74], haze: '#ccd7dc', hz: 1.2, disc: '#f4f6f4', glow: '#e8eeee', rim: '#f2f6f6', shade: '#4d5d74', sh: .14, sha: .16, cl: ['#e9eef0', '#bcc8d0', '#7f8fa0'], sy: .32, ray: .08 },
  nebel: { k: 'nebel', sky: ['#a9c3cb', '#cfdfdf', '#f2efe2'], sun: [1.04, 1.02, .94], amb: [.62, .70, .74], haze: '#e6ece4', hz: 1.45, disc: '#fffdf2', glow: '#fff6dc', rim: '#fffbea', shade: '#58707c', sh: .12, sha: .2, cl: ['#ffffff', '#e4ecea', '#b9cbd0'], sy: .42, ray: .4 },
  polar: { k: 'polar', sky: ['#060d28', '#123256', '#2f6a7c'], sun: [.52, .74, .86], amb: [.17, .24, .42], haze: '#2f5a78', hz: .85, disc: '#f4f4e4', glow: '#8fe6d2', rim: '#bdf6e4', shade: '#0b1b44', sh: .42, sha: .3, cl: ['#5f8ca4', '#3a5f80', '#17304f'], sy: .26, ray: .1, night: 1 },
  blau: { k: 'blau', sky: ['#1d1a50', '#5a3f86', '#e08a86'], sun: [.80, .64, .82], amb: [.27, .24, .46], haze: '#8a6296', hz: .85, disc: '#fff0d8', glow: '#ffbf9a', rim: '#ffd2b4', shade: '#231a50', sh: .38, sha: .32, cl: ['#e0a0a8', '#8f6a9c', '#3f3270'], sy: .4, ray: .2, night: 1 },
  zauber: { k: 'zauber', sky: ['#1c1140', '#54307e', '#c470a8'], sun: [.72, .60, .96], amb: [.26, .21, .46], haze: '#7a4f9c', hz: 1.0, disc: '#fff4ff', glow: '#e6b4ff', rim: '#f0ccff', shade: '#25134f', sh: .36, sha: .32, cl: ['#d49ad4', '#8458a8', '#39246a'], sy: .3, ray: .45, night: 1 },
  himmel: { k: 'himmel', sky: ['#7ab8f4', '#bfe0fb', '#ffe4f2'], sun: [1.06, 1.02, 1.0], amb: [.80, .80, .95], haze: '#f3ecff', hz: 1.0, disc: '#fffdf0', glow: '#fff0c8', rim: '#ffffff', shade: '#7f86c8', sh: .08, sha: .2, cl: ['#ffffff', '#ffe8f6', '#c3cdf2'], sy: .36, ray: .5 }
};
const lateT = T => !!(T.night || T.k === 'abend');
const FARM_TOD = ['morgen', 'mittag', 'nachmittag', 'abend', 'abend'];
const RGBC = {};
function rgb3(h) { return RGBC[h] || (RGBC[h] = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]); }
const css3 = (a, al) => al == null ? `rgb(${a[0] | 0},${a[1] | 0},${a[2] | 0})` : `rgba(${a[0] | 0},${a[1] | 0},${a[2] | 0},${al})`;
// Farbe unter dem Licht der Tageszeit. s: 0 = Schatten … 1 = volle Sonne, d: 0 = nah … 1 = im Dunst verschwunden
function toneOf(T, col, s, d) {
  const b = typeof col === 'string' ? rgb3(col) : col, h = rgb3(T.haze), o = [0, 0, 0];
  for (let i = 0; i < 3; i++) o[i] = Math.min(255, b[i] * (T.amb[i] + (T.sun[i] - T.amb[i]) * s)) * (1 - d) + h[i] * d;
  return o;
}
const mix3 = (a, b, u) => { a = typeof a === 'string' ? rgb3(a) : a; b = typeof b === 'string' ? rgb3(b) : b; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; };
// Rauschen, das sich waagerecht nach per Zellen wiederholt
function vn2(x, y, per, sd) {
  const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), m = k => ((k % per) + per) % per;
  const h = (i, j) => hash(m(i) * 374 + j * 6689 + sd * 1013);
  return lerp(lerp(h(xi, yi), h(xi + 1, yi), a), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), a), b);
}
function fbm2(x, y, per, sd, o) { let s = 0, a = .5, f = 1; for (let i = 0; i < (o || 4); i++) { s += a * vn2(x * f, y * f, per * f, sd + i); a *= .5; f *= 2; } return s; }
function mkCv(w, h) { const v = document.createElement('canvas'); v.width = Math.max(1, Math.round(w)); v.height = Math.max(1, Math.round(h)); return v; }

// Ebene: W × H Einheiten, base = Abstand der Grundlinie von oben, res = Pixel pro Einheit
function layer2(W, H, base, res, paint) {
  const v = mkCv(W * res, H * res), c = v.getContext('2d'); c.scale(res, res);
  const wrap = (x, r, f) => { for (const o of [-W, 0, W]) if (x + o + r > 0 && x + o - r < W) { c.save(); c.translate(x + o, 0); f(c); c.restore(); } };
  paint(c, wrap, W, H, base); return { v, W, H, base, res };
}
// Baum aus vielen Blatttupfern: unten links dunkel, oben rechts im Licht
function leafTree(T, d, r, cols, seed, o) {
  o = o || {}; const res = o.res || 3, W = r * 3.1, H = r * 3.6, v = mkCv(W * res, H * res), c = v.getContext('2d'); c.scale(res, res); c.translate(W / 2, H - 2);
  const R0 = rng(seed), tk = r * .15, bark = o.bark || '#6d4a31', blobs = [];
  c.lineCap = 'round';
  const limb = (x1, y1, x2, y2, w) => { c.strokeStyle = css3(toneOf(T, bark, .22, d)); c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(x1, (y1 + y2) / 2, x2, y2); c.stroke(); c.strokeStyle = css3(toneOf(T, bark, .95, d), .75); c.lineWidth = w * .32; c.beginPath(); c.moveTo(x1 + w * .28, y1); c.quadraticCurveTo(x1 + w * .28, (y1 + y2) / 2, x2 + w * .2, y2); c.stroke(); };
  if (o.bush) { c.beginPath(); c.rect(-W, -H * 2, W * 2, H * 2 + 1.5); c.clip(); } else limb(0, 0, 0, -r * 1.3, tk * 2), limb(0, -r * .9, -r * .6, -r * 1.6, tk), limb(0, -r, r * .6, -r * 1.7, tk);
  const cy = o.bush ? -r * .62 : -r * 2.05, n = o.blobs || 8;
  blobs.push([0, cy, r * .82]);
  for (let i = 0; i < n; i++) { const a = i / n * TAU + R0() * .5; blobs.push([Math.cos(a) * r * .72, cy + Math.sin(a) * r * (o.bush ? .4 : .56), r * (.4 + R0() * .2)]); }
  const dk = rgb3(cols[0]), md = rgb3(cols[1]), lt = rgb3(cols[2]);
  for (let p = 0; p < 3; p++) blobs.forEach(([bx, by, br]) => {
    const m = Math.round(br * (p === 0 ? 2.2 : 3.4) * (o.dens || 1));
    if (p === 0) { c.fillStyle = css3(toneOf(T, dk, .28, d)); circ(c, bx, by, br * .93); }
    for (let i = 0; i < m; i++) {
      const a = R0() * TAU, q = Math.sqrt(R0()) * br * 1.04, x = bx + Math.cos(a) * q, y = by + Math.sin(a) * q;
      let s = .5 + (x - bx) / br * .3 - (y - by) / br * .42 + (-(y - cy) / r) * .2 + (x / r) * .12 + (R0() - .5) * .22;
      if (p === 1 && s < .34) continue; if (p === 2 && s < .72) continue;
      s = clamp(s, 0, 1); const col = s < .5 ? mix3(dk, md, s * 2) : mix3(md, lt, (s - .5) * 2), z = r * (p === 0 ? .15 : p === 1 ? .11 : .075) * (.7 + R0() * .7);
      c.fillStyle = css3(toneOf(T, col, s, d)); ell(c, x, y, z * 1.25, z * .75, R0() * 3);
    }
  });
  if (o.fruit) for (let i = 0; i < 16; i++) { const b = blobs[Math.floor(R0() * blobs.length)], x = b[0] + (R0() - .5) * b[2] * 1.5, y = b[1] + (R0() - .3) * b[2]; c.fillStyle = css3(toneOf(T, '#b3202c', .5, d)); circ(c, x, y, r * .058); c.fillStyle = css3(toneOf(T, '#ff6a5a', 1, d)); circ(c, x + r * .018, y - r * .018, r * .03); }
  return { v, W, H };
}
function firTree(T, d, h, seed) {
  const res = 3, W = h * .55, v = mkCv(W * res, h * 1.05 * res), c = v.getContext('2d'); c.scale(res, res); c.translate(W / 2, h * 1.03);
  const R0 = rng(seed); c.fillStyle = css3(toneOf(T, '#5a3d28', .3, d)); c.fillRect(-h * .02, -h * .15, h * .04, h * .15);
  for (let i = 0; i < 60; i++) { const u = i / 60, y = -h * (.08 + u * .9), w = W * .47 * (1 - u) * (.82 + R0() * .3); for (const sd of [-1, 1]) { const s = sd > 0 ? .75 + R0() * .25 : .1 + R0() * .25; c.fillStyle = css3(toneOf(T, sd > 0 ? '#4d8a55' : '#23523c', s, d)); c.beginPath(); c.moveTo(0, y - h * .05); c.lineTo(sd * w, y + h * .035); c.lineTo(sd * w * .3, y + h * .018); c.closePath(); c.fill(); } }
  return { v, W, H: h * 1.05 };
}
function stamp(c, s, y, k, flip) { k = k || 1; c.save(); c.scale(flip ? -k : k, k); c.drawImage(s.v, -s.W / 2, y / k - s.H + 2, s.W, s.H); c.restore(); }
// Grasbüschel: Halme mit hellen Spitzen
function blades(c, T, x, y, n, h, seed, d, cols, spread) {
  for (let i = 0; i < n; i++) {
    const a = hash(seed + i * 3), b = hash(seed + i * 7 + 1), bx = x + (a - .5) * spread, l = h * (.55 + b * .7), lean = (hash(seed + i * 11 + 2) - .42) * l * .75, s = .3 + b * .7;
    c.fillStyle = css3(toneOf(T, mix3(cols[0], cols[1], b), s, d)); const w = Math.max(.5, h * .075);
    c.beginPath(); c.moveTo(bx - w, y); c.quadraticCurveTo(bx - w * .3 + lean * .2, y - l * .6, bx + lean, y - l); c.quadraticCurveTo(bx + w * .8 + lean * .3, y - l * .5, bx + w, y); c.fill();
  }
}
function flower2(c, T, x, y, h, k, seed) {
  const cols = ['#ffffff', '#ffd23f', '#e8413c', '#c58cff', '#ff8fbf', '#6f8fff'], col = cols[k % 6], s = .7 + hash(seed) * .3, r = h * .17;
  c.strokeStyle = css3(toneOf(T, '#4c8a34', .7, 0)); c.lineWidth = Math.max(.5, h * .05); const tx = x + (hash(seed + 1) - .4) * h * .35; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x, y - h * .6, tx, y - h); c.stroke();
  c.fillStyle = css3(toneOf(T, col, s, 0));
  if (k % 6 === 2) { ell(c, tx, y - h, r * 1.35, r * 1.05); c.fillStyle = css3(toneOf(T, '#2a1420', .6, 0)); circ(c, tx, y - h + r * .2, r * .38); }
  else { for (let i = 0; i < 6; i++) ell(c, tx + Math.cos(i * 1.047) * r * .8, y - h + Math.sin(i * 1.047) * r * .55, r * .62, r * .42, i * 1.047); c.fillStyle = css3(toneOf(T, k % 6 === 1 ? '#e08a1a' : '#ffc53d', 1, 0)); ell(c, tx, y - h, r * .42, r * .34); }
}

// ---------- Gebäude ----------
function litBox(c, T, d, col, x, y, w, h, s) { c.fillStyle = css3(toneOf(T, col, s, d)); c.fillRect(x, y, w, h); }
function poly2(c, col, p) { c.fillStyle = col; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill(); }
function glowWin(c, T, d, x, y, w, h) { c.fillStyle = css3(lateT(T) ? toneOf(T, '#ffffff', 0, 0).map((_, i) => [255, 208, 120][i]) : toneOf(T, '#5f86a8', .8, d)); c.fillRect(x, y, w, h); c.strokeStyle = css3(toneOf(T, '#f4ecdc', .8, d)); c.lineWidth = Math.max(.6, w * .12); c.strokeRect(x, y, w, h); seg(c, x + w / 2, y, x + w / 2, y + h); if (lateT(T)) { const g = c.createRadialGradient(x + w / 2, y + h / 2, 1, x + w / 2, y + h / 2, w * 2.6); g.addColorStop(0, 'rgba(255,200,110,.4)'); g.addColorStop(1, 'rgba(255,200,110,0)'); c.fillStyle = g; c.fillRect(x - w * 3, y - h * 3, w * 7, h * 7); } }
// Scheune in Schrägansicht: Giebel links im Schatten, Längsseite rechts im Licht
function barn2(c, T, d) {
  const t = (col, s) => css3(toneOf(T, col, s, d)), W = 62, L = 104, H = 56, P = 34;
  poly2(c, t('#a5352c', .34), [[0, 0], [W, 0], [W, -H], [W / 2, -H - P], [0, -H]]);
  for (let i = 1; i < 10; i++) { const x = i * W / 10, top = -H - P * (1 - Math.abs(x - W / 2) / (W / 2)); c.strokeStyle = t('#5e1a18', .3); c.lineWidth = .8; seg(c, x, 0, x, top); }
  poly2(c, t('#b83c30', .92), [[W, 0], [W + L, -5], [W + L, -H - 2], [W, -H]]);
  for (let i = 1; i < 15; i++) { const u = i / 15; c.strokeStyle = t('#7c241f', .7); c.lineWidth = .8; seg(c, W + L * u, -5 * u, W + L * u, -H - 2 * u); }
  poly2(c, t('#6b4a42', .98), [[W + 4, -H + 5], [W + L + 6, -H + 2], [W + L - 26, -H - P - 1], [W / 2, -H - P - 3]]);
  for (let i = 1; i < 6; i++) { const u = i / 6, x0 = lerp(W + 4, W / 2, u), y0 = lerp(-H + 5, -H - P - 3, u), x1 = lerp(W + L + 6, W + L - 26, u), y1 = lerp(-H + 2, -H - P - 1, u); c.strokeStyle = t('#3f2a2a', .6); c.lineWidth = .9; seg(c, x0, y0, x1, y1); }
  poly2(c, t('#54363a', .4), [[W / 2, -H - P - 4], [W + 5, -H + 5], [W + 1, -H + 6], [W / 2, -H - P + 3], [-1, -H + 6], [-5, -H + 5]]);
  const cr = t('#f3e8d6', .5); c.strokeStyle = cr; c.lineWidth = 2; c.strokeRect(W / 2 - 14, -34, 28, 34); seg(c, W / 2 - 14, -34, W / 2 + 14, 0); seg(c, W / 2 + 14, -34, W / 2 - 14, 0); c.strokeRect(W / 2 - 6, -H - 8, 12, 11);
  for (let i = 0; i < 3; i++) glowWin(c, T, d, W + 16 + i * 30, -34 - i, 11, 12);
}
function house2(c, T, d) {
  const t = (col, s) => css3(toneOf(T, col, s, d));
  poly2(c, t('#f4ead8', .45), [[0, 0], [34, 0], [34, -34], [17, -54], [0, -34]]); poly2(c, t('#f7eedd', 1), [[34, 0], [92, -3], [92, -35], [34, -34]]);
  poly2(c, t('#9a5236', .97), [[37, -31], [96, -32], [82, -56], [17, -57]]); poly2(c, t('#6d3626', .4), [[17, -58], [38, -31], [34, -30], [17, -52], [0, -30], [-4, -31]]);
  poly2(c, t('#7c5233', .5), [[0, -20], [34, -20], [34, -17], [0, -17]]); poly2(c, t('#8a5c38', .95), [[34, -20], [92, -22], [92, -19], [34, -17]]);
  for (let i = 0; i < 9; i++) { c.fillStyle = t(['#e8413c', '#ff8fbf', '#ffffff'][i % 3], .9); circ(c, 38 + i * 6, -21, 1.9); }
  glowWin(c, T, d, 11, -14, 9, 9); glowWin(c, T, d, 42, -31, 9, 8); glowWin(c, T, d, 62, -31.5, 9, 8); glowWin(c, T, d, 72, -14, 10, 9); poly2(c, t('#6a4028', .8), [[50, -1], [60, -1.5], [60, -15], [50, -15]]);
  poly2(c, t('#8d5a48', .7), [[66, -56], [73, -56], [73, -68], [66, -68]]);
}
function church2(c, T, d) {
  const t = (col, s) => css3(toneOf(T, col, s, d));
  poly2(c, t('#f4ece0', .95), [[8, 0], [44, 0], [44, -20], [8, -20]]); poly2(c, t('#a04a36', .9), [[5, -19], [47, -19], [41, -33], [8, -33]]);
  poly2(c, t('#efe6d8', .4), [[-6, 0], [2, 0], [2, -46], [-6, -46]]); poly2(c, t('#fff6e8', 1), [[2, 0], [9, 0], [9, -46], [2, -46]]);
  c.fillStyle = t('#4c6f63', .45); ell(c, 1.5, -51, 8, 8.5); c.fillStyle = t('#6f9b86', 1); ell(c, 4, -52, 4.6, 7); c.fillStyle = t('#5b8472', .8); c.beginPath(); c.moveTo(-1.5, -57); c.lineTo(1.5, -72); c.lineTo(4.5, -57); c.fill(); c.strokeStyle = t('#ffd977', 1); c.lineWidth = .9; seg(c, 1.5, -72, 1.5, -78); seg(c, -.5, -76, 3.5, -76);
}
function bale2r(c, T, d, r) { // Rundballen
  c.fillStyle = css3(toneOf(T, '#c9963c', .3, d)); ell(c, -r * .35, -r, r * .8, r); c.fillStyle = css3(toneOf(T, '#e8bd5c', .8, d)); ell(c, r * .25, -r, r * .85, r);
  c.strokeStyle = css3(toneOf(T, '#a87528', .7, d)); c.lineWidth = r * .06; for (let i = 1; i < 4; i++) { c.beginPath(); c.ellipse(r * .25, -r, r * .85 * i / 4, r * i / 4, 0, 0, TAU); c.stroke(); } c.strokeStyle = css3(toneOf(T, '#ffe9a0', 1, d)); c.beginPath(); c.arc(r * .25, -r, r * .9, -1.3, .1); c.stroke();
}

// ---------- Bausteine, die sich alle Länder teilen ----------
function mkCloud2(T, res) {
  return layer2(900, 230, 230, Math.min(1.5, res * .5), (c, wrap, W) => {
    const R0 = rng(91);
    for (let k = 0; k < 6; k++) {
      const x = (k + .5) * W / 6 + (R0() - .5) * 60, y = 92 + R0() * 100, s = .55 + R0() * .6, sd = 100 + k;
      wrap(x, 130, c => {
        const Q = rng(sd), puffs = []; for (let i = 0; i < 26; i++) { const u = Q() * 2 - 1; puffs.push([u * 72 * s, y - Math.pow(1 - u * u, .8) * (10 + Q() * 34) * s, (9 + Q() * 15) * (1.15 - Math.abs(u) * .7) * s]); }
        for (let p = 0; p < 3; p++) puffs.forEach(([a, b, r]) => { const g = c.createRadialGradient(a, b, 0, a, b, r), col = rgb3(T.cl[2 - p]); g.addColorStop(0, css3(col, p ? .5 : .62)); g.addColorStop(.55, css3(col, p ? .34 : .4)); g.addColorStop(1, css3(col, 0)); c.save(); c.translate(p * 2.6 * s, -p * 4.4 * s); c.scale(1, p ? .85 : 1); c.translate(0, p ? b * .176 : 0); c.fillStyle = g; c.fillRect(a - r, b - r, r * 2, r * 2); c.restore(); });
      });
    }
  });
}
function mkRay2(T) {
  return (() => { const v = mkCv(160, 220), c = v.getContext('2d'), col = rgb3(T.glow); c.translate(118, 40); for (let i = 0; i < 40; i++) { const j = i % 8, z = Math.floor(i / 8), a = 1.42 + j * .2 + hash(j) * .14, w = (.03 + hash(j + 4) * .06) * (.3 + z * .32), g = c.createRadialGradient(0, 0, 10, 0, 0, 200); g.addColorStop(0, css3(col, .085)); g.addColorStop(.35, css3(col, .05)); g.addColorStop(1, css3(col, 0)); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a - w) * 260, Math.sin(a - w) * 260); c.lineTo(Math.cos(a + w) * 260, Math.sin(a + w) * 260); c.fill(); } return { v }; })();
}
function mkVig2(T) {
  return (() => { const v = mkCv(64, 128), c = v.getContext('2d'); c.scale(1, 2); const g = c.createRadialGradient(34, 30, 20, 32, 32, 50); g.addColorStop(0, 'rgba(20,10,40,0)'); g.addColorStop(1, `rgba(20,10,40,${T.night ? .5 : .3})`); c.fillStyle = g; c.fillRect(0, 0, 64, 64); return { v }; })();
}
// Boden: Grasrand, breite Bahn, vordere Wiese. g: Farben und Bewuchs
const GR_FARM = { verge: '#5a9a3a', vb: ['#3d7d2d', '#c2e066'], track: ['#a87a4c', '#dcb581'], hoof: '#6f4b2c', hoofL: '#f0cf9c', stone: ['#7d6a58', '#d8cbb8'], stones: 70, meadow: ['#5fa53a', '#4a8f32', '#2f6a28'], blade: ['#1f5a24', '#35742a', '#5c9a3a', '#d8e070', '#8fc94c'], bh: 1, fl: 1, flc: null };
function mkGround2(T, rn, g0) {
  return layer2(960, 300, 66, rn * .92, (c, wrap, W, H, b) => {
    const R0 = rng(61), y0 = b - 46, y1 = b + 17;
    c.fillStyle = css3(toneOf(T, g0.verge, .8, 0)); c.fillRect(0, 6, W, y0);
    { const im = mkCv(W, 64), q = im.getContext('2d'), I = q.createImageData(W, 64), D = I.data; for (let y = 0; y < 64; y++) for (let x = 0; x < W; x++) { const n = fbm2(x / W * 24, y * .16, 24, 71, 4), m = fbm2(x / W * 160, y * .5, 160, 75, 2), s = clamp(.68 + (n - .47) * .95 + (m - .37) * .62, 0, 1), o = toneOf(T, mix3(g0.track[0], g0.track[1], clamp(n * 1.25 + (y / 64) * .15, 0, 1)), s, 0), k = (y * W + x) * 4; D[k] = o[0]; D[k + 1] = o[1]; D[k + 2] = o[2]; D[k + 3] = 255; } q.putImageData(I, 0, 0); c.drawImage(im, 0, y0, W, y1 - y0); }
    for (let i = 0; i < 150; i++) { const x = R0() * W, y = y0 + 6 + R0() * (y1 - y0 - 10), k = .5 + (y - y0) / (y1 - y0) * .7; wrap(x, 8, c => { c.fillStyle = css3(toneOf(T, g0.hoof, .2, 0), .42); ell(c, 0, y, 3.6 * k, 1.5 * k); c.fillStyle = css3(toneOf(T, g0.hoofL, 1, 0), .5); ell(c, -.8 * k, y + 1.5 * k, 3 * k, .7 * k); }); }
    for (let i = 0; i < g0.stones; i++) { const x = R0() * W, y = y0 + 4 + R0() * (y1 - y0 - 6), r = .8 + R0() * 1.5; wrap(x, 4, c => { c.fillStyle = css3(toneOf(T, g0.stone[0], .3, 0)); ell(c, 0, y, r * 1.3, r); c.fillStyle = css3(toneOf(T, g0.stone[1], 1, 0)); ell(c, r * .3, y - r * .3, r * .7, r * .5); }); }
    { const g = c.createLinearGradient(0, y0, 0, y0 + 16); g.addColorStop(0, css3(toneOf(T, '#3a2a1c', .1, 0), .5)); g.addColorStop(1, css3(toneOf(T, '#3a2a1c', .1, 0), 0)); c.fillStyle = g; c.fillRect(0, y0, W, 16); }
    for (let x = 0; x < W; x += 3) blades(c, T, x, y0 + 3, 2, 8 + hash(x + 5) * 6, x * 9, 0, g0.vb, 5);
    if (g0.skip) return;
    // vordere Wiese
    { const g = c.createLinearGradient(0, y1, 0, H); g.addColorStop(0, css3(toneOf(T, g0.meadow[0], .92, 0))); g.addColorStop(.35, css3(toneOf(T, g0.meadow[1], .7, 0))); g.addColorStop(1, css3(toneOf(T, g0.meadow[2], .4, 0))); c.fillStyle = g; c.fillRect(0, y1, W, H - y1); }
    const kinds = [];
    for (let y = y1 + 3; y < H; y += 5 + (y - y1) * .055) {
      const k = 1 + (y - y1) / 95, st = 5.4 * k, ds = clamp(1 - (y - y1) / 260, .3, 1);
      for (let x = 0; x < W; x += st) { const sd = Math.floor(x * 13 + y * 101), pt = fbm2(x / W * 14, y * .03, 14, 88, 3); wrap(x, 18, c => blades(c, T, 0, y + 2, 3, (8 + pt * 9) * k * g0.bh, sd, 0, [mix3(g0.blade[0], g0.blade[1], ds), mix3(g0.blade[2], pt > .52 ? g0.blade[3] : g0.blade[4], ds)], st * 1.6)); if (hash(sd + 77) > 1 - (pt > .5 ? .14 : .025) * g0.fl) kinds.push([x, y, k, sd]); }
      while (kinds.length) { const [x, yy, k2, sd] = kinds.pop(), pk = Math.floor(vn2(x / W * 7, yy * .02, 7, 99) * 9 + hash(sd) * 1.6); wrap(x, 16, c => flower2(c, T, 0, yy + 2, (12 + hash(sd + 2) * 7) * k2, g0.flc ? g0.flc[pk % g0.flc.length] : pk, sd)); }
    }
  });
}
// Bande vor der Bahn
const RAIL_FARM = { col: '#ffffff', kind: 'wood', bunt: ['#ff5f8f', '#ffd23f', '#5cc8e8', '#7bd06a', '#b48cff'], grass: ['#2f6e28', '#9ccf50'] };
function mkRail2(T, rn, r0) {
  return layer2(480, 60, 40, rn, (c, wrap, W, H, b) => {
    const wt = s => css3(toneOf(T, r0.col, s, 0));
    for (let x = 6; x < W; x += 80) wrap(x, 30, c => { c.save(); c.translate(0, b); c.transform(1, 0, .9, -.38, 0, 0); c.fillStyle = css3(toneOf(T, '#17301a', 0, 0), .3); c.fillRect(-2, -30, 5, 30); c.restore(); c.fillStyle = wt(.45); c.fillRect(-2.4, b - 27, 4.8, 28); c.fillStyle = wt(1); c.fillRect(.8, b - 27, 1.8, 28); });
    for (const y of [-26, -14]) { c.fillStyle = wt(.42); rrect(c, -8, b + y, W + 16, 5.4, 2); c.fill(); c.fillStyle = wt(1); c.fillRect(0, b + y, W, 2.2); }
    for (let x = 0; x < W; x += 80) { const cols = r0.bunt; if (!cols) continue; wrap(x + 6, 90, c => { if ((x / 80) % 2) return; for (let i = 0; i < 5; i++) { const u = (i + .5) / 5, px = u * 80, py = b - 25 + Math.sin(u * Math.PI) * 5, col = cols[(i + x / 160 * 2) % cols.length]; poly2(c, css3(toneOf(T, col, .9, 0)), [[px - 4, py], [px + 4, py], [px, py + 9]]); poly2(c, css3(toneOf(T, col, .4, 0)), [[px - 4, py], [px - .5, py], [px, py + 9]]); } }); }
    if (r0.snow) { c.fillStyle = css3(toneOf(T, '#ffffff', 1, 0)); for (let x = 0; x < W; x += 9) for (const y of [-26, -14]) ell(c, x + 4, b + y, 6.4, 1.9 + hash(x + y) * 1.2); }
    if (r0.grass) for (let x = 0; x < W; x += 4) blades(c, T, x, b + 5, 2, 7 + hash(x) * 6, x * 3 + 2, 0, r0.grass, 6);
  });
}
// unscharfer Vordergrund: klein gemalt, groß gezeichnet
const FRONT_FARM = { b: ['#173f1c', '#5f9c38'], fl: 1 };
function mkFront2(T, f0) {
  return layer2(1300, 150, 150, .34, (c, wrap, W, H, b) => {
    const R0 = rng(77);
    for (let g = 0; g < 9; g++) { const x = (g + R0() * .8) * W / 9, h = 44 + R0() * 46; wrap(x, 90, c => { blades(c, T, 0, b + 6, 13, h, g * 91, 0, f0.b, 80); if (g % 2 && f0.fl) for (let i = 0; i < 4; i++) flower2(c, T, (i - 1.5) * 24, b + 4, h * (.5 + hash(g * 5 + i) * .35), f0.flc ? f0.flc[(g + i) % f0.flc.length] : g + i, g * 7 + i); }); }
  });
}
// ---------- Ebenen für den Bauernhof ----------
function buildFarm2(T, res, X) {
  X = X || {}; const L = {}, rn = Math.min(res, 3), rf = Math.min(1.6, res * .6);
  L.cloud = mkCloud2(T, res);
  // Alpen: pro Bildpunkt beleuchtet
  L.alps = (() => {
    const W = 1024, H = 210, v = mkCv(W, H), c = v.getContext('2d'), im = c.createImageData(W, H), D = im.data, per = 8;
    const hgt = new Float32Array(W); for (let x = 0; x < W; x++) { const u = x / W * per, r = 1 - Math.abs(fbm2(u, .5, per, 5, 4) * 2 - .97) * 1.35; hgt[x] = 72 + Math.pow(clamp(r, 0, 1), 1.15) * 104 + (fbm2(u * 6, 3.3, per * 6, 9, 4) - .47) * 34; }
    const rk = rgb3('#7f8fae'), rd = rgb3('#4e6088'), sn = rgb3('#ffffff'), gr = rgb3('#5f8a6a');
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const alt = H - y; if (alt > hgt[x] + 1) continue;
      const dp = hgt[x] - alt, u = x / W * per, n1 = fbm2(u * 5 + dp * .012, dp * .03, per * 5, 21, 4), n2 = fbm2((x + 3) / W * per * 5 + dp * .012, dp * .03, per * 5, 21, 4);
      const sl = hgt[(x + 4) % W] - hgt[(x + W - 4) % W]; let s = clamp(.52 - sl * .05 + (n1 - n2) * 9, 0, 1);
      const sw = clamp((alt - 104 + (n1 - .45) * 70) / 14, 0, 1), low = clamp((70 - alt) / 40, 0, 1);
      let b = mix3(mix3(rd, rk, n1 * 1.3), gr, low * .8); b = mix3(b, sn, sw * .95);
      const o = toneOf(T, b, s, clamp((.42 + .42 * (1 - alt / 150)) * T.hz, .15, .93)), i = (y * W + x) * 4; D[i] = o[0]; D[i + 1] = o[1]; D[i + 2] = o[2]; D[i + 3] = 255 * clamp(hgt[x] + 1 - alt, 0, 1);
    }
    c.putImageData(im, 0, 0); return { v, W, H, base: H, res: 1 };
  })();
  // sanft gewellte Kuppe (periodisch)
  const hill = (W, a, b, sd) => x => a + b * (.5 * Math.sin(x / W * TAU + sd) + .32 * Math.sin(x / W * TAU * 2 + sd * 2.3) + .18 * Math.sin(x / W * TAU * 5 + sd * 4.1));
  const land = (c, W, base, f, col, d, s0) => { const g = c.createLinearGradient(0, base - 110, 0, base); g.addColorStop(0, css3(toneOf(T, col[0], s0, d * .75))); g.addColorStop(1, css3(toneOf(T, col[1], s0 * .8, Math.min(.95, d * 1.25)))); c.fillStyle = g; c.beginPath(); c.moveTo(0, base + 2); for (let x = 0; x <= W; x += 4) c.lineTo(x, base - f(x)); c.lineTo(W, base + 2); c.fill(); };
  // ferne Waldhügel
  L.wood = layer2(1000, 130, 130, rf, (c, wrap, W, H, b) => {
    const d = .52 * T.hz, f = hill(W, 62, 26, 1.7); land(c, W, b, f, ['#5f9a62', '#8fbf7a'], d, .7);
    const fir = [0, 1, 2].map(i => firTree(T, d, 20 + i * 4, 31 + i)), R0 = rng(5);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 90; i++) { const x = R0() * W, m = fbm2(x / W * 9, r * 2.1, 9, 44, 3); if (m < .43) continue; const y = b - f(x) + r * 9 + R0() * 6; wrap(x, 14, c => stamp(c, fir[i % 3], y, .8 + R0() * .35)); }
    const g = c.createLinearGradient(0, b - 60, 0, b); g.addColorStop(0, css3(rgb3(T.haze), 0)); g.addColorStop(1, css3(rgb3(T.haze), .55)); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
  });
  // Felder mit Dorfkirche
  L.fields = layer2(1200, 130, 130, Math.min(2, res * .7), (c, wrap, W, H, b) => {
    const d = .30 * T.hz, f = hill(W, 50, 24, .4), R0 = rng(17); land(c, W, b, f, ['#8dbb52', '#a9cc68'], d, .85);
    c.save(); c.beginPath(); c.moveTo(0, b + 2); for (let x = 0; x <= W; x += 4) c.lineTo(x, b - f(x)); c.lineTo(W, b + 2); c.clip();
    const cols = ['#d9b64e', '#7fae4a', '#b7cf62', '#c79a4a', '#6d9e48'];
    for (let i = 0; i < 9; i++) { const x = i * W / 9, w = W / 9 * (.8 + R0() * .5), sl = (R0() - .5) * 60; wrap(x, 260, c => { c.fillStyle = css3(toneOf(T, cols[i % 5], .85, d), .85); c.beginPath(); c.moveTo(0, b - f(((x % W) + W) % W) + 14); c.quadraticCurveTo(w * .5, b - f(((x + w / 2) % W + W) % W) + 4, w, b - f(((x + w) % W + W) % W) + 12); c.lineTo(w + sl + 40, b); c.lineTo(sl, b); c.fill(); c.strokeStyle = css3(toneOf(T, '#5c7c34', .5, d), .35); c.lineWidth = .8; for (let k = 1; k < 9; k++) seg(c, w * k / 9, b - f(((x + w * k / 9) % W + W) % W) + 13, sl + (w + 40) * k / 9, b); }); }
    c.restore();
    const tr = [0, 1, 2].map(i => leafTree(T, d, 8, ['#2f5a34', '#5b9343', '#b4d06a'], 60 + i, { res: 3, blobs: 5, dens: 1.2 }));
    for (let i = 0; i < 80; i++) { const x = R0() * W, y = b - f(x) + 3 + R0() * 30; if (Math.abs(x - 330) < 50) continue; const q = .6 + R0() * .7; wrap(x, 16, c => stamp(c, tr[i % 3], y, q)); }
    wrap(330, 60, c => { c.translate(0, b - f(330) + 7); church2(c, T, d); c.translate(-46, 5); c.save(); c.scale(.36, .36); house2(c, T, d); c.restore(); c.translate(100, 2); c.save(); c.scale(.34, .34); house2(c, T, d); c.restore(); });
    const g = c.createLinearGradient(0, b - 50, 0, b); g.addColorStop(0, css3(rgb3(T.haze), 0)); g.addColorStop(1, css3(rgb3(T.haze), .4)); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
  });
  // Hof: Scheune, Bauernhaus, große Bäume
  L.farm = layer2(1300, 210, 206, Math.min(2.6, res), (c, wrap, W, H, b) => {
    const d = .10 * T.hz, R0 = rng(23), f = hill(W, 20, 9, 2.2); land(c, W, b, f, ['#6fae45', '#86c054'], d, .9);
    const big = [0, 1, 2, 3].map(i => leafTree(T, d, 33 + i * 3, i === 3 ? ['#4a5a1e', '#9a9a34', '#ecd56a'] : ['#1f4a2a', '#4a8a38', '#b2d660'], 80 + i, { res: 2.6 })), bush = [0, 1].map(i => leafTree(T, d, 11, ['#22502c', '#4f8f3c', '#b7d968'], 90 + i, { res: 3, blobs: 5 }));
    [[40, 0, 1.05], [120, 1, .8], [470, 2, 1.1], [555, 3, .9], [610, 0, .8], [900, 1, 1.1], [985, 3, .95], [1060, 2, .85], [1225, 0, .9]].forEach(([x, i, k]) => wrap(x, 60, c => stamp(c, big[i], b - f(x) + 6, k, i % 2)));
    wrap(210, 190, c => { c.translate(0, b - f(210) + 7); barn2(c, T, d); });
    wrap(740, 120, c => { c.translate(0, b - f(740) + 7); c.scale(1.05, 1.05); house2(c, T, d); });
    for (let i = 0; i < 46; i++) { const x = R0() * W; wrap(x, 20, c => stamp(c, bush[i % 2], b - 1 + R0() * 4, .5 + R0() * .6)); }
    const g = c.createLinearGradient(0, b - 34, 0, b); g.addColorStop(0, css3(rgb3(T.haze), 0)); g.addColorStop(1, css3(rgb3(T.haze), T.k === 'morgen' ? .42 : .18)); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
  });
  // Obstwiese direkt hinter der Bahn
  L.near = layer2(1100, 170, 162, rn * .92, (c, wrap, W, H, b) => {
    const ap = [0, 1, 2].map(i => leafTree(T, 0, 30 + i * 2, ['#1d4a26', '#4c9436', '#bfe26a'], 120 + i, { res: rn, fruit: 1, dens: 1.15 })), bu = [0, 1, 2].map(i => leafTree(T, 0, 11, ['#1f4d28', '#4b8f38', '#b8dc66'], 130 + i, { res: rn, blobs: 6 })), R0 = rng(41);
    [[70, 0, 1.12], [390, 1, 1.2], [480, 2, .9], [800, 0, 1.15], [1000, 1, .95]].forEach(([x, i, k], n) => wrap(x, 60, c => { c.fillStyle = css3(toneOf(T, '#1d3a1c', .1, 0), .5); ell(c, -14, b + 1, 40 * k, 5); stamp(c, ap[i], b + 1, k, n % 2); }));
    [[215, 15], [248, 13], [650, 15], [684, 14], [667, 13, -24]].forEach(([x, r, dy]) => wrap(x, 30, c => { c.translate(0, b + 2 + (dy || 0)); if (!dy) { c.fillStyle = css3(toneOf(T, '#1d3a1c', .1, 0), .5); ell(c, -8, 0, r * 1.5, 3.5); } bale2r(c, T, 0, r); }));
    for (let i = 0; i < 26; i++) { const x = R0() * W, q = .5 + R0() * .7; wrap(x, 24, c => stamp(c, bu[i % 3], b + 4, q)); }
    (X.near || []).forEach(([x, k, z]) => wrap(x, 90, c => { c.translate(0, b + 3); c.scale(z || 1, z || 1); prop2(c, T, 0, k, x); }));
    // Koppelzaun aus Holz
    const wd = s => css3(toneOf(T, '#8a6242', s, 0)); for (let x = 0; x < W; x += 55) { c.fillStyle = wd(.4); c.fillRect(x, b - 23, 4, 25); c.fillStyle = wd(1); c.fillRect(x + 3, b - 23, 1.6, 25); }
    for (const y of [-19, -9]) { c.fillStyle = wd(.45); c.fillRect(0, b + y, W, 3.4); c.fillStyle = wd(1); c.fillRect(0, b + y, W, 1.1); }
    for (let x = 0; x < W; x += 5) blades(c, T, x, b + 6, 3, 11 + hash(x) * 7, x * 5, 0, ['#3c7a2c', '#b9d95c'], 8);
  });
  L.ground = mkGround2(T, rn, Object.assign({}, GR_FARM, X.ground)); L.rail = mkRail2(T, rn, Object.assign({}, RAIL_FARM, X.rail)); L.front = mkFront2(T, Object.assign({}, FRONT_FARM, X.front)); L.ray = mkRay2(T); L.vig = mkVig2(T);
  return L;
}
const ST2B = []; // zuletzt gemalte Kulissen (Titelbild, Rennen)
function stage2For(w, idx, res) {
  res = res || G.sc * G.dpr * 1.2; const key = [w.id, w.night || 0, w.part === 'snow', w.evk || 0, idx % 5, res.toFixed(2)].join('|');
  let e = ST2B.find(x => x.key === key); if (e) return e;
  while (ST2B.length > 0) { const o = ST2B.pop(); for (const k in o.L) if (o.L[k].v) o.L[k].v.width = 1; } // iPhones haben wenig Speicher für Zeichenflächen
  const X = todFor2(w, idx); e = { key, w, T: X.T, R2: X.R2, L: build2(X, w, res) }; ST2B.push(e); return e;
}
function blit2(c, l, camX, par, vw, y) { const x0 = ((camX * par) % l.W + l.W) % l.W; for (let x = -x0; x < vw; x += l.W) c.drawImage(l.v, x, y - l.base, l.W + .35, l.H); }
function drawBack2(c, S2, camX, vw, vh, gy, t) {
  const T = S2.T, L = S2.L, hor = gy - 56, sx = vw * .74, sy = hor - Math.min(hor, 420) * (1 - T.sy) * .92;
  const g = c.createLinearGradient(0, Math.min(0, hor - 520), 0, hor - 20); g.addColorStop(0, T.sky[0]); g.addColorStop(.58, T.sky[1]); g.addColorStop(1, T.sky[2]); c.fillStyle = g; c.fillRect(0, 0, vw, hor + 4);
  if (T.night) for (let i = 0; i < 110; i++) { const a = .25 + .6 * Math.abs(Math.sin(t * 1.2 + i * 1.7)); c.fillStyle = `rgba(255,252,235,${a * (.4 + hash(i + 8) * .6)})`; const r = hash(i + 5) * 1.1 + .3; circ(c, hash(i) * vw, hash(i + 99) * hor * .72, r); }
  const gl = c.createRadialGradient(sx, sy, 4, sx, sy, 210), gc = rgb3(T.glow); gl.addColorStop(0, css3(gc, T.night ? .5 : T.k === 'regen' ? .5 : .95)); gl.addColorStop(.25, css3(gc, T.night ? .2 : .48)); gl.addColorStop(1, css3(gc, 0)); c.fillStyle = gl; c.fillRect(sx - 210, sy - 210, 420, 420);
  c.globalAlpha = T.k === 'regen' ? .25 : 1; c.fillStyle = T.disc; circ(c, sx, sy, T.night ? 15 : 17); c.globalAlpha = 1; if (T.night) { c.fillStyle = 'rgba(160,165,190,.45)'; circ(c, sx - 5, sy - 3, 3.4); circ(c, sx + 4, sy + 5, 2.4); circ(c, sx + 3, sy - 6, 1.7); }
  if (T.aur && T.night) { // Nordlicht: drei wehende Vorhänge aus schmalen Farbstreifen
    const A = L.aur || (L.aur = [[70, 255, 170], [90, 220, 255], [190, 110, 255]].map(col => { const v = mkCv(2, 128), q = v.getContext('2d'), g = q.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, css3(col, 0)); g.addColorStop(.8, css3(col, 1)); g.addColorStop(1, css3(col, 0)); q.fillStyle = g; q.fillRect(0, 0, 2, 128); return { v }; }));
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let b = 0; b < 3; b++) for (let x = -10; x < vw + 10; x += 6) { const y = hor * (.16 + b * .1) + Math.sin(x * .017 + t * .35 + b * 2) * 24 + Math.sin(x * .041 - t * .5 + b) * 8, h = 92 + Math.sin(x * .03 + t * .8 + b * 3) * 34; c.globalAlpha = Math.max(0, (.13 + .1 * Math.sin(x * .05 + t * 1.1 + b)) * (b === 2 ? .7 : 1)); c.drawImage(A[b].v, x, y - h, 6.2, h + 16); }
    c.restore();
  }
  c.globalAlpha = T.night ? .55 : .95; blit2(c, L.cloud, camX + t * 60, .035, vw, hor - 118); c.globalAlpha = 1;
  if (S2.R2 && S2.R2.bow && !T.night) { c.save(); RAINBOW.forEach((col, i) => { c.strokeStyle = col; c.globalAlpha = .3; c.lineWidth = 7.5; c.beginPath(); c.arc(vw * .3 - (camX * .02) % 120, hor + 10, 230 - i * 7, Math.PI, TAU); c.stroke(); }); c.restore(); }
  drawFlock(c, { night: T.night, id: 'farm' }, vw, hor, t);
  blit2(c, L.alps, camX, .05, vw, hor - 12); blit2(c, L.wood, camX, .11, vw, hor - 6); blit2(c, L.fields, camX, .2, vw, hor - 1); blit2(c, L.farm, camX, .36, vw, hor + 1);
  if (GQ.q < 2) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = T.ray * (.8 + Math.sin(t * .5) * .2); c.drawImage(L.ray.v, sx - 118 * 2.3, sy - 40 * 2.3, 160 * 2.3, 220 * 2.3); c.restore(); }
  blit2(c, L.near, camX, .7, vw, gy - 44); blit2(c, L.ground, camX, 1, vw, gy);
}
function drawFront2(c, S2, camX, vw, vh, gy, t) {
  const T = S2.T, L = S2.L, sx = vw * .74, hor = gy - 56, sy = hor - Math.min(hor, 420) * (1 - T.sy) * .92;
  c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(sx, sy, 0, sx, sy, vh * .72), gc = rgb3(T.glow); g.addColorStop(0, css3(gc, T.night ? .10 : .10 * (.6 + T.ray))); g.addColorStop(1, css3(gc, 0)); c.fillStyle = g; c.fillRect(0, 0, vw, vh); c.restore();
  if (vh - gy > 70 && GQ.q < 2) blit2(c, L.front, camX, 1.55, vw, vh + 34);
  if (T.k === 'regen') { c.lineCap = 'round'; for (const [n, l, w, a, v] of [[46, 15, .8, .3, 620], [22, 26, 1.4, .42, 900]]) { c.strokeStyle = `rgba(232,242,250,${a})`; c.lineWidth = w; c.beginPath(); for (let i = 0; i < n; i++) { const y = (hash(i + n) * vh + t * v * (.85 + hash(i) * .3)) % (vh + 40) - 20, x = ((hash(i * 3 + n) * (vw + 80) - y * .16 - camX * .6) % (vw + 80) + vw + 80) % (vw + 80) - 20; c.moveTo(x, y); c.lineTo(x - l * .16, y + l); } c.stroke(); } for (let i = 0; i < 12; i++) { const u = (t * 2.2 + hash(i)) % 1, x = ((hash(i * 7 + Math.floor(t * 2.2 + hash(i))) * vw - camX) % vw + vw) % vw; c.strokeStyle = `rgba(240,248,255,${.6 * (1 - u)})`; c.lineWidth = .9; c.beginPath(); c.ellipse(x, gy - 34 + hash(i + 4) * 46, 2 + u * 6, .8 + u * 2, 0, 0, TAU); c.stroke(); } }
  c.drawImage(L.vig.v, 0, 0, vw, vh);
}
// Tiere am Streckenrand, im selben Licht wie alles andere
function drawCritters2(c, S2, k, w, camX, vw, y, t) {
  const L = critList(w), sp = 260, x0 = camX * .7, k0 = Math.floor((x0 - 100) / sp);
  for (let i = k0; i <= k0 + Math.ceil(vw / sp) + 2; i++) { if (hash(i * 5 + 17) > .42) continue; const x = i * sp + hash(i + 3) * 120 - x0; if (x < -40 || x > vw + 40) continue; litSprite(c, S2, k, x, y, [-22, -44, 46, 48], q => { q.scale(1.25, 1.25); drawCritter(q, L[Math.floor(hash(i + 91) * L.length)], 0, 0, t + i * 1.7, w, hash(i + 7) < .5 ? 1 : -1, i); }, { rim: .8, sh: .7 }); }
}

// ---------- Figuren im selben Licht: Schlagschatten, Abdunklung, Lichtkante ----------
// Qualitätsstufe: 0 = alles, 1 = Nebenfiguren gröber, 2 = zusätzlich ohne Vordergrund, Strahlen und deren Lichtkanten
const GQ = { q: 0, n: 0, sum: 0 };
function watchFps(ms) {
  if (ms > 120 || GQ.q > 1) return; GQ.n++; GQ.sum += ms;
  if (GQ.n >= 90) { if (GQ.sum / GQ.n > 23) GQ.q++; GQ.n = GQ.sum = 0; }
}
const SPR = { a: null, b: null, s: null };
function litSprite(c, S2, k, x, y, box, draw, o) {
  o = o || {}; k = Math.min(k, 3); if (GQ.q > 0 && !o.main) { k *= GQ.q > 1 ? .55 : .75; if (GQ.q > 1) o = Object.assign({}, o, { rim: 0 }); } const T = S2.T, [bx, by, bw, bh] = box, W = Math.ceil(bw * k), H = Math.ceil(bh * k);
  if (!SPR.a) { SPR.a = mkCv(1, 1); SPR.b = mkCv(1, 1); SPR.s = mkCv(1, 1); }
  for (const n of ['a', 'b']) if (SPR[n].width < W || SPR[n].height < H) { SPR[n].width = Math.max(W, SPR[n].width); SPR[n].height = Math.max(H, SPR[n].height); }
  const A = SPR.a.getContext('2d'), B = SPR.b.getContext('2d'), lift = o.lift || 0;
  A.setTransform(1, 0, 0, 1, 0, 0); A.globalCompositeOperation = 'source-over'; A.globalAlpha = 1; A.clearRect(0, 0, W, H); A.setTransform(k, 0, 0, k, -bx * k, -by * k); const gq = GLOWQ; GLOWQ = []; draw(A); const GL = GLOWQ; GLOWQ = gq;
  A.setTransform(1, 0, 0, 1, 0, 0); A.globalAlpha = 1;
  // Schlagschatten: Umriss klein kopieren (macht ihn weich), auf den Boden legen
  if (o.shadow !== false) {
    const sw = Math.max(1, Math.round(W * .22)), sh = Math.max(1, Math.round(H * .22)), Sv = SPR.s; Sv.width = sw + 2; Sv.height = sh + 2; const q = Sv.getContext('2d'); q.drawImage(SPR.a, 0, 0, W, H, 1, 1, sw, sh); q.globalCompositeOperation = 'source-in'; q.fillStyle = T.night ? '#050a26' : T.shade; q.fillRect(0, 0, sw + 2, sh + 2);
    const sk = T.k === 'mittag' ? .35 : .62, fl = T.k === 'mittag' ? .2 : .3; c.save(); c.translate(x - sk * lift, y + fl * lift); c.transform(1, 0, sk, -fl, 0, 0); c.globalAlpha = T.sha * 1.35 * (o.alpha == null ? 1 : o.alpha) * (1 - Math.min(.5, lift / 260)); c.drawImage(Sv, bx, by, bw, bh); c.restore();
  }
  A.globalCompositeOperation = 'source-atop'; const g = A.createLinearGradient(W * .2, H, W * .6, H * .1), sc = rgb3(T.shade); const sm = o.sh == null ? 1 : o.sh; g.addColorStop(0, css3(sc, Math.min(.72, T.sh * 1.7 * sm))); g.addColorStop(1, css3(sc, T.sh * .75 * sm)); A.fillStyle = g; A.fillRect(0, 0, W, H);
  if (o.rim !== 0) {
    const e = (o.rim || 1.5) * k; B.setTransform(1, 0, 0, 1, 0, 0); B.globalCompositeOperation = 'source-over'; B.clearRect(0, 0, W, H); B.drawImage(SPR.a, 0, 0, W, H, 0, 0, W, H); B.globalCompositeOperation = 'source-in'; B.fillStyle = T.rim; B.fillRect(0, 0, W, H); B.globalCompositeOperation = 'destination-out'; B.drawImage(SPR.a, 0, 0, W, H, -e * .8, e, W, H);
    A.globalAlpha = o.rimA || (T.k === 'mittag' ? .5 : .8); A.drawImage(SPR.b, 0, 0, W, H, 0, 0, W, H); A.globalAlpha = 1;
  }
  A.globalCompositeOperation = 'source-over'; if (GL.length) glowFlush(A, GL);
  A.setTransform(1, 0, 0, 1, 0, 0); c.save(); if (o.alpha != null) c.globalAlpha = o.alpha; c.drawImage(SPR.a, 0, 0, W, H, x + bx, y + by - lift, W / k, H / k); c.restore();
}
