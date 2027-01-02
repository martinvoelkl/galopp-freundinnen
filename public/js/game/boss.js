'use strict';
// ===================== Bosspferde, Sternenturm & gemeinsame Abenteuer im Rennen =====================
function specialRival(X, I) {
  const raid = X.kind === 'raid';
  return {
    name: X.name, special: X.kind, x: raid ? 320 : 150, v: X.v || I.r1, hp: X.hpMax || 0, hpMax: X.hpMax || 0,
    look: { h: Object.assign({ st: {} }, X.h) }, lane: raid ? -34 : -22, ph: 0, col: raid ? '#22a596' : X.hpMax ? '#e8457a' : '#7b61ff',
    y: 0, vy: 0, fin: null, ab: X.ab || [], abT: raid ? 3 : 4.2, dashT: 0, shT: 0, tired: false, warn: null, warnT: 0, hitT: 0,
    scale: raid ? 1.5 : X.kind === 'boss' ? 1.14 : 1.04
  };
}
function updSpecial(r, dt) {
  if (r.special === 'schule') return updSchule(r, dt);
  const raid = r.special === 'raid';
  let v = r.v * (r.hpMax && !raid ? .72 + .38 * Math.max(0, r.hp) / r.hpMax : 1);
  if (r.dashT > 0) { r.dashT -= dt; v *= 1.4; }
  if (r.tired) v *= .62;
  r.shT -= dt; r.hitT -= dt;
  if (raid) { const to = Math.min(250, G.vw * .55) + Math.sin(R.t * .6) * 40 + (r.dashT > 0 ? 70 : 0); r.off = r.off == null ? to : r.off + (to - r.off) * Math.min(1, dt * 2); r.x = R.px + r.off; r.ph += stepPh(R.spd * dt, 2.8, r.scale || 1); r.y = 0; }
  else {
    r.x += (r.fin == null ? v : v * .5) * dt; r.ph += stepPh((r.fin == null ? v : v * .5) * dt, 2.8, r.scale || 1);
    if (r.y === 0 && r.fin == null) { for (const o of R.obs) { if (o.x > r.x + 60) break; const dd = o.x - r.x; if (dd > 6 && dd < 44 && !(o.dy < 0)) { r.vy = 470; r.y = .1; break; } } }
    if (r.y > 0) { r.vy -= GRAV * dt; r.y += r.vy * dt; if (r.y <= 0) { r.y = 0; r.vy = 0; r.ph = LAND_PH; } }
    if (r.fin == null && r.x >= R.len) r.fin = R.t;
  }
  if (R.fin || R.over || !r.ab.length || R.tut) return;
  if (r.warn) { r.warnT -= dt; if (r.warnT <= 0) { bossAbility(r, r.warn); r.warn = null; r.abT = (raid ? 3.4 : 4.8) * (1 - Math.min(.4, (R.P.hero || 0) * .035)) + Math.random() * 1.6; } return; }
  r.abT -= dt;
  if (r.abT <= 0 && R.px > 300 && R.px < R.len - 700) { r.warn = pick(r.ab); r.warnT = .9; SFX.down(); }
}
const AB_TXT = { stomp: 'Hindernis!', dash: 'Sprint!', shield: 'Schutzschild!', fog: 'Nebel!', dust: 'Staubwolke!', herd: 'Tiere!' };
function bossAbility(r, k) {
  const w = R.w;
  R.fl.push({ x: Math.min(r.x, R.px + G.vw * .7), y: 150 * (r.scale || 1) + r.y, txt: AB_TXT[k], col: '#ffd1e3', t: 1.3, big: true });
  if (k === 'stomp') {
    const ahead = r.x - R.px > 300 && r.x - R.px < G.vw;
    let x = ahead ? r.x - 60 : R.px + G.vw * .72 + Math.random() * 80;
    const kind = Math.random() < .5 ? 'low' : 'fence', dm = { low: [34, 28], fence: [18, 42] }[kind];
    for (let i = 0; i < 4 && R.obs.some(o => Math.abs(o.x - x) < 150); i++) x += 160;
    R.obs.push({ x, w: dm[0], h: dm[1], kind, thrown: 1, dy: -170, vy: 0 }); R.obs.sort((a, b) => a.x - b.x);
    R.coins = R.coins.filter(cn => !(cn.x > x - 24 && cn.x < x + dm[0] + 24 && cn.y < dm[1] + 14));
  }
  if (k === 'dash') r.dashT = 2.4;
  if (k === 'shield') r.shT = 3.2;
  if (k === 'fog' || k === 'dust') { R.fogT = 3; R.fogK = k === 'dust' || w.hot ? 'sand' : w.snow ? 'snow' : 'mist'; }
  if (k === 'herd') { for (let i = 0; i < 2; i++) R.obs.push({ x: R.px + G.vw + 40 + i * 180, w: 28, h: 26, kind: 'mover', vx: 70 + Math.random() * 40, rot: 0, thrown: 1 }); R.obs.sort((a, b) => a.x - b.x); }
}
function bossHit(r, dmg, txt) {
  if (!r) return;
  if (r.shT > 0) { R.fl.push({ x: r.x, y: 130 + r.y, txt: 'Abgeprallt!', col: '#bfe6ff', t: .9 }); return; }
  const raid = r.special === 'raid';
  dmg = Math.max(1, Math.round(dmg * (R.P.bossB || 1) * (raid ? 1 + (R.P.hero || 0) * .1 : 1)));
  R.dmg += dmg; r.hitT = .25; SFX.gem();
  if (!raid && r.hpMax) { r.hp -= dmg; if (r.hp <= 0 && !r.tired) { r.hp = 0; r.tired = true; setBanner(`${r.name} ist erschöpft!\nJetzt überholen!`, 2.4); SFX.win(); } }
  R.fl.push({ x: r.x, y: 130 + r.y, txt: (txt ? txt + ' ' : '') + '−' + dmg, col: '#ffe066', t: 1, big: true });
  for (let i = 0; i < 10; i++) R.fx.push({ x: r.x, y: 70 + r.y, vx: (Math.random() - .5) * 220, vy: (Math.random() - .5) * 220, t: .6, m: .6, k: 'spark', c: '#ffe066' });
}
function updShots(dt) {
  if (!R.shots.length) return; const b = R.boss;
  R.shots.forEach(s => {
    s.t += dt; if (!b) { s.done = true; return; }
    const tx = b.x, ty = 64 * (b.scale || 1) + b.y, dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy), sp = 650 + s.t * 1000;
    if (d < 26) { s.done = true; bossHit(b, R.X.kind === 'raid' ? 40 : 10); return; }
    s.x += dx / d * sp * dt; s.y += dy / d * sp * dt;
  });
  R.shots = R.shots.filter(s => !s.done && s.t < 3);
}
// ---------- Huf-Spuren & Schweife ----------
const TRAIL_FX = { fire: 1, frost: 1, thunder: 1, sun: 1, stardust: 1, rainbow: 1 };
function emitTrail(dt) {
  const P = R.P; R.trailT -= dt; if (R.trailT > 0) return; R.trailT = .04;
  if (R.over || (R.fin && R.spd < 90)) return;
  if (TRAIL_FX[P.trail] && R.spd > 100 && R.y < 24) R.fx.push({ x: R.px - 14 + Math.random() * 30, y: 3 + Math.random() * 6, vx: -30 - Math.random() * 60, vy: P.trail === 'fire' ? 40 + Math.random() * 40 : 8 + Math.random() * 30, t: .6, m: .6, k: 'tr_' + P.trail, r: Math.random() * 6 });
  if (P.setFx && R.spd > 100 && (R.setT = (R.setT || 0) + 1) % 3 === 0) R.fx.push({ x: R.px - 30 - Math.random() * 40, y: R.y + 14 + Math.random() * 78, vx: -50 - Math.random() * 70, vy: P.setFx === 'fire' || P.setFx === 'bubble' || P.setFx === 'heart' ? 26 : -14, t: 1, m: 1, k: 'set_' + P.setFx, r: Math.random() * 6 });
  if (P.starTrail && R.tier === 4) R.fx.push({ x: R.px - 40 - Math.random() * 20, y: R.y + 40 + Math.random() * 46, vx: -140, vy: (Math.random() - .5) * 40, t: .9, m: .9, k: 'tr_star', r: Math.random() * 6 });
  if (P.turboSpd && R.tier === 4 && Math.random() < .5) R.fx.push({ x: R.px - 30, y: R.y + 20 + Math.random() * 70, vx: -260, vy: 0, t: .4, m: .4, k: 'tr_wind' });
}
function drawTrailP(c, p, x, y, a, t) {
  if (p.k.startsWith('set_')) { setBit(c, p.k.slice(4), x, y, 3.4 + (p.r % 1) * 2, t * 2 + p.r, Math.min(1, a * 1.6), p.r | 0); return true; }
  switch (p.k) {
    case 'tr_fire': case 'fire': { const r = 2 + a * 4; c.fillStyle = a > .5 ? '#ffe066' : '#ff8a2a'; circ(c, x, y, r); c.fillStyle = 'rgba(255,90,40,.35)'; circ(c, x, y, r * 1.8); return true; }
    case 'tr_frost': c.strokeStyle = '#e6f8ff'; c.lineWidth = 1.2; for (let i = 0; i < 3; i++) { const an = i * Math.PI / 3 + p.r; seg(c, x - Math.cos(an) * 4 * a, y - Math.sin(an) * 4 * a, x + Math.cos(an) * 4 * a, y + Math.sin(an) * 4 * a); } return true;
    case 'tr_thunder': c.strokeStyle = '#ffe066'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x, y - 8 * a); c.lineTo(x + 3, y - 2); c.lineTo(x - 2, y); c.lineTo(x + 2, y + 7 * a); c.stroke(); return true;
    case 'tr_sun': sparkle(c, x, y, 2 + a * 3, '#ffd23f'); return true;
    case 'tr_stardust': sparkle(c, x, y, 1.5 + a * 3, (p.r | 0) % 2 ? '#ffffff' : '#fff3b0'); return true;
    case 'tr_rainbow': c.fillStyle = RAINBOW[(p.r | 0) % 6]; circ(c, x, y, 1.5 + a * 2.5); return true;
    case 'tr_star': c.fillStyle = (p.r | 0) % 2 ? '#ffe066' : '#ffffff'; starPath(c, x, y, 2 + a * 4); return true;
    case 'tr_wind': c.strokeStyle = `rgba(255,255,255,${a * .6})`; c.lineWidth = 1.5; seg(c, x, y, x + 34, y); return true;
  }
  return false;
}
// ---------- Zeichnen ----------
function drawOrb(c, x, y, t, s) {
  s = s || 1; const p = (Math.sin(t * 5 + x) + 1) / 2;
  const g = c.createRadialGradient(x, y, 1, x, y, 18 * s); g.addColorStop(0, 'rgba(255,250,210,.95)'); g.addColorStop(.4, 'rgba(255,214,80,.55)'); g.addColorStop(1, 'rgba(255,180,60,0)');
  c.fillStyle = g; circ(c, x, y, 18 * s);
  c.save(); c.translate(x, y); c.rotate(t * 2); c.fillStyle = '#ffe066'; starPath(c, 0, 0, (8 + p * 2) * s); c.fillStyle = '#ffffff'; starPath(c, 0, 0, 3.6 * s); c.restore();
}
function drawShots(c, camX, gy, t) {
  R.shots.forEach(s => { const x = s.x - camX, y = gy - s.y; c.strokeStyle = 'rgba(255,230,120,.5)'; c.lineWidth = 3; seg(c, x, y, x - 18, y + 6); drawOrb(c, x, y, t * 3, .75); });
}
function drawSpecialRival(c, r, rx, gy, t) {
  const s = HS * r.scale, y = gy + r.lane, H = r.look.h;
  if (r.dashT > 0) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { const yy = y - 30 * s - hash(i + Math.floor(t * 10)) * 70 * s - r.y; seg(c, rx - 50 * s - i * 6, yy, rx - 110 * s - i * 10, yy); } }
  if (R.w.look2) litSprite(c, ST2B[0], R.k2 || 2, rx, y, [-116 * s, -190 * s, 226 * s, 210 * s], q => drawHorse(q, { x: 0, y: 0, s, ph: r.ph, mode: 'run', hq: 1, noShadow: 1, gait: 2.8, jb: r.y > 1 ? 1 : 0, jv: 0, h: H, t, glow: H.glow, face: r.tired ? 'sleepy' : r.warn ? 'angry' : 'determined', ears: r.warn ? 'back' : 'up' }), { lift: r.y, rim: 1.6, main: 1, alpha: r.hitT > 0 && Math.floor(t * 30) % 2 ? .6 : 1 });
  else drawHorse(c, { x: rx, y, s, ph: r.ph, mode: r.y > 1 ? 'jump' : 'run', lift: r.y, air: r.y, h: H, t, glow: H.glow, face: r.tired ? 'sleepy' : r.warn ? 'angry' : 'determined', ears: r.warn ? 'back' : 'up', alpha: r.hitT > 0 && Math.floor(t * 30) % 2 ? .6 : 1 });
  const top = y - 122 * s - r.y;
  if (r.shT > 0) { const cx0 = rx + 4 * s, cy0 = y - 60 * s - r.y; c.fillStyle = 'rgba(190,230,255,.2)'; circ(c, cx0, cy0, 70 * s); c.strokeStyle = `rgba(210,240,255,${.6 + Math.sin(t * 8) * .3})`; c.lineWidth = 3; c.beginPath(); c.arc(cx0, cy0, 70 * s, 0, TAU); c.stroke(); }
  if (r.tired) { c.fillStyle = '#7fd4ff'; for (let i = 0; i < 3; i++) { const k = (t * 1.5 + i / 3) % 1; ell(c, rx + 50 * s + i * 6, top + 20 + k * 30, 2, 3); } c.fillStyle = '#5b3470'; c.font = '800 12px Nunito,sans-serif'; c.textAlign = 'center'; c.fillText('puh …', rx + 50 * s, top + 6); }
  if (r.warn) { const p = (Math.sin(t * 14) + 1) / 2; c.fillStyle = '#ff4f86'; circ(c, rx + 30 * s, top - 16, 13 + p * 2); c.fillStyle = '#fff'; c.font = '900 18px "Baloo 2",sans-serif'; c.textAlign = 'center'; c.fillText('!', rx + 30 * s, top - 10); }
  c.fillStyle = r.special === 'raid' ? '#22a596' : '#e8457a'; c.font = '800 12px Nunito,sans-serif'; c.textAlign = 'center';
  const tw = c.measureText(r.name).width + 16; rrect(c, rx - tw / 2, top - 6, tw, 17, 8); c.fill(); c.fillStyle = '#fff'; c.fillText(r.name, rx, top + 7);
}
function drawRaceOverlay(c, px0, cy, vw, vh, gy, t) {
  const night = R.mods.includes('nacht'), fog = R.mods.includes('nebel');
  if (night) { const g = c.createRadialGradient(px0 + 30, cy, 50, px0 + 30, cy, Math.max(vw, vh) * .7); g.addColorStop(0, 'rgba(10,8,40,0)'); g.addColorStop(.35, 'rgba(10,8,40,.45)'); g.addColorStop(1, 'rgba(6,4,24,.86)'); c.fillStyle = g; c.fillRect(0, 0, vw, vh); c.fillStyle = 'rgba(255,230,140,.12)'; circ(c, px0 + 30, cy, 60); }
  const fa = Math.max(fog ? .62 : 0, R.fogT > 0 ? Math.min(.9, R.fogT * .9) : 0);
  if (fa > 0) {
    const col = { sand: '240,212,160', snow: '250,252,255', mist: '232,238,248' }[R.fogT > 0 ? R.fogK || 'mist' : 'mist'];
    const g = c.createLinearGradient(vw * .38, 0, vw, 0); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(.35, `rgba(${col},${fa * .7})`); g.addColorStop(1, `rgba(${col},${fa})`);
    c.fillStyle = g; c.fillRect(0, 0, vw, vh);
    c.fillStyle = `rgba(${col},${fa * .5})`; for (let i = 0; i < 6; i++) { const x = vw * .5 + ((i * 140 - t * 40) % (vw * .6) + vw * .6) % (vw * .6), y = gy - 40 - hash(i) * 120; circ(c, x, y, 34 + hash(i + 3) * 30); }
  }
}
function hudBoss(c, vw, y) {
  const b = R.boss, raid = b.special === 'raid', w = Math.min(300, vw * .56), x = vw / 2 - w / 2;
  let frac, label;
  if (raid) { const rs = R.X.rs, left = Math.max(0, rs.hp - R.dmg); frac = left / rs.max; label = `${b.name} · ${fmt(left)} / ${fmt(rs.max)}`; }
  else { frac = Math.max(0, b.hp) / b.hpMax; label = b.tired ? `${b.name} ist erschöpft!` : b.name; }
  c.fillStyle = 'rgba(59,31,74,.6)'; rrect(c, x - 6, y - 2, w + 12, 30, 12); c.fill();
  c.fillStyle = 'rgba(255,255,255,.22)'; rrect(c, x, y + 14, w, 9, 4.5); c.fill();
  const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, raid ? '#22a596' : '#ff4f86'); g.addColorStop(1, raid ? '#7fdcc4' : '#ffb34d');
  c.fillStyle = g; rrect(c, x, y + 14, Math.max(6, w * frac), 9, 4.5); c.fill();
  if (raid && R.X.rs.max) { const pre = Math.max(0, R.X.rs.hp) / R.X.rs.max; c.fillStyle = 'rgba(255,230,120,.9)'; c.fillRect(x + w * Math.max(0, pre - R.dmg / R.X.rs.max), y + 14, w * Math.min(pre, R.dmg / R.X.rs.max), 9); }
  c.fillStyle = '#fff'; c.font = '800 11px Nunito,sans-serif'; c.textAlign = 'center'; c.fillText(label, vw / 2, y + 10);
  if (raid) { c.font = '800 12px "Baloo 2",sans-serif'; c.fillText(`Dein Schaden: ${fmt(R.dmg)}`, vw / 2, y + 42); }
}
// ---------- Ergebnis ----------
function rpgLines(rw) {
  if (!rw) return '';
  const hs = horseState();
  return `<div class="rpgl"><span>${ico('horseshoe')}<b>${esc(hs.name)}</b> +${fmt(rw.xp)} EP${rw.ups ? ` · <b class="up">Stufe ${rw.lvl}!</b>` : hs.lvl >= HORSE_MAX_LVL ? ' · Höchststufe' : ''}</span>
    <span>${ico('season')}Saison +${fmt(rw.season)}${rw.tiers ? ' · <b class="up">neue Stufe!</b>' : ''}</span>
    ${Object.keys(rw.mats).length ? `<span class="mats">${matTxt(rw.mats, 'got')}</span>` : ''}</div>`;
}
function finishSpecial() {
  if (R.sch) return finishSchule();
  const X = R.X, I = R.I, ok = !R.over, P = R.P, hs = horseState(), h = S.hero.sel || 0;
  const win = ok && (X.kind === 'raid' || R.place === 1);
  const lines = []; let total = Math.round(R.coinV * (ok ? 1 : .5));
  lines.push([`Münzen gesammelt (${R.coinN})`, Math.round(R.coinV)]); if (!ok) lines.push(['Rennen nicht beendet: die Hälfte', total - Math.round(R.coinV)]);
  if (win && X.kind !== 'raid') { const fb = I.finish * 2; lines.push([X.kind === 'boss' ? 'Bosspferd besiegt' : 'Etage geschafft', fb]); total += fb; }
  if (X.kind !== 'raid') total = dayCoins(total, lines);
  S.coins += total; S.gems += R.gems; S.st.earned += total;
  track('races'); track('coins', Math.round(R.coinV)); track('jumps', R.jumps); track('gems', R.gems); track('turbo', Math.round(R.turboT)); track('powerups', R.pups);
  if (win) track('wins'); if (ok && !R.crashes) track('perfect');
  const rw = rpgReward({ kind: X.kind, ok: win, place: win ? 1 : 3, wi: X.b ? X.b.wi : I.wi, f: X.f });
  const bz = blitzRace({ ok: win, special: true }), recs = recRace({ coins: R.coinV, jumps: R.jumps, turbo: R.turboT });
  let title = '', body = '', chest = null, again = 'Nochmal', next = null;
  if (X.kind === 'boss') {
    const b = X.b, bs = bossState(b);
    if (win) {
      bs.w++; if (bs.w === 1) chron('boss' + b.id, `${b.n} zum ersten Mal besiegt`, 'castle'); bs.hw[h] = (bs.hw[h] || 0) + 1; const before = bs.tr; bs.tr = Math.min(10, bs.tr + (R.crashes ? 1 : 2)); track('bosswin'); const ds = dreamBoss(); if (ds) body += shardLine(ds, 'Erstes Bosspferd heute'); body += coinLine('baer', coinBoss(b));
      if (bs.w === 1) { grantSticker('b_' + b.id); body += `<div class="rsticker"><img alt="" src="${stickerImg('b_' + b.id)}"><div><b>Neuer Sticker!</b><br><span class="muted">${esc(b.n)} im Album „Bosspferde“</span></div></div>`; }
      const up = heroBeat(h, b.id);
      const pity = !haveR(b.drop[1]) && bs.w % 15 === 0;
      storeChest('boss', { uniq: [b.drop[1]], uniqP: pity ? 1 : .03 + (P.lootB || 0) * .02 + h * .01, luck: P.lootB, matB: P.matB, cap: 2000 + b.wi * 1600, myth: h >= 3 }); chest = 'boss';
      title = 'Bosspferd besiegt!';
      body += `<div class="card trust"><b>Vertrauen von ${esc(b.n)}</b><div class="hearts">${Array.from({ length: 10 }, (_, i) => `<span class="${i < bs.tr ? '' : 'off'}">${ico('heart', '#ff5fa2')}</span>`).join('')}</div><p class="muted small" style="margin:4px 0 0">${bs.tamed ? `${esc(b.n)} wohnt schon bei dir im Stall.` : bs.tr >= 10 ? `${esc(b.n)} vertraut dir ganz und möchte mit dir nach Hause kommen!` : `Bei 10 Herzen kommt ${esc(b.n)} mit in deinen Stall. Ohne Zusammenstoß gibt es 2 Herzen.`}</p>${bs.tr >= 10 && !bs.tamed ? `<button class="btn mint wide" data-m="tame" style="margin-top:8px">${esc(b.n)} mitnehmen</button>` : ''}</div>`;
      if (up) body += `<div class="warn ok">Heldenstufe ${S.hero.max} ist freigeschaltet! Höhere Stufen sind schwerer, bringen aber bessere Beute.</div>`;
      if (before < 10 && bs.tr >= 10 && !bs.tamed) SFX.win();
    } else title = ok ? `${b.n} war schneller` : 'Oh nein!';
    if (!win) body += `<p class="muted center small">Tipp: Sammle Funkensterne – jeder Treffer bremst ${esc(b.n)}. Bessere Ausrüstung aus der Schmiede hilft auch.</p>`;
  }
  if (X.kind === 'tower') {
    if (win) {
      body += coinLine('luchs', coinFloor(X.f)); const first = X.f > S.tower.best; if (first) S.tower.best = X.f; track('towerup'); if (first && X.f % 10 === 0) chron('tower' + X.f, `Sternenturm: Etage ${X.f} erreicht`, 'tower');
      const tr = towerRewards(X.f), k = first ? 1 : .3, c2 = Math.round(tr.coins * k); S.coins += c2; S.st.earned += c2; lines.push([first ? 'Etagen-Belohnung' : 'Trainings-Belohnung', c2]); total += c2;
      const mg = {}; for (const m in tr.mats) { const v = addMat(m, tr.mats[m] * k); if (v) mg[m] = v; }
      if (Object.keys(mg).length) body += `<p class="center">${matTxt(mg, 'got')}</p>`;
      if (first && tr.chest) { storeChest(tr.chest, { luck: P.lootB, matB: P.matB, myth: X.f >= 50 }); chest = tr.chest; }
      if (first && tr.uniq) { const g = grantItem(tr.uniq, ITEMS[tr.uniq].myth ? 5 : 4); body += lootCards([g]); }
      title = `Etage ${X.f} geschafft!`; next = X.f + 1;
    } else title = ok ? `${X.name} war schneller` : 'Oh nein!';
    if (!win) body += `<p class="muted center small">Du kannst es so oft versuchen, wie du willst. Talente und bessere Ausrüstung machen den Turm leichter.</p>`;
  }
  if (X.kind === 'raid') {
    const dmg = Math.round(R.dmg + (ok ? 250 : 0) + R.coinN * 2 + (ok && !R.crashes ? 150 : 0)) + raidPend(X.rs.f);
    track('raidhit'); title = `${fmt(dmg)} Abenteuer-Punkte!`;
    body += `<div class="card" id="raidres"><p class="center muted" style="margin:0">Wird an das Abenteuer geschickt …</p></div>`;
    raidSend(dmg);
  }
  checkBadges(); save();
  const stH = win ? `<div class="stars"><span>${ico('star', '#ffd23f')}</span></div>` : '';
  modal(`<h2>${esc(title)}</h2>${stH}<p class="muted center">${esc(X.kind === 'tower' ? `Sternenturm · ${I.name}` : X.name)}${X.kind !== 'tower' && h ? ' · ' + HERO_N[h] : ''}</p>
    <ul class="lines">${lines.map(([n, v]) => `<li><span>${esc(n)}</span><b>${v > 0 ? '+' : ''}${fmt(v)}</b></li>`).join('')}<li><span>Gesamt</span><span class="row" style="gap:6px"><span class="ic sm">${ico('coin')}</span>${fmt(total)}</span></li></ul>
    ${R.gems ? `<p class="row center" style="margin:6px 0 0"><span class="ic sm">${ico('gem')}</span><b>+${R.gems} Edelstein${R.gems > 1 ? 'e' : ''}</b></p>` : ''}
    ${body}${rpgLines(rw)}${v21Lines(bz, recs, null)}${dreamLine()}
    ${chest ? `<div class="acts"><button class="btn sun" data-m="chest">${ico('chest')} ${esc(CHESTS[chest].n)} öffnen</button></div>` : ''}
    <div class="acts two">${next ? `<button class="btn mint" data-m="next">Etage ${next}</button>` : X.kind === 'raid' ? '' : `<button class="btn mint" data-m="again">${again}</button>`}<button class="btn ghost" data-m="adv">Zum Abenteuer</button></div>`,
    {
      dismiss: false, on: k => {
        if (k === 'tame') { const id = tameBoss(X.b); if (id) { toast(`${X.b.n} ist jetzt in deinem Stall!`); SFX.win(); } return false; }
        if (k === 'chest') { goHub('adv'); openStoredChest(S.chests.length - 1); return; }
        if (k === 'next') return preSpecial(towerSpec(next));
        if (k === 'again') return preSpecial(X.kind === 'boss' ? bossSpec(X.b) : towerSpec(X.f));
        goHub('adv');
      }
    });
}
// Punkte, die ohne Verbindung liegen geblieben sind – für jedes Abenteuer einzeln
const raidPend = f => ((S.raidP || {})[f || '-'] || 0) + (S.raidPend || 0);
async function raidSend(dmg) {
  const f = R.X.rs.f || null, fr1 = friendBy(f), pend = v => { S.raidPend = 0; S.raidP = Object.assign({}, S.raidP, { [f || '-']: v }); save(); };
  const el = () => document.getElementById('raidres');
  try {
    const r = await api('POST', '/api/raid/hit', { dmg, week: R.X.rs.week, f });
    pend(0); if (fr1) fr1.raid = r.raid; if (!NET.friend || NET.friend.id === f) NET.raid = r.raid; NET.raidLeft = r.left;
    const rs = r.raid, me = rs.dmg.me || 0, fr = rs.dmg.friend || 0;
    if (el()) el().innerHTML = `<b>${esc(RAID[rs.boss].n)}</b><div class="bar raidbar"><i style="width:${(1 - rs.hp / rs.max) * 100}%"></i></div>
      <p class="small" style="margin:6px 0 0">${rs.hp > 0 ? `Noch ${fmt(rs.hp)} von ${fmt(rs.max)} Punkten.` : '<b>Geschafft!</b> Holt euch die Abenteuertruhe im Tab „Abenteuer“.'}<br>Du: ${fmt(me)}${fr1 ? ` · ${esc(fr1.name)}: ${fmt(fr)}` : ''} · heute noch ${r.left} Versuch${r.left === 1 ? '' : 'e'}</p>`;
  } catch (e) {
    if (!e.status || e.status >= 500) pend(dmg);
    if (el()) el().innerHTML = `<p class="center small" style="margin:0">${e.offline ? 'Gerade keine Verbindung – deine Punkte werden beim nächsten Abenteuer mitgeschickt.' : esc(e.message)}</p>`;
  }
}
