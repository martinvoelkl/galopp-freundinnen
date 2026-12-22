'use strict';
// ===================== Gangarten: Beine, Rumpf und Hals in Bewegung =====================
// Ein Schrittzyklus hat 12 Bilder. Jedes Bein hat eine Stützphase (Huf steht fest am Boden, 0..1) und eine Schwebephase (1..2).
// In der Stützphase wandert der Huf genau so schnell nach hinten, wie der Boden vorbeizieht: Er rutscht nicht.
// Schlüsselbilder: [Phase, Sprung- bzw. Vorderfußwurzelgelenk ab Hüfte/Schulter (x, y), Winkel Röhrbein, Winkel Fessel], Winkel von unten nach vorn.
const RIG = { h: { x: -34, y: -58, a: 19, b: 20, c: 16.5, d: 6 }, f: { x: 20, y: -58, a: 18, b: 21, c: 15.5, d: 6 } }, RU = 1.7;
const GK = {
  walk: {
    h: { on: 20, st: [[0, .5, .8], [.33, .25, .8], [.66, 0, .6], [1, -.35, -.05]], sw: [[1.12, -9.5, 14, -.35, -1], [1.3, -7.5, 13, .05, -.7], [1.5, -2.5, 14, .5, .1], [1.7, 2.5, 16, .72, .7], [1.87, 5, 18, .62, .9]] },
    f: { on: 21, st: [[0, .32, .75], [.33, .08, .75], [.66, -.18, .6], [1, -.6, .1]], sw: [[1.15, -5, 19, -1, -1.15], [1.33, .5, 17, -1.05, -1.1], [1.52, 6, 15.5, -.55, -.5], [1.72, 9, 16, .1, .2], [1.88, 8.5, 18.3, .38, .7]] }
  },
  trot: {
    h: { on: 24, st: [[0, .55, .8], [.33, .3, .8], [.66, 0, .5], [1, -.4, -.1]], sw: [[1.12, -12.5, 12, -.45, -1.1], [1.28, -11, 9.5, -.1, -1], [1.46, -6, 10, .35, -.2], [1.65, 0, 12.5, .8, .55], [1.85, 5, 16.5, .75, .9]] },
    f: { on: 25, st: [[0, .4, .75], [.33, .1, .75], [.66, -.25, .5], [1, -.7, 0]], sw: [[1.12, -6, 19, -1.1, -1.2], [1.28, 0, 15.5, -1.2, -1.25], [1.46, 6.5, 12, -.8, -.7], [1.65, 11.5, 11, -.1, 0], [1.85, 11, 15.5, .42, .8]] }
  },
  gallop: {
    h: { on: 26, st: [[0, .6, .8], [.33, .42, .8], [.66, .08, .5], [1, -.34, -.05]], sw: [[1.1, -14, 11, -.5, -.95], [1.2, -14.8, 8.4, -.48, -1.2], [1.32, -14, 8, -.2, -1.05], [1.43, -12, 8.7, .06, -.8], [1.54, -8.5, 10, .25, -.25], [1.66, -4, 12, .52, .2], [1.78, 1, 14.5, .85, .7], [1.9, 4.5, 17, .84, .9]] },
    f: { on: 28, st: [[0, .55, .75], [.33, .13, .72], [.66, -.4, .5], [1, -.84, -.25]], sw: [[1.08, -9, 20.4, -1, -1], [1.19, -3.8, 18.5, -1.17, -1.28], [1.3, .5, 16.5, -1.25, -1.15], [1.42, 5.2, 14, -1, -.85], [1.53, 10, 11.6, -.5, -.35], [1.65, 13.3, 9.9, 0, 0], [1.77, 13.8, 11, .42, .6], [1.88, 11.6, 14.8, .66, .92]] }
  }
};
// t: Schlüsselbilder, land: Bild, in dem hinten fern / hinten nah / vorne fern / vorne nah aufsetzen, D: Dauer der Stützphase, sw: Weg des Hufs dabei
// bob: Auf und Ab, pit: Wippen, nk: Halsstrecken, len: Strecken des Rumpfs, ext: Reichweite der Beine, low: Rumpf tiefer
const GAITS = [
  { t: 'walk', land: [6, 12, 9, 15], D: 7.4, sw: 40, bob: .7, two: 1, pit: .008, nk: .028, len: .004, ext: 1, low: .6 },
  { t: 'trot', land: [6, 12, 12, 18], D: 5.1, sw: 47, bob: 2, two: 1, pit: .006, nk: .02, len: .005, ext: 1, low: 1.2 },
  { t: 'gallop', land: [8, 10.1, 11.1, 13.8], D: 4.1, sw: 51, bob: 2.2, two: 0, pit: .05, nk: .055, len: .018, ext: .95, low: 1.6 },
  { t: 'gallop', land: [8, 9.6, 11.6, 13.6], D: 3.7, sw: 52, bob: 2.8, two: 0, pit: .055, nk: .07, len: .026, ext: 1, low: 1.8 },
  { t: 'gallop', land: [8, 9.3, 11.8, 13.4], D: 3.35, sw: 54, bob: 3.2, two: 0, pit: .058, nk: .085, len: .034, ext: 1.06, low: 2.2 }
];
function gaitMix(g) { g = clamp(g == null ? 2 : g, 0, 4); const i = Math.min(3, Math.floor(g)), u = clamp((g - i - .3) / .4, 0, 1); return [GAITS[i], GAITS[i + 1], u * u * (3 - 2 * u)]; }
// So weit läuft die Schrittphase weiter, wenn das Pferd dx zurücklegt
function stepPh(dx, gait, size) { const [A, B, u] = gaitMix(gait); return dx * TAU / (lerp(A.sw / A.D, B.sw / B.D, u) * 12 * (size || 1)); }
const LAND_PH = 11.5 / 12 * TAU; // nach dem Sprung landen zuerst die Vorderbeine
// Tempo (Pixel pro Sekunde) → Gangart 0..4, passend zu den Tempo-Stufen
function gaitOf(v) { let g = 0; while (g < 4 && v > TIERS[g + 1].v) g++; return g >= 4 ? 4 : clamp(g + (v - TIERS[g].v) / (TIERS[g + 1].v - TIERS[g].v), 0, 4); }
const raceGait = v => v > 135 ? Math.max(2, gaitOf(v)) : gaitOf(v); // im Rennen galoppieren die anderen, auch wenn sie langsamer sind
// führt die Gangart eines Pferds nach: rastet auf ganzen Gangarten ein, damit niemand dauerhaft zwischen Trab und Galopp hängt
function gaitStep(o, target, dt) { if (o.gk == null || Math.abs(target - o.gk) > .62) o.gk = Math.round(target); if (o.gait == null) o.gait = o.gk; o.gait += (o.gk - o.gait) * Math.min(1, dt * 6); return o.gait; }
// weiche Kurve durch ungleich verteilte Stützpunkte K = [[Zeit, Werte…]…]
function keyAt(K, x, i0) {
  let i = 1; while (i < K.length - 3 && x > K[i + 1][0]) i++;
  const a = K[i - 1], b = K[i], c = K[i + 1], d = K[i + 2], h = c[0] - b[0], u = clamp((x - b[0]) / h, 0, 1), u2 = u * u, u3 = u2 * u, R = [];
  for (let j = i0; j < b.length; j++) { const m0 = (c[j] - a[j]) / (c[0] - a[0]) * h, m1 = (d[j] - b[j]) / (d[0] - b[0]) * h; R.push((2 * u3 - 3 * u2 + 1) * b[j] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * c[j] + (u3 - u2) * m1); }
  return R;
}
// Rumpf in dieser Phase: Höhe, Neigung, Hals, Streckung
function bodyMove(gait, ph, jb) {
  const [A, B, u] = gaitMix(gait), n = ph / TAU * 12, c = (x, k) => Math.cos((n - x) * TAU / 12 * (k || 1)), f = 1 - (jb || 0);
  const one = G => G.two ? { bob: -G.bob * c(G.D / 2, 2) - G.low, pit: G.pit * c(3, 2), nk: G.nk * c(G.D / 2 + .6, 2), len: G.len * c(1, 2), tail: c(1, 2) * .3 } : { bob: G.bob * c(4.4) - G.low, pit: G.pit * c(2.6), nk: G.nk * c(.8) + G.nk * .25, len: G.len * c(.4), tail: c(9.5) };
  const a = one(A), b = one(B), R = {}; for (const k in a) R[k] = lerp(a[k], b[k], u) * f;
  // Reiterin: im Trab leichttraben, im Galopp mit wachsendem Tempo weiter nach vorn und im Gleichgewicht bleiben
  const g = clamp(gait == null ? 2 : gait, 0, 4), i = Math.min(3, Math.floor(g)), post = Math.max(0, 1 - Math.abs(g - 1));
  R.lean = lerp(lerp([.1, .2, .34, .42, .52][i], [.1, .2, .34, .42, .52][i + 1], g - i), .6, jb || 0) - R.pit * .8; R.seat = (-post * 3 * Math.max(0, c(1.5)) + R.bob * .3) * f; R.hx = lerp(17, 25, Math.min(1, g / 2 + (jb || 0))); R.hy = lerp(-73.5, -75, Math.min(1, g / 2));
  return R;
}
// Punkte eines Beins: [Hüfte, Knie/Ellbogen, Sprunggelenk, Fessel, Huf] in Körper-Koordinaten. M: Bodenpunkt (x) → Körper-Koordinaten
function legPts(G, kind, k, n, M) {
  const T = GK[G.t][kind], g = RIG[kind], D = G.D, ta = (((n - G.land[k]) % 12) + 12) % 12, q2t = q => q <= 1 ? q * D : D + (q - 1) * (12 - D);
  // Winkel: rundum
  const AK = []; { const l = T.st.map(s => [q2t(s[0]), s[1], s[2]]).concat(T.sw.map(s => [q2t(s[0]), s[3], s[4]])), z = l[l.length - 1]; AK.push([z[0] - 12, z[1], z[2]], ...l, [12, l[0][1], l[0][2]], [12 + l[1][0], l[1][1], l[1][2]]); }
  const at = x => keyAt(AK, x, 1);
  // Gelenk in der Stützphase: vom festen Huf aus zurückgerechnet
  const hold = x => { const [b, d] = at(((x % 12) + 12) % 12), v = x >= 12 ? x - 12 : x, p = M(T.on * lerp(1, G.ext, .5) + g.x - G.sw * v / D); return [p[0] - Math.sin(d) * g.d - Math.sin(b) * g.c - g.x, p[1] - 4.3 - Math.cos(d) * g.d - Math.cos(b) * g.c - g.y]; };
  const [b, d] = at(ta); let hv;
  if (ta <= D) hv = hold(ta);
  else { const K = [[D * .6, ...hold(D * .6)], [D, ...hold(D)], ...T.sw.map(s => [q2t(s[0]), s[1] * RU * G.ext, s[2] * RU]), [12, ...hold(12)], [12 + D * .4, ...hold(12 + D * .4)]]; hv = keyAt(K, ta, 1); }
  return { v: hv, b, d, flat: ta <= D * .82 ? 1 : ta < D ? 1 - (ta - D * .82) / (D * .18) : ta > 11 ? ta - 11 : 0 };
}
const JUMPL = { // Sprung: Absprung, Schwebe, Landung – gleiche Größen wie oben
  up: { hf: [-11, 17, -.55, -.5], hn: [-13, 16, -.7, -.7], ff: [10.5, 12.5, -.85, -1], fn: [13.5, 10.5, -.6, -.75] },
  mid: { hf: [-9, 11, -.55, -1], hn: [-11, 10.5, -.75, -1.1], ff: [11, 11.5, -1, -1.15], fn: [13.8, 10, -.7, -.9] },
  down: { hf: [-6, 9.5, -.2, -.7], hn: [-9, 9.5, -.45, -.9], ff: [8.5, 16.2, .3, .6], fn: [11, 14.8, .45, .8] }
};
function legPoseRun(o, ph, M) {
  const [A, B, u] = gaitMix(o.gait), n = ph / TAU * 12, jb = o.jb || 0, R = {};
  ['hf', 'hn', 'ff', 'fn'].forEach((k, i) => {
    const kind = k[0], g = RIG[kind], a = legPts(A, kind, i, n, M), b = u > 0 ? legPts(B, kind, i, n, M) : a;
    let v = [lerp(a.v[0], b.v[0], u), lerp(a.v[1], b.v[1], u), lerp(a.b, b.b, u), lerp(a.d, b.d, u)], flat = lerp(a.flat, b.flat, u) * (1 - jb);
    if (u > 0 && u < 1) { const hx = g.x + v[0] + Math.sin(v[2]) * g.c + Math.sin(v[3]) * g.d, over = g.y + v[1] + Math.cos(v[2]) * g.c + Math.cos(v[3]) * g.d + 4.3 - M(hx)[1]; if (over > 0) v[1] -= over; } // beim Wechsel der Gangart nicht in den Boden treten
    if (jb > 0) { const w = clamp(o.jv || 0, -1, 1), m = JUMPL.mid[k], e = w >= 0 ? JUMPL.up[k] : JUMPL.down[k], J = m.map((x, j) => lerp(x, e[j], Math.abs(w)) * (j < 2 ? RU : 1)); v = v.map((x, j) => lerp(x, J[j], jb)); }
    // Hüfte → Knie → Sprunggelenk (hinten knickt das Knie nach vorn, vorne der Ellbogen nach hinten)
    const ox = g.x + (k[1] === 'f' ? (kind === 'f' ? -2 : 3) : 0), oy = g.y; let r = Math.hypot(v[0], v[1]), mx = (g.a + g.b) * .992; if (r > mx) { v[0] *= mx / r; v[1] *= mx / r; r = mx; }
    const e = (g.a * g.a - g.b * g.b + r * r) / (2 * r), h = Math.sqrt(Math.max(0, g.a * g.a - e * e)), dx = v[0] / r, dy = v[1] / r, s = kind === 'h' ? 1 : -1;
    const x1 = ox + v[0], y1 = oy + v[1], x2 = x1 + Math.sin(v[2]) * g.c, y2 = y1 + Math.cos(v[2]) * g.c, x3 = x2 + Math.sin(v[3]) * g.d, y3 = y2 + Math.cos(v[3]) * g.d;
    R[k] = { p: [ox + dx * e + dy * h * s, oy + dy * e - dx * h * s, x1, y1, x2, y2, x3, y3], hip: [ox, oy], a3: v[3], rot: (.75 - v[3]) * (1 - flat) };
  });
  return R;
}
