'use strict';
// ===================== Stall: Pflege, Tricks, Fohlen =====================
const ST = { mode: null, anim: null, parts: [], brush: null, hooves: null, petCd: 0, emote: null, emT: 0, trick: null };
const CARE_TOOLS = [['brush', 'sauber', 'Striegeln'], ['feed', 'futter', 'Füttern'], ['drink', 'wasser', 'Tränken'], ['hoof', 'hufe', 'Hufe'], ['pet', 'liebe', 'Streicheln']];
const ringCss = v => `--v:${v};--rc:${v > 60 ? '#27b39f' : v > 30 ? '#ffb92e' : '#e8457a'}`;
VIEWS.stall = () => {
  const ids = Object.keys(S.horses), hs = horseState(), md = moodOf(hs), sv = statsFor(S.active), bl = bondLevel(hs);
  const foal = hs.foal;
  let h = `<div class="hsw">${ids.length > 1 ? `<button class="btn ghost sm" data-a="hsw" data-v="-1" aria-label="Vorheriges Pferd">◀</button>` : ''}<div class="nm" data-a="hpick"><b>${esc(hs.name)}${hs.asc ? ` <span style="color:#ffb300">${'★'.repeat(hs.asc)}</span>` : ''}</b><span class="muted">${esc(hs.def.breed)}${foal ? ' · ' + esc(foalStage(hs)) : ` · Stufe ${hs.lvl}`} · ${ids.indexOf(S.active) + 1}/${ids.length}</span></div>${ids.length > 1 ? `<button class="btn ghost sm" data-a="hsw" data-v="1" aria-label="Nächstes Pferd">▶</button>` : ''}</div>
  <canvas class="stallc" id="cv-stall"></canvas>
  <div class="mood"><i style="background:${md.col}"></i><span class="grow">Laune: ${esc(md.n)} <span class="muted">· ${esc(md.d)}</span></span>${feat('foto') ? `<button class="btn ghost sm photob" data-a="photo" aria-label="Foto machen">${ico('camera', '#7b61ff')}Foto</button>` : ''}</div>
  ${dreamBar()}${gearBars()}
  ${foal ? `<div class="card foalbar" style="margin-top:10px"><b>${esc(hs.name)} wächst!</b> <span class="muted small">Noch etwa ${Math.max(1, Math.ceil((1 - foalProgress(hs)) * foalDuration() / 3.6e6))} Stunden. Jede Pflege lässt das Fohlen schneller wachsen.</span><div class="bar" style="margin-top:6px"><i style="width:${Math.round(foalProgress(hs) * 100)}%;background:#ff9f43"></i></div></div>` : ''}
  <div class="tools">${CARE_TOOLS.map(([v, k, n]) => { const cr = CARE.find(x => x.k === k), val = Math.round(hs.care[k]), on = ST.mode === v; return `<button class="tool ${on ? 'act' : ''} ${val < 50 ? 'low' : ''}" data-a="care" data-v="${v}" data-care="${k}" style="${ringCss(val)}" aria-label="${n}, ${cr.n} ${val} Prozent"><span class="ring">${ico(cr.ico, '#ff5fa2')}</span><b>${on ? 'Fertig' : n}</b></button>`; }).join('')}
    ${foal ? `<button class="tool" disabled><span class="ring">${ico('foal')}</span><b>Zu klein</b></button>` : `<button class="tool sad ${hs.saddled ? 'on' : ''}" data-a="care" data-v="saddle"><span class="ring">${(() => { const sc = (ITEMS[S.eq.sattel] || ITEMS.s1).c1; return ico('sattel', lum(sc) > .82 ? '#c9a06e' : sc, '#fff'); })()}</span><b>${hs.saddled ? 'Absatteln' : 'Aufsatteln'}</b></button>`}
  </div>
  <p class="muted center small" id="stall-hint" style="margin:10px 0 0">${stallHint(hs)}</p>
  ${tripCards(hs)}
  ${foal ? '' : dressurView(hs)}
  <h3 class="sub">Bindung & Tricks</h3><div class="card">
    <div class="bondbar"><b>Stufe ${bl}</b><div class="bar grow"><i style="width:${bl >= 10 ? 100 : Math.round((hs.bond - BOND[bl]) / (BOND[bl + 1] - BOND[bl]) * 100)}%;background:#ff5fa2"></i></div><span class="muted small">+${num1(bl * SCALE.bond)} auf alle Werte</span></div>
    <div class="tricks">${TRICKS.map(t => `<button class="chip ${t.lvl <= bl ? '' : ''}" data-a="trick" data-v="${t.id}" ${t.lvl <= bl && !foal ? '' : 'disabled style="opacity:.45"'}>${t.lvl <= bl ? '' : ico('lock').replace('<svg', '<svg style="width:14px;height:14px;vertical-align:-2px"') + ' '}${esc(t.n)}</button>`).join('')}</div>
    <p class="muted small" style="margin:8px 0 0">Bindung wächst durch Pflege und Rennen. Mit jeder Stufe lernt ${esc(hs.name)} einen neuen Trick.</p></div>
  ${talentView(hs)}
  <h3 class="sub">Werte von ${esc(hs.name)}</h3><div class="card">${STATS.map(k => `<div class="stat">${ico(k)}<span>${STAT_N[k]}</span><div class="bar"><i style="width:${Math.min(100, sv.v[k])}%;background:${STAT_C[k]}"></i></div><b>${num1(sv.v[k])}</b></div>`).join('')}
  <div class="perk" style="margin-top:6px"><span class="ic">${ico('star', '#ffd23f')}</span><span>${esc(hs.def.pd || PERKS[hs.def.perk] || '')}</span></div>${hs.def.parents ? `<p class="muted small" style="margin:4px 0 0">Eltern: ${esc(hs.def.parents.join(' & '))} · Generation ${hs.def.gen}</p>` : ''}</div>`;
  return h;
};
function stallHint(hs) {
  if (ST.mode === 'brush') return 'Reibe mit dem Finger über die Schmutzflecken!';
  if (ST.mode === 'hoof') return 'Tippe auf die leuchtenden Hufe, um sie auszukratzen.';
  const low = CARE.filter(k => hs.care[k.k] < 50).map(k => k.n);
  if (low.length) return `${hs.name} braucht: ${low.join(', ')}. Tippe auf das Pferd zum Streicheln.`;
  if (hs.foal) return `${hs.name} ist noch ein Fohlen – Pflege lässt es schneller wachsen.`;
  return hs.saddled ? `${hs.name} ist bereit für das nächste Rennen!` : 'Tippe auf das Pferd zum Streicheln. Vor dem Rennen aufsatteln!';
}
function stallGeom(w, h) { const s = Math.min(w * .7 / 125, h * .62 / 110); return { x: w * .46, y: h * .88, s }; }
function stallScale(g, hs) { return g.s * (hs.def.size || 1) * (hs.foal ? .55 + .45 * foalProgress(hs) : 1); }
function ensureDirt(hs) {
  const n = Math.ceil((100 - hs.care.sauber) / 9);
  if (!hs.dirt || (ST.mode !== 'brush' && Math.abs(hs.dirt.length - n) > 2)) {
    const r = rng(now() & 0xffff); hs.dirt = [];
    for (let i = 0; i < n; i++) { const u = r(); hs.dirt.push(u < .75 ? { x: -42 + r() * 74, y: -62 + r() * 22, r: 3.5 + r() * 4, a: 1 } : { x: 10 + r() * 20, y: -84 + r() * 22, r: 3 + r() * 3, a: 1 }); }
  }
}
function foalCare(hs) { if (!hs.foal) return; const d = dayKey(); hs.fcare = hs.fcare && hs.fcare.d === d ? hs.fcare : { d, n: 0 }; if (hs.fcare.n < 6) { hs.fcare.n++; hs.love = (hs.love || 0) + 1; hs.boost = (hs.boost || 0) + 2 * 3.6e6; track('foalcare'); } }
function careAct(v) {
  const hs = horseState();
  if (v === 'brush') {
    if (ST.mode === 'brush') { ST.mode = null; rerender(); return; }
    ensureDirt(hs); if (!hs.dirt.length || hs.care.sauber >= 98) { toast(`${hs.name} ist schon blitzsauber!`); return; }
    ST.mode = 'brush'; ST.brush = { n: hs.dirt.length, per: (100 - hs.care.sauber) / hs.dirt.length * (1 + (S.park.wasch || 0) * .1) }; rerender(); return;
  }
  if (v === 'hoof') {
    if (ST.mode === 'hoof') { ST.mode = null; rerender(); return; }
    if (hs.care.hufe >= 98) { toast('Die Hufe sind schon sauber!'); return; }
    ST.mode = 'hoof'; ST.hooves = [{ x: 22, y: -2, ok: 0 }, { x: 18, y: -3, ok: 0 }, { x: -38, y: -2, ok: 0 }, { x: -33, y: -3, ok: 0 }]; rerender(); return;
  }
  if (v === 'feed') {
    const fb = 1 + (S.park.futter || 0) * .15;
    modal(`<h2>Füttern</h2><p class="muted center" style="margin:4px 0 8px">Was bekommt ${esc(hs.name)}?</p>` + FOOD.map(f => `<button class="opt row" data-m="${f.id}" ${S.coins < f.p ? 'disabled style="opacity:.5"' : ''}><span class="ic">${ico(f.ico)}</span><span class="grow">${esc(f.n)}<br><span class="muted small">Futter +${Math.round(f.f * fb)}${f.w ? ` · Wasser +${f.w}` : ''} · Liebe +${f.l}</span></span><span class="row" style="gap:4px">${f.p ? `<span class="ic sm">${ico('coin')}</span>${f.p}` : 'gratis'}</span></button>`).join(''),
      { on: k => { const f = FOOD.find(x => x.id === k); if (!f || !pay(f.p)) return; addCare(hs, 'futter', f.f * fb); addCare(hs, 'wasser', f.w); addCare(hs, 'liebe', f.l); addBond(hs, 1); foalCare(hs); track('feed'); track('care'); ST.anim = { k: 'eat', t: 1.8, ico: f.ico }; setTimeout(SFX.munch, 350); ST.emote = 'love'; ST.emT = 2; checkBadges(); save(); rerender(); } });
    return;
  }
  if (v === 'drink') { if (hs.care.wasser >= 98) { toast(`${hs.name} hat keinen Durst.`); return; } addCare(hs, 'wasser', 60); foalCare(hs); track('care'); ST.anim = { k: 'drink', t: 1.8 }; SFX.drink(); save(); rerender(); return; }
  if (v === 'pet') { petHorse(0, -82); return; }
  if (v === 'saddle') { hs.saddled = !hs.saddled; SFX.buy(); if (hs.saddled) { ST.anim = { k: 'saddle', t: .9 }; toast(`${hs.name} ist gesattelt und startklar!`); } save(); rerender(); }
}
function petHorse(lx, ly) {
  const hs = horseState(); if (ST.petCd > 0) return; ST.petCd = .3;
  const got = addCare(hs, 'liebe', 4); SFX.pop(); if (Math.random() < .22) SFX.snort(); track('pet');
  if (got > 0) { addBond(hs, .5); foalCare(hs); }
  ST.parts.push({ x: lx, y: ly, t: 1.1, k: 'heart' });
  if (got <= 0 && Math.random() < .3) toast(`${hs.name} fühlt sich rundum geliebt!`);
  save(); updCareBars();
}
function updCareBars() {
  const hs = horseState();
  document.querySelectorAll('.tool[data-care]').forEach(e => { const v = Math.round(hs.care[e.dataset.care]); e.style.cssText = ringCss(v); e.classList.toggle('low', v < 50); });
  const hn = $('stall-hint'); if (hn) hn.textContent = stallHint(hs);
  updTop();
}
function stallPointer(e, type) {
  const cvs = $('cv-stall'); if (!cvs) return;
  const r = cvs.getBoundingClientRect(), hs = horseState(), g = stallGeom(r.width, r.height), s = stallScale(g, hs);
  const lx = (e.clientX - r.left - g.x) / s, ly = (e.clientY - r.top - g.y) / s;
  if (ST.mode === 'brush') {
    if (type === 'down') { ST.brush.on = true; ST.brush.lx = null; try { cvs.setPointerCapture(e.pointerId); } catch (x) { } }
    if (type === 'up') ST.brush.on = false;
    ST.brush.x = lx; ST.brush.y = ly;
    if (!ST.brush.on) return;
    const mv = ST.brush.lx != null ? Math.hypot(lx - ST.brush.lx, ly - ST.brush.ly) : 0; ST.brush.lx = lx; ST.brush.ly = ly;
    let hit = false;
    hs.dirt.forEach(d => { if (Math.hypot(d.x - lx, d.y - ly) < d.r + 13) { d.a -= .06 + mv * .03; hit = true; } });
    if (hit && Math.random() < .5) SFX.brush();
    if (hit && Math.random() < .3) ST.parts.push({ x: lx + (Math.random() - .5) * 10, y: ly, t: .5, k: 'dust' });
    const before = hs.dirt.length; hs.dirt = hs.dirt.filter(d => d.a > 0); const rm = before - hs.dirt.length;
    if (rm) { addCare(hs, 'sauber', ST.brush.per * rm / careBoost(hs)); for (let i = 0; i < 5; i++) ST.parts.push({ x: lx + (Math.random() - .5) * 20, y: ly, t: .6, k: 'spark' }); updCareBars(); }
    if (!hs.dirt.length) { hs.care.sauber = 100; addCare(hs, 'liebe', 4); addBond(hs, 2); foalCare(hs); track('brush'); track('care'); ST.mode = null; ST.brush.on = false; ST.emote = 'love'; ST.emT = 2; SFX.win(); toast(`Blitzsauber! ${hs.name} glänzt wie neu.`); checkBadges(); save(); rerender(); }
    return;
  }
  if (type !== 'down') return;
  const ct = stallCat(r.width, r.height); if (Math.abs(e.clientX - r.left - ct.x) < 30 && Math.abs(e.clientY - r.top - ct.y + 8) < 24) { ST.cat = 4; SFX.pop(); for (let i = 0; i < 3; i++) ST.parts.push({ x: (ct.x - 18 + i * 12 - g.x) / s, y: (ct.y - 26 - i * 4 - g.y) / s, t: 1 + i * .15, k: 'heart' }); return; }
  if (ST.mode === 'hoof') {
    const hv = ST.hooves.find(h => !h.ok && Math.hypot(h.x - lx, h.y - ly) < 16);
    if (hv) { hv.ok = 1; addCare(hs, 'hufe', 26); SFX.scrape(); for (let i = 0; i < 5; i++) ST.parts.push({ x: hv.x, y: hv.y - 4, t: .7, k: 'pebble', vx: (Math.random() - .5) * 60, vy: -40 - Math.random() * 40 }); updCareBars(); save(); }
    if (ST.hooves.every(h => h.ok)) { hs.care.hufe = Math.max(hs.care.hufe, 100); addBond(hs, 1); foalCare(hs); track('hoof'); track('care'); ST.mode = null; toast('Alle Hufe sind sauber ausgekratzt!'); SFX.win(); save(); rerender(); }
    return;
  }
  if (lx > -60 && lx < 75 && ly > -110 && ly < 5) petHorse(lx, ly);
}
// Trick-Posen
function trickPose(tr, p, t) {
  const s = Math.sin(p * Math.PI);
  switch (tr) {
    case 'nod': return { head: Math.sin(p * Math.PI * 6) * .25 };
    case 'hoof': return { legs: { fn: [.2 + 1 * s, -1.1 * s, .45] } };
    case 'laugh': return { head: -.55 * s, mouth: s > .3 ? 'open' : '' };
    case 'bow': return { tilt: .14 * s, pivot: [-34, 0], head: .5 * s, legs: { fn: [.3 + .4 * s, 0, .45], ff: [.06 + .2 * s, -1.6 * s, .45] } };
    case 'spanish': { const k = Math.sin(p * Math.PI * 4); return { legs: { fn: [.06 + Math.max(0, k) * 1.25, -.1, .45], ff: [.06 + Math.max(0, -k) * 1.25, -.1, .45] } }; }
    case 'kneel': return { tilt: .16 * s, pivot: [-34, 0], legs: { fn: [.6 * s, -2.2 * s, .45], ff: [.06 + .3 * s, 0, .45] }, head: .2 * s };
    case 'rear': return { tilt: -.5 * s, pivot: [-38, 0], legs: { fn: [1.1 * s, -1.9 * s, .5], ff: [1 * s, -1.8 * s, .5] }, head: -.3 * s };
    case 'spin': return { spin: Math.cos(p * Math.PI * 2) };
  }
  return {};
}
DRAW.stall = (dt) => {
  const cvs = $('cv-stall'); if (!cvs) return;
  const { c, w, h } = fitCanvas(cvs), t = G.t, hs = horseState(), md = moodOf(hs);
  ST.petCd -= dt; ST.cat = Math.max(0, (ST.cat || 0) - dt); if (ST.anim) { ST.anim.t -= dt; if (ST.anim.t <= 0) ST.anim = null; } ST.emT -= dt;
  if (ST.trick) { ST.trick.p += dt / 2.2; if (ST.trick.p >= 1) ST.trick = null; }
  if (ST.tanz) dressurTick(dt);
  drawStallBg(c, w, h, t, hs.name);
  const g = stallGeom(w, h), s = stallScale(g, hs);
  if (ST.anim && ST.anim.k === 'drink') { c.save(); c.translate(g.x + 64 * s, g.y); c.scale(s, s); c.fillStyle = '#5aa9e6'; c.beginPath(); c.moveTo(-14, -28); c.lineTo(14, -28); c.lineTo(10, 0); c.lineTo(-10, 0); c.fill(); c.fillStyle = '#bfe6ff'; ell(c, 0, -28, 14, 4); c.restore(); }
  const em = (md.k === 'angry' || md.k === 'grumpy') && Math.sin(t * .8) > .3 ? 'angry' : (ST.emT > 0 ? ST.emote : (md.k === 'happy' && Math.sin(t * .6) > .6 ? 'love' : null));
  const pose = ST.trick ? trickPose(ST.trick.id, ST.trick.p, t) : {};
  const TI = stallTone(stallTime().k), oq = GQ.q; GQ.q = 0;
  c.save();
  if (pose.spin != null) { c.translate(g.x, 0); c.scale(pose.spin || .01, 1); c.translate(-g.x, 0); }
  const tz = ST.tanz && tanzAt(ST.tanz.seq, ST.tanz.t, ST.tanz.fail);
  if (tz) litSprite(c, { T: TI }, Math.min(2, window.devicePixelRatio || 1), g.x, g.y, [-128 * s, -178 * s, 262 * s, 200 * s], q => drawTanz(q, tz, 0, 0, s, { h: hs.def, eq: gearEq(), saddled: hs.saddled, ears: 'up', blink: (t % 3.7) > 3.55, aura: maxRarEq(), legN: legCountEq(), setFx: setFxOf(S.eq), glow: hs.def.glow, asc: hs.asc }, t, ST.tanz.noten), { main: 1, shadow: false, rim: 1.4, sh: .75 });
  else { c.fillStyle = 'rgba(46,24,20,.38)'; ell(c, g.x - 6 * s, g.y + 1, 46 * s, 5.4 * s);
  litSprite(c, { T: TI }, Math.min(2, window.devicePixelRatio || 1), g.x, g.y, [-128 * s, -178 * s, 262 * s, 200 * s], q => drawHorse(q, { x: 0, y: 0, s: s / (hs.def.size || 1), hq: 1, noShadow: 1, gait: 0, mode: 'stand', h: hs.def, eq: hs.foal ? {} : gearEq(), saddled: hs.saddled && !hs.foal, t, ears: md.k === 'angry' || md.k === 'grumpy' ? 'back' : 'up', blink: (t % 3.7) > 3.55, emote: ST.trick ? null : em, pose, aura: hs.foal ? 0 : maxRarEq(), legN: hs.foal ? 0 : legCountEq(), setFx: hs.foal ? '' : setFxOf(S.eq), glow: hs.def.glow, asc: hs.asc, face: ST.trick || em === 'love' ? 'joy' : em === 'angry' ? 'angry' : md.k === 'grumpy' ? 'sad' : 'happy' }), { main: 1, shadow: false, rim: 1.4, sh: .75 }); } GQ.q = oq;
  c.restore();
  c.save(); c.translate(g.x, g.y); c.scale(s, s);
  ensureDirt(hs);
  if (!ST.trick && !tz) hs.dirt.forEach((d, i) => { c.fillStyle = `rgba(105,68,38,${.8 * d.a})`; ell(c, d.x, d.y, d.r, d.r * .78, i); c.fillStyle = `rgba(80,50,25,${.65 * d.a})`; circ(c, d.x + d.r * .55, d.y - d.r * .3, d.r * .38); circ(c, d.x - d.r * .5, d.y + d.r * .2, d.r * .25); });
  if (ST.mode === 'brush' && !ST.brush.on) { const p = (Math.sin(t * 5) + 1) / 2; hs.dirt.forEach(d => { c.strokeStyle = `rgba(255,197,61,${.4 + p * .5})`; c.lineWidth = 1.6 / s * 1.6; c.beginPath(); c.arc(d.x, d.y, d.r + 3 + p * 2, 0, TAU); c.stroke(); }); }
  if (ST.mode === 'hoof') ST.hooves.forEach(hv => { if (hv.ok) return; const p = (Math.sin(t * 6) + 1) / 2; c.strokeStyle = `rgba(255,197,61,${.6 + p * .4})`; c.lineWidth = 3.5 / s * 1.4; c.beginPath(); c.arc(hv.x, hv.y - 3, 9 + p * 3, 0, TAU); c.stroke(); c.fillStyle = '#7a6a5a'; circ(c, hv.x + 1, hv.y - 1, 1.6); });
  if (ST.anim && ST.anim.k === 'eat') { const a = ST.anim.t / 1.8, im = icoImg(ST.anim.ico); c.save(); c.translate(62, -64); c.scale(.4 * (.4 + a * .6), .4 * (.4 + a * .6)); if (im.complete) c.drawImage(im, -24, -24, 48, 48); c.restore(); c.fillStyle = '#3b1f4a'; c.font = '800 9px Nunito,sans-serif'; c.fillText('mampf', 70, -86 - Math.sin(t * 10) * 2); }
  if (ST.anim && ST.anim.k === 'saddle') sparkles(c, 0, -66, 22, 10, 6, t, '#fff3b0', 1);
  if (ST.trick || (tz && !tz.sit)) sparkles(c, 0, -60, 60, 40, 5, t, '#ffd23f', 9);
  ST.parts.forEach(p => {
    p.t -= dt; const a = clamp(p.t, 0, 1); c.globalAlpha = a;
    if (p.k === 'heart') { p.y -= 30 * dt; c.fillStyle = '#ff5fa2'; heartPath(c, p.x, p.y, 5); }
    if (p.k === 'spark') { p.y -= 20 * dt; sparkle(c, p.x, p.y, 4, '#fff'); }
    if (p.k === 'dust') { p.y += 25 * dt; c.fillStyle = 'rgba(160,120,80,.6)'; circ(c, p.x, p.y, 2); }
    if (p.k === 'pebble') { p.vy += 200 * dt; p.x += p.vx * dt; p.y += p.vy * dt; c.fillStyle = '#7a6a5a'; circ(c, p.x, p.y, 1.5); }
    c.globalAlpha = 1;
  });
  ST.parts = ST.parts.filter(p => p.t > 0);
  if (ST.mode === 'brush' && ST.brush && ST.brush.x != null) { c.save(); c.translate(ST.brush.x, ST.brush.y); c.rotate(-.3); c.fillStyle = '#e8457a'; rrect(c, -11, -7, 22, 9, 3); c.fill(); c.fillStyle = '#5a3a22'; for (let i = 0; i < 6; i++) c.fillRect(-10 + i * 3.7, 2, 1.6, 5); c.restore(); }
  c.restore();
};
AFTER.stall = () => {
  const cvs = $('cv-stall');
  cvs.addEventListener('pointerdown', e => { e.preventDefault(); stallPointer(e, 'down'); });
  cvs.addEventListener('pointermove', e => { if (ST.mode === 'brush') { e.preventDefault(); stallPointer(e, 'move'); } });
  cvs.addEventListener('pointerup', e => stallPointer(e, 'up'));
  cvs.addEventListener('pointercancel', e => stallPointer(e, 'up'));
};
function doTrick(id) {
  const hs = horseState(); if (hs.foal || ST.tanz) return;
  if (!tricksOf(hs).some(t => t.id === id)) { const tr = TRICKS.find(t => t.id === id); toast(`Diesen Trick lernt ${hs.name} bei Bindung Stufe ${tr.lvl}.`); return; }
  ST.trick = { id, p: 0 }; SFX.neigh(); track('trick'); addCare(hs, 'liebe', 3); save();
  const cvs = $('cv-stall'); if (cvs) cvs.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// ---------- Dressur: fünf Figuren üben, dann die Kür ----------
// hs.dr: gelernte Figuren als Bits, hs.drt: schon einmal versucht, hs.kb: beste Note in der Kür
const drN = hs => bitN(hs.dr || 0), DR_ALL = (1 << DRESSUR.length) - 1, note1 = v => v.toLocaleString('de-DE', { maximumFractionDigits: 1 });
function dressurView(hs) {
  const n = drN(hs), all = (hs.dr || 0) === DR_ALL; return `<h3 class="sub">Dressur auf zwei Beinen</h3><div class="card"><div class="tricks" style="margin-top:0">${DRESSUR.map((d, i) => `<button class="chip ${(hs.dr || 0) >> i & 1 ? 'kann' : ''}" data-a="dressur" data-v="${d.id}">${(hs.dr || 0) >> i & 1 ? ico('star', '#ffc53d') : ''}${d.n}</button>`).join('')}</div>
    <p class="muted small" style="margin:10px 0 0">${all ? `${esc(hs.name)} kann alle fünf Figuren.${hs.kb ? ` Beste Kür: ${note1(hs.kb)} von 10.` : ' Jetzt könnt ihr der Jury eine Kür zeigen.'}` : n ? `${n} von 5 gelernt. Mit allen fünf zeigt ihr der Jury eine Kür.` : `Tippe auf eine Figur und übt sie zusammen. Beim ersten Versuch geht es meistens schief.`}</p>${all ? `<button class="btn wide sun" data-a="kuer" style="margin-top:10px">${ico('trophy')} Kür zeigen</button>` : ''}</div>`;
}
function dressurGo(z) { const hs = horseState(); if (hs.foal || ST.tanz) return; ST.mode = null; ST.trick = null; ST.anim = null; ST.tanz = Object.assign({ t: 0, hid: S.active, step: -1 }, z); SFX.neigh(); const cv = $('cv-stall'); if (cv) cv.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
function doDressur(id) { const hs = horseState(), b = 1 << DRESSUR.findIndex(d => d.id === id), kann = !!((hs.dr || 0) & b), schon = !!((hs.drt || 0) & b); if (hs.foal || ST.tanz) return; hs.drt = (hs.drt || 0) | b; save(); dressurGo({ seq: [id], b, fail: !kann && !schon, neu: !kann && schon }); }
function doKuer() { const hs = horseState(); if ((hs.dr || 0) !== DR_ALL) return; const z = 8 + Math.min(1.2, bondLevel(hs) * .12), N = [0, 1, 2].map(() => Math.min(10, Math.round((z + Math.random() * .9) * 2) / 2)); dressurGo({ seq: DRESSUR.map(d => d.id), kuer: N, noten: N.map(note1) }); }
function dressurTick(dt) {
  const T = ST.tanz; if (T.hid !== S.active) { ST.tanz = null; return; } T.t += dt; const u = (T.t - TZ.up) / TZ.D, i = Math.floor(u), q = u - i, id = T.seq[i];
  // Hufschläge im Takt der Figur, der Plumps und die Fanfare der Jury
  if (id && q >= 0) { const st = i * 100 + (T.fail && q > .36 ? 50 : id === 'jury' ? (q > .38 ? 60 : 0) : Math.floor(q * { trab: 8, schenkel: 8, pirouette: 8, piaffe: 14 }[id])); if (st !== T.step) { T.step = st; if (T.fail && q > .36) { SFX.land(); setTimeout(() => SFX.snort(), 350); } else if (id === 'jury') { if (q > .38) SFX.fanfare(); } else if (!(T.fail && q > .3)) SFX.hoof(3, 0, .55); } }
  if (T.t < tanzLen(T.seq)) return; ST.tanz = null; const hs = horseState(), d = DRESSUR.find(x => x.id === T.seq[0]); addCare(hs, 'liebe', 3); track('trick');
  if (T.kuer) { const m = T.kuer.reduce((a, b) => a + b, 0) / 3, best = !hs.kb || m > hs.kb + .01; hs.kb = Math.max(hs.kb || 0, Math.round(m * 10) / 10); S.st.kuer = (S.st.kuer || 0) + 1; addBond(hs, 1); SFX.win(); toast(`Die Jury gibt ${T.noten.join(', ')}!${best ? ` Neue Bestnote für ${hs.name}.` : ''}`); checkBadges(); }
  else if (T.fail) toast('Hoppla! Versucht es gleich noch einmal.');
  else if (T.neu) { hs.dr = (hs.dr || 0) | T.b; addBond(hs, 1); SFX.win(); toast(hs.dr === DR_ALL ? `${hs.name} kann jetzt alle fünf Figuren. Zeit für die Kür!` : `${hs.name} kann jetzt ${d.wer}!`); if (hs.dr === DR_ALL) chron(null, `${hs.name} beherrscht alle fünf Dressurfiguren`, 'trophy'); }
  save(); rerender();
}
Object.assign(ACT_EXTRA, { dressur: v => doDressur(v), kuer: () => doKuer() });

// ---------- Stufe, Talente, Sternenpferd ----------
function talentView(hs) {
  if (hs.foal) return `<h3 class="sub">Stufe & Talente</h3><div class="card"><p class="muted small" style="margin:0">Fohlen sammeln noch keine Erfahrung. Sobald ${esc(hs.name)} groß ist, bekommt es eigene Talente.</p></div>`;
  const need = xpNeed(hs.lvl), max = hs.lvl >= HORSE_MAX_LVL, pts = talentPts(hs), free = talentFree(hs), rc = resetCost(hs);
  return `<h3 class="sub">Stufe & Talente</h3><div class="card">
    <div class="lvlbar"><b class="f">Stufe ${hs.lvl}</b>${hs.asc ? `<span class="stars2">${'★'.repeat(hs.asc)}</span>` : ''}<div class="bar grow"><i style="width:${max ? 100 : hs.xp / need * 100}%;background:#7b61ff"></i></div><span class="muted small">${max ? 'Höchststufe' : `${fmt(hs.xp)}/${fmt(need)} EP`}</span></div>
    <p class="muted small" style="margin:6px 0 0">Talentpunkte: <b style="color:var(--rose)">${free} frei</b> von ${pts}. Jede Stufe bringt einen Punkt, und alle Werte wachsen ein bisschen mit. Viele Sachen passen erst ab einer bestimmten Stufe. Erfahrung gibt es in jedem Rennen.</p>
    <div class="ttrees">${TALENTS.map(tr => `<div class="ttree"><h4 style="color:${tr.col}">${esc(tr.n)} <span class="small muted">· ${talentSpent(hs, tr.id)}</span></h4>${tr.nodes.map(n => { const r = hs.tal[n.id] || 0, op = talentOpen(hs, n.id), can = canLearn(hs, n.id); return `<button class="tnode ${r >= n.max ? 'full' : ''} ${can ? 'can' : ''} ${op ? '' : 'lock'} ${n.tier === 3 ? 'cap' : ''}" data-a="tlearn" data-v="${n.id}"><span class="rk2">${r}/${n.max}</span><b>${esc(n.n)}</b><span>${esc(n.d(Math.max(1, r)))}</span>${op ? (r < n.max && horseLvl(hs) < talentLv(n, r + 1) ? `<span class="muted">weiter ab Pferdestufe ${talentLv(n, r + 1)}</span>` : '') : `<span class="muted">ab ${n.tier * 5} Punkten in ${esc(tr.n)}</span>`}</button>`; }).join('')}</div>`).join('')}</div>
    <div class="row" style="margin-top:8px;flex-wrap:wrap">${rc ? `<button class="btn ghost sm" data-a="tres">Neu verteilen ${coinTxt(rc)}</button>` : ''}<span class="grow"></span>${canAscend(hs) ? `<button class="btn sun sm" data-a="asc">${ico('star', '#fff')} Sternenpferd werden</button>` : hs.asc >= MAX_ASC ? '<b class="muted small">Ein vollkommenes Sternenpferd!</b>' : `<span class="muted small">Ab Stufe ${HORSE_MAX_LVL}: Sternenpferd werden</span>`}</div></div>`;
}
Object.assign(ACT_EXTRA, {
  tlearn: v => { const hs = horseState(), n = TNODE[v]; if (learnTalent(hs, v)) { SFX.power(); toast(`${n.n}: Stufe ${hs.tal[v]}`); rerender(); } else if (!talentOpen(hs, v)) toast(`Erst ${n.tier * 5} Punkte in diesem Baum verteilen.`); else if ((hs.tal[v] || 0) < n.max && horseLvl(hs) < talentLv(n, (hs.tal[v] || 0) + 1)) toast(`${n.n} geht weiter ab Pferdestufe ${talentLv(n, (hs.tal[v] || 0) + 1)}.`); else if (talentFree(hs) <= 0) toast('Keine freien Talentpunkte – reite weiter, dann steigt dein Pferd auf!'); },
  tres: () => { const hs = horseState(), c = resetCost(hs); modal(`<h2>Talente neu verteilen?</h2><p class="center">Alle Punkte von ${esc(hs.name)} kommen zurück und du kannst sie neu verteilen.</p><div class="acts two"><button class="btn ghost" data-m="x">Lieber nicht</button><button class="btn" data-m="ok" ${canPay(c) ? '' : 'disabled'}>Für ${coinTxt(c)}</button></div>`, { on: k => { if (k === 'ok' && pay(c)) { hs.tal = {}; save(); rerender(); toast('Alle Talentpunkte sind wieder frei!'); } } }); },
  asc: () => { const hs = horseState(); modal(`<div class="center"><span class="ic big">${ico('star', '#ffb300')}</span><h2>${esc(hs.name)} wird ein Sternenpferd</h2></div><p>${esc(hs.name)} fängt wieder bei Stufe 1 an und die Talente werden zurückgesetzt. Dafür bekommt es <b>für immer</b>:</p><ul class="lines"><li><span>einen goldenen Stern ★</span><b>${hs.asc + 1}/${MAX_ASC}</b></li><li><span>auf alle Werte</span><b>+4 %</b></li><li><span>zusätzliche Talentpunkte</span><b>+2</b></li><li><span>einen goldenen Schimmer</span><b>✨</b></li></ul><div class="acts two"><button class="btn ghost" data-m="x">Noch nicht</button><button class="btn sun" data-m="ok">Aufsteigen!</button></div>`, { on: k => { if (k === 'ok' && ascendHorse(hs)) { SFX.win(); toast(`${hs.name} ist jetzt ein Sternenpferd ${'★'.repeat(hs.asc)}!`); ST.emote = 'love'; ST.emT = 3; rerender(); } } }); }
});
