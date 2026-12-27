'use strict';
// ===================== Rennen =====================
const G = { mode: 'title', W: 1, H: 1, dpr: 1, sc: 1, vw: 400, vh: 400, gy: 300, t: 0, safeT: 0, safeB: 0 };
const cv = $('stage'), cx = cv.getContext('2d');
const GRAV = 1500;
let HS = .8; // Größe der Pferde im Rennen (Kulisse 2: größer)
const R = {};
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  G.dpr = dpr; G.W = innerWidth; G.H = innerHeight;
  cv.width = Math.round(G.W * dpr); cv.height = Math.round(G.H * dpr);
  G.sc = Math.min(G.H / 400, G.W / (G.W < G.H ? 370 : 420)); G.vw = G.W / G.sc; G.vh = G.H / G.sc;
  G.gy = G.vh > 520 ? G.vh * .62 : G.vh - 84;
  const s = getComputedStyle($('safe')); G.safeT = (parseFloat(s.paddingTop) || 0) / G.sc; G.safeB = (parseFloat(s.paddingBottom) || 0) / G.sc;
}
// ---------- Level-Generator ----------
function genLevel(L, gemC, I, X) {
  if (X && X.lay) return X.lay();
  const r = rng(X ? X.seed : L * 977 + 31), D = I.D, mods = (X && X.mods) || [], orbs = X && (X.hpMax || X.kind === 'raid');
  const pairP = mods.includes('doppelt') ? .45 : 0, carP = mods.includes('karotten') ? .16 : .06;
  const obs = [], coins = [], items = [], ref = I.ev ? Math.max(0, I.L) : L;
  const kinds = [['low', 1], ['fence', 1]];
  const lr = I.ev || X ? Math.round(D * (NLEV - 1)) : L >= CL0 && L < NALL ? Math.round(I.q) : L;
  if (lr >= 2) kinds.push(['gap', .8]); if (lr >= 4) kinds.push(['mover', .7]); if (lr >= 7) kinds.push(['high', .8]); if (lr >= 11) kinds.push(['wide', .7]);
  const tot = kinds.reduce((a, k) => a + k[1], 0);
  const pk = () => { let v = r() * tot; for (const k of kinds) { v -= k[1]; if (v <= 0) return k[0]; } return 'low'; };
  const dims = { low: [34, 28], fence: [18, 42], high: [20, 58], wide: [84, 30], mover: [28, 26] };
  const mk = (kind, x) => {
    let w, h; if (kind === 'gap') { w = Math.round(64 + D * 88 + r() * 26); h = 0; } else [w, h] = dims[kind];
    const o = { x, w, h, kind }; if (kind === 'mover') { o.vx = (30 + r() * 30 + D * 45) * (mods.includes('flink') ? 1.6 : 1); o.rot = 0; }
    obs.push(o);
    if (kind !== 'mover' && r() < .75) { const n = 5, peak = Math.max(h, 18) + 36; for (let i = 0; i < n; i++) { const u = i / (n - 1); coins.push({ x: x - 34 + (w + 68) * u, y: 22 + Math.sin(u * Math.PI) * peak }); } }
    return o;
  };
  let x = 760; const end = I.len - 520;
  while (x < end) {
    const a = mk(pk(), x); let tail = x + a.w + (a.kind === 'mover' ? 120 : 0);
    if ((lr >= 16 || pairP) && r() < .1 + D * .25 + pairP && a.kind !== 'gap') { const b = mk(r() < .5 ? 'low' : 'fence', tail + 170 + r() * 50); tail = b.x + b.w; }
    const gap = Math.round(lerp(540, 300, D) + r() * 220 + (lr < 3 ? 140 : 0));
    const c0 = tail + 110, c1 = tail + gap - 110;
    if (c1 - c0 > 60) { const pat = r(), high = X ? pat >= .55 && pat < .8 : pat >= .3 && pat < .82; // normale Rennen: für die hohen Reihen muss man springen, dafür zählen sie mehr
      for (let cxp = c0; cxp < c1; cxp += 29) coins.push(high ? (X ? { x: cxp, y: 92 + 22 * D } : { x: cxp, y: 112 + 10 * D, v: HIGH_COIN }) : { x: cxp, y: pat < (X ? .55 : .3) ? 22 : 34 + Math.sin((cxp - c0) / 38) * 18 }); }
    const mid = tail + gap / 2, rr = r();
    if (rr < carP) items.push({ x: mid, y: 58, t: 'carrot' });
    else if (rr < carP + .04) items.push({ x: mid, y: 64, t: ['magnet', 'double', 'shield'][Math.floor(r() * 3)] });
    else if (orbs && rr < carP + .04 + .5) items.push({ x: mid + 10, y: 46 + r() * 70, t: 'orb' });
    const mr = r(); if (mr < .045) items.push({ x: mid - 52, y: 96 + r() * 30, t: 'perle' }); else if (mr < .11) items.push({ x: mid - 52, y: 70 + r() * 40, t: 'staub' });
    if (r() < .045 * gemC) items.push({ x: mid + 46, y: 118 + r() * 34, t: 'gem' });
    x = tail + gap;
  }
  if (!items.some(i => i.t === 'gem')) items.push({ x: I.len * .62, y: 130, t: 'gem' });
  if (!items.some(i => i.t === 'carrot')) items.push({ x: I.len * .5, y: 58, t: 'carrot' });
  if (!items.some(i => ['magnet', 'double', 'shield'].includes(i.t))) items.push({ x: I.len * .33, y: 64, t: 'magnet' });
  if (orbs) { const n = items.filter(i => i.t === 'orb').length; for (let k = n; k < 12; k++) items.push({ x: 900 + (I.len - 1600) * (k + .5) / 12, y: 120, t: 'orb' }); }
  const ok = coins.filter(cn => !obs.some(o => o.kind !== 'gap' && o.kind !== 'mover' && cn.x > o.x - 14 && cn.x < o.x + o.w + 14 && cn.y < o.h + 12)).sort((a, b) => a.x - b.x);
  obs.sort((a, b) => a.x - b.x);
  return { obs, coins: ok, items };
}
const sec1 = s => s.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' s';
const secD = (a, b) => sec1(Math.abs(Math.round(a * 10) - Math.round(b * 10)) / 10); // Abstand so, wie die beiden Zeiten angezeigt werden
const raceT = t => (t = Math.round(t * 10) / 10) < 60 ? sec1(t) : `${Math.floor(t / 60)}:${(t % 60).toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1, minimumIntegerDigits: 2 })} min`;
// Bestzeiten: bei einer Freundin das Duell, bei mehreren die Rangliste der Strecke
function timeDuel(L, mine, prev, gid) {
  const all = friendTimes(L); if (all.length > 1 || (all.length && gid && xmasTimes(L).length)) return timeRank(L, mine, prev, gid);
  const fr = all.length ? all[0].t : null, row = (n, t, win) => `<div class="tdu ${win ? 'win' : ''}"><span>${esc(n)}</span><b>${t ? raceT(t) : '–'}</b></div>`; if (!mine && fr == null) return '';
  const d = fr != null && mine ? Math.abs(Math.round(mine * 10) - Math.round(fr * 10)) / 10 : 0, now2 = prev !== undefined, name = all.length ? all[0].f.name : '';
  const txt = fr != null ? (!mine ? `Schaffst du es schneller als ${esc(name)}?` : d < .05 ? 'Genau gleich schnell!' : mine < fr ? `Du ${now2 ? 'warst' : 'bist'} ${sec1(d)} schneller als ${esc(name)}!` : `${esc(name)} ${now2 ? 'war' : 'ist'} ${sec1(d)} schneller. ${now2 ? 'Gleich nochmal?' : 'Holst du ' + pf(all[0].f, 'sie', 'ihn') + ' ein?'}`) : '';
  return `<div class="tduel"><div class="tdus">${row(now2 ? 'Deine Zeit' : 'Deine Bestzeit', mine, fr != null && mine && d > 0 && mine < fr)}${fr != null ? row(`Bestzeit von ${name}`, fr, !mine || (d > 0 && fr < mine)) : ''}</div>${txt ? `<p>${txt}</p>` : ''}${fr != null && !now2 && feat('geist') ? `<p class="muted small">${esc(name)} reitet als Geist mit. Für Platz und Sterne zählen nur die Gegnerinnen.</p>` : ''}${bestTxt(mine, prev)}</div>`;
}
function bestTxt(mine, prev) { const t = prev === undefined ? '' : !prev ? 'Deine erste Zeit auf dieser Strecke' : mine < prev - .049 ? `Neue Bestzeit! ${sec1(prev - mine)} schneller als bisher` : `Deine Bestzeit: ${raceT(prev)}`; return t ? `<p class="muted small">${t}</p>` : ''; }
// Alle Bestzeiten einer Strecke, die schnellste zuerst. Gleiche Zeiten (auf die Zehntelsekunde) teilen sich den Platz.
const timeRows = (L, best) => placed(friendTimes(L).map(x => ({ n: x.f.name, t: x.t, f: x.f })), best);
const xmasRows = L => { const l = xmasTimes(L).map(x => ({ n: x.f.name, t: x.t, f: x.f, g: x.g })); return placed(l, L < XMAS_MAX ? S.bestAlt[L] : 0); };
function placed(l, best) {
  if (best) l.push({ n: 'Du', t: best, me: 1 });
  l.sort((a, b) => a.t - b.t || (a.me ? -1 : 1)); l.forEach((x, i) => { x.p = i && Math.round(x.t * 10) === Math.round(l[i - 1].t * 10) ? l[i - 1].p : i + 1; }); return l;
}
// Mit gid (vor dem Rennen) kann man antippen, wer als Geist mitreitet
// Bei vielen Freunden stehen die ersten drei, du selbst und wer direkt vor dir liegt oben, der Rest lässt sich aufklappen.
function timeList(rows, gid) {
  if (rows.length <= 5) return `<div class="trank">${timeRow(rows, gid)}</div>`; const i = rows.findIndex(x => x.me), top = rows.filter((x, k) => k < 3 || x.me || k === i - 1 || (gid && x.f && gidOf(x) === gid)), rest = rows.filter(x => !top.includes(x));
  return `<div class="trank">${timeRow(top, gid)}</div>${rest.length ? `<details class="tmore"><summary>${rest.length} weitere</summary><div class="trank">${timeRow(rest, gid)}</div></details>` : ''}`;
}
const gidOf = x => x.g || x.f.id;
const timeRow = (rows, gid) => `${rows.map(x => { const t = gid && x.f ? 'button' : 'div'; return `<${t} class="${x.me ? 'me' : ''}${t === 'button' && gidOf(x) === gid ? 'on' : ''}" ${t === 'button' ? `data-m="ghost" data-v="${gidOf(x)}"` : ''}><i class="p${x.p}">${x.p}</i><span>${esc(x.n)}</span>${t === 'button' ? `<em>${ico('ghost')}</em>` : ''}<b>${raceT(x.t)}</b></${t}>`; }).join('')}`;
function timeRank(L, mine, prev, gid) {
  const now2 = prev !== undefined, best = now2 ? (prev ? Math.min(prev, mine) : mine) : mine, rows = timeRows(L, best), i = rows.findIndex(x => x.me), up = i > 0 ? rows.slice(0, i).reverse().find(x => x.p < rows[i].p) : null; let t;
  if (!best) t = `Du hast hier noch keine Zeit. Wen holst du dir zuerst?`;
  else if (now2 && prev && mine < prev && rows[i].p < timeRows(L, prev).find(x => x.me).p) t = `Von Platz ${timeRows(L, prev).find(x => x.me).p} auf Platz ${rows[i].p}!`;
  else t = up ? `${esc(up.n)} ist ${secD(best, up.t)} schneller. ${now2 ? 'Gleich nochmal?' : `Holst du ${pfE(up.f, 'sie', 'ihn')} ein?`}` : rows.length > 1 && rows[1].p > 1 ? `Du bist ${meSex() === 'm' ? 'der' : 'die'} Schnellste, ${secD(rows[1].t, best)} vor ${esc(rows[1].n)}!` : 'Ihr teilt euch den ersten Platz!';
  return `<div class="tduel">${now2 ? `<div class="tdus"><div class="tdu ${!prev || mine < prev - .049 ? 'win' : ''}"><span>Deine Zeit</span><b>${raceT(mine)}</b></div></div>` : ''}${timeList(rows, gid)}<p>${t}</p>${gid ? `<p class="muted small">Tippe an, wer als Geist mitreitet ${ico('ghost')}<br>Für Platz und Sterne zählen nur die Gegnerinnen.</p>` : bestTxt(mine, prev)}</div>`;
}
// Die Zeiten von Weihnachten zu dieser Strecke, vor dem Rennen mit Geist zum Antippen
function xmasTimeBox(L, gid, now2) {
  const rows = xmasRows(L); if (!rows.length) return ''; const fresh = !friendTimes(L).length;
  const list = `${timeList(rows, gid)}${!now2 && fresh && !S.best[L] ? '<p>Wer holt sich hier die erste neue Bestzeit?</p>' : ''}<p class="muted small">So schnell wart ihr mit den alten Werten.${gid && fresh && rows.some(x => x.f) ? ` Tippe an, wer als Geist mitreitet ${ico('ghost')} Für Platz und Sterne zählen nur die Gegnerinnen.` : ''}</p>`;
  return fresh ? `<div class="tduel xbox"><b class="f">Weihnachts-Rekorde</b>${list}</div>` : `<details class="tduel xbox"><summary><b class="f">Weihnachts-Rekorde</b></summary>${list}</details>`;
}
// Wer reitet als Geist mit? Die Nächstschnellere. Bist du vorne, die engste Verfolgerin.
function ghostPick(L, mine) { if (!feat('geist')) return null; const l = friendTimes(L), x = xmasTimes(L); if (!l.length) return x.length ? x[x.length - 1].g : null; if (!mine) return l[l.length - 1].f.id; const up = l.filter(x => x.t < mine); return (up.length ? up[up.length - 1] : l[0]).f.id; }
function rivalLook(seed) {
  const hairs = [['#2a1a10', '#1a100a'], ['#c0392b', '#8e2a20'], ['#f2d27a', '#d9b04a'], ['#7a4a2b', '#5a3018'], ['#111111', '#000000']];
  const tops = ['#3d8bd9', '#ff9f43', '#7b61ff', '#3cc46b', '#e63946', '#2bb3a3'];
  const hh = hairs[Math.floor(hash(seed) * hairs.length)], top = tops[Math.floor(hash(seed + 3) * tops.length)];
  const fake = (c1, c2) => ({ c1, c2: c2 || '#ffffff', fx: '' });
  const pool = HORSES.filter(h => h.price > 0 && h.id !== 'rainbow');
  const H = pool[Math.floor(hash(seed + 7) * pool.length)];
  return {
    h: Object.assign({}, H, { size: .95 }),
    girl: { hair: hh[0], hair2: hh[1], style: ['pony', 'braid', 'bun', 'open'][Math.floor(hash(seed + 1) * 4)], eye: '#4a3a2a', skin: ['#f8d6c0', '#e0ac85', '#a8714a', '#f3cdb3'][Math.floor(hash(seed + 2) * 4)], top },
    eq: { helm: fake('#2b2b35', '#888'), jacke: fake(top), hose: fake('#f2f2f2', '#ddd'), stiefel: fake('#1c1c22'), hand: fake('#2b2b35'), acc: { fx: 'none' } },
    gear: { pad: fake(top), sattel: ITEMS.s1, trense: ITEMS.t1 }
  };
}
// ---------- Geisterrennen ----------
function encodeGhost(px, py) { const n = px.length, b = new Uint8Array(n * 3); for (let i = 0; i < n; i++) { const v = Math.min(65535, Math.round(px[i] / 4)); b[i * 3] = v & 255; b[i * 3 + 1] = v >> 8; b[i * 3 + 2] = Math.min(255, Math.round(py[i])); } let s = ''; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); }
function decodeGhost(str) { try { const s = atob(str), n = s.length / 3, px = new Float32Array(n), py = new Float32Array(n); for (let i = 0; i < n; i++) { px[i] = (s.charCodeAt(i * 3) | s.charCodeAt(i * 3 + 1) << 8) * 4; py[i] = s.charCodeAt(i * 3 + 2); } return { px, py }; } catch (e) { return null; } }
const GHOST_DT = .2;
// ---------- Gegnerinnen ----------
// Ein bis zwei starke Gegnerinnen pro Rennen, jede mit zufälliger Tagesform. Ihr Tempo richtet sich danach, was das eigene
// Pferd auf dieser Strecke schaffen kann. Training und Ausrüstung helfen trotzdem: Wer besser ausgestattet ist, als es das
// Level erwartet, bekommt etwas Vorsprung – und kann frühere Strecken später leichter gewinnen.
const HIGH_COIN = 1.5, RIVAL_EASY = [1.04, 1.015]; // die ersten beiden Rennen etwas leichter, zum Reinkommen
const FORM_N = ['gut in Form', 'stark in Form', 'in Topform'];
// Durchschnittstempo, das mit Ausdauer und Karotten über die ganze Strecke zu halten ist
function paceOf(P, len, carrots) {
  const Q = [[-6 * P.regen, 158], [2.2, 212], [7.5, 268], [14, 334]]; let v = 230 * P.spd;
  for (let k = 0; k < 8; k++) { const b = P.stMax * (1 + CARROT_PACE * carrots) / (len / v * P.drain); let i = 0; while (i < 2 && b > Q[i + 1][0]) i++; v = lerp(Q[i][1], Q[i + 1][1], clamp((b - Q[i][0]) / (Q[i + 1][0] - Q[i][0]), 0, 1)) * P.spd; }
  return v;
}
const paceExpected = L => paceStats(5 + L * .2, 5 + L * .2);
// S.pace ist gelernt: Wie schnell ist diese Reiterin im Vergleich zur Rechnung oben? Wer viel Turbo reitet und kaum stürzt, hat
// etwa .95, wer noch übt, etwa 1.1. So sind die Gegnerinnen für jede fordernd, egal wie sie reitet (siehe learnPace).
const CARROT_PACE = .3, PACK = [1.035, 1.1]; // PACK: Zielzeit der übrigen Gegnerinnen
function setRivals(rivals, P, I, lv) {
  const car = lv.items.filter(i => i.t === 'carrot').length, mine = paceOf(P, I.len, car), exp = paceOf(paceExpected(I.ev ? Math.max(3, S.maxL) : I.q), I.len, car);
  R.par = I.len / mine + .4; // Zeit eines guten Ritts mit genau diesem Pferd
  if (!I.ev && isProfi(I.L)) { profiRivals(rivals.filter(r => !r.ghost).sort(() => Math.random() - .5), I, car, (1 - .012 * (I.hero || 0)) / (blitzId() === 'rueckenwind' ? 1.1 : 1)); rivals.filter(r => !r.ghost).forEach(r => rivalInit(r, I)); return; }
  const par = R.par * (S.pace || 1) * clamp(Math.pow(mine / exp, .3), .97, 1.35) * (1 - .012 * (I.hero || 0)), easy = I.ev ? 1 : RIVAL_EASY[I.L] || 1;
  // Nach mehreren Rennen ohne Sieg treten schwächere an, nach einer Siegesserie etwas stärkere
  const row = S.row || 0, mercy = row < 0 ? Math.min(.08, (-row - 1) * .015) : -Math.min(.05, Math.max(0, row - 1) * .015);
  const npc = rivals.filter(r => !r.ghost).sort(() => Math.random() - .5), n = !feat('stark') ? 0 : row < -2 || Math.random() < .5 ? 1 : 2; // Schalter „stark“ aus: nur gemütliche Gegnerinnen
  npc.forEach((r, i) => {
    r.strong = i < n; const f = Math.random(); r.form = r.strong ? (f > .75 ? 2 : f > .35 ? 1 : 0) : -1;
    r.T0 = r.T = par * easy * (r.strong ? RIVAL_FORM[0] - (RIVAL_FORM[0] - RIVAL_FORM[1]) * f + mercy : PACK[0] + Math.random() * (PACK[1] - PACK[0]) + Math.max(0, mercy)); rivalInit(r, I);
  });
}
function rivalInit(r, I) { r.T = r.T0; r.pull = 0; r.v = I.len / r.T; r.kick = (Math.random() - .5) * .22; r.wob = Math.random() * 6; if (r.strong) r.col = '#d62f4b'; } // kick: die eine startet schnell, die andere dreht am Ende auf
function learnPace() { if (R.X || R.live || R.wind || !R.par) return; const q = clamp(R.t / R.par, .8, 1.2); skillAdd(clamp(R.t / R.par * (R.L < NALL && isProfi(R.L) ? PROFI.ref / profiZ(R.L) : 1), .8, 1.35)); S.pace = S.pace ? lerp(S.pace, q, .35) : lerp(1, q, .6); }
// Dranbleiben: Reitet man weit voraus, legt sie zu, liegt man weit zurück, lässt sie etwas nach (höchstens 4 % der Zeit)
function rivalPull(r, dt) { const d = R.px - r.x, w = clamp((Math.abs(d) - 160) / 700, 0, 1) * Math.sign(d); r.pull += (w - r.pull) * Math.min(1, dt * .6); r.T = r.T0 * (1 - (isProfi(R.L) ? PROFI.pull : .04) * r.pull); r.v = R.len / r.T; }
function strongTxt() { const s = R.rivals.filter(r => r.strong); return s.length === 1 ? `\n${s[0].name} ist heute ${FORM_N[s[0].form]}!` : s.length ? `\nHeute stark: ${s.map(r => r.name).join(' und ')}!` : ''; }
// Überholen kurz ansagen und den Endspurt ankündigen
function rivalNews() {
  if (R.tut || R.X || R.live || R.fin || R.over || R.px < 700) return;
  const s = R.rivals.filter(r => r.strong); if (!s.length) return; const b = s.reduce((a, r) => r.x > a.x ? r : a), d = R.px - b.x, now2 = d > 34 ? 1 : d < -34 ? -1 : R.lead;
  if (now2 !== R.lead) { if (R.lead && !R.banner && R.t - (R.newsT || 0) > 4.5) { R.newsT = R.t; setBanner(now2 > 0 ? 'Du führst!' : `${b.name} zieht vorbei!`, 1.1); if (now2 > 0) SFX.up(); } R.lead = now2; }
  if (!R.sprint && R.px > R.len - 1700) { R.sprint = true; if (Math.abs(d) < 420) { setBanner(d > 0 ? `Endspurt!\n${b.name} ist dir auf den Fersen!` : `Endspurt!\nHol dir ${b.name}!`, 1.6); SFX.power(); } }
}
// Starke Gegnerin außerhalb des Bildes: kleiner Pfeil mit Abstand am Rand
function rivalHud(c) {
  if (R.X || R.live || R.fin || R.over || R.tut) return; const vw = G.vw, Z = R.w.look2 ? R.zm : 1, vz = vw / Z, px0 = R.w.look2 ? Math.max(G.vh > G.vw ? 66 : 74, vz * .22) : Math.max(62, vw * .17);
  let L = 0, Q = 0; R.rivals.filter(r => r.strong).sort((a, b) => Math.abs(a.x - R.px) - Math.abs(b.x - R.px)).forEach(r => {
    const sx = r.x - R.px + px0, m = Math.round(Math.abs(r.x - R.px) / 20), right = sx > vz + 20; if (!right && sx > -40) return;
    const txt = right ? `${r.name} ${m} m ▶` : `◀ ${r.name} ${m} m`; c.font = '800 12px Nunito,sans-serif'; const w = c.measureText(txt).width + 18, x = right ? vw - 8 - w : 8, y = G.gy * .72 - (right ? Q++ : L++) * 24;
    c.fillStyle = right ? 'rgba(214,47,75,.92)' : 'rgba(59,31,74,.72)'; rrect(c, x, y - 11, w, 20, 10); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(txt, x + w / 2, y + 3.5);
  });
}
// Bis etwa zur Mitte bleiben die Gegnerinnen in Sichtweite, die Tagesform zeigt sich nur in wenigen Metern. Danach reitet jede
// ihr eigenes Rennen und kommt genau nach ihrer Zeit r.T ins Ziel – der Endspurt entscheidet also ehrlich.
function rivalV(r, t) {
  const u = clamp(t / r.T, 0, 1), plan = r.x0 + (R.len - r.x0) * (u + r.kick * u * (1 - u)), q = clamp((u - .58) / .34, 0, 1), k = q * q * (3 - 2 * q), d = plan - R.px;
  const near = R.px + (r.strong ? 200 * Math.tanh(d / 420) + 75 * Math.sin(t * .42 + r.wob) : 260 * Math.tanh(d / 600) - 150 + 40 * Math.sin(t * .3 + r.wob)), on = Math.min(1, t / 3);
  const to = lerp(plan, near, on * (1 - k)), pv = r.v * (1 + r.kick * (1 - 2 * u)), v = lerp(pv, R.spd, on * (1 - k));
  return u >= 1 ? Math.max(r.v, (R.len - r.x) * 4) : clamp(v + (to - r.x) * 1.2, r.v * .35, Math.max(r.v * 1.7, R.spd * 1.12));
}
const RIVAL_FORM = [1.02, .925]; // Zielzeit im Vergleich zu einem guten Ritt: von … bis
// ---------- Start ----------
async function startRace(L, ghostRaw, X) {
  if (!X && isHaus(L)) HROOM = Math.floor(L / LPW); // danach geht es zurück in diesen Raum
  decayAll();
  const I = X ? X.I : blitzLevel(heroAdjust(levelInfo(L), S.hero.sel || 0)), P = raceParams(S.active, I.w, X), lv = genLevel(L, P.gemC, I, X);
  const mods = (X && X.mods) || [], wind = !X && S.tut.race && raceDay() && windN() > 0; if (wind) { P.startShield = true; P.startMagnet = true; }
  if (mods.includes('gegenwind')) P.spd *= .9; if (mods.includes('rueckenwind')) P.spd *= 1.12; if (mods.includes('muede')) P.drain *= 1.35;
  if (mods.includes('herz')) P.hearts = Math.max(1, P.hearts - 1); if (mods.includes('gold')) P.coin *= 2;
  const r1 = rivalLook(L * 3 + 1), r2 = rivalLook(L * 3 + 2), r3 = rivalLook(L * 3 + 5);
  const rivals = [
    { name: 'Lotte', x: -40, v: (I.r1 + I.r2) / 2 * .97, look: r3, lane: -14, ph: 1, col: '#ff9f43' },
    { name: I.ev ? 'Mia' : I.w.rivals[0], x: -80, v: I.r1, look: r1, lane: -26, ph: 2, col: '#3d8bd9' },
    { name: I.ev ? 'Emma' : I.w.rivals[1], x: -120, v: I.r2, look: r2, lane: -38, ph: 3, col: '#7b61ff' }
  ];
  // Der Geist einer Freundin reitet nur mit. Platz, Sterne und Belohnungen hängen allein von den drei Gegnerinnen ab, die es
  // mit und ohne Freundinnen gibt. So bleibt jede Strecke schaffbar, egal wie stark die anderen schon sind.
  let ghost = null;
  const gf = ghostRaw && friendBy(ghostRaw.f);
  if (gf) {
    const g = decodeGhost(ghostRaw.data), pub = gf.public || {};
    if (g && g.px.length > 3) {
      const fh = pub.active && pub.active.def ? pub.active.def : HORSE.hafi;
      ghost = { name: gf.name, fid: gf.id, xm: ghostRaw.xm, ghost: g, time: ghostRaw.time, x: 0, look: { h: fh, girl: lookFromPublic(pub), eq: clothFrom(pub.eq || START_EQ, pub.rar), gear: gearFrom(pub.eq || START_EQ, pub.custom, pub.rar) }, lane: -5, ph: 1, col: '#ff5fa2', friend: true };
      rivals.unshift(ghost);
    }
  }
  if (X) { rivals.length = 0; rivals.push(...(X.les ? lessonRivals(X, P) : [specialRival(X, I)])); } else setRivals(rivals, P, I, lv);
  rivals.forEach(r => { r.y = 0; r.vy = 0; r.fin = null; r.x0 = r.x; });
  Object.assign(R, {
    L, I, w: I.w, ghostRaw, obs: lv.obs, coins: lv.coins, items: lv.items, len: I.len, nCoins: lv.coins.length, P, rivals, ghost,
    px: 0, y: 0, vy: 0, ground: true, airJ: 0, tier: P.startTurbo ? 4 : 2, spd: 0, st: P.stMax, hearts: P.hearts, inv: 0,
    shN: P.startShield ? 1 : 0, shT: P.startShield ? 999 : 0, mag: P.startMagnet ? 8 : 0, dbl: 0, turbo: P.startTurbo,
    coinV: 0, coinN: 0, gems: 0, crashes: 0, jumps: 0, pups: 0, turboT: 0, t: 0, ph: 0, fin: false, over: false, endT: 0, stumble: 0, exh: false, jbuf: 0,
    fx: [], fl: [], amb: [], help: false, paused: false, banner: null, shake: 0, place: 0, fplace: 0, done: false,
    gx: [], gy: [], gT: 0, X: X || null, boss: X && (X.hpMax || X.kind === 'raid') ? rivals[0] : null, mods, coinCnt: 0, phoenix: P.phoenix || 0, mpick: {}, dmg: 0, shots: [], fogT: 0, cleared: 0, hopV: 0, trailT: 0, bonusV: 0,
    tut: L === 0 && !S.tut.race ? { step: 0, t: 0 } : null, live: null, sprint: false, newsT: 0, sch: X && X.les ? { id: X.les.id, n: 0, need: X.les.need, done: false } : null, gapN: '', wind, windC: false, fly: X ? null : flyWaves(I, lv.obs, L + 1)
  });
  if (S.boost) { S.boost = null; save(); }
  const AMBN = { butterfly: 10, gull: 8, firefly: 26, snow: 60, petal: 36, feather: 16, bubble: 18, rain: 50, wind: 14, sand: 30, dust: 12, drops: 30, leaves: 26, hearts: 16, shooting: 3, sparkle: 26, steam: 12, none: 0 };
  for (let i = 0; i < (AMBN[R.w.part] || 0); i++) R.amb.push(newAmb(true));
  HS = R.w.look2 ? 1 : .8; R.gait = 0; R.jb = 0; R.zm = 1.42; R.lift = 0; R.lt = 0;
  if (R.w.look2) stage2For(R.w, L);
  G.mode = 'race'; showScreen('racehud');
  if (R.tut) setBanner('Wische nach rechts → schneller!\nJe schneller, desto mehr Münzen.', 99);
  else if (X) setBanner(X.ban ? X.ban : X.kind === 'raid' ? `${X.name}!\nSammle Funkensterne und wirf sie!` : X.kind === 'boss' ? `${X.name}\nSammle Funkensterne – sie bremsen das Bosspferd!` : `Sternenturm · ${I.name}${mods.length ? '\n' + mods.map(m => TOWER_MOD[m].n).join(' · ') : ''}`, 3);
  else setBanner(`${I.w.land === 'Event' ? 'Event' : I.w.land} · ${I.name}${I.hero ? ' · ' + HERO_N[I.hero] : ''}` + strongTxt() + (ghost ? `\n${ghost.name} reitet als Geist mit (${ghost.xm ? 'Weihnachten: ' : ''}${raceT(ghost.time)})` : ''), 3.2);
  if (P.md.k === 'grumpy' || P.md.k === 'angry') float(`${horseState().name} ist ${P.md.n.toLowerCase()} …`, '#ffd1e3', 40);
  if (wind) float('Ausgeruht!', '#ffe68a', 60, 1);
  R.lead = null; if (ghost) track('ghost');
  raceMusic(); SFX.neigh();
}
function setBanner(txt, dur) { R.banner = { txt, t: dur }; }
function float(txt, col, dy, big) { R.fl.push({ x: R.px + 10, y: R.y + 110 + (dy || 0), txt, col: col || '#fff', t: 1.3, big }); }
// ---------- Steuerung ----------
let ptr = null;
cv.addEventListener('pointerdown', e => {
  if (G.mode !== 'race' || R.paused || R.done) return; audio();
  ptr = { x: e.clientX, y: e.clientY, ax: e.clientX, t: performance.now(), sw: false, j: false }; e.preventDefault();
}, { passive: false });
cv.addEventListener('pointermove', e => {
  if (!ptr) return;
  const dx = e.clientX - ptr.ax, dy = e.clientY - ptr.y;
  if (Math.abs(dx) > 34 && Math.abs(dx) > Math.abs(e.clientY - ptr.y) * 1.1) { ptr.sw = true; ptr.ax = e.clientX; changeTier(dx > 0 ? 1 : -1); }
  else if (!ptr.sw && !ptr.j && dy < -42 && Math.abs(dy) > Math.abs(e.clientX - ptr.x)) { ptr.j = true; ptr.sw = true; jump(); }
});
window.addEventListener('pointerup', () => { if (!ptr) return; if (!ptr.sw && !ptr.j) jump(); ptr = null; });
window.addEventListener('pointercancel', () => ptr = null);
window.addEventListener('keydown', e => {
  if (G.mode !== 'race' || R.done) return;
  if (e.key === 'Escape' || e.key === 'p') { togglePause(); return; }
  if (R.paused) return;
  if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w') { e.preventDefault(); jump(); }
  if (e.key === 'ArrowRight' || e.key === 'd') changeTier(1);
  if (e.key === 'ArrowLeft' || e.key === 'a') changeTier(-1);
});
function changeTier(d) {
  if (R.fin || R.over) return;
  if (d > 0 && R.exh) { float('Erst verschnaufen!', '#ffd1e3'); return; }
  const nt = clamp(R.tier + d, 0, 4); if (nt === R.tier) return;
  R.tier = nt; (d > 0 ? SFX.up : SFX.down)();
  float(`${TIERS[nt].n}  ·  Münzen ×${String(TIERS[nt].m).replace('.', ',')}`, d > 0 ? '#fff3b0' : '#d9f7ef', 20);
  if (R.tut && R.tut.step === 0 && d > 0) { R.tut.step = 1; setBanner('Super! Gleich kommt ein Hindernis …', 2.5); }
  if (R.tut && R.tut.step === 3 && d < 0) { R.tut.step = 4; setBanner('Perfekt! Langsamer = Ausdauer erholt sich.\nJetzt bist du bereit!', 3); }
}
function jump() {
  if (R.fin || R.over) return;
  const P = R.P;
  if (R.ground) { R.vy = Math.sqrt(2 * GRAV * P.jumpH); R.ground = false; R.jumps++; SFX.jump(); dust(6); }
  else if (R.airJ < P.airJ) { R.airJ++; R.vy = Math.sqrt(2 * GRAV * P.jumpH * .75); SFX.jump(); for (let i = 0; i < 10; i++) R.fx.push({ x: R.px, y: R.y + 30, vx: (Math.random() - .5) * 160, vy: (Math.random() - .5) * 160, t: .6, m: .6, k: 'spark', c: '#ffffff' }); }
  else R.jbuf = .14;
  if (R.tut && R.tut.step === 2) { R.tut.step = 3; setBanner('Klasse Sprung!\nWische nach links, um langsamer zu werden.', 99); }
}
function togglePause() {
  if (G.mode !== 'race' || R.done) return; if (R.live) return liveMenu();
  R.paused = !R.paused; pauseSound(R.paused);
  if (R.paused) modal(`<h2>Pause</h2><p class="muted center">${esc(R.I.w.n)} · ${esc(R.I.name)}</p>
    <div class="acts"><button class="btn mint" data-m="go">Weiter reiten</button><button class="btn ghost" data-m="again">Neu starten</button><button class="btn ghost" data-m="quit">Aufgeben</button></div>`,
    { dismiss: false, now: true, on: k => { R.paused = false; pauseSound(false); if (k === 'again') startRace(R.L, R.ghostRaw, R.X); if (k === 'quit') { R.done = true; goHub(R.sch ? 'stall' : TAB === 'goals' ? 'goals' : 'race'); } } });
}
function dust(n) { for (let i = 0; i < n; i++) R.fx.push({ x: R.px - 10 + Math.random() * 30, y: 2, vx: -60 - Math.random() * 80, vy: 30 + Math.random() * 60, t: .5, m: .5, k: 'dust', c: R.w.gr.track }); }
// ---------- Ambiente ----------
function newAmb(init) {
  const k = R.w.part, vw = G.vw, top = Math.max(0, G.gy - 420);
  const a = { k, x: Math.random() * (vw + 40), y: init ? top + Math.random() * (G.gy - top + 40) : -10, s: .6 + Math.random() * .8, ph: Math.random() * 6 };
  if (['wind', 'sand', 'dust', 'gull', 'butterfly', 'firefly', 'sparkle', 'hearts', 'steam', 'bubble'].includes(k)) { a.x = init ? a.x : vw + 20; a.y = top + Math.random() * (G.gy - top) * (k === 'gull' ? .5 : .95); }
  if (k === 'butterfly' && R.w.look2) { a.y = G.gy - 20 - Math.random() * 150; if (R.w.night) a.k = 'firefly'; }
  if ((k === 'hearts' || k === 'bubble') && !init) { a.x = Math.random() * vw; a.y = G.gy + 10; }
  if (k === 'shooting') { a.x = Math.random() * vw; a.y = top + Math.random() * (G.gy - top) * .4; a.life = 0; a.wait = Math.random() * 4; }
  return a;
}
function updAmb(dt) {
  const vw = G.vw, sp = R.spd || 0;
  R.amb.forEach((a, i) => {
    const k = a.k; if (k === 'none') return;
    if (k === 'snow') { a.y += 40 * a.s * dt; a.x -= (sp * .3 + 10) * dt * a.s; a.x += Math.sin(G.t + a.ph) * 10 * dt; }
    else if (k === 'petal' || k === 'leaves' || k === 'feather') { a.y += 30 * a.s * dt; a.x -= (sp * .35 + 20) * dt * a.s; }
    else if (k === 'rain') { a.y += 380 * dt; a.x -= (sp * .4 + 60) * dt; }
    else if (k === 'drops') { a.y += 120 * a.s * dt; a.x -= sp * .5 * dt; }
    else if (k === 'wind' || k === 'sand' || k === 'dust') a.x -= (sp * 1.1 + 140) * dt * a.s;
    else if (k === 'gull') a.x -= (sp * .15 + 20) * dt;
    else if (k === 'hearts' || k === 'bubble') { a.y -= 22 * a.s * dt; a.x -= sp * .3 * dt; }
    else if (k === 'shooting') { a.wait -= dt; if (a.wait < 0) { a.life += dt; a.x -= 260 * dt; a.y += 120 * dt; if (a.life > .9) R.amb[i] = newAmb(true); } return; }
    else { a.x -= (sp * .5) * dt * a.s; a.y += Math.sin(G.t * 2 + a.ph) * 14 * dt; }
    if (a.y > G.gy + 30 || a.x < -40 || a.y < -20) { R.amb[i] = newAmb(false); if (['snow', 'petal', 'rain', 'drops', 'leaves', 'feather'].includes(k)) R.amb[i].x = Math.random() * (vw + 200); }
  });
}
function drawAmb(c) {
  const t = G.t;
  R.amb.forEach((a, i) => {
    if (a.k === 'butterfly' && R.w.look2 && i > 4) return;
    switch (a.k) {
      case 'snow': c.fillStyle = 'rgba(255,255,255,.9)'; circ(c, a.x, a.y, 1.6 * a.s + .6); break;
      case 'petal': c.fillStyle = R.w.petal ? R.w.petal[Math.floor(a.ph) % R.w.petal.length] : '#ffc2d8'; ell(c, a.x, a.y, 3 * a.s, 1.8 * a.s, t * 2 + a.ph); break;
      case 'feather': { c.save(); c.translate(a.x, a.y); c.rotate(Math.sin(t * 1.6 + a.ph) * .7 + .5); c.fillStyle = ['#ffffff', '#ffe4f2', '#e8e4ff'][Math.floor(a.ph) % 3]; ell(c, 0, 0, 6.5 * a.s, 2.2 * a.s, 0); c.strokeStyle = 'rgba(150,110,170,.55)'; c.lineWidth = .7; seg(c, -7 * a.s, 0, 5 * a.s, 0); c.restore(); break; }
      case 'bubble': { const r = 2.5 + 5 * a.s; c.fillStyle = 'rgba(220,246,255,.22)'; circ(c, a.x, a.y, r); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1; c.beginPath(); c.arc(a.x, a.y, r, 0, TAU); c.stroke(); c.fillStyle = 'rgba(255,255,255,.9)'; circ(c, a.x - r * .35, a.y - r * .4, r * .18); break; }
      case 'leaves': c.fillStyle = ['#e8902a', '#d8592a', '#f0b030'][Math.floor(a.ph) % 3]; ell(c, a.x, a.y, 3.4 * a.s, 1.8 * a.s, t * 3 + a.ph); break;
      case 'rain': c.strokeStyle = 'rgba(220,235,255,.35)'; c.lineWidth = 1; seg(c, a.x, a.y, a.x - 4, a.y + 10); break;
      case 'drops': c.fillStyle = 'rgba(200,255,230,.5)'; circ(c, a.x, a.y, 1.2); break;
      case 'wind': c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.2; seg(c, a.x, a.y, a.x + 26 * a.s, a.y); break;
      case 'sand': c.fillStyle = 'rgba(255,230,180,.6)'; circ(c, a.x, a.y, 1.2 * a.s); break;
      case 'steam': { const q = 9 + a.s * 12, g = c.createRadialGradient(a.x, a.y, 0, a.x, a.y, q); g.addColorStop(0, `rgba(255,255,255,${.16 + .1 * Math.sin(t * 1.3 + a.ph)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(a.x - q, a.y - q, q * 2, q * 2); break; }
      case 'dust': c.fillStyle = 'rgba(200,140,90,.25)'; circ(c, a.x, a.y, 3 * a.s); break;
      case 'gull': { c.strokeStyle = '#ffffff'; c.lineWidth = 1.6; c.beginPath(); const f = Math.sin(t * 6 + a.ph) * 3; c.moveTo(a.x - 7, a.y - f); c.quadraticCurveTo(a.x - 3, a.y - 4, a.x, a.y); c.quadraticCurveTo(a.x + 3, a.y - 4, a.x + 7, a.y - f); c.stroke(); break; }
      case 'butterfly': if (R.w.look2) { const f = .25 + Math.abs(Math.sin(t * 11 + a.ph)) * .75, n = Math.floor(a.ph) % 4, col = ['#ff8fc0', '#ffc93c', '#b48cff', '#7cc7ff'][n]; c.save(); c.translate(a.x, a.y); c.rotate(-.35); for (const q of [-1, 1]) { c.fillStyle = shade(col, q < 0 ? -.18 : .12); ell(c, q * 2.8 * f, -1.8, 2.9 * f, 3.1, q * .5); ell(c, q * 2.2 * f, 2, 2.1 * f, 2.2, -q * .4); } c.fillStyle = '#3a2430'; ell(c, 0, 0, .7, 3); c.restore(); break; }
      { const f = Math.abs(Math.sin(t * 12 + a.ph)); c.fillStyle = ['#ff9ec7', '#ffd23f', '#c58cff', '#7fdcc4'][Math.floor(a.ph) % 4]; ell(c, a.x - 3 * f, a.y, 3 * f + .5, 4); ell(c, a.x + 3 * f, a.y, 3 * f + .5, 4); break; }
      case 'firefly': { const al = (Math.sin(t * 3 + a.ph) + 1) / 2; c.fillStyle = `rgba(255,240,150,${al * .9})`; circ(c, a.x, a.y, 1.8); c.fillStyle = `rgba(255,240,150,${al * .2})`; circ(c, a.x, a.y, 6); break; }
      case 'sparkle': { const al = (Math.sin(t * 4 + a.ph) + 1) / 2; if (al > .3) sparkle(c, a.x, a.y, 1.5 + al * 3, ['#ffffff', '#ffd23f', '#ff8fd1'][Math.floor(a.ph) % 3]); break; }
      case 'hearts': c.fillStyle = 'rgba(255,95,162,.55)'; heartPath(c, a.x, a.y, 3 * a.s); break;
      case 'shooting': if (a.wait < 0) { c.strokeStyle = `rgba(255,245,200,${1 - a.life})`; c.lineWidth = 2; seg(c, a.x, a.y, a.x + 40, a.y - 18); sparkle(c, a.x, a.y, 4, '#fff'); } break;
    }
  });
}
// ---------- Update ----------
function updRace(dt) {
  if (R.paused || R.done) return;
  let slow = 1;
  if (R.tut) {
    R.tut.t += dt;
    if (R.tut.step === 0 && R.tut.t > 5) { R.tut.step = 1; R.banner = null; }
    if (R.tut.step === 1) { const o = R.obs.find(o => o.x > R.px); if (o && o.x - R.px < 230) { R.tut.step = 2; setBanner('Tippe auf den Bildschirm,\num zu springen!', 99); } }
    if (R.tut.step === 2) { const o = R.obs.find(o => o.x + o.w > R.px); slow = o && o.x - R.px < 75 && R.ground ? 0 : .3; }
    if (R.tut.step === 3 && R.tut.t > 40) { R.tut.step = 4; R.banner = null; }
  }
  dt *= slow; R.t += dt;
  const P = R.P;
  let tgt = TIERS[R.tier].v * P.spd * (R.tier === 4 ? 1 + (P.turboSpd || 0) : 1);
  if (P.draft && R.rivals.some(r => r.x > R.px && r.x - R.px < 260)) tgt *= 1 + P.draft;
  if (P.endSpd && R.px > R.len * .8) tgt *= 1 + P.endSpd;
  if (R.stumble > 0) { tgt *= .45; R.stumble -= dt; }
  if (R.over) tgt = 0;
  if (R.fin) tgt = Math.max(60, R.spd * .97);
  R.spd += (tgt - R.spd) * Math.min(1, dt * 2.6);
  let d = TIERS[R.tier].d; if (R.tier === 4) d *= 1 - (P.turboSave || 0); if (d < 0) d *= P.quelle || 1; if (R.turbo > 0) { R.turbo -= dt; if (R.tier === 4) d = 0; }
  if (R.tier === 4 && !R.fin) R.turboT += dt;
  R.st = clamp(R.st - (d > 0 ? d * P.drain : d * P.regen) * dt, 0, P.stMax);
  if (R.st <= 0 && R.tier >= 2 && !R.fin) { R.tier = 1; R.exh = true; float('Puh! Zu erschöpft …', '#ffd1e3', 10); SFX.snort(); }
  if (R.exh && R.st > P.stMax * .3 * (1 - Math.min(.6, P.exhRec || 0))) { R.exh = false; float('Wieder fit!', '#d9f7ef', 10); }
  R.px += R.spd * dt; R.ph += stepPh(R.spd * dt, R.gait, HS * (horseDef().size || 1));
  if (!R.ground) { R.vy -= GRAV * dt; R.y += R.vy * dt; if (R.y <= 0) { R.y = 0; R.vy = 0; R.ground = true; R.airJ = 0; R.ph = LAND_PH; SFX.land(); dust(4); if (R.jbuf > 0) jump(); } }
  R.jbuf -= dt;
  if (ptr && !ptr.sw && !ptr.j && performance.now() - ptr.t > 170) { ptr.j = true; jump(); }
  if (R.ground && R.spd > 140 && Math.random() < dt * 14) dust(1);
  R.inv -= dt; R.mag -= dt; R.dbl -= dt; R.shT -= dt; if (R.shT <= 0) R.shN = 0;
  // Geist aufzeichnen
  if (!R.fin && !R.over) { R.gT += dt; while (R.gT >= GHOST_DT) { R.gT -= GHOST_DT; R.gx.push(R.px); R.gy.push(R.y); } }
  for (const o of R.obs) {
    if (o.x > R.px + G.vw + 200) break;
    if (o.vx && o.x - R.px < G.vw + 40 && !o.hit) { o.x -= o.vx * dt; o.rot = (o.rot || 0) - o.vx * dt / 13; }
    if (o.dy < 0) { o.vy = (o.vy || 0) + 1100 * dt; o.dy = Math.min(0, o.dy + o.vy * dt); if (o.dy === 0) { SFX.land(); for (let i = 0; i < 6; i++) R.fx.push({ x: o.x + o.w / 2, y: 4, vx: (Math.random() - .5) * 160, vy: 40 + Math.random() * 60, t: .5, m: .5, k: 'dust', c: R.w.gr.track }); } }
    if (!o.hit && !o.passed && o.x + o.w < R.px - 18) { o.passed = 1; R.cleared++; if (R.sch) schPass(o); if (P.hopCoins) { const v = P.hopCoins * R.I.cv; R.coinV += v; R.hopV += v; R.fl.push({ x: R.px, y: R.y + 80, txt: '+' + Math.round(v), col: '#ff9ec7', t: .8 }); } if (o.thrown && R.boss && !R.fin) bossHit(R.boss, R.X.kind === 'raid' ? 15 : 4, 'Ausgewichen!'); }
    if (o.hit || R.fin || R.over || o.x + o.w < R.px - 40 || o.dy < -12) continue;
    if (o.kind === 'gap') { if (R.ground && R.px > o.x + 14 && R.px < o.x + o.w - 14) crash(o, true); }
    else { const hx0 = R.px - 16, hx1 = R.px + 22; if (hx1 > o.x + 3 && hx0 < o.x + o.w - 3 && R.y < o.h - 3) crash(o, false); }
  }
  const cxp = R.px + 8;
  for (const cn of R.coins) {
    if (cn.got) continue; if (cn.x > R.px + 420) break; if (cn.x < R.px - 80) continue;
    if ((R.mag > 0 && Math.abs(cn.x - cxp) < 170) || (P.magR && Math.abs(cn.x - cxp) < P.magR && Math.abs(cn.y - R.y - 45) < P.magR + 30)) { cn.x += (cxp - cn.x) * Math.min(1, dt * 7); cn.y += (R.y + 45 - cn.y) * Math.min(1, dt * 7); }
    if (Math.abs(cn.x - cxp) < 26 && cn.y > R.y - 8 && cn.y < R.y + 98) {
      cn.got = true; let v = COIN_V * (cn.v || 1) * R.I.cv * TIERS[R.tier].m * (R.dbl > 0 ? 2 : 1) * P.coin * (R.tier === 4 ? 1 + (P.starTrail || 0) : 1); R.coinCnt++;
      const gold = P.goldhuf && R.coinCnt % 10 === 0; if (gold) v *= P.goldhuf;
      R.coinV += v; R.coinN++; SFX.coin(); R.fl.push({ x: cn.x, y: cn.y + 10, txt: (gold ? 'Gold! +' : '+') + Math.round(v), col: gold ? '#ffb300' : '#ffd23f', t: gold ? 1 : .7, big: gold });
      if (gold) for (let i = 0; i < 8; i++) R.fx.push({ x: cn.x, y: cn.y, vx: (Math.random() - .5) * 180, vy: (Math.random() - .5) * 180, t: .6, m: .6, k: 'spark', c: '#ffd23f' });
    }
  }
  R.coins = R.coins.filter(cn => !cn.got);
  for (const it of R.items) {
    if (it.got || Math.abs(it.x - cxp) > 30 || it.y < R.y - 10 || it.y > R.y + 105) continue;
    it.got = true; const lv = S.pu;
    if (it.t === 'gem') { R.gems++; SFX.gem(); float('Edelstein!', '#8af0e4', 30, 1); }
    if (it.t === 'carrot') { R.st = Math.min(P.stMax, R.st + P.stMax * carrotFill(lv.carrot) * (P.carMul || 1)); R.exh = false; SFX.power(); float(it.gift ? `Danke, ${(bestFriend() || { name: 'Freundin' }).name}!` : 'Karotte: Ausdauer!', '#ffb36b', 30, 1); }
    if (it.t === 'apple') { SFX.munch(); schAdd(); }
    const pm = P.pumul || 1, pp = P.pud || 0;
    if (it.t === 'magnet') { R.mag = (6 + lv.magnet * 2 + pp) * pm; R.pups++; SFX.power(); float('Magnet!', '#ff8fbf', 30, 1); }
    if (it.t === 'double') { R.dbl = (7 + lv.double * 2 + pp) * pm; R.pups++; SFX.power(); float('Doppelte Münzen!', '#ffd23f', 30, 1); }
    if (it.t === 'shield') { R.shN = lv.shield >= 3 ? 2 : 1; R.shT = (8 + lv.shield * 3 + pp + (P.shieldPlus || 0)) * pm; R.pups++; SFX.power(); float('Glitzer-Schild!', '#7fd4ff', 30, 1); }
    if (it.t === 'perle' || it.t === 'staub') { const n = it.t === 'staub' ? 3 : 1; R.mpick[it.t] = (R.mpick[it.t] || 0) + n; SFX.gem(); float(`+${n} ${MAT[it.t].n}`, MAT[it.t].col, 30); }
    if (it.t === 'orb') { R.shots.push({ x: it.x, y: it.y, t: 0 }); SFX.power(); float('Funkenstern!', '#fff3b0', 30); }
    for (let i = 0; i < 12; i++) R.fx.push({ x: it.x, y: it.y, vx: (Math.random() - .5) * 220, vy: (Math.random() - .5) * 220, t: .7, m: .7, k: 'spark', c: it.t === 'orb' ? '#ffe066' : '#fff3b0' });
  }
  updFly(dt); updShots(dt); emitTrail(dt);
  if (R.fogT > 0) R.fogT -= dt;
  if (P.carrotHelp && !R.help && R.px > R.len * .45) { R.help = true; R.items.push({ x: R.px + 320, y: 50, t: 'carrot', gift: 1 }); float(`${(bestFriend() || { name: 'Jemand' }).name} wirft dir eine Karotte zu!`, '#ffd1e3', 40, 1); }
  if (R.wind && !R.windC && R.px > R.len * .62) { R.windC = true; R.items.push({ x: R.px + 320, y: 50, t: 'carrot' }); float('Ausgeruht: eine Extra-Karotte!', '#ffe68a', 40, 1); }
  R.rivals.forEach((r, i) => {
    if (r.special) { updSpecial(r, dt); return; }
    if (r.net) { updNet(r, dt); return; }
    if (r.ghost) {
      const g = r.ghost, f = R.t / GHOST_DT, i0 = Math.floor(f), u = f - i0, n = g.px.length;
      const x0 = r.x; if (i0 >= n - 1) { r.x = g.px[n - 1] + Math.max(0, R.t - r.time) * 120; r.y = 0; } else { r.x = lerp(g.px[i0], g.px[i0 + 1], u); r.y = lerp(g.py[i0], g.py[i0 + 1], u); }
      const sp = r.sp = lerp(r.sp || 200, clamp((r.x - x0) / Math.max(dt, .004), 0, 460), Math.min(1, dt * 5)); r.ph += stepPh(sp * dt, gaitStep(r, raceGait(sp), dt)); if (r.fin == null && R.t >= r.time) r.fin = r.time; return;
    }
    if (r.fin == null && !R.fin) rivalPull(r, dt); const sp = r.fin == null ? rivalV(r, R.t) : r.v * .5; r.x += sp * dt; r.ph += stepPh(sp * dt, gaitStep(r, raceGait(sp), dt));
    if (r.y === 0 && r.fin == null) { for (const o of R.obs) { if (o.x > r.x + 50) break; const dd = o.x - r.x; if (dd > 6 && dd < 40) { r.vy = 440; r.y = .1; break; } } }
    if (r.y > 0) { r.vy -= GRAV * dt; r.y += r.vy * dt; if (r.y <= 0) { r.y = 0; r.vy = 0; r.ph = LAND_PH; } }
    if (r.fin == null && r.x >= R.len) r.fin = R.t;
  });
  rivalNews();
  if (!R.fin && !R.over && R.px >= R.len) {
    R.fin = true; R.finT = R.t;
    const npc = R.rivals.filter(r => !r.ghost), times = npc.map(r => r.fin != null ? r.fin : r.T ? Math.max(R.t, r.T) : R.t + (R.len - r.x) / r.v);
    R.place = 1 + times.filter(t => t < R.t).length;
    const bi = times.indexOf(Math.min(...times)); if (bi >= 0) { R.gap = times[bi] - R.t; R.gapN = npc[bi].name; } R.three = !R.X && R.place === 1 && R.coinN / Math.max(1, R.nCoins) >= .7;
    R.endT = R.t + 2.3; if (R.place === 1) SFX.fanfare(); else SFX.place();
    for (let i = 0; i < 90; i++) R.fx.push({ x: R.px + 60 + Math.random() * 200, y: 120 + Math.random() * 200, vx: (Math.random() - .5) * 200, vy: Math.random() * 150, t: 2.5, m: 2.5, k: 'conf', c: RAINBOW[i % 6], r: Math.random() * 6 });
    setBanner(R.sch && R.sch.id !== 'ausritt' ? (R.sch.done ? 'Lektion geschafft!' : 'Ziel erreicht!') : R.X ? (R.X.kind === 'raid' ? 'Ziel erreicht!' : R.place === 1 ? 'Gewonnen!' : 'Knapp verloren!') : R.three ? '1. Platz!\nDrei Sterne!' : R.place === 1 ? '1. Platz!' : `${R.place}. Platz`, 3);
    if (R.three) for (let i = 0; i < 70; i++) { const a = Math.random() * TAU, q = 90 + Math.random() * 260; R.fx.push({ x: R.px + 20, y: 110, vx: Math.cos(a) * q, vy: Math.sin(a) * q + 60, t: 1.8, m: 1.8, k: 'spark', c: i % 3 ? '#ffd23f' : '#ffffff' }); }
  }
  if ((R.fin || R.over) && R.t >= R.endT && !R.done) { R.done = true; finishRace(); }
  R.fx.forEach(p => { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === 'conf') { p.vy -= 120 * dt; p.vx *= .99; } else if (p.k === 'dust') p.vy -= 40 * dt; });
  R.fx = R.fx.filter(p => p.t > 0);
  R.fl.forEach(f => { f.t -= dt; f.y += 34 * dt; }); R.fl = R.fl.filter(f => f.t > 0);
  if (R.banner && R.banner.t < 90) { R.banner.t -= dt; if (R.banner.t <= 0) R.banner = null; }
  R.shake = Math.max(0, R.shake - dt * 30);
  updAmb(dt); raceSound(slow);
}
function crash(o, gap) {
  if (R.inv > 0) return;
  o.hit = true;
  if (R.shN > 0) { R.shN--; R.inv = .8; SFX.power(); float('Schild hat dich geschützt!', '#7fd4ff', 30, 1); return; }
  if (R.phoenix > 0) { R.phoenix--; R.inv = 1; SFX.power(); float('Phönixfeder!', '#ff8a2a', 30, 1); for (let i = 0; i < 22; i++) R.fx.push({ x: R.px, y: 50, vx: (Math.random() - .5) * 240, vy: Math.random() * 220, t: .9, m: .9, k: 'fire', c: '#ff8a2a' }); return; }
  if (gap && R.P.gapSafe) { R.P.gapSafe = 0; R.inv = 1; SFX.splash(); float('Platsch? Macht Spaß!', '#7fd4ff', 30, 1); return; }
  if (R.sch) schCrash(); else R.hearts--; R.crashes++; R.inv = 1.6; R.stumble = R.P.stumble; R.shake = 8; if (gap) SFX.splash(); SFX.crash(); vib(90);
  if (gap) for (let i = 0; i < 16; i++) R.fx.push({ x: R.px, y: 4, vx: (Math.random() - .5) * 200, vy: 80 + Math.random() * 160, t: .6, m: .6, k: 'spark', c: R.w.id === 'west' ? '#c98f4f' : '#bfe6ff' });
  float(gap ? 'Platsch!' : 'Autsch!', '#ffffff', 20, 1);
  if (R.hearts <= 0 && R.live) return liveDown();
  if (R.hearts <= 0) { R.over = true; endMusic(2.6); SFX.down(); R.endT = R.t + 1.6; setBanner(`Oh nein! ${horseState().name} braucht eine Pause.`, 3); }
}
// ---------- Zeichnen ----------
function renderRace() {
  const c = cx, w = R.w, vw = G.vw, vh = G.vh, gy = G.gy, t = G.t;
  c.setTransform(G.sc * G.dpr, 0, 0, G.sc * G.dpr, 0, 0);
  if (w.look2) return renderRace2(c, w, t);
  const px0 = Math.max(62, vw * .17);
  const camX = R.px - px0 + (R.shake ? (Math.random() - .5) * R.shake : 0);
  drawScene(c, w, camX, vw, vh, gy, t);
  duskTint(c, w, vw, gy, clamp(R.px / R.len, 0, 1));
  const fx = R.len - camX;
  if (fx > -220 && fx < vw + 220) drawFinishCrowd(c, fx, gy, t, w);
  drawFinishGate(c, fx, vw, gy);
  R.rivals.slice().sort((a, b) => a.lane - b.lane).forEach(r => {
    const rx = r.x - camX; if (rx < -120 || rx > vw + 120) return;
    if (r.special) { drawSpecialRival(c, r, rx, gy, t); return; }
    drawHorse(c, { x: rx, y: gy + r.lane, s: HS * (1 + r.lane / 160), ph: r.ph, mode: r.y > 1 ? 'jump' : 'run', lift: r.y, air: r.y, h: r.look.h, eq: r.look.gear, saddled: true, rider: { girl: r.look.girl, eq: r.look.eq }, t, alpha: r.ghost ? .6 : .95 });
    c.fillStyle = r.friend ? '#ff5fa2' : 'rgba(59,31,74,.75)'; c.font = '800 11px Nunito,sans-serif'; c.textAlign = 'center';
    const ty = gy + r.lane - 118 * HS - r.y, lbl = r.ghost ? r.name + ' (Geist)' : r.name, tw = c.measureText(lbl).width + 14;
    rrect(c, rx - tw / 2, ty - 11, tw, 15, 7); c.fill(); c.fillStyle = '#fff'; c.fillText(lbl, rx, ty);
  });
  for (const o of R.obs) { const ox = o.x - camX; if (ox > vw + 40) break; if (ox + o.w < -60) continue; drawObs(c, o, w, ox, gy, t); }
  drawPickups(c, camX, vw, gy, t);
  const md = R.P.md, blink = R.inv > 0 && Math.floor(R.t * 12) % 2;
  const face = R.over ? 'sad' : R.stumble > 0 ? 'surprised' : R.fin && R.place === 1 ? 'joy' : R.tier >= 3 ? 'determined' : md.k === 'angry' || md.k === 'grumpy' ? 'angry' : 'happy';
  drawHorse(c, { x: px0, y: gy, s: HS, ph: R.ph, mode: R.over ? 'stand' : R.ground ? 'run' : 'jump', lift: R.y, air: R.y, tilt: R.ground ? 0 : clamp(-R.vy / 1500, -.32, .24), h: horseDef(), eq: gearEq(), saddled: true, rider: { girl: meLook(), eq: clothEq(), face: R.over ? 'sad' : R.stumble > 0 ? 'wow' : R.fin && R.place === 1 ? 'laugh' : R.tier >= 3 ? 'focus' : 'smile' }, t, alpha: blink ? .45 : 1, ears: md.k === 'angry' || md.k === 'grumpy' ? 'back' : 'up', aura: R.P.aura, face, speed: R.tier });
  const cy = gy - R.y - 52;
  drawPowers(c, px0, cy, camX, gy, t);
  if (R.tier >= 3 && R.ground && !R.fin) { c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.5; for (let i = 0; i < (R.tier === 4 ? 8 : 4); i++) { const yy = cy - 60 + hash(i + Math.floor(t * 8)) * 120, xx = px0 - 60 - ((t * 900 + i * 97) % 260); seg(c, xx, yy, xx - 30 - R.tier * 6, yy); } }
  drawParts(c, camX, gy, t);
  drawAmb(c);
  drawRaceOverlay(c, px0, cy, vw, vh, gy, t);
  drawFloats(c, camX, vw, gy);
  hudRace(c);
}
function drawPickups(c, camX, vw, gy, t) {
  for (const cn of R.coins) { const x = cn.x - camX; if (x > vw + 20) break; if (x < -20) continue; drawCoin(c, x, gy - cn.y, t); }
  for (const it of R.items) {
    if (it.got) continue; const x = it.x - camX; if (x < -30 || x > vw + 30) continue; const y = gy - it.y + Math.sin(t * 3 + it.x) * 3;
    if (it.t === 'gem') { drawGem(c, x, y, t); continue; }
    if (it.t === 'orb') { drawOrb(c, x, y, t, 1); continue; }
    c.fillStyle = 'rgba(255,255,255,.55)'; circ(c, x, y, 15); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 15, 0, TAU); c.stroke();
    const im = icoImg(it.t); if (im.complete) c.drawImage(im, x - 11, y - 11, 22, 22);
  }
}
function drawPowers(c, px0, cy, camX, gy, t) {
  if (R.shN > 0) { c.fillStyle = 'rgba(127,212,255,.18)'; circ(c, px0 + 6, cy - 6, 62); c.strokeStyle = `rgba(190,235,255,${.6 + Math.sin(t * 6) * .3})`; c.lineWidth = 2.5; c.beginPath(); c.arc(px0 + 6, cy - 6, 62, 0, TAU); c.stroke(); sparkles(c, px0 + 6, cy - 6, 55, 55, 4, t, '#fff', 3); }
  if (R.mag > 0) { c.strokeStyle = `rgba(255,143,191,${.25 + Math.sin(t * 8) * .15})`; c.lineWidth = 2; for (let i = 0; i < 2; i++) { c.beginPath(); c.arc(px0 + 8, cy, 80 + ((t * 60 + i * 40) % 80), -.8, .8); c.stroke(); } }
  if (R.dbl > 0) sparkles(c, px0, cy - 40, 30, 10, 3, t, '#ffd23f', 7);
  if (R.phoenix > 0) { c.fillStyle = 'rgba(255,138,42,.85)'; for (let i = 0; i < R.phoenix; i++) { const a = t * 2 + i * Math.PI; ell(c, px0 + Math.cos(a) * 30, cy - 30 + Math.sin(a) * 8, 4, 2, a); } }
  drawShots(c, camX, gy, t);
}
function drawParts(c, camX, gy, t) {
  R.fx.forEach(p => {
    const x = p.x - camX, y = gy - p.y, a = clamp(p.t / p.m, 0, 1); c.globalAlpha = a;
    if (p.k === 'dust') { if (!R.w.look2) { c.fillStyle = p.c; circ(c, x, y, 3 + (1 - a) * 5); } }
    else if (p.k === 'conf') { c.fillStyle = p.c; c.save(); c.translate(x, y); c.rotate(p.r + p.t * 6); c.fillRect(-3, -2, 6, 4); c.restore(); }
    else if (p.k !== 'spark' && drawTrailP(c, p, x, y, a, t)) { /* Huf-Spur */ }
    else sparkle(c, x, y, 3 + a * 2, p.c);
    c.globalAlpha = 1;
  });
}
function drawFloats(c, camX, vw, gy) {
  c.textAlign = 'center';
  R.fl.forEach(f => {
    c.globalAlpha = clamp(f.t * 2, 0, 1); c.font = f.big ? '800 19px "Baloo 2",sans-serif' : '800 14px "Baloo 2",sans-serif';
    const tw = c.measureText(f.txt).width, fx2 = clamp(f.x - camX, tw / 2 + 8, vw - tw / 2 - 8);
    c.lineWidth = 4; c.strokeStyle = 'rgba(59,31,74,.75)'; c.strokeText(f.txt, fx2, gy - f.y); c.fillStyle = f.col; c.fillText(f.txt, fx2, gy - f.y);
  });
  c.globalAlpha = 1;
}
function drawFinishGate(c, fx, vw, gy) {
  if (fx > -60 && fx < vw + 60) {
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#222' : '#fff'; c.fillRect(fx - 6 + j * 6, gy - 4 + i * 3, 6, 3); }
    c.fillStyle = '#f2f2f2'; c.fillRect(fx - 50, gy - 150, 6, 150); c.fillRect(fx + 44, gy - 150, 6, 150);
    c.fillStyle = '#e8457a'; rrect(c, fx - 56, gy - 168, 112, 30, 8); c.fill();
    c.fillStyle = '#fff'; c.font = '800 20px "Baloo 2",sans-serif'; c.textAlign = 'center'; c.fillText('ZIEL', fx, gy - 146);
  }
}
// ---------- Kulisse 2: größere Kamera, gemalte Ebenen, alles im selben Licht ----------
function renderRace2(c, w, t) {
  const dt = clamp(t - (R.lt || t), 0, .05); R.lt = t; { const n = performance.now(); if (R.wall) watchFps(n - R.wall); R.wall = n; }
  const S2 = stage2For(w, R.L), T = S2.T, port = G.vh > G.vw;
  // Gangart, Sprung und Kamera weich nachführen
  const sp = R.spd / (R.P.spd || 1), V = TIERS.map(x => x.v); let g = 0; while (g < 4 && sp > V[g + 1]) g++; const gt = g >= 4 ? 4 : clamp(g + (sp - V[g]) / (V[g + 1] - V[g]), 0, 4);
  gaitStep(R, gt, dt); R.jb += ((R.ground ? 0 : 1) - R.jb) * Math.min(1, dt * (R.ground ? 13 : 16)); R.lift += (R.y - R.lift) * Math.min(1, dt * 7);
  const zT = (R.fin ? 1.42 : [1.38, 1.36, 1.31, 1.22, 1.1][R.tier]) * (R.ground ? 1 : .975) * (port ? 1 : .94); R.zm += (zT - R.zm) * Math.min(1, dt * 1.7);
  const Z = R.zm, vw = G.vw / Z, vh = G.vh / Z, k = G.sc * G.dpr * Z, gy = Math.round((vh * (port ? .735 : .76) + R.lift * .16) * k) / k;
  c.setTransform(k, 0, 0, k, 0, 0);
  const px0 = Math.max(port ? 66 : 74, vw * .22), sh = R.shake ? (Math.random() - .5) * R.shake : 0, camX = R.px - px0 + sh;
  drawBack2(c, S2, camX, vw, vh, gy, t);
  drawCritters2(c, S2, k, w, camX, vw, gy - 44, t); R.k2 = k;
  const fx = R.len - camX;
  if (fx > -260 && fx < vw + 260) litSprite(c, S2, k, fx, gy - 34, [-200, -80, 400, 84], q => drawFinishCrowd(q, 0, 16, t, w), { rim: 1 });
  const obs = R.obs.filter(o => o.x - camX < vw + 60 && o.x - camX + o.w > -70);
  obs.forEach(o => { if (o.kind === 'gap') drawGap2(c, S2, o, o.x - camX, gy, t); else drawObs2(c, S2, k, o, w, o.x - camX, gy, t, true); });
  if (fx > -90 && fx < vw + 90) {
    for (let i = 0; i < 10; i++) for (let j = 0; j < 3; j++) { const p = (a, b) => [fx - 12 + a * 8 + (1 - b) * 12, gy - 45 + b * 61]; poly2(c, css3(toneOf(T, (i + j) % 2 ? '#26222c' : '#ffffff', .85, 0), .92), [p(j, i / 10), p(j + 1, i / 10), p(j + 1, (i + 1) / 10), p(j, (i + 1) / 10)]); }
    litSprite(c, S2, k, fx, gy - 40, [-80, -190, 160, 200], q => { for (const x of [-56, 50]) { q.fillStyle = '#d9d4de'; q.fillRect(x, -146, 7, 146); q.fillStyle = '#ffffff'; q.fillRect(x + 4, -146, 3, 146); } q.fillStyle = vgrad(q, -176, -140, '#f4608f', '#c42f64'); rrect(q, -66, -176, 132, 36, 9); q.fill(); q.fillStyle = '#ffd23f'; for (let i = 0; i < 9; i++) circ(q, -56 + i * 14, -171, 1.7); q.fillStyle = '#fff'; q.font = '800 23px "Baloo 2",sans-serif'; q.textAlign = 'center'; q.fillText('ZIEL', 0, -148); }, { rim: 1.2 });
  }
  const HB = s => [-108 * s, -178 * s, 206 * s, 196 * s], ink = T.night ? 'rgba(5,8,30,.35)' : 'rgba(50,28,20,.3)';
  const foot = (x, y, s, air) => { const f = 1 - Math.min(.7, air / 150); c.fillStyle = ink; ell(c, x - 6 * s, y + 1, 40 * s * f, 4.6 * s * f); };
  R.rivals.slice().sort((a, b) => a.lane - b.lane).forEach(r => {
    const rx = r.x - camX; if (rx < -120 || rx > vw + 120) return;
    if (r.special) { drawSpecialRival(c, r, rx, gy, t); return; }
    const s = HS * (1 + r.lane / 210), v = r.y > 1 ? 1 : 0, al = r.ghost ? .6 : 1; r.jb = (r.jb || 0) + (v - (r.jb || 0)) * Math.min(1, dt * 14);
    foot(rx, gy + r.lane, s, r.y);
    litSprite(c, S2, k, rx, gy + r.lane, HB(s), q => drawHorse(q, { x: 0, y: 0, s, ph: r.ph, mode: 'run', hq: 1, lite: 1, noShadow: 1, gait: r.gait == null ? 2 : r.gait, jb: r.jb, jv: (r.vy || 0) / 440, tilt: r.y > 1 ? clamp(-(r.vy || 0) / 1500, -.28, .22) : 0, h: r.look.h, eq: r.look.gear, saddled: true, rider: { girl: r.look.girl, eq: r.look.eq }, t: t + r.lane }), { lift: r.y, alpha: al });
    c.fillStyle = r.friend ? '#ff5fa2' : r.strong ? '#d62f4b' : 'rgba(59,31,74,.72)'; c.font = '800 9.5px Nunito,sans-serif'; c.textAlign = 'center';
    const ty = gy + r.lane - 128 * s - r.y, lbl = r.ghost ? r.name + ' (Geist)' : r.name, tw = c.measureText(lbl).width + 12; rrect(c, rx - tw / 2, ty - 9.5, tw, 13, 6.5); c.fill(); c.fillStyle = '#fff'; c.fillText(lbl, rx, ty);
  });
  obs.forEach(o => { if (o.kind !== 'gap') drawObs2(c, S2, k, o, w, o.x - camX, gy, t); });
  drawPickups(c, camX, vw, gy, t); drawFly(c, T, camX, vw, gy, t);
  const md = R.P.md, blink = R.inv > 0 && Math.floor(R.t * 12) % 2, cy = gy - R.y - 58, stand = R.spd < (R.over ? 30 : 8);
  const face = R.over ? 'sad' : R.stumble > 0 ? 'surprised' : R.fin && R.place === 1 ? 'joy' : R.tier >= 3 ? 'determined' : md.k === 'angry' || md.k === 'grumpy' ? 'angry' : 'happy';
  foot(px0, gy, HS, R.y);
  litSprite(c, S2, k, px0, gy, HB(HS), q => drawHorse(q, { x: 0, y: 0, s: HS, ph: R.ph, mode: stand ? 'stand' : 'run', hq: 1, noShadow: 1, gait: R.gait, jb: R.jb, jv: R.vy / 520, tilt: clamp(-R.vy / 1500, -.3, .22) * R.jb, h: horseDef(), eq: gearEq(), saddled: true, rider: { girl: meLook(), eq: clothEq(), face: R.over ? 'sad' : R.stumble > 0 ? 'wow' : R.fin && R.place === 1 ? 'laugh' : R.tier >= 3 ? 'focus' : 'smile' }, t, ears: md.k === 'angry' || md.k === 'grumpy' ? 'back' : 'up', aura: R.P.aura, face, speed: R.tier }), { lift: R.y, alpha: blink ? .45 : 1, rim: 1.7, main: 1 });
  drawPowers(c, px0, cy, camX, gy, t);
  if (R.tier >= 3 && R.ground && !R.fin) { c.lineCap = 'round'; for (let i = 0; i < (R.tier === 4 ? 9 : 4); i++) { const yy = cy - 64 + hash(i + Math.floor(t * 8)) * 118, xx = px0 - 66 - ((t * 900 + i * 97) % 220), l = 34 + R.tier * 9, lg = c.createLinearGradient(xx - l, 0, xx, 0); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(255,255,255,.55)'); c.strokeStyle = lg; c.lineWidth = 1.3; seg(c, xx, yy, xx - l, yy); } }
  // Staub: weiche Wolken in der Farbe der Bahn, vom Licht getroffen
  const dc = toneOf(T, S2.R2 && S2.R2.ground.track ? S2.R2.ground.track[1] : '#e3c194', .95, .1); R.fx.forEach(p => { if (p.k !== 'dust') return; const x = p.x - camX - 8, y = gy - p.y - (1 - p.t / p.m) * 9, a = clamp(p.t / p.m, 0, 1), rr = 7 + (1 - a) * 19, dg = c.createRadialGradient(x, y, 0, x, y, rr); dg.addColorStop(0, css3(dc, .5 * a)); dg.addColorStop(1, css3(dc, 0)); c.fillStyle = dg; c.fillRect(x - rr, y - rr, rr * 2, rr * 2); });
  drawParts(c, camX, gy, t);
  blit2(c, S2.L.rail, camX, 1.06, vw, gy + 49);
  drawFront2(c, S2, camX, vw, vh, gy, t);
  c.save(); c.setTransform(G.sc * G.dpr, 0, 0, G.sc * G.dpr, 0, 0); c.translate(0, gy * Z - 40 - G.gy); drawAmb(c); c.restore();
  drawRaceOverlay(c, px0, cy, vw, vh, gy, t);
  drawFloats(c, camX, vw, gy);
  c.setTransform(G.sc * G.dpr, 0, 0, G.sc * G.dpr, 0, 0); rivalHud(c); hudRace(c);
}
function hudRace(c) {
  const vw = G.vw, vh = G.vh, top = G.safeT + 10;
  if (R.sch) hudSchule(c, top); else for (let i = 0; i < R.P.hearts; i++) { const im = i < R.hearts ? icoImg('heart', '#ff4f86') : icoImg('heart', 'rgba(255,255,255,.3)'); if (im.complete) c.drawImage(im, 10 + i * 21, top, 22, 22); }
  const pw = 54 / G.sc;
  c.font = '800 18px "Baloo 2",sans-serif'; const txt = fmt(R.coinV), tw = c.measureText(txt).width;
  const bx = vw - pw - 14 - tw - 34 - (R.gems ? 40 : 0); c.fillStyle = 'rgba(59,31,74,.55)'; rrect(c, bx, top - 1, tw + 40 + (R.gems ? 40 : 0), 26, 13); c.fill();
  const ci = icoImg('coin'); if (ci.complete) c.drawImage(ci, bx + 3, top + 1, 22, 22);
  c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(txt, bx + 29, top + 19);
  if (R.gems) { const gi = icoImg('gem'); if (gi.complete) c.drawImage(gi, bx + tw + 34, top + 1, 22, 22); c.fillText(R.gems, bx + tw + 58, top + 19); }
  const py = top + 40, x0 = 16, bw = vw - 32 - (G.H < G.W ? pw : 0);
  c.fillStyle = 'rgba(59,31,74,.45)'; rrect(c, x0, py - 4, bw, 8, 4); c.fill();
  c.fillStyle = '#fff'; rrect(c, x0, py - 4, bw * clamp(R.px / R.len, 0, 1), 8, 4); c.fill();
  for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#222' : '#fff'; c.fillRect(x0 + bw - 2, py - 9 + i * 4, 4, 4); }
  const mk = (p, col, lbl, big) => { const xx = x0 + bw * clamp(p, 0, 1); c.fillStyle = col; circ(c, xx, py, big ? 9 : 7); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(xx, py, big ? 9 : 7, 0, TAU); c.stroke(); c.fillStyle = '#fff'; c.font = '800 10px Nunito,sans-serif'; c.textAlign = 'center'; c.fillText(lbl, xx, py + 3.5); };
  R.rivals.forEach(r => mk(r.x / R.len, r.col, r.name[0], false));
  mk(R.px / R.len, '#ffc53d', S.player.name[0], true);
  hudFly(c, py + 14); if (R.boss) hudBoss(c, vw, py + 18);
  const by = vh - G.safeB - 26, sw = Math.min(150, vw * .3);
  c.fillStyle = 'rgba(59,31,74,.6)'; rrect(c, 10, by - 18, sw + 16, 34, 12); c.fill();
  c.fillStyle = '#fff'; c.font = '800 11px Nunito,sans-serif'; c.textAlign = 'left'; c.fillText(R.exh ? 'Erschöpft!' : 'Ausdauer', 18, by - 6);
  c.fillStyle = 'rgba(255,255,255,.25)'; rrect(c, 18, by, sw, 9, 4.5); c.fill();
  const sp = R.st / R.P.stMax; c.fillStyle = sp > .5 ? '#3ee0b0' : sp > .22 ? '#ffc53d' : '#ff5f7a'; rrect(c, 18, by, Math.max(9, sw * sp), 9, 4.5); c.fill();
  const gw = 22, gx = vw / 2 - (5 * gw + 16) / 2 + (vw < 520 ? sw * .35 : 0);
  c.fillStyle = 'rgba(59,31,74,.6)'; rrect(c, gx - 8, by - 18, 5 * gw + 20, 34, 12); c.fill();
  for (let i = 0; i < 5; i++) { c.fillStyle = i <= R.tier ? ['#7fdcc4', '#3ee0b0', '#ffc53d', '#ff8a5a', '#ff4f86'][i] : 'rgba(255,255,255,.22)'; rrect(c, gx + i * (gw + 1), by + 6 - i * 2.2, gw - 2, 5 + i * 2.2, 2); c.fill(); }
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '800 11px Nunito,sans-serif'; c.fillText(`${TIERS[R.tier].n} ×${String(TIERS[R.tier].m).replace('.', ',')}`, gx + 2.5 * gw, by - 6);
  let ix = vw - 18;
  [['mag', 'magnet'], ['dbl', 'double'], ['shT', 'shield']].forEach(([k, im]) => { if ((R[k] > 0 && R[k] < 900) || (k === 'shT' && R.shN > 0)) { ix -= 32; c.fillStyle = 'rgba(59,31,74,.6)'; circ(c, ix + 14, by - 1, 15); const ii = icoImg(im); if (ii.complete) c.drawImage(ii, ix + 3, by - 12, 22, 22); if (R[k] < 900) { c.fillStyle = '#fff'; c.font = '800 10px Nunito,sans-serif'; c.fillText(Math.ceil(R[k]), ix + 14, by + 22); } } });
  if (R.banner) {
    const lines = R.banner.txt.split('\n'); c.font = '800 21px "Baloo 2",sans-serif';
    const bw2 = Math.min(vw - 30, Math.max(...lines.map(l => c.measureText(l).width)) + 40), bh = lines.length * 26 + 20, yy = Math.max(top + 64, G.gy * .32 - bh / 2);
    c.fillStyle = 'rgba(232,69,122,.92)'; rrect(c, vw / 2 - bw2 / 2, yy, bw2, bh, 18); c.fill();
    c.fillStyle = '#fff'; c.textAlign = 'center'; lines.forEach((l, i) => c.fillText(l, vw / 2, yy + 32 + i * 26));
    if (R.tut && (R.tut.step === 0 || R.tut.step === 3)) { const dir = R.tut.step === 0 ? 1 : -1, hx = vw / 2 + dir * (((G.t * 90) % 120) - 60); c.fillStyle = 'rgba(255,255,255,.9)'; circ(c, hx, yy + bh + 30, 12); c.fillStyle = 'rgba(255,255,255,.4)'; circ(c, hx - dir * 18, yy + bh + 30, 8); }
    if (R.tut && R.tut.step === 2) { const pr = (Math.sin(G.t * 8) + 1) / 2; c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; c.beginPath(); c.arc(vw / 2, yy + bh + 34, 10 + pr * 10, 0, TAU); c.stroke(); }
  }
}
// ---------- Ergebnis ----------
function finishRace() {
  if (R.X) return finishSpecial();
  const I = R.I, ok = !R.over, hs = horseState();
  const lines = []; let total = 0;
  const add = (n, v) => { v = Math.round(v); if (!v) return; lines.push([n, v]); total += v; };
  add(`Münzen gesammelt (${R.coinN}/${R.nCoins})`, R.coinV);
  let stars = 0, gems = R.gems, story = null, ghostWin = false, sticker = null, cup = null, falke = 0, first3 = false, worldFinal = false, tnRes = null, cityNew = false; const fly = bookFly(), prof = !I.ev && isProfi(R.L), won = ok && (!prof || R.place === 1), tr = prof ? profiTry(R.L, won, ok && R.place > 1 ? Math.abs(R.gap || 0) : 0) : null, knack = !!(tr && tr.first && won);
  if (ok) {
    add('Ziel erreicht', I.finish);
    add(`${R.place}. Platz`, [1, .5, .25, 0][R.place - 1] * I.finish);
    if (R.P.friendCoin > 0) add(`Freundschafts-Bonus`, R.coinV * R.P.friendCoin); if (fly) add(`Fliegende Würstchen (${fly.n})`, fly.v);
    stars = !won ? 0 : 1 + (R.place === 1 ? 1 : 0) + (R.coinN / Math.max(1, R.nCoins) >= .7 ? 1 : 0); if (knack) { add('Zum ersten Mal geschafft', profiPrize(R.L)); gems++; }
    if (I.ev) {
      const k = I.li, prev = (S.evLv[I.ev.id] || {})[k] || 0; S.evLv[I.ev.id] = Object.assign({}, S.evLv[I.ev.id], { [k]: Math.max(prev, stars) });
      if (!S.seen.events[I.ev.id]) S.seen.events[I.ev.id] = dayKey();
    } else {
      const prev = S.lv[R.L] || 0;
      if (stars === 3 && prev < 3) { gems += 2; first3 = true; }
      if (prev === 0 && won && R.L % LPW === LPW - 1) { gems += 3; story = I.w.story[1]; worldFinal = true; }
      if (stars || prev) S.lv[R.L] = Math.max(prev, stars); if (!won); else if (isCity(R.L)) S.maxC = Math.max(S.maxC, Math.min(NCITY - 1, R.L - CL0 + 1)); else if (!isHaus(R.L)) { cityNew = !cityOpen(); S.maxL = Math.max(S.maxL, Math.min(NLEV - 1, R.L + 1)); cityNew = cityNew && cityOpen(); }
    }
    learnPace(); if (R.place === 1) track('wins'); S.row = R.place === 1 ? Math.max(1, (S.row || 0) + 1) : Math.min(-1, (S.row || 0) - 1);
    if (!R.crashes) track('perfect');
    if (stars === 3) track('stars3');
    if (!I.ev) falke = coinRace(R.L, stars);
    track('stars', stars);
    // Bestzeit & Geist
    R.prevB = S.best[R.L] || 0; if (!S.best[R.L] || R.finT < S.best[R.L]) { S.best[R.L] = Math.round(R.finT * 100) / 100; uploadGhost(R.L, R.finT, encodeGhost(R.gx, R.gy)); }
    // Post für alle, die ich gerade überholt habe
    const beat = new Set(friendTimes(R.L).filter(x => R.finT < x.t && (!R.prevB || R.prevB >= x.t)).map(x => x.f.id));
    if (R.ghost && R.finT < R.ghost.time) { ghostWin = true; track('ghostWins'); if (!R.ghost.xm) beat.add(R.ghost.fid); }
    beat.forEach(id => sendToFriend('ghostbeat', { L: R.L, name: I.name }, id).catch(() => { }));
    // Liga
    const lr = leagueRaces(), li = lr.indexOf(R.L);
    if (li >= 0) { const pts = leaguePoints(R.coinV, R.place, stars); if (pts > S.league.best[li]) S.league.best[li] = pts; if (!S.league.won && leagueTotal() >= LEAGUE[S.league.tier].need) { S.league.won = true; cup = LEAGUE[S.league.tier]; const c2 = 500 * (S.league.tier + 1); S.coins += c2; S.gems += S.league.tier + 1; S.league.tier = Math.min(LEAGUE.length - 1, S.league.tier + 1); track('cups'); addTrophy('liga', `Wochenpokal Liga ${cup.n}`); cup = { n: cup.n, coins: c2, gems: S.league.tier }; } }
    if (!I.ev) tnRes = tourneyRace(R.L, R.coinV, R.place, stars);
    sticker = grantRandomSticker({ wi: I.wi, ev: I.ev ? I.ev.id : null });
  } else {
    S.row = Math.min(-1, (S.row || 0) - 1); total = Math.round(R.coinV / 2); lines.length = 0;
    lines.push([`Münzen gesammelt (${R.coinN})`, Math.round(R.coinV)], ['Rennen nicht beendet: die Hälfte', -Math.round(R.coinV) + total]);
  }
  total = dayCoins(total, lines); if (ok) total = windUse(total, lines);
  S.coins += total; S.gems += gems; S.st.earned += total;
  const rw = rpgReward({ kind: I.ev ? 'event' : 'world', ok, place: R.place, L: R.L, wi: I.wi, first3, worldFinal, wind: ok && R.wind }), trip = ok && !I.ev && R.place === 1 ? tripWin(hs, R.L) : null;
  track('races'); track('coins', Math.round(R.coinV)); track('jumps', R.jumps); track('gems', R.gems); track('turbo', Math.round(R.turboT)); track('powerups', R.pups);
  const bz = blitzRace({ ok, place: R.place, stars, perfect: !R.crashes, jumps: R.jumps }), recs = recRace({ coins: R.coinV, jumps: R.jumps, turbo: R.turboT });
  if (ok && R.place === 1 && (S.st.wins || 0) === 1) chron('firstwin', `Erster Sieg mit ${hs.name}`, 'trophy');
  decayAll();
  hs.care.futter = clamp(hs.care.futter - 10, 0, 100); hs.care.wasser = clamp(hs.care.wasser - 14, 0, 100);
  hs.care.sauber = clamp(hs.care.sauber - 18, 0, 100); hs.care.hufe = clamp(hs.care.hufe - 12, 0, 100);
  hs.care.liebe = clamp(hs.care.liebe + (R.place === 1 ? 5 : 2), 0, 100); addBond(hs, ok ? (R.place === 1 ? 5 : 3) : 1);
  hs.saddled = false; hs.dirt = null;
  if (S.buff) { S.buff.n--; if (S.buff.n <= 0) S.buff = null; }
  S.tut.race = true;
  checkBadges(); save();
  const cq = R.coinN / Math.max(1, R.nCoins), miss = [R.place !== 1 ? 'Platz 1' : '', cq < .7 ? `70 % der Münzen (du: ${Math.floor(cq * 100)} %)` : ''].filter(Boolean).join(' und '), gs = Math.abs(R.gap || 0);
  const title = !ok ? 'Oh nein!' : stars === 3 ? 'Drei Sterne!' : R.place === 1 ? '1. Platz!' : `${R.place}. Platz`;
  const stH = [0, 1, 2].map(i => `<span class="${i < stars ? '' : 'off'}">${ico('star', '#ffd23f')}</span>`).join('');
  const md = moodOf(hs);
  const tip = !ok ? 'Tipp: Bessere Ausrüstung und Training im Shop machen die Sprünge leichter.'
    : md.k !== 'happy' ? `${hs.name} ist abgesattelt und freut sich jetzt auf Pflege im Stall.`
      : tr && !won ? 'Kopf hoch! Beim nächsten Mal kennst du die Strecke besser.' : 'Großartig geritten!';
  const close2 = ok && gs < 2.5 ? `<p class="center" style="margin:0 0 6px"><b>${gs < .05 ? `Nur eine Nasenlänge ${R.place === 1 ? 'vor' : 'hinter'} ${esc(R.gapN)}!` : R.place === 1 ? `Nur ${sec1(gs)} vor ${esc(R.gapN)} – war das knapp!` : `Nur ${sec1(gs)} hinter ${esc(R.gapN)} – gleich nochmal?`}</b></p>` : '';
  const last = I.ev ? 0 : (trackOf(I.wi)[1] + 1) * LPW, next = ok && !I.ev && R.L + 1 < last && (R.L + 1) % LPW !== 0 && lvOpen(R.L + 1);
  const nextWorld = ok && !I.ev && R.L + 1 < last && (R.L + 1) % LPW === 0 && !isHaus(R.L) && lvOpen(R.L + 1), wart = ok && isHaus(R.L) && I.li + 1 < LPW && I.li + 1 >= hausN(I.wi);
  // Ist das Pferd noch auf Reisen, geht es nach dem Stempel direkt ins nächste Land, in dem es noch nicht war
  const goL = trip && !I.ev ? tripNext(hs, trkOf(R.L)) : -1, goOn = goL >= 0 && Math.floor(goL / LPW) !== I.wi && worldOpen(Math.floor(goL / LPW)) && !tripMask(hs, Math.floor(goL / LPW));
  if (stars === 3) setTimeout(() => SFX.win(), 250);
  modal(`<h2>${title}</h2><div class="stars ${stars === 3 ? 'three' : ''}">${stH}${stars === 3 ? `<span class="sburst" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="--a:${i * 20}deg;--d:${(i % 3) * .12}s;--c:${['#ffd23f', '#ff5fa2', '#7fdcc4'][i % 3]}"></i>`).join('')}</span>` : ''}</div>${stars === 3 ? '<canvas class="tanzc" aria-hidden="true"></canvas>' : ''}
    ${knack ? `<p class="center" style="margin:0 0 6px"><b>Geknackt!${tr.n > 1 ? ` Beim ${tr.n}. Versuch.` : ''}</b></p>` : ''}${stars === 3 ? `<p class="center" style="margin:0 0 6px"><b>Perfekter Ritt! ${first3 ? 'Dein erster auf dieser Strecke: +2 Edelsteine und eine Truhe.' : 'Das schaffst du nicht jeden Tag.'}</b></p>` : tr && ok && !won ? profiAfter(tr) : ok ? `<p class="center small" style="margin:0 0 6px">Für alle drei Sterne fehlt noch: <b>${miss}</b></p>` : ''}${tr && !won ? '' : close2}
    <p class="muted center">${esc(I.w.n)} · ${esc(I.name)}</p>
    ${tripLine(trip)}${ok ? timeDuel(R.L, R.finT, R.prevB) + xmasTimeBox(R.L, null, true) : ''}
    <ul class="lines">${lines.map(([n, v]) => `<li><span>${esc(n)}</span><b>${v > 0 ? '+' : ''}${fmt(v)}</b></li>`).join('')}<li><span>Gesamt</span><span class="row" style="gap:6px"><span class="ic sm">${ico('coin')}</span>${fmt(total)}</span></li></ul>
    ${gems ? `<p class="row center" style="margin:6px 0 0"><span class="ic sm">${ico('gem')}</span><b>+${gems} Edelstein${gems > 1 ? 'e' : ''}</b></p>` : ''}
    ${sticker ? `<div class="rsticker"><img alt="" src="${stickerImg(sticker)}"><div><b>Neuer Sticker!</b><br><span class="muted">${esc(STICKER[sticker].n)}${S.album[sticker] > 1 ? ' (doppelt – zum Tauschen)' : ''}</span></div></div>` : ''}
    ${flyLine(fly)}${wart ? `<p class="center small" style="margin:0 0 8px">Rennen ${I.li + 2} öffnet sich mit ${HAUS_AT[I.li + 1]} Helfersternen ${RAUM_IN[I.w.room]}. Du hast ${roomStars(I.wi)}.</p>` : ''}${cityNew ? `<div class="warn ok"><b>Neu: die Städtereise!</b><br>18 Orte mit 90 Rennen warten auf dich, von München bis zu einem geheimen Zauberschloss. Auf der Karte oben umschalten.</div>` : ''}
    ${cup ? `<div class="warn ok">Wochenpokal gewonnen! +${fmt(cup.coins)} Münzen · Aufstieg in die nächste Liga</div>` : ''}
    ${coinLine('falke', falke)}${rpgLines(rw)}
    ${v21Lines(bz, recs, tnRes)}${dreamLine()}
    ${story ? `<div class="bubble">${esc(I.w.rivals[0])}: ${esc(storyT(story))}</div>` : ''}${worldFinal && BOSSES.some(b => b.wi === I.wi) ? `<div class="warn ok">Neu im Abenteuer: ${esc(BOSSES.find(b => b.wi === I.wi).n)} wartet auf dich!</div>` : ''}
    <p class="muted center small">${esc(tip)}</p>
    ${goOn ? `<div class="acts"><button class="btn" data-m="trip">Weiter nach ${esc(WORLDS[Math.floor(goL / LPW)].n)}</button></div>` : ''}<div class="acts ${next || nextWorld ? 'two' : ''}">${next ? `<button class="btn mint" data-m="next">Nächstes Rennen</button>` : nextWorld ? `<button class="btn mint" data-m="map">${isCity(R.L) ? 'Nächster Ort' : 'Nächstes Land'}</button>` : ''}<button class="btn ghost" data-m="again">Nochmal</button></div>
    ${rw.chest ? `<div class="acts"><button class="btn sun" data-m="chest">${ico('chest')} ${esc(CHESTS[rw.chest].n)} öffnen</button></div>` : ''}
    <div class="acts two"><button class="btn dark sm" data-m="stall">Zum Stall</button><button class="btn dark sm" data-m="map">${I.ev ? 'Zurück' : isHaus(R.L) ? 'Ins Riesenhaus' : R.L >= CL0 ? 'Zur Karte' : 'Weltkarte'}</button></div>`,
    { dismiss: false, open: m => { const cv = m.querySelector('.tanzc'), F = DRESSUR.filter((d, i) => !hs.dr || hs.dr >> i & 1); if (cv) tanzShow(cv, [pick(F).id], { h: hs.def, eq: gearEq(), saddled: true, glow: hs.def.glow }); }, on: k => { if (k === 'chest') { goHub(I.ev ? 'goals' : 'race'); openStoredChest(S.chests.length - 1); } else if (k === 'gabe') { gabeModal(); return false; } else if (k === 'train') { goHub('shop'); goTrain(); } else if (k === 'next') preRace(R.L + 1); else if (k === 'trip') preRace(goL); else if (k === 'again') preRace(R.L); else goHub(k === 'stall' ? 'stall' : (I.ev ? 'goals' : 'race')); } });
  if (fly && fly.won) pulliModal();
}
