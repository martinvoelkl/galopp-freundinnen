'use strict';
// ===================== Stall: Pflege, Tricks, Fohlen =====================
const ST = { mode: null, anim: null, parts: [], brush: null, hooves: null, petCd: 0, emote: null, emT: 0, trick: null };
VIEWS.stall = () => {
  const ids = Object.keys(S.horses), hs = horseState(), md = moodOf(hs), sv = statsFor(S.active), bl = bondLevel(hs);
  const foal = hs.foal;
  let h = `<div class="hsw">${ids.length > 1 ? `<button class="btn ghost sm" data-a="hsw" data-v="-1" aria-label="Vorheriges Pferd">◀</button>` : ''}<div class="nm"><b>${esc(hs.name)}</b><span class="muted">${esc(hs.def.breed)}${foal ? ' · ' + esc(foalStage(hs)) : ''} · ${ids.indexOf(S.active) + 1}/${ids.length}</span></div>${ids.length > 1 ? `<button class="btn ghost sm" data-a="hsw" data-v="1" aria-label="Nächstes Pferd">▶</button>` : ''}</div>
  <canvas class="stallc" id="cv-stall"></canvas>
  <div class="mood"><i style="background:${md.col}"></i>Laune: ${esc(md.n)} <span class="muted">· ${esc(md.d)}</span></div>
  ${foal ? `<div class="card foalbar" style="margin-top:10px"><b>${esc(hs.name)} wächst!</b> <span class="muted small">Noch etwa ${Math.max(1, Math.ceil((1 - foalProgress(hs)) * foalDuration() / 3.6e6))} Stunden. Jede Pflege lässt das Fohlen schneller wachsen.</span><div class="bar" style="margin-top:6px"><i style="width:${Math.round(foalProgress(hs) * 100)}%;background:#ff9f43"></i></div></div>` : ''}
  <div class="cares">${CARE.map(k => { const v = Math.round(hs.care[k.k]); return `<div class="care">${ico(k.ico, '#ff5fa2')}${k.n}<div class="bar"><i style="width:${v}%;background:${v > 60 ? '#22a596' : v > 30 ? '#ffc53d' : '#e8457a'}"></i></div></div>`; }).join('')}</div>
  <div class="acts3">
    <button class="btn ${ST.mode === 'brush' ? 'act' : 'mint'}" data-a="care" data-v="brush">${ico('brush')}${ST.mode === 'brush' ? 'Fertig' : 'Striegeln'}</button>
    <button class="btn mint" data-a="care" data-v="feed">${ico('hay')}Füttern</button>
    <button class="btn mint" data-a="care" data-v="drink">${ico('drop')}Tränken</button>
    <button class="btn ${ST.mode === 'hoof' ? 'act' : 'mint'}" data-a="care" data-v="hoof">${ico('hoof')}Hufe</button>
    <button class="btn mint" data-a="care" data-v="pet">${ico('heart', '#ffd1e3')}Streicheln</button>
    ${foal ? `<button class="btn ghost" disabled>${ico('foal')}Zu klein</button>` : `<button class="btn ${hs.saddled ? 'ghost' : 'sun'}" data-a="care" data-v="saddle">${ico('sattel', (ITEMS[S.eq.sattel] || ITEMS.s1).c1, '#fff')}${hs.saddled ? 'Absatteln' : 'Aufsatteln'}</button>`}
  </div>
  <p class="muted center small" id="stall-hint" style="margin:10px 0 0">${stallHint(hs)}</p>
  <h3 class="sub">Bindung & Tricks</h3><div class="card">
    <div class="bondbar"><b>Stufe ${bl}</b><div class="bar grow"><i style="width:${bl >= 10 ? 100 : Math.round((hs.bond - BOND[bl]) / (BOND[bl + 1] - BOND[bl]) * 100)}%;background:#ff5fa2"></i></div><span class="muted small">+${Math.floor(bl / 2)} auf alle Werte</span></div>
    <div class="tricks">${TRICKS.map(t => `<button class="chip ${t.lvl <= bl ? '' : ''}" data-a="trick" data-v="${t.id}" ${t.lvl <= bl && !foal ? '' : 'disabled style="opacity:.45"'}>${t.lvl <= bl ? '' : ico('lock').replace('<svg', '<svg style="width:14px;height:14px;vertical-align:-2px"') + ' '}${esc(t.n)}</button>`).join('')}</div>
    <p class="muted small" style="margin:8px 0 0">Bindung wächst durch Pflege und Rennen. Mit jeder Stufe lernt ${esc(hs.name)} einen neuen Trick.</p></div>
  <h3 class="sub">Werte von ${esc(hs.name)}</h3><div class="card">${STATS.map(k => `<div class="stat">${ico(k)}<span>${STAT_N[k]}</span><div class="bar"><i style="width:${Math.min(100, sv.v[k] / 80 * 100)}%;background:${STAT_C[k]}"></i></div><b>${sv.v[k]}</b></div>`).join('')}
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
function foalCare(hs) { if (!hs.foal) return; const d = dayKey(); hs.fcare = hs.fcare && hs.fcare.d === d ? hs.fcare : { d, n: 0 }; if (hs.fcare.n < 6) { hs.fcare.n++; hs.boost = (hs.boost || 0) + 2 * 3.6e6; track('foalcare'); } }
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
      { on: k => { const f = FOOD.find(x => x.id === k); if (!f || !pay(f.p)) return; addCare(hs, 'futter', f.f * fb); addCare(hs, 'wasser', f.w); addCare(hs, 'liebe', f.l); addBond(hs, 1); foalCare(hs); track('feed'); track('care'); ST.anim = { k: 'eat', t: 1.8, ico: f.ico }; ST.emote = 'love'; ST.emT = 2; checkBadges(); save(); rerender(); } });
    return;
  }
  if (v === 'drink') { if (hs.care.wasser >= 98) { toast(`${hs.name} hat keinen Durst.`); return; } addCare(hs, 'wasser', 60); foalCare(hs); track('care'); ST.anim = { k: 'drink', t: 1.8 }; SFX.pop(); save(); rerender(); return; }
  if (v === 'pet') { petHorse(0, -82); return; }
  if (v === 'saddle') { hs.saddled = !hs.saddled; SFX.buy(); if (hs.saddled) { ST.anim = { k: 'saddle', t: .9 }; toast(`${hs.name} ist gesattelt und startklar!`); } save(); rerender(); }
}
function petHorse(lx, ly) {
  const hs = horseState(); if (ST.petCd > 0) return; ST.petCd = .3;
  const got = addCare(hs, 'liebe', 4); SFX.pop(); track('pet');
  if (got > 0) { addBond(hs, .5); foalCare(hs); }
  ST.parts.push({ x: lx, y: ly, t: 1.1, k: 'heart' });
  if (got <= 0 && Math.random() < .3) toast(`${hs.name} fühlt sich rundum geliebt!`);
  save(); updCareBars();
}
function updCareBars() {
  const hs = horseState(); const bars = document.querySelectorAll('.care .bar i');
  CARE.forEach((k, i) => { const v = Math.round(hs.care[k.k]); if (bars[i]) { bars[i].style.width = v + '%'; bars[i].style.background = v > 60 ? '#22a596' : v > 30 ? '#ffc53d' : '#e8457a'; } });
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
  if (ST.mode === 'hoof') {
    const hv = ST.hooves.find(h => !h.ok && Math.hypot(h.x - lx, h.y - ly) < 16);
    if (hv) { hv.ok = 1; addCare(hs, 'hufe', 26); SFX.pop(); for (let i = 0; i < 5; i++) ST.parts.push({ x: hv.x, y: hv.y - 4, t: .7, k: 'pebble', vx: (Math.random() - .5) * 60, vy: -40 - Math.random() * 40 }); updCareBars(); save(); }
    if (ST.hooves.every(h => h.ok)) { hs.care.hufe = Math.max(hs.care.hufe, 100); addBond(hs, 1); foalCare(hs); track('hoof'); track('care'); ST.mode = null; toast('Alle Hufe sind sauber ausgekratzt!'); SFX.win(); save(); rerender(); }
    return;
  }
  if (lx > -60 && lx < 75 && ly > -110 && ly < 5) petHorse(lx, ly);
}
function drawStallBg(c, w, h, t, name) {
  c.fillStyle = vgrad(c, 0, h, '#c98f5a', '#a66b3d'); c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(80,40,20,.25)'; c.lineWidth = 2; for (let x = 0; x < w; x += 26) seg(c, x, 0, x, h * .8);
  const ww = Math.min(90, w * .22);
  c.fillStyle = '#8fd3ff'; rrect(c, w * .7, h * .1, ww, h * .22, 6); c.fill(); c.fillStyle = '#fff'; cloud(c, w * .72, h * .2, .45);
  c.strokeStyle = '#7a4a2b'; c.lineWidth = 5; c.strokeRect(w * .7, h * .1, ww, h * .22); seg(c, w * .7 + ww / 2, h * .1, w * .7 + ww / 2, h * .32);
  c.fillStyle = '#7a4a2b'; rrect(c, w * .05, h * .1, 120, 30, 6); c.fill(); c.fillStyle = '#fff4e9'; c.font = '800 17px "Baloo 2",sans-serif'; c.textAlign = 'center'; c.fillText(name, w * .05 + 60, h * .1 + 21);
  c.fillStyle = '#e9c46a'; c.fillRect(0, h * .8, w, h * .2);
  c.strokeStyle = '#c9a040'; c.lineWidth = 1.5; for (let i = 0; i < w / 6; i++) { const x = i * 6 + hash(i) * 6, y = h * .82 + hash(i + 3) * h * .16; seg(c, x, y, x + 8 - hash(i + 5) * 16, y + 3); }
  c.strokeStyle = '#6b3f22'; c.lineWidth = 3; c.strokeRect(w * .86, h * .42, w * .12, h * .2); for (let i = 1; i < 4; i++) seg(c, w * .86 + i * w * .03, h * .42, w * .86 + i * w * .03, h * .62);
  c.fillStyle = '#e9c46a'; ell(c, w * .92, h * .44, w * .07, 8);
  if (S.park.deko) for (let i = 0; i < 9; i++) { const a = (Math.sin(t * 2 + i) + 1) / 2; c.fillStyle = `rgba(255,${200 + i * 5},120,${.5 + a * .5})`; circ(c, w * .05 + i * w * .11, h * .05 + Math.sin(i) * 4 + 6, 3.5); }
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
  ST.petCd -= dt; if (ST.anim) { ST.anim.t -= dt; if (ST.anim.t <= 0) ST.anim = null; } ST.emT -= dt;
  if (ST.trick) { ST.trick.p += dt / 2.2; if (ST.trick.p >= 1) ST.trick = null; }
  drawStallBg(c, w, h, t, hs.name);
  const g = stallGeom(w, h), s = stallScale(g, hs);
  if (ST.anim && ST.anim.k === 'drink') { c.save(); c.translate(g.x + 64 * s, g.y); c.scale(s, s); c.fillStyle = '#5aa9e6'; c.beginPath(); c.moveTo(-14, -28); c.lineTo(14, -28); c.lineTo(10, 0); c.lineTo(-10, 0); c.fill(); c.fillStyle = '#bfe6ff'; ell(c, 0, -28, 14, 4); c.restore(); }
  const em = (md.k === 'angry' || md.k === 'grumpy') && Math.sin(t * .8) > .3 ? 'angry' : (ST.emT > 0 ? ST.emote : (md.k === 'happy' && Math.sin(t * .6) > .6 ? 'love' : null));
  const pose = ST.trick ? trickPose(ST.trick.id, ST.trick.p, t) : {};
  c.save();
  if (pose.spin != null) { c.translate(g.x, 0); c.scale(pose.spin || .01, 1); c.translate(-g.x, 0); }
  drawHorse(c, { x: g.x, y: g.y, s: s / (hs.def.size || 1), mode: 'stand', h: hs.def, eq: hs.foal ? {} : gearEq(), saddled: hs.saddled && !hs.foal, t, ears: md.k === 'angry' || md.k === 'grumpy' ? 'back' : 'up', blink: (t % 3.7) > 3.55, emote: ST.trick ? null : em, pose });
  c.restore();
  c.save(); c.translate(g.x, g.y); c.scale(s, s);
  ensureDirt(hs);
  if (!ST.trick) hs.dirt.forEach((d, i) => { c.fillStyle = `rgba(105,68,38,${.8 * d.a})`; ell(c, d.x, d.y, d.r, d.r * .78, i); c.fillStyle = `rgba(80,50,25,${.65 * d.a})`; circ(c, d.x + d.r * .55, d.y - d.r * .3, d.r * .38); circ(c, d.x - d.r * .5, d.y + d.r * .2, d.r * .25); });
  if (ST.mode === 'brush' && !ST.brush.on) { const p = (Math.sin(t * 5) + 1) / 2; hs.dirt.forEach(d => { c.strokeStyle = `rgba(255,197,61,${.4 + p * .5})`; c.lineWidth = 1.6 / s * 1.6; c.beginPath(); c.arc(d.x, d.y, d.r + 3 + p * 2, 0, TAU); c.stroke(); }); }
  if (ST.mode === 'hoof') ST.hooves.forEach(hv => { if (hv.ok) return; const p = (Math.sin(t * 6) + 1) / 2; c.strokeStyle = `rgba(255,197,61,${.6 + p * .4})`; c.lineWidth = 3.5 / s * 1.4; c.beginPath(); c.arc(hv.x, hv.y - 3, 9 + p * 3, 0, TAU); c.stroke(); c.fillStyle = '#7a6a5a'; circ(c, hv.x + 1, hv.y - 1, 1.6); });
  if (ST.anim && ST.anim.k === 'eat') { const a = ST.anim.t / 1.8, im = icoImg(ST.anim.ico); c.save(); c.translate(62, -64); c.scale(.4 * (.4 + a * .6), .4 * (.4 + a * .6)); if (im.complete) c.drawImage(im, -24, -24, 48, 48); c.restore(); c.fillStyle = '#3b1f4a'; c.font = '800 9px Nunito,sans-serif'; c.fillText('mampf', 70, -86 - Math.sin(t * 10) * 2); }
  if (ST.anim && ST.anim.k === 'saddle') sparkles(c, 0, -66, 22, 10, 6, t, '#fff3b0', 1);
  if (ST.trick) sparkles(c, 0, -60, 60, 40, 5, t, '#ffd23f', 9);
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
  const hs = horseState(); if (hs.foal) return;
  if (!tricksOf(hs).some(t => t.id === id)) { const tr = TRICKS.find(t => t.id === id); toast(`Diesen Trick lernt ${hs.name} bei Bindung Stufe ${tr.lvl}.`); return; }
  ST.trick = { id, p: 0 }; SFX.neigh(); track('trick'); addCare(hs, 'liebe', 3); save();
  const cvs = $('cv-stall'); if (cvs) cvs.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
