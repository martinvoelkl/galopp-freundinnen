'use strict';
// ===================== Pferd, Reiterin, Porträts =====================
// Pferd schaut nach rechts, Ursprung = Boden unter der Körpermitte.
const CREST = [[4, -63], [12, -75], [24, -89], [37, -96]];
const LEG = {
  f: { x: 19, y: -40, L: [16, 13, 6], W: [10, 7, 5.6, 5, 4.8] },
  h: { x: -34, y: -41, L: [17, 14, 6], W: [12, 6.5, 5.8, 5.2, 5] }
};
function legPose(mode, ph, t, pose) {
  let R;
  if (mode === 'jump') R = { hf: [-.86, .2, .3], hn: [-.95, .25, .3], ff: [1.12, -2.15, .6], fn: [1.25, -2.3, .6] };
  else if (mode === 'stand') { const w = Math.sin(t * .7) * .02; R = { hf: [-.36, .38, .45], hn: [-.42 + w, .42, .45], ff: [.06, -.04, .45], fn: [.02, -.02, .45] }; }
  else {
    R = legPoseRun({ gait: 2 }, ph, x => [x, 0]);
  }
  if (pose && pose.legs) Object.assign(R, pose.legs);
  return R;
}
// zeichnet ein Bein; gibt die Huf-Position zurück
function drawLeg(c, key, a, col, wrap, far, socks, feather, shoe, t) {
  const g = LEG[key[0]], [L1, L2, L3] = g.L, W = g.W;
  let x0 = g.x + (key[1] === 'f' ? (key[0] === 'f' ? -2 : 3) : 0), y0 = g.y, x1, y1, x2, y2, x3, y3, a3;
  if (a.p) { [x0, y0, x1, y1, x2, y2, x3, y3] = a.p; a3 = a.a3; } // in Bewegung: fertige Gelenkpunkte aus gait.js
  else {
    const a1 = a[0], a2 = a1 + a[1]; a3 = a2 + a[2];
    x1 = x0 + Math.sin(a1) * L1; y1 = y0 + Math.cos(a1) * L1;
    x2 = x1 + Math.sin(a2) * L2; y2 = y1 + Math.cos(a2) * L2;
    x3 = x2 + Math.sin(a3) * L3; y3 = y2 + Math.cos(a3) * L3;
  }
  if (HQ) legHQ(c, key[0] === 'h', x0, y0, x1, y1, x2, y2, x3, y3, col, far, socks, a.hip, a.g);
  else {
  c.fillStyle = col;
  tube(c, x0, y0 - 4, W[0] + 2, x1, y1, W[1]);
  circ(c, x1, y1, W[1] * .55);
  const lower = socks ? '#f6f1ea' : col;
  c.fillStyle = col; tube(c, x1, y1, W[2], x2, y2, W[3]);
  if (socks) { c.fillStyle = far ? '#ddd6cc' : '#f6f1ea'; tube(c, x1 + (x2 - x1) * .45, y1 + (y2 - y1) * .45, W[2] * .96, x2, y2, W[3]); }
  c.fillStyle = socks ? (far ? '#ddd6cc' : '#f6f1ea') : col;
  circ(c, x2, y2, W[3] * .62);
  tube(c, x2, y2, W[4], x3, y3, W[4] * .92);
  }
  if (!feather) strand(c, x2 - 1, y2 + .5, -3.4, 5.2, 3.2, 1.2);
  if (feather) { c.fillStyle = far ? shade(feather, -.15) : feather; for (let i = 0; i < 4; i++) strand(c, x2 - 2 + i * 1.3, y2 - 1, -3 + i * .8, 7, 3, 1); }
  if (wrap) {
    c.fillStyle = wrap.fx === 'rainbow' ? RAINBOW[(key === 'fn' ? 4 : key === 'hn' ? 1 : 3)] : (far ? shade(wrap.c1, -.2) : wrap.c1);
    tube(c, x1 + (x2 - x1) * .15, y1 + (y2 - y1) * .15, W[2] + 2.2, x1 + (x2 - x1) * .9, y1 + (y2 - y1) * .9, W[3] + 2.2);
    c.strokeStyle = rgba(wrap.c2 && wrap.c2[0] === '#' ? wrap.c2 : '#ffffff', .7); c.lineWidth = .8;
    for (let i = 1; i < 4; i++) { const u = .15 + i * .19, px = x1 + (x2 - x1) * u, py = y1 + (y2 - y1) * u; seg(c, px - 3, py - 1, px + 3, py + 1.5); }
    if (!far && wrap.fx === 'glitter') sparkles(c, (x1 + x2) / 2, (y1 + y2) / 2, 3, 5, 2, t, '#fff', key.length);
    if (!far) pieceGlow(c, wrap, (x1 + x2) / 2, (y1 + y2) / 2, 9, 12, t, key === 'fn' ? 1 : 2);
    if (wrap.fx === 'zebra' || wrap.fx === 'scales' || wrap.fx === 'lightning') legendWrap(c, wrap, x1, y1, x2, y2, far, t);
    bigWrap(c, wrap, x1, y1, x2, y2, far);
  }
  // Huf
  c.save(); c.translate(x3, y3); c.rotate(a.p ? a.rot : -a3 * .4);
  if (shoe && !far) { hoofGlow(c, shoe.fx, t); pieceGlow(c, shoe, .4, 2.6, 10, 7, t, key === 'fn' ? 3 : 4); }
  c.fillStyle = far ? '#241c18' : '#3a2e28';
  c.beginPath(); c.moveTo(-3.2, -1); c.lineTo(3.4, -1); c.lineTo(4.6, 4.2); c.lineTo(-4, 4.2); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-2.6, -.4, 5, 1.2); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(1.2, .8, 1.4, 2.6);
  if (shoe && shoe.fx !== 'none') { c.fillStyle = shoe.fx === 'rainbow' ? '#ffe066' : shoe.c1; c.fillRect(-4, 3.4, 8.6, 1.2); }
  c.restore();
  return [x3, y3];
}
function bodyPath(c) {
  c.beginPath();
  c.moveTo(10, -66);
  c.bezierCurveTo(-2, -61, -16, -63, -27, -67);
  c.bezierCurveTo(-38, -71, -50, -66, -51, -55);
  c.bezierCurveTo(-52, -45, -48, -38, -41, -35);
  c.bezierCurveTo(-33, -33, -27, -38, -19, -38);
  c.bezierCurveTo(-6, -35, 8, -33, 19, -35);
  c.bezierCurveTo(29, -36, 35, -43, 35, -53);
  c.bezierCurveTo(35, -62, 25, -67, 10, -66);
  c.closePath();
}
function neckPath(c) {
  c.beginPath();
  c.moveTo(3, -62);
  c.bezierCurveTo(12, -75, 24, -89, 37, -96);
  c.lineTo(47, -89);
  c.bezierCurveTo(41, -78, 37, -64, 34, -51);
  c.bezierCurveTo(26, -53, 14, -57, 3, -62);
  c.closePath();
}
function headPath(c) {
  c.beginPath();
  c.moveTo(-5, -5);
  c.bezierCurveTo(5, -9.5, 16, -8.5, 25, -5.5);
  c.bezierCurveTo(31, -3.5, 34.5, 0, 34.5, 4);
  c.bezierCurveTo(34.5, 9, 29, 11, 23, 10.4);
  c.bezierCurveTo(17, 10.6, 12, 12.4, 6, 12.6);
  c.bezierCurveTo(-1, 13.4, -7.5, 9.5, -7.5, 3);
  c.bezierCurveTo(-7.5, -1, -7, -3, -5, -5);
  c.closePath();
}
function maneFill(c, H, E, t) {
  if (E.mane && LEGMANE[E.mane.fx]) return legendManeFill(c, E.mane.fx, t || 0);
  if (H.mane === 'rainbow' || (E.mane && E.mane.fx === 'rainbow')) return rainbowGrad(c, -40, -100, 45, -30);
  return H.mane;
}

// o.tanz: aufgerichtete Haltung aus tanz.js
// o: x,y,s,ph,mode('run'|'jump'|'stand'),h (Pferd-Definition),eq,saddled,rider,t,ears,blink,emote,alpha,lift,air,tilt,pose,noShadow,flip
function drawHorse(c, o) {
  if (o.hq == null) { const big = (o.s || 1) >= .5, jm = o.mode === 'jump'; o = Object.assign({}, o, { hq: big ? 1 : 0 }); if (big && jm) { o.mode = 'run'; o.jb = 1; o.jv = o.jv || .3; o.ph = o.ph || 1; } if (big && o.gait == null) o.gait = 2.8; }
  const H = o.h, s = (o.s || 1) * (H.size || 1), t = o.t || 0, mode = o.mode || 'stand', ph = o.ph || 0, E = o.eq || {}, pose = o.pose || {};
  const coat = H.coat, dark = shade(coat, -.22), line = shade(coat, -.5), maneC = maneFill(c, H, E, t);
  const face = o.face || (o.emote === 'love' ? 'joy' : o.emote === 'angry' || o.ears === 'back' ? 'angry' : o.emote === 'zzz' ? 'sleepy' : 'happy');
  const wingC = E.sattel && E.sattel.fx === 'wings' && o.saddled ? (E.sattel.c2 || '#ffffff') : H.wings;
  const maneDark = typeof maneC === 'string' ? shade(maneC, -.22) : maneC;
  c.save(); c.translate(o.x, o.y);
  if (o.flip) c.scale(-1, 1);
  if (!o.noShadow) { c.fillStyle = 'rgba(40,20,30,.2)'; const sh = 1 - Math.min(.6, (o.air || 0) / 220); ell(c, -4 * s, 1, 36 * s * sh, 4.5 * s * sh); }
  if (o.lift) c.translate(0, -o.lift);
  c.scale(s, s); if (o.alpha != null) c.globalAlpha = o.alpha;
  HQ = !!o.hq; const jb = o.hq ? o.jb || 0 : 0, gl = o.hq && mode !== 'stand' ? clamp((o.gait == null ? 2 : o.gait) - 1, 0, 1) : 0, hqRun = o.hq && mode !== 'stand', flowQ = hqRun ? clamp(.3 + (o.gait == null ? 2 : o.gait) * .28, 0, 1) : 0;
  const tz = o.tanz, mv = hqRun ? bodyMove(o.gait, ph, jb) : null, bob = tz ? 0 : mv ? -mv.bob : mode === 'run' ? -Math.abs(Math.sin(ph)) * 3 : mode === 'stand' ? Math.sin(t * 1.6) * .4 : 0;
  c.translate(0, bob);
  const RE = o.rider && o.saddled && o.rider.eq, sfx = o.lite || (!o.saddled && o.setFx == null) ? '' : o.setFx != null ? o.setFx : wornFx(E, RE);
  if ((o.aura || 0) >= 3 || o.glow || o.asc) drawAura(c, o.aura || 0, o.glow, o.asc, t, o.legN != null ? o.legN : legIn(E) + legIn(RE));
  if (sfx) drawSetRing(c, sfx, t, false);
  const tilt = (o.tilt || 0) + (pose.tilt || 0) + (mv ? mv.pit : 0);
  if (tilt) { const px = pose.pivot ? pose.pivot[0] : 0, py = pose.pivot ? pose.pivot[1] : -48; c.translate(px, py); c.rotate(tilt); c.translate(-px, -py); }
  if (tz) { c.translate(tz.hx, tz.hy); c.rotate(tz.A); c.translate(34, 58); }
  if (mv && mv.len) { c.translate(-4, -46); c.scale(1 + mv.len, 1 - mv.len * .6); c.translate(4, 46); }
  // Bodenpunkt (x) in die Koordinaten des bewegten Rumpfs umrechnen, damit der Huf wirklich am Boden steht
  const toBody = x => { const cs = Math.cos(tilt), sn = Math.sin(tilt), y = -bob + 48, X = x * cs + y * sn, Y = -x * sn + y * cs - 48; return [(X + 4) / (1 + mv.len) - 4, (Y + 46) / (1 - mv.len * .6) - 46]; };
  const L = tz ? tanzLegs(tz) : hqRun ? legPoseRun(o, ph, toBody) : legPose(mode, ph, t, pose);
  const wr = E.wraps && E.wraps.fx !== 'none' ? E.wraps : null, sh = E.shoe;
  const socks = H.pat === 'socks' || H.socks, feather = H.feather ? (H.mane === 'rainbow' ? '#ffffff' : H.mane) : null;
  // hintere (ferne) Beine
  drawLeg(c, 'hf', L.hf, dark, wr, true, socks, feather, sh, t);
  drawLeg(c, 'ff', L.ff, dark, wr, true, socks, feather, sh, t);
  // Schweif
  const tl = H.long ? 50 : 40;
  if (o.hq) tailHQ(c, o, maneC, t, ph, flowQ, H.long, o.lite, tz ? tz.tail * 1.6 - tz.A * 3 : mv && mv.tail);
  else {
  c.save(); c.translate(-47, -60);
  const flow = mode === 'run' ? 1 : mode === 'jump' ? 1.1 : 0;
  for (let i = 0; i < 6; i++) {
    const k = i / 5, sw = Math.sin(t * (flow ? 9 : 1.6) - i * .6 + ph * .3) * (flow ? 3 : 2.4);
    const dx = flow ? -tl * (.85 + k * .2) : -10 - k * 8 + sw, dy = flow ? 8 + k * 10 + sw : tl * (.75 + k * .25);
    c.fillStyle = i % 2 ? maneDark : maneC; strand(c, -1 + k * 2, -1 + k * 3, dx, dy, 8 - k * 2, flow ? 5 + sw : 4);
  }
  c.restore();
  }
  if (wingC) drawWings(c, wingC, mode, t + ph * .1, true);
  // Körper
  const nkA = mv ? mv.nk : tz ? tz.nk : 0, neckT = () => { c.translate(16, -58); c.rotate(nkA); c.translate(-16, 58); };
  if (o.hq && nkA) { bodyHQ(c, H, coat, 'body'); c.save(); neckT(); bodyHQ(c, H, coat, 'neck'); c.restore(); }
  else if (o.hq) bodyHQ(c, H, coat);
  else {
  c.fillStyle = vgrad(c, -68, -33, shade(coat, .1), shade(coat, -.12)); bodyPath(c); c.fill();
  c.fillStyle = vgrad(c, -98, -50, shade(coat, .08), coat); neckPath(c); c.fill();
  // Fellmuster
  if (H.pat && !['plain', 'blaze', 'socks'].includes(H.pat)) {
    c.save(); bodyPath(c); c.save(); c.clip();
    patternCoat(c, H, -52, -70, 88, 38);
    c.restore(); neckPath(c); c.clip(); if (H.pat === 'dots' || H.pat === 'dapple' || H.pat === 'zebra') patternCoat(c, H, 0, -98, 50, 50); c.restore();
  }
  // Schattierung & Kontur
  c.save(); bodyPath(c); c.clip();
  c.fillStyle = 'rgba(30,10,0,.14)'; ell(c, -6, -32, 42, 7);
  const hl = (x, y, rx, ry, a) => { const g = c.createRadialGradient(x, y, 1, x, y, rx); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; ell(c, x, y, rx, ry); };
  hl(24, -57, 11, 9, .2); hl(-36, -60, 13, 10, .2); hl(-8, -63, 22, 4, .14);
  const sd = (x, y, rx, ry, a) => { const g = c.createRadialGradient(x, y, 1, x, y, rx); g.addColorStop(0, `rgba(30,10,0,${a})`); g.addColorStop(1, 'rgba(30,10,0,0)'); c.fillStyle = g; ell(c, x, y, rx, ry); };
  sd(14, -44, 10, 8, .1); sd(-24, -44, 10, 8, .09);
  { const ga = c.globalAlpha; c.globalAlpha = ga * .2; c.strokeStyle = lum(coat) > .55 ? shade(coat, -.4) : shade(coat, .45); c.lineWidth = .7; for (let i = 0; i < 22; i++) { const fx0 = -48 + hash(i * 7 + 1) * 80, fy0 = -66 + hash(i * 5 + 2) * 28; c.beginPath(); c.moveTo(fx0, fy0); c.quadraticCurveTo(fx0 - 2, fy0 + 2, fx0 - 4.5, fy0 + 2.6); c.stroke(); } c.globalAlpha = ga; }
  { const sx0 = -18 + Math.sin(t * .6) * 12, sg = c.createLinearGradient(sx0 - 16, -72, sx0 + 16, -40); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, 'rgba(255,255,255,.15)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = sg; c.fillRect(-56, -74, 96, 42); }
  c.restore();
  c.strokeStyle = 'rgba(40,20,10,.3)'; c.lineWidth = .8; bodyPath(c); c.stroke();
  }
  // Satteldecke & Sattel
  if (o.saddled) drawTack(c, E, t, !!o.rider);
  // Mähne, Ohren, Kopf und Trense nicken mit dem Hals
  c.save(); neckT();
  c.strokeStyle = maneC; c.lineWidth = 6.5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(CREST[0][0], CREST[0][1] - 1); c.bezierCurveTo(CREST[1][0], CREST[1][1] - 1.5, CREST[2][0], CREST[2][1] - 1.5, CREST[3][0], CREST[3][1]); c.stroke();
  const moving = mode === 'run' || mode === 'jump';
  if (o.hq) maneHQ(c, o, maneC, t, ph, flowQ, H.long, o.lite, mv && mv.tail);
  else {
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 13; i++) {
    const u = (i + pass * .5) / 12.5, [mx, my] = bez(CREST[0], CREST[1], CREST[2], CREST[3], u);
    const wob = Math.sin(t * (moving ? 9 : 2) + i * .9 + ph * .5 + pass) * (moving ? 2.2 : .9);
    const len = (H.long ? 22 : 14) * (.62 + .38 * Math.sin(u * 3.1)) * (pass ? .8 : 1);
    const dx = moving ? -len * .95 + wob : -len * .45 + wob * .4, dy = moving ? len * .3 + wob * .3 : len * .9;
    c.fillStyle = pass ? maneC : maneDark; strand(c, mx + .5, my, dx, dy, 8.5, 3.5);
  }
  if (typeof maneC === 'string') { c.strokeStyle = rgba(lum(maneC) > .5 ? '#ffffff' : '#ffffff', lum(maneC) > .5 ? .45 : .18); c.lineWidth = .8; for (let i = 2; i < 12; i += 3) { const [mx, my] = bez(CREST[0], CREST[1], CREST[2], CREST[3], i / 12.5); c.beginPath(); c.moveTo(mx, my); c.quadraticCurveTo(mx - 5, my + 3, mx - (moving ? 12 : 6), my + (moving ? 4 : 10)); c.stroke(); } }
  }
  if (wingC) { c.restore(); drawWings(c, wingC, mode, t + ph * .1, false); c.save(); neckT(); }
  // Ohr hinten
  const eb = o.ears === 'back', tw = Math.sin(t * .9 + (o.x || 0) * .013) > .985 ? Math.sin(t * 40) * .18 : 0;
  c.fillStyle = dark;
  c.save(); c.translate(41, -94); c.rotate((eb ? -.9 : .05) + tw * .6); c.beginPath(); c.moveTo(-3, 1); c.quadraticCurveTo(-3, -8, 0, -12); c.quadraticCurveTo(4, -6, 3.5, 1); c.fill(); c.restore();
  // Kopf
  const hr = tz ? tz.head - tz.A - tz.nk : .95 + (pose.head || 0) + (o.headNod || 0) + (mv ? -.2 * flowQ - nkA * 1.5 : 0);
  c.save(); c.translate(40, -93); c.rotate(hr); c.scale(1.1, 1.1);
  c.fillStyle = vgrad(c, -9, 13, shade(coat, .1), shade(coat, -.06)); headPath(c); c.fill();
  c.save(); headPath(c); c.clip();
  const mg = c.createRadialGradient(31, 4, 1, 31, 4, 11); mg.addColorStop(0, shade(coat, -.35)); mg.addColorStop(1, rgba('#000000', 0));
  c.fillStyle = mg; c.fillRect(18, -8, 20, 22);
  if (o.hq) headShadeHQ(c, coat); else { c.fillStyle = 'rgba(0,0,0,.07)'; ell(c, 1, 5, 7.5, 6.5); }
  if (H.pat === 'blaze' || H.blaze) { c.fillStyle = '#fbf7f0'; c.beginPath(); c.moveTo(-1, -6.5); c.quadraticCurveTo(14, -9.5, 26, -5.5); c.quadraticCurveTo(31, -3, 31, 1); c.quadraticCurveTo(24, -2, 14, -3.5); c.quadraticCurveTo(5, -3.6, -1, -6.5); c.fill(); }
  c.restore();
  c.strokeStyle = 'rgba(40,20,10,.35)'; c.lineWidth = .9; headPath(c); c.stroke();
  // Nüstern, Maul
  const flare = face === 'determined' || face === 'angry' || (o.speed || 0) >= 4 ? 1.35 : 1;
  c.fillStyle = '#2a1f1a'; ell(c, 30.5, 1.2, 1.9 * flare, 1.15 * flare, .6); c.fillStyle = 'rgba(255,255,255,.18)'; ell(c, 30, .3, .8, .4, .6);
  c.strokeStyle = shade(coat, -.45); c.lineWidth = .9; c.beginPath();
  if (pose.mouth === 'grin') grinsen(c, coat);
  else if (pose.mouth === 'open') { c.fillStyle = '#7a3a3a'; ell(c, 28, 8.5, 4, 2.2); c.fillStyle = '#fff'; c.fillRect(25.5, 6.8, 5, 1.2); }
  else if (face === 'joy') { c.fillStyle = '#7a3a3a'; c.moveTo(22.4, 7.2); c.quadraticCurveTo(25.8, 11.8, 29, 7.4); c.closePath(); c.fill(); c.fillStyle = '#ff8fa8'; ell(c, 25.9, 9.3, 1.8, .9); }
  else if (face === 'sad' || face === 'angry') { c.moveTo(27.6, 8.6); c.quadraticCurveTo(25, 7.2, 22.4, 8.6); c.stroke(); }
  else if (face === 'happy') { c.moveTo(27.9, 7.1); c.quadraticCurveTo(25.4, 9.8, 22.2, 7.6); c.stroke(); }
  else { c.moveTo(27.5, 7.6); c.quadraticCurveTo(25, 8.6, 22.5, 8); c.stroke(); }
  if (face === 'happy' || face === 'joy') { c.fillStyle = 'rgba(255,120,160,.32)'; ell(c, 12, 4.2, 3.6, 2.2, .1); }
  // Auge
  drawHorseEye(c, face, o.blink == null ? ((t * 1 + (o.x || 0) * .007) % 4.3) > 4.16 : o.blink, H, tz ? tz.head : hr);
  if (H.horn || (E.trense && E.trense.fx === 'unicorn' && o.saddled !== false)) drawHorn(c, t);
  // Trense
  if (E.trense) {
    const tr = E.trense, tc = tr.fx === 'rainbow' ? '#ff6b9a' : tr.c1;
    c.strokeStyle = tc; c.lineWidth = 1.7;
    c.beginPath(); c.ellipse(22, 2.5, 2, 8.2, -.05, 0, TAU); c.stroke();
    // Backenstück läuft unter dem Auge entlang, damit der Blick frei bleibt
    c.beginPath(); c.moveTo(-3.4, -6); c.quadraticCurveTo(-1, 6.2, 21, 5.8); c.stroke(); seg(c, -4, -5, -3, 8);
    c.strokeStyle = tr.c2; c.lineWidth = 1.6; seg(c, -5.5, -6, -1.5, -8.5);
    if (tr.fx === 'glitter' || tr.fx === 'stars') sparkles(c, 4, -3, 7, 5, 2, t, '#fff', 4);
    c.fillStyle = '#c9ced6'; circ(c, 24, 6.2, 1.5);
    legendBridle(c, tr, t); bigBridle(c, tr, t); pieceGlow(c, tr, 11, 1, 19, 11, t, 5);
  }
  c.restore();
  // Ohr vorne & Stirnschopf
  c.fillStyle = coat;
  c.save(); c.translate(37, -94); c.rotate((eb ? -1 : -.12) + tw); c.beginPath(); c.moveTo(-3.2, 1); c.quadraticCurveTo(-3.6, -9, 0, -13); c.quadraticCurveTo(4.4, -7, 3.6, 1); c.fill();
  c.fillStyle = 'rgba(214,120,140,.5)'; c.beginPath(); c.moveTo(-1.4, -.5); c.quadraticCurveTo(-1.6, -7, 0, -10); c.quadraticCurveTo(2, -6, 1.8, -.5); c.fill(); c.restore();
  c.fillStyle = maneC;
  c.save(); c.translate(42, -93); c.rotate(hr); if (o.hq) { strand(c, -4, -6.6, 14, -1.6, 6, -2.6); c.fillStyle = maneDark; strand(c, -3, -7, 9.5, -1.4, 3.2, -1.6); } else { strand(c, -2, -5, 10, 2, 6, -2); c.fillStyle = maneDark; strand(c, -1, -4, 7, 4, 4, 1); } c.restore();
  // Mähnenschmuck
  drawManeDeco(c, E.mane, t, H);
  if (E.mane && E.mane.r >= 4) for (let i = 0; i < 3; i++) { const [mx, my] = bez(CREST[0], CREST[1], CREST[2], CREST[3], .18 + i * .32); pieceGlow(c, E.mane, mx - 4, my + 2, 13, 12, t, 6 + i); }
  c.restore();
  if ((H.mane === 'rainbow' || (E.mane && E.mane.fx === 'rainbow')) && mode === 'run') sparkles(c, -60, -44, 10, 12, 3, t, '#fff', 1);
  if (H.glitter) sparkles(c, -8, -55, 34, 16, 5, t, '#ffffff', 21);
  // nahe Beine
  drawLeg(c, 'hn', L.hn, coat, wr, false, socks, feather, sh, t);
  drawLeg(c, 'fn', L.fn, coat, wr, false, socks, feather, sh, t);
  if (sh && sh.fx === 'glitter' && mode === 'run') sparkles(c, -4, -2, 32, 3, 3, t, sh.c1, 2);
  // Reiterin & Zügel
  if (o.rider && o.saddled) drawRider(c, o.rider, mode, ph, t, o.riderPose, mv);
  if (E.trense) {
    const hx = o.rider && o.saddled ? (mv ? mv.hx : mode === 'stand' ? 15 : 25) : 13, hy = o.rider && o.saddled ? (mv ? mv.hy : mode === 'stand' ? -73 : -75) : -64;
    let bx = 40 + 1.1 * (24 * Math.cos(hr) - 6.2 * Math.sin(hr)), by = -93 + 1.1 * (24 * Math.sin(hr) + 6.2 * Math.cos(hr));
    if (nkA) { const dx = bx - 16, dy = by + 58; bx = 16 + dx * Math.cos(nkA) - dy * Math.sin(nkA); by = -58 + dx * Math.sin(nkA) + dy * Math.cos(nkA); }
    c.strokeStyle = shade(E.trense.c1 === '#ffffff' ? '#cccccc' : (E.trense.fx === 'rainbow' ? '#ff6b9a' : E.trense.c1), -.1); c.lineWidth = 1.3;
    c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo((bx + hx) / 2, Math.max(by, hy) + 7, hx, hy); c.stroke();
  }
  if (o.emote === 'angry') { c.fillStyle = '#e63946'; c.font = '900 16px sans-serif'; c.fillText('!!', 52, -104 + Math.sin(t * 8) * 1.5); }
  if (o.emote === 'love') { c.fillStyle = '#ff5fa2'; heartPath(c, 60, -104 - (t * 10 % 8), 4.5); }
  if (o.emote === 'zzz') { c.fillStyle = '#5b3470'; c.font = '800 10px sans-serif'; c.fillText('z', 56, -98 - (t * 6 % 6)); c.font = '800 13px sans-serif'; c.fillText('Z', 63, -106 - (t * 6 % 6)); }
  if (sfx) glowCall(c, q => drawSetRing(q, sfx, t, true));
  c.restore(); HQ = false;
}
function legIn(E) { let n = 0; for (const k in E || {}) if (E[k] && E[k].r >= 4) n++; return n; }
function patternCoat(c, H, x, y, w, h) {
  const pc = H.pc || '#2f2f35';
  if (H.pat === 'dapple') { c.strokeStyle = shade(H.coat, .28); c.lineWidth = 1.7; for (let i = 0; i < 16; i++) { c.beginPath(); c.arc(x + hash(i) * w, y + hash(i + 40) * h, 2.6 + hash(i + 9) * 2.4, 0, TAU); c.stroke(); } }
  if (H.pat === 'spots') { c.fillStyle = '#f6f1ea'; ell(c, -34, -58, 16, 11); c.fillStyle = pc; for (let i = 0; i < 16; i++) ell(c, -48 + hash(i + 3) * 30, -68 + hash(i + 50) * 24, 1.5 + hash(i + 2) * 1.8, 1.3 + hash(i + 2) * 1.5); }
  if (H.pat === 'dots') { c.fillStyle = pc; for (let i = 0; i < 26; i++) ell(c, x + hash(i + 3) * w, y + hash(i + 50) * h, 1.2 + hash(i + 2) * 1.6, 1.1 + hash(i + 2) * 1.4); }
  if (H.pat === 'pinto') { c.fillStyle = '#f7f3ec'; c.beginPath(); c.moveTo(-24, -68); c.bezierCurveTo(-12, -70, -4, -60, -8, -50); c.bezierCurveTo(-11, -44, -4, -40, -9, -34); c.lineTo(-30, -33); c.bezierCurveTo(-36, -40, -28, -46, -34, -52); c.bezierCurveTo(-40, -60, -32, -66, -24, -68); c.fill(); c.beginPath(); c.moveTo(10, -40); c.bezierCurveTo(14, -48, 24, -46, 22, -38); c.bezierCurveTo(18, -34, 12, -34, 10, -40); c.fill(); }
  if (H.pat === 'glitter') sparkles(c, x + w / 2, y + h / 2, w / 2, h / 2, 6, 1, '#fff', 3);
  if (H.pat === 'zebra') { c.fillStyle = pc; for (let i = 0; i < 12; i++) { const bx = x + i * w / 11; c.beginPath(); c.moveTo(bx - 1.8, y); c.quadraticCurveTo(bx + 3, y + h * .5, bx - 2.4, y + h); c.lineTo(bx + 1, y + h); c.quadraticCurveTo(bx + 6, y + h * .5, bx + 1.6, y); c.fill(); } }
}
function drawManeDeco(c, md, t, H) {
  if (!md || md.fx === 'none' || md.fx === 'rainbow') return;
  if (LEGMANE[md.fx]) return legendMane(c, md, t);
  if (big(md)) return bigMane(c, md, t);
  for (let i = 1; i <= 9; i += 2) {
    const [mx, my] = bez(CREST[0], CREST[1], CREST[2], CREST[3], i / 10);
    if (md.fx === 'ribbons') { c.fillStyle = md.c1; c.beginPath(); c.moveTo(mx - 3, my); c.lineTo(mx - 8, my - 3); c.lineTo(mx - 8, my + 3); c.fill(); c.beginPath(); c.moveTo(mx - 3, my); c.lineTo(mx + 2, my - 3); c.lineTo(mx + 2, my + 3); c.fill(); c.fillStyle = md.c2; circ(c, mx - 3, my, 1.3); }
    if (md.fx === 'flowers') { c.fillStyle = i % 4 === 1 ? md.c1 : md.c2; for (let k = 0; k < 5; k++) circ(c, mx - 3 + Math.cos(k * 1.26) * 2.2, my + Math.sin(k * 1.26) * 2.2, 1.6); c.fillStyle = '#fff6c2'; circ(c, mx - 3, my, 1.1); }
    if (md.fx === 'pearls') { c.fillStyle = md.c1; circ(c, mx - 4, my + 2, 1.7); circ(c, mx - 6, my + 5, 1.5); c.fillStyle = md.c2; circ(c, mx - 2, my - 1, 1.4); }
    if (md.fx === 'bells') { c.fillStyle = '#ffd23f'; circ(c, mx - 4, my + 3, 2); c.fillStyle = '#e63946'; c.fillRect(mx - 5, my - 1, 2, 2); }
    if (md.fx === 'lights') { const a = (Math.sin(t * 4 + i) + 1) / 2; c.fillStyle = [md.c1, md.c2, '#ffe066'][i % 3]; c.globalAlpha *= .6 + a * .4; circ(c, mx - 4, my + 2, 1.8); c.globalAlpha /= .6 + a * .4; }
  }
  if (md.fx === 'glitter') sparkles(c, 20, -80, 16, 14, 6, t, '#fff7c2', 8);
  if (md.fx === 'fairy') { sparkles(c, 20, -80, 18, 16, 7, t, '#f0d0ff', 3); sparkles(c, -56, -38, 10, 14, 4, t, '#fff3b0', 6); }
}
function drawTack(c, E, t, withRider) {
  const pd = E.pad || ITEMS.d1, sd = E.sattel || ITEMS.s1;
  // Schabracke
  c.fillStyle = itemPaint(c, pd, -18, 0, 14, 0);
  c.beginPath(); c.moveTo(-19, -64); c.lineTo(13, -64); c.quadraticCurveTo(17, -50, 12, -40); c.quadraticCurveTo(-3, -37, -16, -40); c.quadraticCurveTo(-22, -51, -19, -64); c.fill();
  c.save(); c.clip();
  if (pd.fx === 'pegasus') { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-9, -48); c.quadraticCurveTo(-2, -59, 9, -57); c.quadraticCurveTo(3, -53, 5, -50); c.quadraticCurveTo(-1, -49, -9, -48); c.fill(); }
  else if (pd.custom) drawCustomPad(c, pd, t);
  else if (LEGPAD[pd.fx]) legendPad(c, pd, t);
  else if (big(pd)) bigPad(c, pd, t);
  else patternDots(c, pd, -16, -60, 26, 18, t, 5);
  c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(-20, -44, 36, 6);
  c.restore();
  c.strokeStyle = pd.c2; c.lineWidth = 1.3; c.setLineDash([2.4, 1.8]);
  c.beginPath(); c.moveTo(-17, -62); c.lineTo(11, -62); c.quadraticCurveTo(14, -50, 10, -42); c.quadraticCurveTo(-3, -39.5, -14, -42); c.quadraticCurveTo(-19, -51, -17, -62); c.stroke(); c.setLineDash([]);
  // Sattelgurt
  c.fillStyle = '#4a3a30'; c.fillRect(4, -50, 4, 14);
  // Sattel
  c.fillStyle = itemPaint(c, sd, -15, 0, 13, 0);
  c.beginPath(); c.moveTo(-15, -62); c.quadraticCurveTo(-17, -74, -10.5, -73); c.quadraticCurveTo(-2, -65.5, 6, -67.5); c.quadraticCurveTo(11.5, -73, 14, -66); c.lineTo(12, -60); c.lineTo(-13, -60); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.moveTo(-9, -70); c.quadraticCurveTo(-2, -65, 5, -66.5); c.lineTo(5, -65); c.quadraticCurveTo(-2, -63.5, -9, -68.5); c.fill();
  c.fillStyle = sd.fx === 'rainbow' ? '#ffd23f' : shade(sd.c1, -.2); rrect(c, -8, -62, 14, 15, 4); c.fill();
  if (sd.c2 && sd.fx !== 'dots') { c.strokeStyle = sd.c2; c.lineWidth = 1.1; seg(c, -13, -61, 12, -61); }
  if (sd.fx === 'dots') { c.fillStyle = sd.c2; for (let i = 0; i < 5; i++) circ(c, -11 + i * 5, -63, 1.1); }
  if (sd.fx === 'glitter') sparkles(c, 0, -66, 12, 4, 3, t, '#bfefff', 2);
  legendSaddle(c, sd, t); bigSaddle(c, sd, t); pieceGlow(c, pd, -3, -50, 23, 16, t, 9); pieceGlow(c, sd, -1, -66, 19, 10, t, 10);
  if (!withRider) { c.strokeStyle = '#3a2a22'; c.lineWidth = 1.2; seg(c, 0, -60, 1, -42); c.strokeStyle = '#b8bec8'; c.lineWidth = 2; seg(c, -2.5, -41, 4.5, -41); }
}
function drawCustomPad(c, pd, t) {
  const p = pd.custom;
  c.fillStyle = p.c2;
  if (p.pat === 'dots') for (let i = 0; i < 9; i++) circ(c, -15 + (i % 3) * 11 + (Math.floor(i / 3) % 2) * 5, -58 + Math.floor(i / 3) * 6, 1.6);
  if (p.pat === 'stripes') for (let i = 0; i < 4; i++) c.fillRect(-20, -60 + i * 6, 36, 2.2);
  if (p.pat === 'hearts') for (let i = 0; i < 6; i++) heartPath(c, -14 + (i % 3) * 11, -56 + Math.floor(i / 3) * 9, 2.2);
  if (p.pat === 'stars') for (let i = 0; i < 6; i++) starPath(c, -14 + (i % 3) * 11, -56 + Math.floor(i / 3) * 9, 2.8);
  if (p.pat === 'checks') for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) c.fillRect(-20 + i * 4.5, -62 + j * 5, 4.5, 5);
  if (p.letter) { c.fillStyle = p.c2; c.font = '900 11px "Baloo 2",sans-serif'; c.textAlign = 'center'; c.fillText(p.letter, 0, -47); c.textAlign = 'left'; }
  if (p.glitter) sparkles(c, -2, -52, 15, 8, 4, t, '#fff', 9);
}

// ---------- Reiterin (seitlich, in Pferde-Koordinaten) ----------
const ACC_BODY = { wings: 1, cape: 1, starcape: 1, scarf: 1 };
function drawRider(c, R, mode, ph, t, rp, mv) {
  const g = R.girl, E = R.eq, A = g;
  const lean = mv ? mv.lean : mode === 'run' ? .38 : mode === 'jump' ? .62 : (rp && rp.lean) || .05;
  const bounce = mv ? mv.seat : mode === 'run' ? Math.sin(ph * 2) * 1.1 : 0;
  const hx = -3, hy = -68 + bounce;
  const sx = hx + Math.sin(lean) * 21, sy = hy - Math.cos(lean) * 21;
  const kx = hx + 12, ky = hy + 9;
  const hdx = sx + Math.sin(lean) * 10 + 1, hdy = sy - Math.cos(lean) * 10 - 1;
  const acc = E.acc && E.acc.fx, flow = mode === 'stand' ? 0 : 1;
  const skin = A.skin, hair = A.hair, hair2 = A.hair2 || shade(A.hair, -.2);
  if (acc === 'wings') {
    c.save(); c.globalAlpha *= .85;
    c.fillStyle = E.acc.c1; c.beginPath(); c.moveTo(sx - 3, sy + 4); c.quadraticCurveTo(sx - 26, sy - 24 + Math.sin(t * 7) * 3, sx - 19, sy + 2); c.quadraticCurveTo(sx - 23, sy + 13, sx - 3, sy + 8); c.fill();
    c.fillStyle = E.acc.c2; c.beginPath(); c.moveTo(sx - 3, sy + 7); c.quadraticCurveTo(sx - 19, sy + 19, sx - 8, sy + 17); c.fill(); c.restore();
  }
  if (acc === 'starcape') drawStarCape(c, E.acc, sx, sy, hx, hy, flow, t);
  bigCape(c, E.acc, sx, sy, hx, hy, flow, t);
  if (acc === 'cape') { c.fillStyle = E.acc.c1; c.beginPath(); c.moveTo(sx - 2, sy); c.quadraticCurveTo(sx - 18 - 6 * flow, sy + 10 + Math.sin(t * 8) * 2 * flow, hx - 14 - 8 * flow, hy + 4 - 6 * flow); c.lineTo(hx - 2, hy); c.fill(); }
  drawHairBack(c, A.style, hdx, hdy, hair, hair2, flow, t, E);
  // Bein
  const pants = itemPaint(c, E.hose, hx, hy, kx, ky + 20);
  c.fillStyle = pants; tube(c, hx, hy, 9, kx, ky, 7.2);
  const fx = kx - 5, fy = ky + 15;
  tube(c, kx, ky, 7, fx, fy, 6);
  patternDots(c, E.hose, hx, hy - 3, 14, 12, t, 31); bigLeg(c, E.hose, hx, hy, kx, ky);
  const bt = E.stiefel; c.fillStyle = itemPaint(c, bt, kx, ky, fx, fy);
  tube(c, kx - 2, ky + 6, 7.2, fx, fy, 6.6);
  c.fillStyle = bt.fx === 'rainbow' ? '#6bd3ff' : bt.c1; ell(c, fx + 2.8, fy + 2.4, 5.4, 2.7);
  c.fillStyle = 'rgba(255,255,255,.25)'; ell(c, kx - 1.5, ky + 9, 1, 3, -.3); bigBoot(c, bt, kx, ky, fx, fy);
  if (bt.fx === 'stars' || bt.fx === 'glitter') sparkles(c, kx - 3, ky + 10, 3, 4, 2, t, bt.c2 || '#fff', 11);
  c.strokeStyle = '#3a2a22'; c.lineWidth = 1.2; seg(c, -1, -60, fx + 1, fy + 3); c.strokeStyle = '#b8bec8'; c.lineWidth = 2; seg(c, fx - 2, fy + 4.4, fx + 5.4, fy + 4.4);
  // Oberkörper
  const jk = E.jacke;
  c.fillStyle = itemPaint(c, jk, hx, hy, sx, sy);
  c.save(); c.translate(hx, hy); c.rotate(lean);
  c.beginPath(); c.moveTo(-6.5, 2); c.quadraticCurveTo(-8, -10, -6, -21); c.quadraticCurveTo(0, -25, 6, -21); c.quadraticCurveTo(7.5, -10, 6.5, 2); c.closePath(); c.fill();
  c.save(); c.clip(); if (jk.fx === 'wurst') pulliRider(c); patternDots(c, jk, -7, -22, 14, 22, t, 21); bigJacket(c, jk, t); c.fillStyle = 'rgba(0,0,0,.1)'; c.fillRect(-7, -22, 3.5, 24); c.restore();
  if (jk.fx === 'wurst') { c.strokeStyle = jk.c2; c.lineWidth = 2.4; c.lineCap = 'round'; seg(c, -4, -21, 5, -21); }
  else if (!big(jk)) { c.strokeStyle = jk.c2; c.lineWidth = 1.6; seg(c, 3.5, -20, 4.5, -4); c.fillStyle = jk.c2; c.beginPath(); c.moveTo(-2, -22); c.lineTo(3, -16); c.lineTo(5.5, -21.5); c.fill(); }
  c.restore();
  if (acc === 'clover') { c.fillStyle = '#3cc46b'; for (const [a2, b2] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) circ(c, sx + 2 + a2, sy + 9 + b2, 1.5); c.fillStyle = '#ffd23f'; circ(c, sx + 2, sy + 9, .8); }
  if (acc === 'scarf') { c.fillStyle = E.acc.c1; ell(c, sx + 1, sy + 1, 5.5, 2.8, lean); c.fillStyle = E.acc.c2; c.beginPath(); c.moveTo(sx - 3, sy); c.quadraticCurveTo(sx - 12 - 4 * flow, sy + 2 + Math.sin(t * 9) * 2, sx - 16 - 6 * flow, sy + 8 - 4 * flow); c.lineTo(sx - 9, sy + 6); c.fill(); }
  // Arm
  const hdX = mv ? mv.hx : mode === 'stand' ? 15 : 25, hdY = mv ? mv.hy : mode === 'stand' ? -73 : -75;
  const ex = (sx + hdX) / 2 + 1, ey = (sy + hdY) / 2 + 6;
  c.fillStyle = itemPaint(c, jk, sx, sy, ex, ey); tube(c, sx + 1, sy + 3, 5.8, ex, ey, 5); tube(c, ex, ey, 5, hdX - 2.5, hdY, 4.4); bigShoulder(c, jk, sx, sy); if (E.acc) bigCollar(c, E.acc, sx, sy, lean);
  const gl = E.hand; if (gl.fx === 'glow') { const gg = c.createRadialGradient(hdX, hdY, 1, hdX, hdY, 9); gg.addColorStop(0, rgba(gl.c1, .7)); gg.addColorStop(1, rgba(gl.c1, 0)); c.fillStyle = gg; circ(c, hdX, hdY, 9); }
  c.fillStyle = gl.fx === 'rainbow' ? '#ffb34d' : gl.c1; circ(c, hdX, hdY, 3.2);
  if (gl.fx === 'glitter' || gl.fx === 'hearts') sparkles(c, hdX, hdY, 3, 3, 1, t, '#fff', 13);
  bigGlove(c, gl, hdX, hdY);
  if (acc === 'bracelet') { c.fillStyle = E.acc.c1; circ(c, hdX - 4, hdY, 1.8); c.fillStyle = E.acc.c2; circ(c, hdX - 5.6, hdY + .4, 1.2); }
  // Kopf
  c.fillStyle = skin; tube(c, sx + 1, sy, 4, hdx - 1, hdy + 5, 3.6);
  circ(c, hdx, hdy, 8.4);
  c.fillStyle = shade(skin, -.1); ell(c, hdx - 2.5, hdy + 1.2, 1.8, 2.2);
  drawHairFrontSide(c, A.style, hdx, hdy, hair, hair2);
  riderFace(c, R.face || 'smile', hdx, hdy, hair, t); if (A.streak || A.freck || A.glas || A.ear) figurRider(c, A, hdx, hdy);
  if (acc === 'glasses') { c.fillStyle = E.acc.c1; heartPath(c, hdx + 5, hdy + .5, 2.6); c.strokeStyle = E.acc.c2; c.lineWidth = 1; seg(c, hdx + 2.2, hdy - .4, hdx - 3, hdy - 1); }
  drawHelmet(c, E.helm, hdx, hdy, t);
  drawAccHead(c, E.acc, hdx, hdy, t);
  if (E.acc) legendAccHead(c, E.acc, hdx, hdy, t);
  pieceGlow(c, E.hose, (hx + kx) / 2, (hy + ky) / 2, 12, 9, t, 11); pieceGlow(c, bt, (kx + fx) / 2, (ky + fy) / 2 + 3, 9, 11, t, 12); if (jk.fx !== 'wurst') pieceGlow(c, jk, (hx + sx) / 2, (hy + sy) / 2, 13, 15, t, 13);
  pieceGlow(c, gl, hdX, hdY, 8, 8, t, 14); pieceGlow(c, E.helm, hdx, hdy - 7, 14, 10, t, 15); if (E.acc && E.acc.fx !== 'none') pieceGlow(c, E.acc, ...(ACC_BODY[acc] ? [sx - 9, sy + 3, 17, 15] : [hdx - 2, hdy - 9, 12, 10]), t, 16);
}
function drawHairBack(c, style, hx, hy, hair, hair2, flow, t, E) {
  c.fillStyle = hair;
  const wob = Math.sin(t * 8) * 2 * flow;
  if (RIDHAIR[style]) RIDHAIR[style](c, hx, hy, hair, hair2, flow, wob);
  else if (style === 'braid' || style === 'twin') {
    const n = style === 'twin' ? 5 : 7;
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1), w2 = Math.sin(t * 7 - i) * 1.4 * flow;
      const bx = hx - 6 - i * (3 + 1.5 * flow) - k * 2, by = hy + 3 + i * (3.5 - 1.7 * flow) + w2;
      c.fillStyle = i % 2 ? hair2 : hair; ell(c, bx, by, 3.3 - k * .9, 2.7 - k * .6, .5);
    }
    c.fillStyle = (E.acc && E.acc.fx === 'bow') ? E.acc.c1 : '#ff6fa8'; circ(c, hx - 6 - (n - 1) * (3 + 1.5 * flow) - 2, hy + 3 + (n - 1) * (3.5 - 1.7 * flow), 1.7);
  } else if (style === 'pony') {
    c.beginPath(); c.moveTo(hx - 5, hy - 7); c.quadraticCurveTo(hx - 17 - 4 * flow, hy - 6 + wob, hx - 21 - 7 * flow, hy + 11 - 9 * flow + wob);
    c.quadraticCurveTo(hx - 12, hy + 4, hx - 5, hy); c.fill();
    c.fillStyle = hair2; strand(c, hx - 7, hy - 4, -12 - 5 * flow, 10 - 7 * flow + wob, 3, 2);
  } else if (style === 'open') {
    c.beginPath(); c.moveTo(hx - 6, hy - 6); c.quadraticCurveTo(hx - 14 - 6 * flow, hy + 4 + wob, hx - 12 - 10 * flow, hy + 20 - 8 * flow + wob); c.quadraticCurveTo(hx - 4, hy + 16, hx - 2, hy + 4); c.fill();
    c.fillStyle = hair2; strand(c, hx - 8, hy, -6 - 8 * flow, 16 - 8 * flow + wob, 3, 1);
  } else if (style === 'bun') {
    circ(c, hx - 8, hy - 6, 4.6); c.fillStyle = hair2; circ(c, hx - 9, hy - 7, 2);
  } else if (style === 'short') {
    c.beginPath(); c.ellipse(hx - 1.5, hy, 9.5, 9, 0, Math.PI * .45, Math.PI * 1.6); c.fill();
  }
}
function drawHairFrontSide(c, style, hx, hy, hair, hair2) {
  if (style === 'igel') return;
  c.fillStyle = hair; c.beginPath(); c.ellipse(hx - 1.5, hy - 3, 8.8, 6, -.2, Math.PI * .88, Math.PI * 2.04); c.fill();
  c.beginPath(); c.moveTo(hx + 1, hy - 7); c.quadraticCurveTo(hx + 8, hy - 7, hx + 7.5, hy - 2); c.quadraticCurveTo(hx + 4, hy - 4, hx + 1, hy - 3); c.fill();
  if (style === 'short' || style === 'open') { c.beginPath(); c.moveTo(hx - 7, hy - 2); c.quadraticCurveTo(hx - 9, hy + 6, hx - 5, hy + 9); c.lineTo(hx - 3, hy + 2); c.fill(); }
}
function drawHelmet(c, hm, hdx, hdy, t) {
  if (!hm) return;
  const fx = hm.fx;
  if (fx === 'witch') {
    c.fillStyle = hm.c1; ell(c, hdx, hdy - 6, 13, 3); c.beginPath(); c.moveTo(hdx - 7, hdy - 7); c.quadraticCurveTo(hdx - 2, hdy - 18, hdx - 8, hdy - 26); c.quadraticCurveTo(hdx + 4, hdy - 16, hdx + 7, hdy - 7); c.fill();
    c.fillStyle = hm.c2; c.fillRect(hdx - 7, hdy - 10, 14, 2.5); return;
  }
  if (fx === 'sunhat') { c.fillStyle = hm.c1; ell(c, hdx + 1, hdy - 5, 15, 3.6); ell(c, hdx, hdy - 8, 8, 5.5); c.fillStyle = hm.c2; c.fillRect(hdx - 8, hdy - 8, 16, 2.4); c.fillStyle = '#ff6fa8'; circ(c, hdx - 6, hdy - 8, 2.2); return; }
  const g = c.createLinearGradient(hdx - 8, hdy - 10, hdx + 8, hdy);
  if (fx === 'rainbow') { RAINBOW.forEach((col, i) => g.addColorStop(i / 5, col)); } else { g.addColorStop(0, shade(hm.c1, .25)); g.addColorStop(1, shade(hm.c1, -.12)); }
  c.fillStyle = g;
  c.beginPath(); c.arc(hdx, hdy - 1.2, 9.2, Math.PI * 1.02, Math.PI * 2.02); c.closePath(); c.fill();
  c.fillStyle = fx === 'rainbow' ? '#b48cff' : shade(hm.c1, -.28); ell(c, hdx + 8, hdy - 1, 4.6, 1.5, .12);
  c.strokeStyle = hm.c2; c.lineWidth = 1.3; c.beginPath(); c.arc(hdx, hdy - 1.2, 7, Math.PI * 1.15, Math.PI * 1.55); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.35)'; ell(c, hdx - 2.5, hdy - 7.4, 3, 1.2, -.3);
  c.strokeStyle = '#3a2a3a'; c.lineWidth = .9; seg(c, hdx + 2, hdy - 1, hdx + 3, hdy + 6.5);
  if (fx === 'stars' || fx === 'glitter') sparkles(c, hdx, hdy - 6, 7, 3, 3, t, fx === 'stars' ? hm.c2 : '#fff', 17);
  if (fx === 'hearts') { c.fillStyle = hm.c2; heartPath(c, hdx - 3, hdy - 6, 1.8); heartPath(c, hdx + 3, hdy - 7, 1.5); }
  if (fx === 'horn') { const hg = c.createLinearGradient(hdx + 2, hdy - 9, hdx + 8, hdy - 23); hg.addColorStop(0, '#ffd23f'); hg.addColorStop(1, '#ffb3d9'); c.fillStyle = hg; c.beginPath(); c.moveTo(hdx, hdy - 9.5); c.lineTo(hdx + 5, hdy - 10); c.lineTo(hdx + 7.5, hdy - 23); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = .7; for (let i = 1; i < 4; i++) seg(c, hdx + 1 + i * 1.6, hdy - 10 - i * 3.2, hdx + 4 + i * 1.3, hdy - 10.5 - i * 3.2); }
  if (fx === 'crown') { c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(hdx - 5, hdy - 9); c.lineTo(hdx - 4, hdy - 15.5); c.lineTo(hdx - 1, hdy - 11.5); c.lineTo(hdx + 1.5, hdy - 16.5); c.lineTo(hdx + 4, hdy - 11.5); c.lineTo(hdx + 6.5, hdy - 15); c.lineTo(hdx + 6, hdy - 8.5); c.fill(); c.fillStyle = '#7fe3ff'; circ(c, hdx + 1.5, hdy - 11.5, 1.3); }
  if (fx === 'pompom') { c.fillStyle = hm.c2; circ(c, hdx - 1, hdy - 11.5, 3.6); c.fillStyle = 'rgba(255,255,255,.4)'; circ(c, hdx - 2, hdy - 12.5, 1.3); }
  if (fx === 'bunny') { c.fillStyle = hm.c1; c.save(); c.translate(hdx - 2, hdy - 9); c.rotate(-.35); ell(c, 0, -7, 2.6, 7.5); c.fillStyle = '#ffb3d9'; ell(c, 0, -7, 1.2, 5.5); c.restore(); c.fillStyle = hm.c1; c.save(); c.translate(hdx + 2.5, hdy - 9); c.rotate(.15); ell(c, 0, -7, 2.6, 7.5); c.fillStyle = '#ffb3d9'; ell(c, 0, -7, 1.2, 5.5); c.restore(); }
  if (fx === 'antlers') { c.strokeStyle = '#8a5a2b'; c.lineWidth = 1.8; c.lineCap = 'round'; seg(c, hdx - 3, hdy - 9, hdx - 7, hdy - 17); seg(c, hdx - 5.5, hdy - 14, hdx - 9, hdy - 14.5); seg(c, hdx + 3, hdy - 9, hdx + 5, hdy - 17); seg(c, hdx + 4.3, hdy - 14, hdx + 8, hdy - 15); c.fillStyle = '#e63946'; circ(c, hdx + 9.5, hdy - 1, 1.4); }
  if (fx === 'flowers') { for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? hm.c2 : '#fff3b0'; circ(c, hdx - 7 + i * 3.6, hdy - 9 + Math.abs(i - 2) * 1.1, 1.9); } }
  if (fx === 'snow') { c.fillStyle = '#fff'; starPath(c, hdx - 2, hdy - 6, 2.6, .3); starPath(c, hdx + 3.5, hdy - 7.5, 1.8, .3); }
  legendHelm(c, hm, hdx, hdy, t); bigHelm(c, hm, hdx, hdy, t);
  if (fx === 'lantern') { const a = (Math.sin(t * 3) + 1) / 2; c.fillStyle = `rgba(255,214,120,${.5 + a * .5})`; circ(c, hdx - 2, hdy - 12, 2.8); c.strokeStyle = '#5a3a22'; c.lineWidth = .8; seg(c, hdx - 2, hdy - 9.5, hdx - 2, hdy - 8); }
}
function drawAccHead(c, a, hdx, hdy, t) {
  if (!a) return; const k = a.fx;
  if (k === 'bow') { c.fillStyle = a.c1; const bx = hdx - 8.5, by = hdy + 3; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx - 5, by - 4); c.lineTo(bx - 5, by + 3); c.fill(); c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + 4, by - 4); c.lineTo(bx + 4, by + 3); c.fill(); c.fillStyle = a.c2; circ(c, bx, by, 1.3); }
  if (k === 'clip') { c.fillStyle = a.c1; starPath(c, hdx - 7, hdy + 2, 3.3); }
  if (k === 'flowers') { for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? a.c1 : '#fff3b0'; circ(c, hdx - 7 + i * 3.6, hdy - 9.5 + Math.abs(i - 2) * 1.2, 2); } }
  if (k === 'tiara') { c.fillStyle = a.c2; c.beginPath(); c.moveTo(hdx - 4, hdy - 9); c.lineTo(hdx - 2, hdy - 14); c.lineTo(hdx, hdy - 10.5); c.lineTo(hdx + 2, hdy - 15.5); c.lineTo(hdx + 4, hdy - 10); c.lineTo(hdx + 6, hdy - 13); c.lineTo(hdx + 6, hdy - 8.5); c.fill(); sparkles(c, hdx + 2, hdy - 13, 4, 2, 2, t, '#fff', 19); }
  if (k === 'catears') { c.fillStyle = a.c1; c.beginPath(); c.moveTo(hdx - 6, hdy - 8); c.lineTo(hdx - 5, hdy - 15); c.lineTo(hdx - 1, hdy - 10); c.fill(); c.beginPath(); c.moveTo(hdx + 1, hdy - 10); c.lineTo(hdx + 4, hdy - 15.5); c.lineTo(hdx + 6, hdy - 8); c.fill(); }
}

// ---------- Mädchen-Porträt (von vorn) ----------
function drawGirl(c, x, y, s, A, o) {
  o = o || {}; const t = o.t || 0;
  const hair = A.hair, hair2 = A.hair2 || shade(A.hair, -.2), skin = A.skin, st = A.style;
  c.save(); c.translate(x, y); c.scale(s, s);
  const blink = (t % 4.2) > 4.05;
  // Haare hinten. Neue Frisuren stehen in figur.js.
  const N2 = HAIR2[st], K = N2 || A.fringe ? { h: hair, h2: hair2, sk: skin, t, A } : null;
  c.fillStyle = hair2;
  if (N2) N2.back(c, K);
  else if (st === 'open') { c.beginPath(); c.moveTo(-46, -10); c.quadraticCurveTo(-56, 50, -40, 84); c.lineTo(40, 84); c.quadraticCurveTo(56, 50, 46, -10); c.fill(); }
  else if (st === 'short') { c.beginPath(); c.ellipse(0, 0, 50, 50, 0, Math.PI * .85, Math.PI * 2.15); c.lineTo(40, 30); c.lineTo(-40, 30); c.fill(); }
  else { c.beginPath(); c.ellipse(0, -6, 46, 50, 0, Math.PI * .95, Math.PI * 2.05); c.lineTo(44, 24); c.lineTo(-44, 24); c.fill(); }
  if (st === 'pony') { c.fillStyle = hair; c.beginPath(); c.moveTo(30, -36); c.quadraticCurveTo(72, -30 + Math.sin(t * 2) * 3, 58, 30); c.quadraticCurveTo(48, 0, 34, -14); c.fill(); c.fillStyle = hair2; strand(c, 40, -28, 14, 40, 6, 6); }
  if (st === 'bun') { c.fillStyle = hair; circ(c, 0, -52, 18); c.fillStyle = hair2; circ(c, -5, -56, 6); }
  // Oberteil
  const top = o.top || A.top;
  c.fillStyle = top; c.beginPath(); c.moveTo(-60, 104); c.quadraticCurveTo(-58, 52, -22, 46); c.lineTo(22, 46); c.quadraticCurveTo(58, 52, 60, 104); c.fill();
  c.fillStyle = 'rgba(0,0,0,.08)'; c.beginPath(); c.moveTo(-60, 104); c.quadraticCurveTo(-58, 60, -40, 52); c.lineTo(-34, 104); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-17, 46); c.lineTo(0, 63); c.lineTo(17, 46); c.closePath(); c.fill();
  c.fillStyle = skin; c.fillRect(-9, 28, 18, 22); c.beginPath(); c.moveTo(-11, 46); c.lineTo(0, 58); c.lineTo(11, 46); c.fill();
  c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(-9, 28, 18, 8); if (A.jfx === 'wurst' && !o.top) pulliPortrait(c);
  // Kopf
  c.fillStyle = skin; if (A.face) faceShape(c, A.face); else ell(c, 0, -2, 41, 43); ell(c, -41, 3, 7, 9); ell(c, 41, 3, 7, 9);
  c.fillStyle = shade(skin, -.08); ell(c, -41, 3, 3.5, 5); ell(c, 41, 3, 3.5, 5);
  // Haare vorn
  c.fillStyle = hair;
  if (N2 && N2.own) N2.front(c, K); else if (A.fringe && FRINGE[A.fringe]) FRINGE[A.fringe](c, K); else {
  c.beginPath(); c.moveTo(-43, 6); c.quadraticCurveTo(-48, -48, 0, -48); c.quadraticCurveTo(48, -48, 43, 6); c.quadraticCurveTo(37, -22, 15, -27); c.quadraticCurveTo(6, -14, -8, -23); c.quadraticCurveTo(-26, -16, -35, -25); c.quadraticCurveTo(-41, -12, -43, 6); c.fill(); }
  if (N2 && N2.after) N2.after(c, K); if (A.streak) streaks2(c, A, st);
  if (!N2 || !N2.own) { c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.moveTo(-26, -40); c.quadraticCurveTo(-6, -48, 14, -42); c.quadraticCurveTo(-4, -42, -22, -34); c.fill(); }
  if (st === 'braid') { for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? hair2 : hair; ell(c, 39 + i * 2.5, 16 + i * 11, 9 - i * .6, 7, .25); } c.fillStyle = '#ff6fa8'; circ(c, 53, 85, 5); }
  if (st === 'twin') { for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? hair2 : hair; ell(c, sd * (40 + i * 2), 16 + i * 11, 8 - i * .6, 6.5, sd * .25); } c.fillStyle = '#7b61ff'; circ(c, -50, 72, 4.5); circ(c, 50, 72, 4.5); }
  if (st === 'open') { c.fillStyle = hair; c.beginPath(); c.moveTo(-43, 0); c.quadraticCurveTo(-52, 40, -44, 70); c.lineTo(-34, 40); c.fill(); c.beginPath(); c.moveTo(43, 0); c.quadraticCurveTo(52, 40, 44, 70); c.lineTo(34, 40); c.fill(); }
  if (st === 'pony' && !A.deko) { c.fillStyle = '#7b61ff'; starPath(c, -26, -31, 7); }
  if (st === 'short') { c.fillStyle = hair; c.beginPath(); c.moveTo(-43, 0); c.quadraticCurveTo(-48, 26, -36, 30); c.lineTo(-34, 6); c.fill(); c.beginPath(); c.moveTo(43, 0); c.quadraticCurveTo(48, 26, 36, 30); c.lineTo(34, 6); c.fill(); }
  // Gesicht
  if (A.eyes || A.lash) eyes2(c, A, blink); else if (blink) { c.strokeStyle = '#3b1f4a'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.arc(-16, 0, 8, .3, Math.PI - .3); c.stroke(); c.beginPath(); c.arc(16, 0, 8, .3, Math.PI - .3); c.stroke(); }
  else for (const ex of [-16, 16]) {
    c.fillStyle = '#fff'; ell(c, ex, 1, 9.5, 11);
    const ig = c.createRadialGradient(ex + 1, 5, 1, ex + 1, 3, 8); ig.addColorStop(0, shade(A.eye, .35)); ig.addColorStop(1, A.eye); c.fillStyle = ig; ell(c, ex + 1, 3, 7, 8);
    c.fillStyle = '#1f1426'; circ(c, ex + 1, 4, 3.8); c.fillStyle = '#fff'; circ(c, ex + 3.6, 0, 2.4); circ(c, ex - 1.2, 7, 1.1);
    c.strokeStyle = '#2a1a30'; c.lineWidth = 2.2; c.beginPath(); c.arc(ex, 1, 9.8, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    c.lineWidth = 1.6; seg(c, ex + (ex < 0 ? -8 : 8), -5, ex + (ex < 0 ? -11 : 11), -8);
  }
  if (A.brow) brows2(c, A); else { c.strokeStyle = shade(hair, -.2); c.lineWidth = 2.6; c.lineCap = 'round';
  seg(c, -24, -14, -9, -16); seg(c, 9, -16, 24, -14); }
  if (A.blush !== '0') { c.fillStyle = A.blush === '2' ? 'rgba(255,84,130,.6)' : 'rgba(255,110,150,.42)'; const q = A.blush === '2' ? 1.2 : 1; ell(c, -25, 17, 7.5 * q, 4.6 * q); ell(c, 25, 17, 7.5 * q, 4.6 * q); }
  if (A.freck || A.mole || A.cheek) skinMarks(c, A);
  if (A.nose) nose2(c, A); else { c.fillStyle = shade(skin, -.16); ell(c, 0, 11, 2.5, 1.7); }
  if (o.mouth === 'o') { c.fillStyle = '#a0304a'; ell(c, 0, 25, 6, 7); }
  else if (A.mouth) mouth2(c, A);
  else { c.fillStyle = '#a0304a'; c.beginPath(); c.moveTo(-11, 19); c.quadraticCurveTo(0, 34, 11, 19); c.quadraticCurveTo(0, 23, -11, 19); c.fill(); c.fillStyle = '#ff8fa8'; ell(c, 0, 26.5, 4, 2); }
  if (A.ear) ears2(c, A); if (A.glas) glasses2(c, A); if (A.deko && !o.helm) deko2(c, A);
  if (o.helm) { const hm = o.helm; c.fillStyle = hm.fx === 'rainbow' ? rainbowGrad(c, -48, 0, 48, 0) : hm.c1; c.beginPath(); c.arc(0, -10, 48, Math.PI * 1.04, Math.PI * 1.96); c.closePath(); c.fill(); c.fillStyle = shade(hm.c1, -.25); ell(c, 0, -12, 46, 5); }
  c.restore();
}
// Pferdekopf-Porträt (für Sticker & Listen)
function drawHorseHead(c, x, y, s, H, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  drawHorse(c, { x: -40, y: 70, h: Object.assign({}, H, { size: 1 }), mode: 'stand', t: t || 1, noShadow: 1 });
  c.restore();
}

// ---------- Gesichter ----------
const LEGMANE = { flame: 1, aurora: 1, starmane: 1, frost: 1, blossom: 1 };
function drawHorseEye(c, face, blink, H, hr) {
  const ex = 6, ey = -2.8;
  c.save(); c.translate(ex, ey); c.rotate(-(hr || 0) * .85); c.translate(-ex, -ey);
  eyeInner(c, face, blink, H, ex, ey);
  c.restore();
}
function eyeInner(c, face, blink, H, ex, ey) {
  c.lineCap = 'round';
  if (blink || face === 'joy') {
    c.strokeStyle = '#2a1f1a'; c.lineWidth = 1.3; c.beginPath();
    if (face === 'joy') c.arc(ex, ey + 2, 3.5, Math.PI * 1.12, Math.PI * 1.88); else c.arc(ex, ey - .9, 3.5, .3, Math.PI - .3);
    c.stroke(); c.lineWidth = .75; if (face === 'joy') { seg(c, ex - 2.9, ey - .6, ex - 4.6, ey - 2.4); seg(c, ex - 1.2, ey - 1.4, ex - 1.9, ey - 3.6); } else { seg(c, ex - 2.9, ey + 1.4, ex - 4.4, ey + 2.6); seg(c, ex - 1.3, ey + 2.2, ex - 1.8, ey + 3.8); }
    return;
  }
  const wide = face === 'surprised', ir = (H && H.eye) || '#4a2c1c', ew = wide ? 5 : 4.5, eh = wide ? 4.6 : 4.1;
  c.fillStyle = '#ffffff'; ell(c, ex, ey, ew, eh, -.2);
  c.save(); c.beginPath(); c.ellipse(ex, ey, ew, eh, -.2, 0, TAU); c.clip();
  const g = c.createRadialGradient(ex + .8, ey + 1.2, .3, ex + .5, ey + .3, 4); g.addColorStop(0, shade(ir, .55)); g.addColorStop(1, ir);
  c.fillStyle = g; ell(c, ex + .5, ey + .4, wide ? 2.8 : 3.6, wide ? 2.8 : 3.8, -.2);
  c.fillStyle = '#140c08'; ell(c, ex + .6, ey + .5, wide ? 1.3 : 2.15, wide ? 1.3 : 2.4, -.2);
  c.fillStyle = '#ffffff'; circ(c, ex + 1.9, ey - 1.1, 1.35); circ(c, ex - .6, ey + 1.9, .7);
  const lid = face === 'sleepy' ? .62 : face === 'angry' ? .4 : face === 'determined' ? .28 : 0;
  if (lid) { c.fillStyle = shade((H && H.coat) || '#a06a3a', .05); c.fillRect(ex - 6, ey - 6, 12, 1.9 + 8.2 * lid); }
  if (face === 'angry') { c.fillStyle = shade((H && H.coat) || '#a06a3a', .05); c.beginPath(); c.moveTo(ex - 6, ey - 6); c.lineTo(ex + 6, ey - 6); c.lineTo(ex + 6, ey + 1.5); c.lineTo(ex - 6, ey - 4); c.fill(); }
  c.restore();
  if (face === 'sad') { c.fillStyle = 'rgba(160,220,255,.9)'; ell(c, ex + 2, ey + 4.4, 1.1, 1.7); }
  c.strokeStyle = '#2a1f1a'; c.lineWidth = 1.1; c.beginPath(); c.arc(ex + .2, ey + .2 + (lid ? 8.2 * lid - 1.2 : 0), 4.5, Math.PI * 1.08, Math.PI * 1.95); c.stroke();
  if (face !== 'angry') { c.lineWidth = .85; seg(c, ex - 3.5, ey - 2, ex - 5.7, ey - 4); seg(c, ex - 2, ey - 3.5, ex - 3.3, ey - 6.3); seg(c, ex + .2, ey - 4.2, ex - .1, ey - 7); }
  if (face === 'angry' || face === 'determined') { c.lineWidth = 1.5; seg(c, ex - 4, ey - 8, ex + 4.2, ey - (face === 'angry' ? 3.6 : 5.6)); }
  if (face === 'sad' || face === 'surprised') { c.lineWidth = 1.2; seg(c, ex - 2.8, ey - (wide ? 7.4 : 5.4), ex + 3.4, ey - (wide ? 8 : 7.4)); }
}
function riderFace(c, f, hdx, hdy, hair, t) {
  const blink = (t % 3.9) > 3.78 && f !== 'laugh';
  c.lineCap = 'round';
  if (f === 'laugh' || blink) { c.strokeStyle = '#2a1f2a'; c.lineWidth = 1.1; c.beginPath(); if (f === 'laugh') c.arc(hdx + 4.3, hdy + 1.2, 1.5, Math.PI * 1.1, Math.PI * 1.9); else seg(c, hdx + 3, hdy + .6, hdx + 5.6, hdy + .6); c.stroke(); }
  else { c.fillStyle = '#2a1f2a'; ell(c, hdx + 4.3, hdy + .4, f === 'wow' ? 1.5 : 1.25, f === 'wow' ? 1.9 : 1.65); c.fillStyle = '#fff'; circ(c, hdx + 4.7, hdy - .3, .5); }
  c.strokeStyle = shade(hair, -.25); c.lineWidth = .9;
  if (f === 'focus') seg(c, hdx + 2.4, hdy - 2.9, hdx + 5.8, hdy - 1.9); else if (f === 'sad' || f === 'wow') seg(c, hdx + 2.6, hdy - 2.2, hdx + 5.6, hdy - 3.2); else seg(c, hdx + 2.6, hdy - 2.6, hdx + 5.6, hdy - 2.2);
  c.fillStyle = 'rgba(255,110,150,.5)'; circ(c, hdx + 3.8, hdy + 3.8, 1.9);
  c.strokeStyle = '#a0405a'; c.lineWidth = 1;
  if (f === 'laugh') { c.fillStyle = '#a0304a'; c.beginPath(); c.moveTo(hdx + 3.4, hdy + 3.4); c.quadraticCurveTo(hdx + 5.6, hdy + 7, hdx + 7.2, hdy + 3.2); c.closePath(); c.fill(); }
  else if (f === 'wow') { c.fillStyle = '#a0304a'; ell(c, hdx + 5.6, hdy + 4.6, 1.1, 1.5); }
  else if (f === 'sad') { c.beginPath(); c.arc(hdx + 5.3, hdy + 6, 1.9, -2.6, -.6); c.stroke(); }
  else if (f === 'focus') seg(c, hdx + 4, hdy + 4.4, hdx + 7, hdy + 4);
  else { c.beginPath(); c.arc(hdx + 5.3, hdy + 3.4, 2.1, .2, 1.6); c.stroke(); }
}
