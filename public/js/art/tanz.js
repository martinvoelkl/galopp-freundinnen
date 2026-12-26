'use strict';
// ===================== Dressurfiguren: Das Pferd richtet sich auf und tanzt auf zwei Beinen =====================
// Alle Maße in Pferde-Einheiten, Boden bei y = 0. Winkel wie in gait.js: 0 zeigt nach unten, PI/2 nach vorn, PI nach oben.
// Eine Haltung: Hüfte (hx, hy), Rumpfwinkel A, Hals nk, Kopf head (zur Welt), Hinterhufe hf/hn {x, y, b Röhrbein, d Fessel},
// Vorderbeine ff/fn [Oberarm, Unterarm, Röhrbein, Fessel], dx Weg zur Seite, sx Drehung (1 = nach rechts, -1 = nach links)
const DRESSUR = [
  { id: 'trab', n: 'Verstärkter Trab', wer: 'den verstärkten Trab' }, { id: 'schenkel', n: 'Schenkelweichen', wer: 'das Schenkelweichen' }, { id: 'pirouette', n: 'Pirouette', wer: 'die Pirouette' },
  { id: 'piaffe', n: 'Piaffe', wer: 'die Piaffe' }, { id: 'jury', n: 'Lächeln für die Jury', wer: 'das Lächeln für die Jury' }
];
const TZ = { D: 3, up: .5, k: .74 }; // Dauer einer Figur, Aufrichten, Größe im Verhältnis zum Stehen
const sm1 = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, wob = (q, n) => Math.sin(q * TAU * n);
const TZ0 = { hx: -34, hy: -57, A: 0, nk: 0, head: .95, hf: { x: -39, y: 0, b: 0, d: .5 }, hn: { x: -33, y: 0, b: 0, d: .5 }, ff: [.02, .02, .02, .5], fn: [0, .02, 0, .5], tail: 0, dx: 0 };
const TZU = { hx: -8, hy: -58, A: -1.2, nk: .74, head: .1, hf: { x: -16, y: 0, b: -.05, d: .55 }, hn: { x: -1, y: 0, b: 0, d: .55 }, ff: [1, 1.85, .7, .2], fn: [.7, 1.7, .4, .1], tail: 0, dx: 0 };
// Wendung ohne Sprung: dreht sich an der Stelle at kurz über die schmale Seite
const kehrt = (q, at) => { const u = clamp((q - at) / .07 + .5, 0, 1); return Math.cos(u * Math.PI); };
const FIGUR = {
  trab(q) { // riesige, stolze Schritte von einer Seite zur anderen
    const f = q * TAU * 4, s = Math.sin(f), c = Math.cos(f), way = q < .25 ? q * 4 : q < .75 ? 1 - (q - .25) * 4 : (q - 1) * 4, leg = (v, l) => ({ x: -5 + 27 * v, y: -21 * Math.max(0, l), b: .62 * v - .5 * Math.max(0, l), d: .55 + .5 * v }), arm = v => { const r = sm1((v + 1) / 2); return [lerp(.15, 1.75, r), lerp(1.35, 1.85, r), lerp(.1, 1.75, r), lerp(-.5, 1.5, r)]; };
    return { hx: -8, hy: -57 - 6 * c * c, A: -1.1 + .05 * s, nk: .72, head: .02 + .06 * c, hn: leg(s, c), hf: leg(-s, -c), fn: arm(-s), ff: arm(s), tail: .7 + .3 * c, dx: 40 * way, sx: q < .5 ? kehrt(q, .25) : -kehrt(q, .75), face: 'happy', mouth: 'open' };
  },
  schenkel(q) { // seitwärts mit gekreuzten Beinen, Huf in die Hüfte, Nase hoch
    const f = q * TAU * 4, s = Math.sin(f), c = Math.cos(f), hx = -6 + 3 * s;
    return { hx, hy: -58.5 - 1.5 * c * c, A: -1.3 + .1 * s, nk: .86 - .06 * s, head: -.16 + .07 * c, hn: { x: hx + 2 + 21 * s, y: -12 * Math.max(0, c), b: .5 * s, d: .55 + .2 * s }, hf: { x: hx + 2 - 21 * s, y: -12 * Math.max(0, -c), b: -.5 * s, d: .55 - .2 * s }, fn: [-.62, 1.0, 1.1, .5], ff: [1.55 + .1 * c, 1.8 + .12 * s, 1.35 + .2 * s, .5], tail: 1.7 + .5 * s, dx: -36 * wob(q, 1), sx: 1, face: 'happy', mouth: '' };
  },
  pirouette(q) { // auf einem Huf im Kreis
    const a = sm1(q) * TAU * 4, c = Math.cos(a), hop = Math.abs(Math.sin(a / 2)); return { hx: -7, hy: -62 - 2 * hop, A: -1.36, nk: .92, head: -.22, hn: { x: -5, y: -2 * hop, b: 0, d: .35 }, hf: { x: 7, y: -31, b: -.85, d: -.7 }, fn: [2.55, 3.05, 2.75, 2.2], ff: [1.35, 2.35, 1.75, 1.2], tail: 1.9, dx: 0, sx: Math.abs(c) < .2 ? (c < 0 ? -.2 : .2) : c, face: 'joy', mouth: '' };
  },
  piaffe(q) { // Trab auf der Stelle, Knie hoch
    const f = q * TAU * 7, s = Math.sin(f), leg = v => { const l = Math.max(0, v); return { x: 0 + 9 * l, y: -29 * l, b: -.55 * l, d: .55 - 1.1 * l }; }, arm = v => { const l = sm1((v + 1) / 2); return [lerp(.75, 1.35, l), lerp(1.3, 2.45, l), lerp(.2, 1.1, l), lerp(-.4, .3, l)]; }, n = leg(s), h = leg(-s); h.x -= 11;
    return { hx: -8, hy: -56 - 4.5 * s * s, A: -1.2 + .035 * Math.cos(f), nk: .8 + .05 * Math.cos(2 * f), head: .16, hn: n, hf: h, fn: arm(-s), ff: arm(s), tail: 1.1 + .6 * Math.cos(f), dx: 0, sx: 1, face: 'determined', mouth: '' };
  },
  jury(q) { // Beine überkreuz, winken und strahlen
    const w = Math.sin(q * TAU * 5), i = sm1(q / .14); return { hx: -5 + 1.4 * wob(q, 2), hy: -59, A: -1.34 + .03 * wob(q, 2), nk: .86, head: lerp(.1, .02, i) + .05 * wob(q, 2), hn: { x: lerp(-1, -13, i), y: -5 * Math.sin(Math.PI * i), b: -.18, d: .5 }, hf: { x: lerp(-16, 7, i), y: 0, b: .2, d: .6 }, fn: [-.62, 1.0, 1.1, .5], ff: [1.4, 1.85 + .25 * w, 2.45 + .6 * w, 2.1 + .6 * w], tail: 1.5 + .9 * Math.sin(q * TAU * 6), dx: -14 * i, sx: 1, face: q > .1 ? 'surprised' : 'happy', mouth: q > .14 ? 'grin' : '' };
  }
};
const TZS = { hx: -10, hy: -20, A: -1.28, nk: .7, head: .3, hf: { x: 34, y: -9, b: 1.35, d: 1.9 }, hn: { x: 29, y: -7, b: 1.3, d: 1.8 }, ff: [.95, 1.5, .5, 0], fn: [-.35, -.1, .1, .8], tail: 3.3, dx: 0 }; // auf dem Hintern gelandet
function lerpT(a, b, u) { const R = {}; for (const k in a) { const x = a[k], y = b[k]; R[k] = y == null || x == null ? y == null ? x : y : Array.isArray(x) ? x.map((v, i) => lerp(v, y[i], u)) : typeof x === 'object' ? lerpT(x, y, u) : typeof x === 'number' ? lerp(x, y, u) : y; } for (const k in b) if (!(k in R)) R[k] = b[k]; return R; }
const tanzLen = seq => TZ.up * 2 + seq.length * TZ.D;
// Haltung zur Zeit t in einer Folge von Figuren. fail: Beim ersten Üben landet das Pferd auf dem Hintern.
function tanzAt(seq, t, fail) {
  const N = seq.length, end = tanzLen(seq), e = sm1(Math.min(t, end - t) / TZ.up), u = clamp((t - TZ.up) / TZ.D, 0, N - 1e-4), i = Math.floor(u), q = u - i, id = seq[i]; let P = Object.assign({}, TZU, FIGUR[id](q));
  if (i > 0 && q < .1) { const v = Object.assign({}, TZU, FIGUR[seq[i - 1]](1)), sx = P.sx; P = lerpT(v, P, sm1(q / .1)); P.sx = sx; }
  let sit = 0; if (fail) { const F = Object.assign({}, TZU, FIGUR[id](Math.min(q, .42) * (id === 'trab' ? .5 : 1))); sit = sm1((q - .36) / .1); const b = q > .46 ? Math.abs(Math.sin((q - .46) * 22)) * Math.exp(-(q - .46) * 14) * 9 : 0; P = lerpT(F, Object.assign({}, TZS, { hy: TZS.hy - b, dx: F.dx, sx: Math.sign(F.sx) || 1, face: 'surprised', mouth: 'open' }), sit); P.sx = sit > 0 ? Math.sign(F.sx) || 1 : F.sx; }
  const R = lerpT(TZ0, P, e); R.sx = P.sx; R.face = e > .5 ? P.face : 'happy'; R.mouth = e > .8 ? P.mouth : ''; if (e > 0 && e < 1) R.hy -= Math.sin(e * Math.PI) * 7 * (sit > .5 ? 0 : 1);
  return Object.assign(R, { id, q, e, i, sit, k: lerp(1, TZ.k, e) });
}
// Gelenkpunkte in Körper-Koordinaten, passend zu drawLeg
function tanzLegs(z) {
  const cs = Math.cos(z.A), sn = Math.sin(z.A), B = (x, y) => { const X = x - z.hx, Y = y - z.hy; return [X * cs + Y * sn - 34, -X * sn + Y * cs - 58]; }, W = (x, y) => { const X = x + 34, Y = y + 58; return [z.hx + X * cs - Y * sn, z.hy + X * sn + Y * cs]; }, R = {};
  const fin = (P, hip, d, rot) => { const p = []; P.forEach(q => p.push(...B(...q))); const h = B(...hip), dx = p[0] - h[0], dy = p[1] - h[1], l = Math.hypot(dx, dy) || 1; return { p, hip: h, a3: d, rot: rot - z.A, g: [h[0], h[1], h[0] + dx / l * 26, h[1] + dy / l * 26] }; };
  for (const k of ['hf', 'hn']) {
    const f = z[k], g = RIG.h, o = W(-34 + (k === 'hn' ? 1.5 : -1.5), -58); let y3 = f.y - 4.3, x3 = f.x, x2 = x3 - Math.sin(f.d) * g.d, y2 = y3 - Math.cos(f.d) * g.d, x1 = x2 - Math.sin(f.b) * g.c, y1 = y2 - Math.cos(f.b) * g.c, vx = x1 - o[0], vy = y1 - o[1], r = Math.hypot(vx, vy); const mx = (g.a + g.b) * .992;
    if (r > mx) { const m = mx / r, ex = vx * (m - 1), ey = vy * (m - 1); vx *= m; vy *= m; r = mx; x1 += ex; y1 += ey; x2 += ex; y2 += ey; x3 += ex; y3 += ey; }
    const e = (g.a * g.a - g.b * g.b + r * r) / (2 * r), h = Math.sqrt(Math.max(0, g.a * g.a - e * e)), dx = vx / r, dy = vy / r; R[k] = fin([[o[0] + dx * e + dy * h, o[1] + dy * e - dx * h], [x1, y1], [x2, y2], [x3, y3]], o, f.d, (.75 - f.d) * clamp(-(y3 + 4.3) / 5, 0, 1));
  }
  for (const k of ['ff', 'fn']) { const g = RIG.f, o = W(20 + (k === 'fn' ? 2 : -2), -58), L = [g.a, g.b, g.c, g.d], P = []; let [x, y] = o; z[k].forEach((a, i) => { x += Math.sin(a) * L[i]; y += Math.cos(a) * L[i]; P.push([x, y]); }); R[k] = fin(P, o, z[k][3], (.75 - z[k][3]) * clamp(-(y + 4.3) / 5, 0, 1)); }
  return R;
}
// Punkt am Kopf (in Kopf-Koordinaten) → Lage neben dem Pferd
function kopfAt(z, lx, ly) { const r = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)], n = r(24, -35, z.nk), h = r(lx * 1.1, ly * 1.1, z.head), b = r(50 + n[0], n[1], z.A); return [z.dx + (z.hx + b[0] + h[0]) * z.sx, z.hy + b[1] + h[1]]; }
// Breites Lachen mit allen Zähnen, in Kopf-Koordinaten
function grinsen(c, coat) {
  c.save(); c.beginPath(); c.moveTo(13.6, 5.2); c.quadraticCurveTo(23, 8.6, 33.4, 3.4); c.quadraticCurveTo(33.6, 11.2, 26.4, 13); c.quadraticCurveTo(17.4, 14.2, 13.6, 5.2); c.closePath(); c.fillStyle = '#fffaf0'; c.fill(); c.clip(); c.strokeStyle = 'rgba(120,70,60,.55)'; c.lineWidth = .7; for (let i = 0; i < 6; i++) seg(c, 16.4 + i * 3, 3, 15.8 + i * 3, 15); c.lineWidth = .9; c.beginPath(); c.moveTo(12, 7.4); c.quadraticCurveTo(24, 12.4, 34, 7); c.stroke(); c.restore();
  c.strokeStyle = shade(coat, -.55); c.lineWidth = 1.2; c.lineJoin = 'round'; c.beginPath(); c.moveTo(13.6, 5.2); c.quadraticCurveTo(23, 8.6, 33.4, 3.4); c.quadraticCurveTo(33.6, 11.2, 26.4, 13); c.quadraticCurveTo(17.4, 14.2, 13.6, 5.2); c.closePath(); c.stroke(); c.beginPath(); c.arc(12.6, 4.6, 2, .6, 2.6); c.stroke();
}
// Was rund um das Pferd passiert. back: hinter dem Pferd. Gezeichnet in Pferde-Einheiten, Ursprung unter dem Pferd.
function tanzFx(c, z, t, back, noten) {
  if (z.e < .6) return; const { id, q } = z, al = clamp((z.e - .6) / .3, 0, 1), ga = c.globalAlpha; c.globalAlpha = ga * al; c.lineCap = 'round';
  if (z.sit > .8) { if (!back) for (let i = 0; i < 5; i++) { const a = t * 3.4 + i * TAU / 5; c.fillStyle = i % 2 ? '#ffd23f' : '#fff4b0'; const [kx, ky] = kopfAt(z, 2, 0); starPath(c, kx + Math.cos(a) * 25, ky - 19 + Math.sin(a) * 6, 5); } c.globalAlpha = ga; return; }
  if (z.sit) { c.globalAlpha = ga; return; }
  if (id === 'trab' && back) { const d = z.sx > 0 ? -1 : 1; for (let i = 0; i < 5; i++) { const y = -28 - i * 21, l = 12 + hash(i + Math.floor(t * 9)) * 22; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.2; seg(c, z.dx + d * 38, y, z.dx + d * (38 + l), y); } }
  if (id === 'schenkel' && back) { const v = Math.cos(q * TAU); if (Math.abs(v) > .25) for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; const x = z.dx + Math.sign(v) * (34 + i * 8); c.beginPath(); c.arc(x, -58, 24, v > 0 ? -.6 : Math.PI - .6, v > 0 ? .6 : Math.PI + .6); c.stroke(); } }
  if (id === 'pirouette') { const on = Math.sin(clamp(q, 0, 1) * Math.PI); for (let i = 0; i < 4; i++) { const a = t * 11 + i * 1.7, y = -18 - i * 33, r = 34 + i * 3; c.strokeStyle = `rgba(255,255,255,${.85 * on})`; c.lineWidth = 2.6; c.beginPath(); c.ellipse(-2, y, r, r * .2, 0, back ? Math.PI + (a % 1) * .8 : (a % 1) * .8, (back ? TAU : Math.PI) - .5 + (a % 1) * .3); c.stroke(); } }
  if (id === 'piaffe') { if (back) for (let i = 0; i < 6; i++) { const u = (t * 1.7 + i / 6) % 1, d = i % 2 ? 1 : -1; c.fillStyle = `rgba(222,188,140,${.75 * (1 - u)})`; circ(c, d * (10 + u * 34), -3 - u * 14 * hash(i + 2), 3 + u * 6); } else for (let i = 0; i < 4; i++) { const u = (t * 1.3 + i / 4) % 1, d = i % 2 ? 1 : -1; c.fillStyle = `rgba(130,205,245,${1 - u * u})`; c.save(); const [kx, ky] = kopfAt(z, 8, -2); c.translate(kx + d * (24 + u * 20) - (d < 0 ? 8 : -14), ky - 6 - Math.sin(u * Math.PI) * 14 + u * 12); c.rotate(d * .7); c.beginPath(); c.moveTo(0, -6); c.quadraticCurveTo(4, 0, 0, 3); c.quadraticCurveTo(-4, 0, 0, -6); c.fill(); c.restore(); } }
  if (id === 'jury') { if (!back) { const u = (q - .15) / .16; if (u > 0 && u < 1) { const [x, y] = kopfAt(z, 27, 7), r = Math.sin(u * Math.PI) * 12; c.fillStyle = '#ffffff'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + u, l = i % 2 ? r * .2 : r; c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } c.closePath(); c.fill(); } jury3(c, q, noten || ['10', '10', '10'], t); } }
  c.globalAlpha = ga;
}
// Die Jury: drei Mäuse mit Punktetafeln
function jury3(c, q, noten, t) {
  noten.forEach((n, i) => { const u = sm1((q - .34 - i * .09) / .12), v = 1 - sm1((q - .94) / .06), y = 34 * (1 - Math.min(u, v)); if (u <= 0 || v <= 0) return; const x = 56 + i * 27, col = ['#b9b2c8', '#d8b48a', '#e9e2ea'][i], b = Math.sin(t * 5 + i * 2) * 1.2;
    c.save(); c.beginPath(); c.rect(x - 24, -90, 48, 99); c.clip(); c.translate(x, 6 + y);
    c.strokeStyle = '#a8703e'; c.lineWidth = 2.4; seg(c, 6, -12, 7, -46 + b); c.fillStyle = '#ffffff'; rrect(c, -7, -68 + b, 28, 24, 6); c.fill(); c.strokeStyle = '#e8457a'; c.lineWidth = 2.2; rrect(c, -7, -68 + b, 28, 24, 6); c.stroke(); c.fillStyle = '#3b1f4a'; c.font = `800 ${String(n).length > 2 ? 14 : 17}px "Baloo 2",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 7, -55 + b);
    for (const s of [-1, 1]) { c.fillStyle = shade(col, -.12); circ(c, s * 8, -27, 6.6); c.fillStyle = '#ffb4cc'; circ(c, s * 8, -27, 4); } c.fillStyle = col; ell(c, 0, -5, 10, 13); c.fillStyle = shade(col, .1); ell(c, 0, -18, 10.4, 9.4); c.fillStyle = shade(col, .3); ell(c, 0, -14.4, 5.4, 4); c.fillStyle = '#2a1a24'; for (const s of [-1, 1]) circ(c, s * 3.9, -19.6, 1.7); c.fillStyle = '#ffffff'; for (const s of [-1, 1]) circ(c, s * 3.9 + .6, -20.3, .6); c.fillStyle = '#ff7a9a'; ell(c, 0, -16, 1.7, 1.2); c.strokeStyle = '#5a3a48'; c.lineWidth = .9; c.beginPath(); c.arc(0, -14.6, 2.4, .3, Math.PI - .3); c.stroke(); c.fillStyle = col; circ(c, 6.4, -11, 3); c.fillStyle = '#e8457a'; c.beginPath(); c.moveTo(0, -8.4); c.lineTo(-5, -11.4); c.lineTo(-5, -5.6); c.closePath(); c.fill(); c.beginPath(); c.moveTo(0, -8.4); c.lineTo(5, -11.4); c.lineTo(5, -5.6); c.closePath(); c.fill(); c.restore(); });
}
// Ein tanzendes Pferd samt Drumherum. o: Angaben für drawHorse, x/y: Boden, s: Größe wie beim Stehen
function drawTanz(c, z, x, y, s, o, t, noten) {
  const k = s * z.k; c.save(); c.translate(x, y); c.scale(k, k);
  c.fillStyle = 'rgba(46,24,20,.3)'; ell(c, z.dx + lerp(-4, 0, z.e), 1, lerp(44, z.sit > .5 ? 40 : 27, z.e), 5); tanzFx(c, z, t, true, noten);
  // Aufgerichtet steht das Pferd über seinen Hinterhufen: Die Drehung geht um diese Mitte.
  c.save(); c.translate(z.dx, 0); c.scale(z.sx, 1); drawHorse(c, Object.assign({}, o, { x: 0, y: 0, s: 1 / (o.h.size || 1), mode: 'stand', hq: 1, noShadow: 1, gait: 0, tanz: z, t, pose: { mouth: z.mouth }, face: z.face, rider: null, emote: null })); c.restore();
  tanzFx(c, z, t, false, noten); c.restore();
}

// Schöner Moment jeder Figur, für Fotos
const TZF = { trab: .07, schenkel: .045, pirouette: .33, piaffe: .16, jury: .72 };
function tanzFoto(id) { return Object.assign(tanzAt([id], TZ.up + TZF[id] * TZ.D), { dx: 0 }); }
// Kleine Vorführung in einem Fenster: läuft, solange die Zeichenfläche zu sehen ist
function tanzShow(cv, seq, o, s) {
  const c = cv.getContext('2d'), W = cv.clientWidth || 260, H = cv.clientHeight || 160, K = Math.min(2, window.devicePixelRatio || 1), ruhig = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches; cv.width = W * K; cv.height = H * K; let t0 = 0;
  const step = n => { if (!cv.isConnected) return; if (!t0) t0 = n; const t = (n - t0) / 1000 % (tanzLen(seq) + .8); c.setTransform(K, 0, 0, K, 0, 0); c.clearRect(0, 0, W, H); drawTanz(c, ruhig ? tanzFoto(seq[0]) : tanzAt(seq, Math.min(t, tanzLen(seq))), W * (seq.includes('jury') ? .4 : .5), H - 10, s || H / 138, o, t + 1); if (!ruhig) requestAnimationFrame(step); }; requestAnimationFrame(step);
}
