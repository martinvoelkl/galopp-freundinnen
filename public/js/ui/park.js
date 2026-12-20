'use strict';
// ===================== Pferdepark: Gebäude, Pferdemarkt, Zucht =====================
VIEWS.park = () => {
  const sub = SUB.park;
  let h = `<h2 class="sec">Dein Pferdepark</h2><canvas class="parkc" id="cv-park"></canvas>
  <div class="chips" style="margin-top:12px">${[['build', 'Gebäude'], ['mine', 'Meine Pferde'], ['breed', 'Fohlenzucht'], ['market', 'Pferdemarkt']].map(([k, n]) => `<button class="chip ${sub === k ? 'on' : ''}" data-a="psub" data-v="${k}">${n}</button>`).join('')}</div>`;
  if (sub === 'build') h += BUILD.map(b => { const l = S.park[b.id] || 0, mx = l >= b.max, cost = mx ? 0 : buildCost(b, l); return `<div class="rc"><span class="ic">${ico('house', b.roof)}</span><div class="grow"><b>${b.n}</b><p>${l ? `Stufe ${l}/${b.max}: ${b.d(l)}` : 'Noch nicht gebaut'}${mx ? '' : `<br>Nächste Stufe: ${b.d(l + 1)}`}</p></div>${mx ? '<b class="muted">Fertig</b>' : `<button class="btn sm ${l ? '' : 'mint'}" data-a="build" data-v="${b.id}" ${S.coins < cost ? 'disabled' : ''}>${l ? '' : 'Bauen '}${coinTxt(cost)}</button>`}</div>`; }).join('');
  if (sub === 'market') {
    const list = HORSES.filter(H => H.price >= 0 && !Object.values(S.horses).some(x => x.def.market === H.id));
    h += `<p class="muted" style="margin:0 2px 10px">Boxen belegt: ${ownedCount()} von ${capacity()}. Für mehr Pferde baust du den Stall aus.</p>`;
    if (!list.length) h += `<p class="muted">Du hast schon alle Pferde vom Markt!</p>`;
    h += `<div class="hcards">${list.map(H => `<div class="hcard"><canvas data-horse="m:${H.id}"></canvas><h3>${esc(H.n)}</h3><span class="muted">${esc(H.breed)}</span>
      <div style="margin-top:6px">${STATS.map(k => `<div class="mini"><span>${STAT_N[k]}</span><div class="bar"><i style="width:${Math.min(100, (H.st[k] || 0) / 16 * 100)}%;background:${STAT_C[k]}"></i></div><b>${H.st[k] || 0}</b></div>`).join('')}</div>
      <div class="perkt">${esc(H.pd)}</div><button class="btn wide" data-a="hbuy" data-v="${H.id}" ${canPay(H.price, H.gems) ? '' : 'disabled'}>Kaufen ${coinTxt(H.price, H.gems)}</button></div>`).join('')}</div>`;
    h += `<p class="foot">Besondere Pferde gibt es nur als Geschenk: zur Freundschaft, im Adventskalender – oder du züchtest dein ganz eigenes.</p>`;
  }
  if (sub === 'mine') {
    h += `<div class="hcards">${Object.values(S.horses).map(hs => { const md = moodOf(hs), sv = statsFor(hs.id).base; return `<div class="hcard"><canvas data-horse="o:${hs.id}"></canvas><h3>${esc(hs.name)}</h3><span class="muted">${esc(hs.def.breed)}${hs.foal ? ' · ' + esc(foalStage(hs)) : ''}</span>
      ${hs.foal ? `<div class="bar foalbar"><i style="width:${Math.round(foalProgress(hs) * 100)}%;background:#ff9f43"></i></div>` : ''}
      <div style="margin-top:6px">${STATS.map(k => `<div class="mini"><span>${STAT_N[k]}</span><div class="bar"><i style="width:${Math.min(100, sv[k] / 80 * 100)}%;background:${STAT_C[k]}"></i></div><b>${Math.round(sv[k])}</b></div>`).join('')}</div>
      <div class="perkt">${esc(hs.def.pd || PERKS[hs.def.perk] || '')}</div>
      <div class="row"><span class="sc" style="background:${md.col}">${esc(md.n)}</span><span class="grow"></span>${S.active === hs.id ? '<b class="muted small">Aktiv</b>' : `<button class="btn mint sm" data-a="hride" data-v="${hs.id}">${hs.foal ? 'Pflegen' : 'Reiten'}</button>`}<button class="btn ghost sm" data-a="hname" data-v="${hs.id}">Name</button></div></div>`; }).join('')}</div>`;
  }
  if (sub === 'breed') {
    const fl = S.park.fohlen || 0, growing = foalsGrowing();
    if (!fl) h += `<div class="card"><b>Du brauchst einen Fohlenstall.</b><p class="muted small" style="margin:4px 0 8px">Baue ihn unter „Gebäude“. Dann kannst du aus zwei deiner Pferde (oder mit einem Zuchtgutschein deiner Freundin) ein Fohlen züchten. Es erbt Fellfarbe, Muster und Talente – manchmal sogar besser als die Eltern!</p><button class="btn sm" data-a="psub" data-v="build">Zu den Gebäuden</button></div>`;
    else {
      const ad = adultIds();
      SUB.ba = SUB.ba && S.horses[SUB.ba] && !S.horses[SUB.ba].foal ? SUB.ba : ad[0];
      SUB.bb = SUB.bb != null ? SUB.bb : (ad[1] || (S.genes.length ? 'g0' : null));
      const opt = (sel, key) => ad.map(id => { const x = S.horses[id], cool = x.cool && x.cool > now(); return `<button class="chip ${sel === id ? 'on' : ''}" data-a="bsel" data-k="${key}" data-v="${id}" ${cool ? 'disabled style="opacity:.45"' : ''}>${esc(x.name)}${cool ? ' (ruht)' : ''}</button>`; }).join('');
      h += `<p class="muted" style="margin:0 2px 10px">Fohlenstall Stufe ${fl}: ${growing}/${fl} Fohlen wachsen gerade. Ein Fohlen braucht etwa ${Math.round(foalDuration() / 864e5 * 10) / 10} Tage, bis es erwachsen ist.</p>
      <div class="card"><b>Mutter / Vater 1</b><div class="chipset">${opt(SUB.ba, 'ba')}</div><b>Partner</b><div class="chipset">${opt(SUB.bb, 'bb')}${S.genes.map((g, i) => `<button class="chip ${SUB.bb === 'g' + i ? 'on' : ''}" data-a="bsel" data-k="bb" data-v="g${i}">${esc(g.name)} (Gutschein von ${esc(g.from)})</button>`).join('')}</div>
      <canvas id="cv-breed" style="width:100%;height:120px;display:block;border-radius:14px;background:linear-gradient(#fff4e9,#eaf9e4)"></canvas>
      <p class="muted small">Das Fohlen erbt Fell, Mähne und Muster von einem Elternteil (manchmal etwas ganz Neues!) und Talente aus beiden. Mit etwas Glück wird es besser als seine Eltern.</p>
      <label class="f" for="fname" style="font-size:16px">Name für das Fohlen</label><input id="fname" class="field" maxlength="14" placeholder="z. B. Sternchen">
      <div style="margin-top:10px">${(() => { const B = breedPartner(); const cost = B && SUB.ba ? breedCost(horseDef(SUB.ba), B.def) : 0; const ok = SUB.ba && B && SUB.ba !== SUB.bb && growing < fl && ownedCount() < capacity() && S.coins >= cost; return `<button class="btn wide" data-a="breed" ${ok ? '' : 'disabled'}>Fohlen züchten ${cost ? coinTxt(cost) : ''}</button>${growing >= fl ? '<p class="muted small">Alle Plätze im Fohlenstall sind belegt.</p>' : ownedCount() >= capacity() ? '<p class="muted small">Alle Boxen sind voll – baue den Stall aus.</p>' : ''}`; })()}</div></div>`;
    }
  }
  return h;
};
function breedPartner() { if (!SUB.bb) return null; if (SUB.bb[0] === 'g') { const g = S.genes[+SUB.bb.slice(1)]; return g ? { def: g.def, name: g.name, gi: +SUB.bb.slice(1) } : null; } const x = S.horses[SUB.bb]; return x ? { def: x.def, name: x.name, id: x.id } : null; }
AFTER.park = () => {
  document.querySelectorAll('canvas[data-horse]').forEach(cvs => {
    const { c, w, h } = fitCanvas(cvs), [kind, id] = cvs.dataset.horse.split(':'), hs = kind === 'o' ? S.horses[id] : null, H = hs ? hs.def : HORSE[id];
    c.clearRect(0, 0, w, h); const sc = hs && hs.foal ? .55 + .45 * foalProgress(hs) : 1, s = Math.min(w * .7 / 125, h * .82 / 110) * sc;
    drawHorse(c, { x: w / 2 - 4 * s, y: h * .93, s, mode: 'stand', h: H, t: 1 });
  });
  const bc = $('cv-breed');
  if (bc) {
    const { c, w, h } = fitCanvas(bc), B = breedPartner(); c.clearRect(0, 0, w, h);
    if (SUB.ba) drawHorse(c, { x: w * .25, y: h * .95, s: .85, mode: 'stand', h: horseDef(SUB.ba), t: 1 });
    if (B) drawHorse(c, { x: w * .75, y: h * .95, s: .85, mode: 'stand', h: B.def, t: 1, flip: true });
    c.fillStyle = '#ff5fa2'; heartPath(c, w / 2, h * .45, 12);
  }
};
const PARK_POS = { stall: [.13, .5, 1.25], halle: [.38, .44, 1.1], sattelk: [.6, .47, .8], futter: [.76, .46, .85], schmied: [.92, .5, .8], wasch: [.86, .7, .8], spring: [.18, .93, 1], bahn: [.5, .95, 1], brunnen: [.68, .9, .8], picknick: [.86, .95, .9], deko: [.04, .72, .8], fohlen: [.27, .7, .8], paddock: [.06, .95, .8] };
function drawBuilding(c, id, l, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const b = BUILDING[id];
  if (!l) { c.globalAlpha = .38; c.fillStyle = 'rgba(255,255,255,.5)'; ell(c, 0, -3, 16, 5); c.fillStyle = '#8a5a2b'; c.fillRect(-1, -18, 2, 16); c.fillStyle = '#fff4e9'; rrect(c, -7, -24, 14, 9, 2); c.fill(); c.fillStyle = '#8a5a2b'; c.font = '800 7px Nunito,sans-serif'; c.textAlign = 'center'; c.fillText('+', 0, -17); c.restore(); return; }
  const roof = b.roof;
  const house = (w2, h2) => { c.fillStyle = '#fff4e9'; c.fillRect(-w2 / 2, -h2, w2, h2); c.fillStyle = 'rgba(0,0,0,.07)'; c.fillRect(w2 / 6, -h2, w2 / 3, h2); c.fillStyle = roof; c.beginPath(); c.moveTo(-w2 / 2 - 4, -h2 + 2); c.lineTo(0, -h2 - 16); c.lineTo(w2 / 2 + 4, -h2 + 2); c.fill(); c.fillStyle = '#7a4a2b'; c.fillRect(-5, -14, 10, 14); };
  switch (id) {
    case 'stall': { const n = Math.min(7, 1 + Math.ceil(l / 2)), w = 18 + n * 12; c.fillStyle = '#f2e3c8'; c.fillRect(-w / 2, -30, w, 30); c.fillStyle = roof; c.beginPath(); c.moveTo(-w / 2 - 5, -28); c.lineTo(0, -46); c.lineTo(w / 2 + 5, -28); c.fill(); for (let i = 0; i < n; i++) { c.fillStyle = '#8a5530'; c.fillRect(-w / 2 + 6 + i * 12, -20, 9, 20); c.fillStyle = '#5a3a22'; c.fillRect(-w / 2 + 6 + i * 12, -20, 9, 7); } break; }
    case 'halle': c.fillStyle = '#e9edf2'; c.fillRect(-34, -28, 68, 28); c.fillStyle = roof; c.beginPath(); c.moveTo(-36, -27); c.quadraticCurveTo(0, -56, 36, -27); c.fill(); c.fillStyle = '#9fb3c8'; for (let i = 0; i < 5; i++) c.fillRect(-28 + i * 12, -22, 8, 8); break;
    case 'sattelk': case 'futter': case 'schmied': case 'wasch': case 'fohlen':
      house(32, 24);
      if (id === 'futter') { c.fillStyle = '#c0c6cf'; c.fillRect(18, -40, 12, 40); c.fillStyle = roof; ell(c, 24, -40, 6, 3); }
      if (id === 'schmied') { c.fillStyle = '#5b5b68'; c.fillRect(8, -44, 6, 14); c.fillStyle = 'rgba(200,200,210,.6)'; circ(c, 12 + Math.sin(t) * 2, -50 - (t * 8 % 10), 4); }
      if (id === 'wasch') { c.fillStyle = '#8fd3ff'; ell(c, 26, -3, 10, 3); c.fillStyle = '#fff'; for (let i = 0; i < 3; i++) circ(c, 22 + i * 4, -8 - ((t * 10 + i * 5) % 12), 1.6); }
      if (id === 'sattelk') { c.fillStyle = '#8a5530'; c.beginPath(); c.ellipse(0, -30, 7, 3, 0, Math.PI, 0); c.fill(); }
      if (id === 'fohlen') { c.fillStyle = '#ff5fa2'; heartPath(c, 0, -30, 4); }
      break;
    case 'paddock': c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(-24, -14, 48, 14); for (let i = -24; i <= 24; i += 12) seg(c, i, -18, i, 0); break;
    case 'spring': for (let i = 0; i < Math.min(4, l); i++) { const x0 = -30 + i * 20; c.fillStyle = '#fff'; c.fillRect(x0, -18, 3, 18); c.fillRect(x0 + 13, -18, 3, 18); for (let s2 = 0; s2 < 4; s2++) { c.fillStyle = s2 % 2 ? '#e8457a' : '#fff'; c.fillRect(x0 + s2 * 4, -14 - (i % 2) * 4, 4, 3); } } break;
    case 'bahn': c.strokeStyle = '#d9b07a'; c.lineWidth = 7; c.beginPath(); c.ellipse(0, -10, 40, 10, 0, 0, TAU); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 1; c.beginPath(); c.ellipse(0, -10, 45, 14, 0, 0, TAU); c.stroke(); break;
    case 'brunnen': c.fillStyle = '#c0c6cf'; ell(c, 0, -4, 16, 6); c.fillStyle = '#8fd3ff'; ell(c, 0, -6, 12, 4); c.fillStyle = '#c0c6cf'; c.fillRect(-2, -22, 4, 16); sparkles(c, 0, -24, 10, 6, 3, t, '#fff3b0', 4); break;
    case 'picknick': c.fillStyle = '#ff8fbf'; c.beginPath(); c.moveTo(-22, 0); c.lineTo(18, 0); c.lineTo(24, -8); c.lineTo(-16, -8); c.fill(); c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) c.fillRect(-18 + i * 10, -8, 5, 8); c.fillStyle = '#e63946'; circ(c, 4, -10, 3); c.fillStyle = '#8a5530'; c.fillRect(-8, -14, 10, 6); break;
    case 'deko': for (let i = 0; i < 3 + l; i++) { c.fillStyle = ['#ff6b9a', '#ffd23f', '#c58cff', '#fff'][i % 4]; circ(c, -14 + i * 6, -4 - (i % 2) * 4, 3); } c.strokeStyle = '#3c7a4a'; c.lineWidth = 2; seg(c, -16, 0, 16 + l * 4, 0); break;
  }
  if (l > 1 && id !== 'deko') { c.fillStyle = '#ffd23f'; for (let i = 0; i < Math.min(5, l); i++) starPath(c, -8 + i * 4, 8, 2.2); }
  c.restore();
}
function drawDeko(c, k, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (k === 'plush') { c.scale(.4, .4); drawHorse(c, { x: 0, y: 0, h: { coat: '#ffd1e3', mane: '#c58cff', pat: 'plain' }, mode: 'stand', t: 1, noShadow: 1 }); }
  if (k === 'flowerbed') { c.fillStyle = '#7a5a3a'; ell(c, 0, -2, 16, 4); for (let i = 0; i < 6; i++) { c.fillStyle = ['#ff6b9a', '#ffd23f', '#c58cff'][i % 3]; circ(c, -12 + i * 5, -6 - (i % 2) * 3, 3); } }
  if (k === 'balloons') for (let i = 0; i < 3; i++) { c.strokeStyle = '#ddd'; c.lineWidth = .8; seg(c, 0, 0, -6 + i * 6, -26); c.fillStyle = ['#ff5fa2', '#ff8fbf', '#e8457a'][i]; heartPath(c, -6 + i * 6, -30 + Math.sin(t * 2 + i) * 2, 5); }
  if (k === 'lantern') for (let i = 0; i < 3; i++) { const a = (Math.sin(t * 3 + i) + 1) / 2; c.fillStyle = `rgba(255,${180 + a * 60},90,1)`; ell(c, -10 + i * 10, -18, 4, 5); c.strokeStyle = '#5a3a22'; seg(c, -10 + i * 10, -23, -10 + i * 10, -30); }
  if (k === 'bench') { c.fillStyle = '#8a5530'; c.fillRect(-14, -10, 28, 3); c.fillRect(-14, -16, 28, 2); c.fillStyle = '#3a2a22'; c.fillRect(-12, -10, 2, 10); c.fillRect(10, -10, 2, 10); }
  if (k === 'swing') { c.strokeStyle = '#7a5236'; c.lineWidth = 3; seg(c, -14, 0, -10, -34); seg(c, 14, 0, 10, -34); seg(c, -12, -34, 12, -34); const sw = Math.sin(t * 2) * 4; c.lineWidth = 1; seg(c, -4, -34, -4 + sw, -10); seg(c, 4, -34, 4 + sw, -10); c.fillStyle = '#ff6fa8'; c.fillRect(-6 + sw, -11, 12, 3); }
  if (k === 'fountain') { c.fillStyle = '#c0c6cf'; ell(c, 0, -3, 12, 4); c.fillStyle = '#8fd3ff'; ell(c, 0, -4, 9, 2.6); c.fillStyle = 'rgba(190,230,255,.8)'; for (let i = 0; i < 3; i++) circ(c, -3 + i * 3, -10 - ((t * 20 + i * 4) % 10), 1.6); }
  if (k === 'snowman') { c.fillStyle = '#fff'; circ(c, 0, -8, 8); circ(c, 0, -20, 6); c.fillStyle = '#ff8a2a'; c.fillRect(1, -21, 5, 1.6); }
  c.restore();
}
function drawPark(c, w, h, t, park, horses, deko, friendLook) {
  c.fillStyle = vgrad(c, 0, h * .4, '#7cc8f5', '#dff3ff'); c.fillRect(0, 0, w, h * .4);
  c.fillStyle = 'rgba(255,255,255,.85)'; cloud(c, ((t * 6) % (w + 100)) - 60, h * .1, .6); cloud(c, ((t * 4 + w / 2) % (w + 100)) - 60, h * .2, .45);
  c.fillStyle = '#a9c4dc'; c.beginPath(); c.moveTo(0, h * .4); for (let x = 0; x <= w; x += 8) c.lineTo(x, h * .4 - 22 - Math.sin(x * .02) * 12 - Math.sin(x * .05) * 6); c.lineTo(w, h * .4); c.fill();
  c.fillStyle = vgrad(c, h * .36, h, '#86cc63', '#5fb046'); c.fillRect(0, h * .38, w, h * .62);
  const wl = park.weide || 0, wx = w * .32, wy = h * .58, ww = w * .4, wh = h * .22;
  c.strokeStyle = wl ? '#fff' : 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.strokeRect(wx, wy, ww, wh); for (let x = wx; x <= wx + ww; x += 16) seg(c, x, wy - 4, x, wy + 2);
  const sc = Math.min(w, 520) / 360;
  Object.keys(PARK_POS).forEach(id => { const [px, py, s] = PARK_POS[id]; drawBuilding(c, id, park[id] || 0, w * px, h * py, s * sc, t); });
  (deko || []).forEach((d, i) => drawDeko(c, d.k, w * (.06 + (i * .137) % .9), h * (.62 + (i % 3) * .1), sc * .9, t));
  horses.forEach((hh, i) => {
    const sp = 14 + hash(i) * 10, span = ww - 32, pos = (t * sp + i * 70) % (2 * span), dir = pos > span, xx = wx + 16 + (dir ? 2 * span - pos : pos);
    c.save(); if (!dir) { c.translate(xx * 2, 0); c.scale(-1, 1); }
    drawHorse(c, { x: xx, y: wy + 18 + (i % 3) * 18 + 10, s: .26 * sc * (hh.foal ? .6 : 1), mode: 'run', ph: t * 5 + i, h: hh.def, t, noShadow: 1 });
    c.restore();
  });
  if (park.picknick && friendLook) { const [px, py] = PARK_POS.picknick; drawGirl(c, w * px - 24 * sc, h * py - 8 - 20 * sc, .18 * sc, friendLook, { t }); }
}
DRAW.park = (dt) => {
  const cvs = $('cv-park'); if (!cvs) return;
  const { c, w, h } = fitCanvas(cvs);
  drawPark(c, w, h, G.t, S.park, Object.values(S.horses).map(x => ({ def: x.def, foal: x.foal })), S.deko, NET.friend ? lookFromPublic(NET.friend.public || { name: NET.friend.name }) : null);
};
