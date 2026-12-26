'use strict';
// ===================== Gemalte Weltkarte =====================
// Jedes Land ist ein Stück Landkarte. Die Ränder werden mit dem Nachbarland gemischt, der Weg läuft durch alle Länder.
Object.assign(PROP, {
  peak(c, T, d, i) { const t = q2(T, d), M = (x, w, h, sd) => { poly2(c, t('#5a6a90', .15), [[x - w, 0], [x - w * .42, -h * .5], [x, -h], [x + w * .1, -h * .45], [x - w * .1, 0]]); poly2(c, t('#93a2c0', .95), [[x, -h], [x + w * .5, -h * .42], [x + w, 0], [x - w * .1, 0], [x + w * .1, -h * .45]]); poly2(c, t('#dfe9f8', .5), [[x, -h], [x - w * .3, -h * .64], [x - w * .16, -h * .66], [x - w * .1, -h * .52], [x + w * .03, -h * .62]]); poly2(c, t('#ffffff', 1.05), [[x, -h], [x + w * .03, -h * .62], [x + w * .13, -h * .55], [x + w * .2, -h * .66], [x + w * .36, -h * .56]]); }; M(-34, 50, 88); M(38, 56, 104); M(0, 64, 138); },
  volcano(c, T, d) { const t = q2(T, d); poly2(c, t('#3f4454', .2), [[-92, 0], [-20, -104], [-6, -98], [0, 0]]); poly2(c, t('#767e92', 1), [[-6, -98], [8, -102], [22, -106], [96, 0], [-20, 0]]); poly2(c, t('#eef4fc', .6), [[-20, -104], [-6, -98], [-8, -70], [-22, -82], [-34, -84]]); poly2(c, t('#ffffff', 1.05), [[-6, -98], [8, -102], [22, -106], [40, -80], [28, -72], [18, -78], [6, -62], [-8, -70]]); c.fillStyle = '#ff8a3a'; ell(c, 1, -101, 15, 3); for (let k = 0; k < 10; k++) { const u = k / 10, r = 6 + u * 13, x = Math.sin(k * 1.4) * 5 + u * 22, y = -106 - u * 46, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, t('#f4eef0', 1, .55 - u * .3)); g.addColorStop(1, t('#d8d0d8', .8, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); } },
  karst(c, T, d, i) { const t = q2(T, d), K = (x, w, h) => { const g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, t('#5a7a66', .15)); g.addColorStop(.6, t('#a8b49a', .8)); g.addColorStop(1, t('#c8ceb4', 1)); c.fillStyle = g; c.beginPath(); c.moveTo(x - w, 0); c.bezierCurveTo(x - w * 1.02, -h * .7, x - w * .6, -h, x, -h); c.bezierCurveTo(x + w * .6, -h, x + w * 1.04, -h * .7, x + w, 0); c.fill(); const R0 = rng(x + 200); for (let k = 0; k < w * 4; k++) { const u = R0(), a = (R0() * 2 - 1), y = -h * (.35 + u * .62), xw = w * Math.sqrt(Math.max(0, 1 - Math.pow((-y / h - .2) / .85, 2))) * .98, s = clamp(.45 + a * .4 + u * .2, 0, 1); if (hash(k) > .35 + u * .7) continue; c.fillStyle = t(k % 3 ? '#3f8a4c' : '#a4cc70', s); ell(c, x + a * xw, y, 3.6, 2.3); } }; K(-36, 24, 86); K(34, 26, 100); K(0, 30, 136); },
  bigtree(c, T, d, i) { PROP.tree(c, T, d, i, 'oak'); }
});
// a/b: Wahrzeichen [Art, Größe] · sc: Streudinge [Art, Anzahl, Größe] · wt: Seen [x, y, rx, ry] in Anteilen · sea: Küste links (-1) oder rechts (1)
const MAP2 = {
  farm: { a: ['barn', .78], b: ['house', .8], sc: [['tree:apple', 4, .5], ['tree:oak', 4, .55], ['bales', 2, .5], ['cow', 2, .55], ['tree:bush', 9, .55]] },
  steppe: { a: ['yurt', .95], b: ['ovoo', .95], sc: [['yurt', 2, .5], ['horsefar', 4, .5], ['bushD', 12, .7], ['tuft', 14, .6], ['rockBig', 2, .5]] },
  desert: { a: ['pyramid', .86], b: ['sphinx', .8], wt: [[.62, .55, .13, .055]], sc: [['palm', 5, .45], ['camel', 2, .5], ['tuft', 10, .6], ['rock', 4, .6]] },
  beach: { a: ['lighthouse', .95], b: ['beachhut', .85], sea: 1, sc: [['palm', 5, .5], ['parasol', 4, .5], ['tuft', 9, .6], ['bushB', 3, .6]], boat: 1 },
  scot: { a: ['castle', .86], b: ['cottage2', .72], wt: [[.62, .52, .17, .07]], sc: [['heather', 14, .7], ['sheepD', 4, .6], ['fir', 5, .45], ['rock', 3, .6]] },
  tusc: { a: ['villa', .72], b: ['pisa', .8], sc: [['cypress', 7, .5], ['tree:olive', 5, .6], ['vines', 3, .55], ['tree:bush', 5, .5]] },
  norway: { a: ['peak', .82], b: ['stave', .85], wt: [[.6, .53, .16, .06]], sc: [['firS', 9, .5], ['cabinS', 2, .45], ['tree:bushS', 7, .6], ['snowman', 1, .5]] },
  west: { a: ['mesa', .95], b: ['ranchgate', .85], sc: [['cactus', 6, .5], ['mesa', 2, .4], ['windpump', 1, .55], ['bushD', 7, .7], ['tuft', 8, .6]] },
  japan: { a: ['pagoda', .84], b: ['torii', .9], wt: [[.62, .53, .14, .055]], sc: [['tree:sakura', 8, .5], ['stoneLamp', 3, .6], ['tree:bushF', 8, .6]] },
  kenya: { a: ['acacia', .95], b: ['elephant', .82], wt: [[.6, .54, .13, .055]], sc: [['giraffe', 2, .5], ['acacia', 4, .4], ['tuft', 16, .65], ['tree:dusty', 3, .5], ['rock', 3, .6]] },
  jungle: { a: ['waterfall', .92], b: ['jtree', .72], sc: [['tree:jungle', 8, .5], ['palm', 4, .45], ['fern', 9, .55], ['tree:bushJ', 9, .6]] },
  paris: { a: ['eiffel', .56], b: ['hausm', .78], wt: [[.64, .53, .22, .05]], sc: [['tree:oak', 6, .48], ['lamp', 4, .5], ['cafe', 2, .5], ['hausm', 2, .4], ['tree:bush', 5, .5]] },
  iceland: { a: ['volcano', .95], b: ['turf', .8], sc: [['geyser', 2, .5], ['rockBig', 5, .5], ['rock', 6, .6], ['sheepD', 3, .55]], wt: [[.62, .53, .13, .05]] },
  ireland: { a: ['cottage2', .82], b: ['castle', .66], sea: -1, sc: [['wall', 4, .5], ['sheepD', 5, .55], ['tree:oak', 4, .5], ['tree:bush', 6, .5]] },
  nl: { a: ['windmill', .92], b: ['windmill', .72], wt: [[.62, .53, .2, .04]], sc: [['tulips', 8, .62], ['house', 2, .42], ['tree:oak', 3, .5]] },
  swiss: { a: ['peak', .95], b: ['chalet', .72], sc: [['fir', 8, .5], ['cow', 4, .6], ['alpflowers', 8, .8], ['tree:bush', 5, .5]] },
  greece: { a: ['greek', 1], b: ['temple', .72], sea: 1, sc: [['greek', 3, .5], ['tree:olive', 5, .6], ['cypress', 3, .45], ['tree:bushB', 5, .6]], boat: 1 },
  canada: { a: ['logcabin', .85], b: ['moose', .8], wt: [[.62, .53, .17, .07]], sc: [['tree:maple', 6, .5], ['fir', 6, .48], ['tree:mapleG', 4, .46], ['tree:bushR', 6, .55]] },
  pampa: { a: ['tree:ombu', .85], b: ['estancia', .68], sc: [['horsefar', 4, .5], ['tuft', 16, .65], ['tree:ombu', 3, .4], ['bales', 2, .5], ['windpump', 1, .5]] },
  outback: { a: ['uluru', .46], b: ['kangaroo', .8], sc: [['eucal', 5, .48], ['kangaroo', 2, .4], ['tuft', 14, .6], ['rock', 4, .55], ['tree:dusty', 3, .45]] },
  india: { a: ['taj', .78], b: ['palace', .82], wt: [[.24, .5, .12, .03]], sc: [['palm', 5, .45], ['elephant', 2, .42], ['tree:bushB', 7, .6], ['tree:bush', 5, .5]] },
  guilin: { a: ['karst', .95], b: ['pagoda', .68], wt: [[.62, .53, .2, .05]], sc: [['karst', 3, .45], ['bamboo', 5, .42], ['tree:oak', 4, .42], ['stoneLamp', 2, .55]] },
  forest: { a: ['fairycastle', .82], b: ['mush', .9], wt: [[.62, .53, .13, .05]], sc: [['tree:magic', 6, .5], ['tree:magicT', 5, .5], ['crystal', 4, .5], ['mush', 3, .42], ['tree:bushM', 7, .55]] },
  clouds: { a: ['cloudcastle', .78], b: ['arc', .82], wt: [[.62, .53, .14, .055]], sc: [['puff', 16, .55], ['starlamp', 4, .5], ['tree:sakura', 3, .42]] }
};
const MAPH = 380, MAPL = 176; // Höhe eines offenen und eines verhüllten Landes
const MAP_U = [.13, .305, .5, .695, .87]; // Stellen der fünf Rennen auf dem Weg
// Der Weg ist eine einzige Schlangenlinie über alle Länder. Jedes dritte Land ist ein großer Bogen (ein Wendepunkt statt zwei),
// danach schwingt der Weg zur anderen Seite. So wechseln die Seiten, ohne dass an einer Grenze ein Knick entsteht.
const mapForm = wi => wi % 3 === 2 ? 1 : 2, mapSg = wi => Math.floor(wi / 3) % 2 ? -1 : 1;
const mapEdge = wi => WORLDS[wi].haus ? [wi, wi] : trackOf(wi); // Räume stehen für sich, alle anderen Länder hängen aneinander
function mapPt(wi, u, W, H, nb) {
  const A = Math.min(W * .3, 170), E = [], add = (i, y0, h, lk) => { const a = A * (lk ? .62 : 1), sg = mapSg(i); if (mapForm(i) === 1) E.push([y0 + h * .5, sg * a]); else E.push([y0 + h * .25, sg * a], [y0 + h * .75, -sg * a]); }, p = (nb && nb.p) || { H: MAPH }, n = (nb && nb.n) || { H: MAPH };
  const [lo, hi] = mapEdge(wi); if (wi > lo) add(wi - 1, -p.H, p.H, p.lock); else E.push([-MAPH * .25, -A]); add(wi, 0, H, nb && nb.lock); if (wi < hi) add(wi + 1, H, n.H, n.lock); else E.push([H * 1.3, -E[E.length - 1][1]]);
  const y = u * H; let k = 0; while (k < E.length - 2 && y > E[k + 1][0]) k++; const [ya, xa] = E[k], [yb, xb] = E[k + 1], q = clamp((y - ya) / (yb - ya), 0, 1);
  return [W * .5 + xa + (xb - xa) * (1 - Math.cos(q * Math.PI)) / 2, y];
}
const mapT = w => { const n = { norway: 0, paris: 0, forest: 0, clouds: 0, zauber: 2, wurstfabrik: 0 }[w.id], X = todFor2(w, n == null ? 1 : n); X.T.uid = TUID++; return X; };
function mapPal(wi) { const w = WORLDS[wi], X = mapT(w), g = Object.assign({}, GR_FARM, X.R2 && X.R2.ground), a = g.soft ? [g.soft[0], g.soft[1]] : [g.meadow[0], mix3(rgb3(g.meadow[1]), rgb3(g.meadow[0]), .45)]; return { T: X.T, g, a: a[0], b: a[1], w }; }
// Malt ein Land; st: { open, lock ('' | 'zu' | 'fern'), from: letzter erreichter Punkt 0..1 }
function paintMap(wi, W, H, K, st) {
  const w = WORLDS[wi], P = mapPal(wi), T = P.T, [lo, hi] = mapEdge(wi), up = wi > lo ? mapPal(wi - 1) : null, dn = wi < hi ? mapPal(wi + 1) : null, M = MAP2[w.id], sg = mapSg(wi), arc = mapForm(wi) === 1, nb = Object.assign({ lock: st.lock }, st.nb), v = mkCv(W * K, H * K), c = v.getContext('2d'); c.scale(K, K);
  const mx = x => (sg > 0 ? x : 1 - x), wt = st.open ? (M.wt || []).map(q => [mx(arc && q[0] > .5 ? .56 : q[0]) * W, q[1] * H, q[2] * W * (arc ? .85 : 1), q[3] * H]) : [], t = q2(T, 0);
  // Wasserstand: > 0 = Wasser
  const wet = (x, y) => { let m = -1; const n = (fbm2(x / 34 + 9, y / 34, 999, 17 + wi, 3) - .47); for (const [a, b, rx, ry] of wt) { const q = 1 - Math.hypot((x - a) / rx, (y - b) / ry) + n * .7; if (q > m) m = q; } if (M.sea && st.open) { const s = M.sea * sg > 0 ? 1 : -1, f = Math.pow(Math.sin(clamp(y / H, 0, 1) * Math.PI), .6), cx = s > 0 ? W * (1.02 - .2 * f) : W * (.2 * f - .02), q = (s > 0 ? x - cx : cx - x) / 40 + n * 1.3; if (q > m) m = q; } return m; };
  // Boden pro Bildpunkt, an den Rändern mit dem Nachbarn verwoben
  { const q = .5, w0 = Math.round(W * q), h0 = Math.round(H * q), im = mkCv(w0, h0), ic = im.getContext('2d'), I = ic.createImageData(w0, h0), D = I.data, wc = ['water', 'sauce'].includes(w.obs.gap[0]) ? w.obs.gap[1] : w.id === 'clouds' ? '#8fc8ff' : '#4f9ac0', sand = P.g.soft ? shade2(P.g.soft[0], .25) : '#e8d4a0', night = T.night;
    const col = (p, x, y) => { const n = fbm2(x / 46 + 3, y / 34 + wi * 7, 999, 61, 4), m = fbm2((x + 3) / 46 + 3, (y + 5) / 34 + wi * 7, 999, 61, 4); return toneOf(p.T, mix3(p.a, p.b, clamp(n * 1.5 - .35, 0, 1)), clamp(.86 + (n - m) * 1.9, .5, 1.05), 0); };
    for (let j = 0; j < h0; j++) for (let i = 0; i < w0; i++) {
      const x = i / q, y = j / q; let o = col(P, x, y);
      for (const [p, s, b] of [[up, y, wi], [dn, H - y, wi + 1]]) if (p && s < 90) { const n = (fbm2(x / 40 + b * 13, (p === up ? s : -s) / 40 + 50, 999, 7, 4) - .47) * 110, u = clamp((s + n * (p === up ? 1 : -1) + 42) / 84, 0, 1), k = u * u * (3 - 2 * u); if (k < 1) o = mix3(col(p, x, y), o, k); }
      const e = wet(x, y); if (e > -.16) { if (e < 0) o = mix3(o, toneOf(T, sand, 1, 0), clamp((e + .16) / .08, 0, 1)); else { const dp = clamp(e * 2.4, 0, 1), rp = Math.sin(y * 1.1 + fbm2(x / 20, y / 9, 999, 5, 2) * 14) > .86 ? .16 : 0; o = mix3(toneOf(T, shade2(wc, .42), 1, 0), toneOf(T, shade2(wc, -.12), .85, 0), dp); o = mix3(o, rgb3(night ? T.rim : '#ffffff'), rp + (e < .05 ? .65 : 0)); } }
      const z = (j * w0 + i) * 4; D[z] = o[0]; D[z + 1] = o[1]; D[z + 2] = o[2]; D[z + 3] = 255;
    }
    ic.putImageData(I, 0, 0); c.imageSmoothingQuality = 'high'; c.drawImage(im, 0, 0, W, H); }
  // Weg: Schatten, Rand, Bahn, Spuren
  const PT = []; for (let i = -4; i <= 84; i++) PT.push(mapPt(wi, i / 80, W, H, nb)); const pathS = (lw, col, dx, dy, dash) => { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = dash ? 'butt' : 'round'; c.lineJoin = 'round'; c.setLineDash(dash || []); c.beginPath(); PT.forEach((p, i) => i ? c.lineTo(p[0] + dx, p[1] + dy) : c.moveTo(p[0] + dx, p[1] + dy)); c.stroke(); c.setLineDash([]); };
  const tr = P.g.track, far = p => Math.min(...PT.map(q => Math.hypot(q[0] - p[0], (q[1] - p[1]) * 1.15)));
  const lay = (f, s, al) => { const own = toneOf(T, f(tr), s, 0), g = c.createLinearGradient(0, 0, 0, H), mixN = q => css3(mix3(own, toneOf(q.T, f(q.g.track), s, 0), .5), al), e = 52 / H; g.addColorStop(0, up ? mixN(up) : css3(own, al)); g.addColorStop(e, css3(own, al)); g.addColorStop(1 - e, css3(own, al)); g.addColorStop(1, dn ? mixN(dn) : css3(own, al)); return g; };
  pathS(27, lay(q => shade2(q[0], -.45), .3, .3), -1.5, 2.5); pathS(24, lay(q => shade2(q[0], -.12), .6), 0, 0); pathS(19, lay(q => q[1], .92), .6, -.8); pathS(9, lay(q => shade2(q[1], .3), 1, .45), 1.4, -2);
  for (let i = 0; i < 90; i++) { const p = PT[Math.floor(hash(i) * (PT.length - 1))], x = p[0] + (hash(i * 3) - .5) * 24, y = p[1] + (hash(i * 7) - .5) * 20, r = 1 + hash(i + 9) * 1.8; c.fillStyle = t(i % 3 ? P.g.stone[1] : P.g.stone[0], i % 3 ? 1 : .4, .9); ell(c, x, y, r * 1.3, r); }
  if (st.open) for (let i = 2; i < 80; i += 2) { const a = PT[i + 4], b = PT[i + 5]; if (i / 80 > st.from) break; const an = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2; for (const s of [-1, 1]) { c.save(); c.translate(a[0] + Math.cos(an) * s * 3.4 + (s > 0 ? 1 : 0), a[1] + Math.sin(an) * s * 3.4 + (s > 0 ? 3 : 0)); c.rotate(an - Math.PI / 2); c.strokeStyle = t(shade2(tr[0], -.4), .2, .55); c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, 2.3, -2.2, 2.2); c.stroke(); c.restore(); } }
  // Dinge auf der Karte, von hinten nach vorn
  const all = [], R0 = rng(wi * 53 + 11), put = (x, y, k, z, i) => all.push([y, x, k, z, i]), pal = P.g.soft;
  const la = [mx(.235) * W, H * .415], lb = [mx(arc ? .25 : .775) * W, H * .95];
  if (st.open) { put(la[0], la[1], M.a[0], M.a[1], 0); put(lb[0], lb[1], M.b[0], M.b[1], 2); } else put(W * (sg > 0 ? .24 : .76), H * .9, M.a[0], M.a[1] * .95, 0);
  const big = st.open ? [[la[0], la[1] - 78, 58], [lb[0], lb[1] - 74, 50], [la[0], la[1] - 10, 66], [la[0], la[1] + 34, 58], [lb[0], lb[1] - 14, 62]] : [];
  M.sc.forEach(([k, n, z], j) => { if (!st.open) n = Math.ceil(n * .5); for (let i = 0, tr2 = 0; i < n && tr2 < 40; tr2++) { const x = 8 + R0() * (W - 16), ym = Math.max(34, (HGT2[k] || 46) * z + 5), y = ym + R0() * Math.max(4, H - ym - 6), sm = z * 26; if (far([x, y]) < 23 + sm * .8 || wet(x, y) > -.2 || big.some(b => Math.hypot(x - b[0], (y - b[1]) * 1.3) < b[2]) || all.some(q => Math.hypot(x - q[1], (y - q[0]) * 1.6) < sm * 1.15)) continue; put(x, y, k, z * (.88 + R0() * .24), i * 3 + j); i++; } });
  if (M.boat && st.open) { const s = M.sea * sg > 0; put(W * (s ? .95 : .05), H * .42, 'boat', .5, 0); put(W * (s ? .93 : .07), H * .6, 'boat', .42, 1); }
  for (let i = 0; i < 70; i++) { const x = R0() * W, y = 12 + R0() * (H - 14); if (far([x, y]) < 16 || wet(x, y) > -.14) continue; if (pal) { c.fillStyle = t(P.g.stone[i % 2], i % 2 ? 1 : .5, .7); ell(c, x, y, 1.6 + hash(i), 1.1); } else if (i % 3 === 0 && P.g.fl > .4) flower2(c, T, x, y, 6 + hash(i) * 2.4, P.g.flc ? P.g.flc[i % P.g.flc.length] : i % 6, i); else blades(c, T, x, y, 4, 6, i * 7, 0, [P.g.blade[1], P.g.blade[3]], 7); }
  all.sort((a, b) => a[0] - b[0]).forEach(([y, x, k, z, i]) => { c.save(); c.translate(x, y); c.scale(z, z); prop2(c, T, 0, k, i); c.restore(); });
  // Verhüllte Länder: Nebel oder dicke Wolken
  if (st.lock) {
    const F = mkCv(W * K, H * K), f = F.getContext('2d'); f.scale(K, K); f.fillStyle = 'rgba(232,227,242,.4)'; f.fillRect(0, 0, W, H);
    const TC = Object.assign({}, TODS.mittag, { uid: 0 }), fern = st.lock === 'fern', puff = (x, y, z, i, al) => { f.save(); f.globalAlpha = al; f.translate(x, y); f.scale(z * 1.5, z); PROP.puff(f, TC, 0, i); f.restore(); };
    for (let i = 0; i < (fern ? 24 : 12); i++) puff(hash(i * 3 + wi) * W, 62 + hash(i * 7 + wi) * (H - 96), 1.1 + hash(i + 4) * 1.2, i, fern ? .82 : .5);
    for (const [b, y0] of [[wi, 0], [wi + 1, H]]) for (let i = 0; i < 7; i++) puff((i + hash(b * 11 + i)) * W / 7, y0 + 16 + (hash(b * 5 + i * 3) - .5) * 34, 1.1 + hash(b + i) * .8, i + b, .6); // Wolken genau auf der Grenze malen beide Länder
    f.globalCompositeOperation = 'destination-in'; if (wi > lo && !(nb.p || {}).lock) { const g = f.createLinearGradient(0, 0, 0, 62); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.35, 'rgba(0,0,0,.35)'); g.addColorStop(1, '#000'); f.fillStyle = g; f.fillRect(0, 0, W, H); }
    if (wi < hi && !(nb.n || {}).lock) { const g = f.createLinearGradient(0, H - 62, 0, H); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); f.fillStyle = g; f.fillRect(0, 0, W, H); }
    c.drawImage(F, 0, 0, W, H); F.width = 1;
  }
  SPC.clear(); return v;
}
// ---------- Standbild eines Landes (Karten, Rennvorschau, Fotobox) ----------
function still2(w, idx, W, H, k, o) {
  o = o || {}; const z = o.z || .58, X = todFor2(w, idx), S2 = { w, T: X.T, R2: X.R2, L: build2(X, w, k * z * 1.1) }, v = mkCv(W * k, H * k), c = v.getContext('2d'), vw = W / z, vh = H / z, gy = vh * (o.g || .84); c.scale(k * z, k * z);
  const q = GQ.q; GQ.q = 0; drawBack2(c, S2, o.cx == null ? 300 : o.cx, vw, vh, gy, 7.3); if (o.draw) o.draw(c, S2, vw, vh, gy); if (o.rail !== false) blit2(c, S2.L.rail, 300, 1.06, vw, gy + 49); if (vh - gy > 90) drawFront2(c, S2, 300, vw, vh, gy, 7.3); GQ.q = q;
  for (const n in S2.L) if (S2.L[n].v) S2.L[n].v.width = 1; return v;
}
