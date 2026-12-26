'use strict';
// ===================== Pferdeschule im Rennen: fünf Lektionen mit eigenem Ziel =====================
// R.sch zählt mit: n von need. In der Schule kosten Rempler keine Herzen.
function lessonSpec(i) {
  const l = LESSONS[i], w = WORLDS[0], I = { L: 0, wi: 0, li: 0, w, q: 0, name: l.n, len: l.len, cv: .6, finish: 0, r1: 200, r2: 190, D: 0 };
  return { kind: 'schule', les: l, i, I, name: l.n, mods: [], seed: seedOf('schule' + l.id), lay: () => lessonLay(l), ban: `${l.n}\n${{ apfel: `Sammle ${l.need} Äpfel!`, wasser: 'Spring über die Pfützen!', takt: `${l.need} saubere Sprünge am Stück!`, fangen: 'Fang Fridolin dreimal!', ausritt: 'Komm vor Flecki ins Ziel!' }[l.id]}` };
}
function lessonLay(l) {
  const obs = [], coins = [], items = [], r = rng(seedOf('schule' + l.id)), low = x => obs.push({ x, w: 34, h: 26, kind: 'low' }), fence = x => obs.push({ x, w: 18, h: 36, kind: 'fence' }), gap = (x, w) => obs.push({ x, w, h: 0, kind: 'gap' });
  const car = x => items.push({ x, y: 58, t: 'carrot' }), arc = (x, w) => { for (let i = 0; i < 5; i++) coins.push({ x: x - 34 + (w + 68) * i / 4, y: 24 + Math.sin(i / 4 * Math.PI) * 60 }); };
  if (l.id === 'apfel') for (let i = 0; i < 12; i++) { const x = 760 + i * 330, hi = i % 3 !== 0; items.push({ x, y: hi ? 128 + (i % 2) * 14 : 52, t: 'apple' }); if (i % 4 === 2) low(x + 165); }
  if (l.id === 'wasser') for (let i = 0; i < 9; i++) { const x = 820 + i * 460 + r() * 60, w = 62 + i * 5; gap(x, w); arc(x, w); if (i === 4) car(x + 260); }
  if (l.id === 'takt') for (let i = 0; i < 15; i++) { const x = 820 + i * 290 + Math.floor(i / 5) * 260; low(x); arc(x, 34); }
  if (l.id === 'fangen') { [1700, 2900, 4200, 5300, 6500].forEach((x, i) => { i % 2 ? low(x) : gap(x, 66); }); [2300, 4700, 6000].forEach(car); }
  if (l.id === 'ausritt') { [900, 1500, 2150, 2700, 3400, 4000, 4550, 5200, 5800, 6400].forEach((x, i) => { [low, fence, y => gap(y, 78)][i % 3](x); arc(x, i % 3 === 2 ? 78 : 30); }); [2450, 4850].forEach(car); }
  return { obs, coins, items };
}
function lessonRivals(X, P) {
  const mk = (name, h, scale, x) => ({ name, special: 'schule', x, v: 195, hp: 0, hpMax: 0, look: { h: Object.assign({ st: {} }, h) }, lane: -18, ph: 0, col: '#e8902a', y: 0, vy: 0, fin: null, ab: [], dashT: 0, shT: 0, hitT: 0, tired: false, warn: null, scale, cd: 0, hop: 1.5 });
  if (X.les.id === 'fangen') return [mk('Fridolin', FOAL_FRIDOLIN, .66, 460)];
  if (X.les.id === 'ausritt') { const f = mk('Flecki', PONY_FLECKI, .9, 60); f.T = X.I.len / (215 * P.spd) + .5; return [f]; }
  return [];
}
function schNews(txt, col) { float(txt, col || '#fff3b0', 34, 1); for (let i = 0; i < 12; i++) R.fx.push({ x: R.px + 20, y: R.y + 70, vx: (Math.random() - .5) * 220, vy: (Math.random() - .5) * 220, t: .7, m: .7, k: 'spark', c: '#ffe066' }); }
function schAdd(txt) {
  const s = R.sch; if (s.done) return; s.n++; schNews(txt || `${s.n} von ${s.need}`);
  if (s.n >= s.need) { s.done = true; SFX.fanfare(); setBanner('Geschafft!\nJetzt noch ins Ziel.', 1.8); for (let i = 0; i < 40; i++) R.fx.push({ x: R.px + 40 + Math.random() * 180, y: 120 + Math.random() * 160, vx: (Math.random() - .5) * 200, vy: Math.random() * 140, t: 2, m: 2, k: 'conf', c: RAINBOW[i % 6], r: Math.random() * 6 }); } else SFX.gem();
}
function schPass(o) { const k = R.sch.id; if ((k === 'wasser' && o.kind === 'gap') || (k === 'takt' && o.kind === 'low')) schAdd(k === 'takt' ? `${R.sch.n + 1}!` : ''); }
function schCrash() { const s = R.sch; if (s.id === 'takt' && !s.done && s.n) { s.n = 0; float('Noch mal von vorn!', '#ffd1e3', 44); } }
function updSchule(r, dt) {
  const P = R.P, s = R.sch; r.cd -= dt; r.dashT -= dt; let v;
  if (s.id === 'ausritt') { const u = clamp(R.t / r.T, 0, 1), plan = R.len * u; v = r.fin == null ? clamp(R.len / r.T + (plan - r.x) * .5 + 26 * Math.sin(R.t * .7), 90, 460) : 120; }
  else if (s.done) v = clamp(R.spd + (R.px + 78 - r.x) * 2, 0, 520);
  else {
    v = 212 * P.spd * .92; if (r.dashT > 0) v = Math.max(v, R.spd) + 330; else if (r.x - R.px > 560) v *= .72;
    if (R.fin) v = 90; else if (r.cd <= 0 && R.px > r.x - 48) { schAdd(['Gefangen!', 'Schon wieder!', 'Dreimal gefangen!'][s.n]); r.dashT = 1; r.cd = 1.6; vib(30); }
  }
  r.x += v * dt; r.ph += stepPh(v * dt, 2.6, r.scale); r.hop -= dt;
  if (r.y === 0) { if (r.fin == null && R.obs.some(o => o.x - r.x > 6 && o.x - r.x < 40)) { r.vy = 440; r.y = .1; } else if (s.id === 'fangen' && r.hop <= 0) { r.hop = 1.2 + Math.random() * 1.8; r.vy = 260; r.y = .1; } }
  if (r.y > 0) { r.vy -= GRAV * dt; r.y += r.vy * dt; if (r.y <= 0) { r.y = 0; r.vy = 0; r.ph = LAND_PH; } }
  if (r.fin == null && r.x >= R.len) r.fin = R.t;
}
function hudSchule(c, top) {
  const s = R.sch, l = LESSON[s.id], im = icoImg(l.ico, '#ff8fbf'), txt = s.id === 'ausritt' ? (R.rivals[0].x > R.px ? '2. Platz' : '1. Platz') : `${s.n} / ${s.need}`; c.font = '800 18px "Baloo 2",sans-serif'; const w = c.measureText(txt).width + 44;
  c.fillStyle = s.done ? 'rgba(34,165,150,.95)' : 'rgba(59,31,74,.62)'; rrect(c, 10, top - 3, w, 30, 15); c.fill(); if (im.complete) c.drawImage(im, 15, top, 24, 24); c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(txt, 43, top + 18);
}
// ---------- Ergebnis ----------
function finishSchule() {
  const X = R.X, l = X.les, hs = horseState(), s = R.sch, win = s.id === 'ausritt' ? !R.over && R.place === 1 : s.done, first = win && !(hs.sch >> X.i & 1); let xp = 0, ups = 0, grad = false;
  const mz = Math.round(R.coinV), mzT = mz ? `<span>${ico('coin')}+${fmt(mz)}</span>` : ''; S.coins += mz; S.st.earned += mz; // in der Schule zählt die Erfahrung, Münzen gibt es nur ein paar
  if (first) { hs.sch |= 1 << X.i; xp = Math.round(l.xp * horseXpMul(hs)); ups = addHorseXp(hs, l.xp); addBond(hs, 6); grad = schoolDone(hs); if (grad) { storeChest('holz', {}); chron(null, `${hs.name} hat die Pferdeschule geschafft`, 'book'); } }
  else addBond(hs, 1);
  checkBadges(); save(); if (win) setTimeout(() => SFX.win(), 200);
  const n = schoolNext(hs), miss = { apfel: `${s.n} von ${s.need} Äpfeln hattet ihr schon. Die hohen erwischt ihr nur im Sprung.`, wasser: `Über ${s.n} Pfützen seid ihr gesprungen, ${s.need} braucht ihr. Spring kurz vor dem Rand ab!`, takt: 'Bleibt im gleichen Tempo, dann passt der Abstand von Stange zu Stange.', fangen: `${s.n}-mal gefangen, dreimal braucht ihr. Reitet schneller, solange die Ausdauer reicht.`, ausritt: 'Flecki war schneller. Heb dir etwas Ausdauer für den Schluss auf!' }[l.id];
  if (grad) return modal(`<div class="center"><canvas class="grad" width="560" height="360"></canvas><h2>${esc(hs.name)} hat den Abschluss!</h2><p style="margin:4px 0 0">Alle fünf Lektionen geschafft. Jetzt geht es hinaus in die Welt: In jedem Land wartet ein Stempel fürs Reisebuch.</p></div>
    <div class="rpgl"><span>${ico('horseshoe')}+${fmt(xp)} EP${ups ? ` · <b class="up">Stufe ${hs.lvl}!</b>` : ''}</span>${mzT}<span>${ico('chest')}Eine Glückstruhe liegt in der Schatzkammer</span></div>
    <div class="acts"><button class="btn" data-m="go">Die Reise beginnt!</button><button class="btn ghost sm" data-m="stall">Zum Stall</button></div>`,
    { dismiss: false, open: m => drawGrad(m.querySelector('.grad'), hs), on: k => { if (k === 'go') { S.seen.map = 'w'; goHub('race'); } else goHub('stall'); } });
  modal(`<h2>${win ? 'Lektion geschafft!' : 'Fast!'}</h2>${win ? `<div class="stars"><span>${ico('star', '#ffd23f')}</span></div>` : ''}<p class="muted center">Pferdeschule · ${esc(l.n)}</p>
    ${win ? '' : `<p class="center">${miss}</p>`}${first ? `<div class="rpgl"><span>${ico('horseshoe')}<b>${esc(hs.name)}</b> +${fmt(xp)} EP${ups ? ` · <b class="up">Stufe ${hs.lvl}!</b>` : ''}</span>${mzT}</div>` : win ? '<p class="center muted small">Schön geübt!</p>' : ''}
    <div class="lessd">${LESSONS.map((x, i) => `<i class="${hs.sch >> i & 1 ? 'on' : ''}">${ico(x.ico, '#ff8fbf')}</i>`).join('')}</div>
    <div class="acts">${win && n >= 0 ? `<button class="btn mint" data-m="next">Lektion ${n + 1}: ${esc(LESSONS[n].n)}</button>` : ''}${win ? '' : '<button class="btn mint" data-m="again">Nochmal</button>'}<button class="btn ghost" data-m="stall">Zum Stall</button></div>`,
    { dismiss: false, on: k => { if (k === 'next') return lessonModal(n); if (k === 'again') return startLesson(X.i); goHub('stall'); } });
}
function startLesson(i) { if (G.mode === 'race' && !R.done) R.done = true; startRace(LESSONS[i].tod, null, lessonSpec(i)); }
