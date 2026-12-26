'use strict';
// ===================== Pferdepark: Gebäude, Pferdemarkt, Zucht =====================
VIEWS.park = () => {
  const sub = SUB.park;
  let h = `<h2 class="sec">Dein Pferdepark</h2><canvas class="parkc" id="cv-park"></canvas>
  <div class="chips" style="margin-top:12px">${[['build', 'Gebäude'], ['mine', 'Meine Pferde'], ['breed', 'Fohlenzucht'], ['market', 'Pferdemarkt']].map(([k, n]) => `<button class="chip ${sub === k ? 'on' : ''}" data-a="psub" data-v="${k}">${n}</button>`).join('')}</div>`;
  if (sub === 'build') h += BUILD.map(b => { const l = S.park[b.id] || 0, mx = l >= b.max, cost = mx ? 0 : buildCost(b, l); return `<div class="rc"><span class="ic">${ico('house', b.roof)}</span><div class="grow"><b>${b.n}</b><p>${l ? `Stufe ${l}/${Math.max(l, b.max)}: ${b.d(l)}` : 'Noch nicht gebaut'}${mx ? '' : `<br>Nächste Stufe: ${b.d(l + 1)}`}</p></div>${mx ? '<b class="muted">Fertig</b>' : `<button class="btn sm ${l ? '' : 'mint'}" data-a="build" data-v="${b.id}" ${S.coins < cost ? 'disabled' : ''}>${l ? '' : 'Bauen '}${coinTxt(cost)}</button>`}</div>`; }).join('');
  if (sub === 'market') {
    const list = HORSES.filter(H => H.price >= 0 && !Object.values(S.horses).some(x => x.def.market === H.id));
    h += `<p class="muted" style="margin:0 2px 10px">Boxen belegt: ${ownedCount()} von ${capacity()}. Für mehr Pferde baust du den Stall aus oder gibst eines in gute Hände (unter „Meine Pferde“).</p>`;
    if (!list.length) h += `<p class="muted">Du hast schon alle Pferde vom Markt!</p>`;
    h += `<div class="hcards">${list.map(H => `<div class="hcard"><canvas data-horse="m:${H.id}"></canvas><h3>${esc(H.n)}</h3><span class="muted">${esc(H.breed)}</span>
      <div style="margin-top:6px">${STATS.map(k => `<div class="mini"><span>${STAT_N[k]}</span><div class="bar"><i style="width:${Math.min(100, (H.st[k] || 0) / 16 * 100)}%;background:${STAT_C[k]}"></i></div><b>${H.st[k] || 0}</b></div>`).join('')}</div>
      <div class="perkt">${esc(H.pd)}</div><button class="btn wide" data-a="hbuy" data-v="${H.id}" ${canPay(H.price, H.gems) ? '' : 'disabled'}>Kaufen ${coinTxt(H.price, H.gems)}</button></div>`).join('')}</div>`;
    h += `<p class="foot">Besondere Pferde gibt es nur als Geschenk: zur Freundschaft, im Adventskalender – oder du züchtest dein ganz eigenes.</p>`;
  }
  if (sub === 'mine') {
    h += `<div class="hcards">${Object.values(S.horses).map(hs => { const md = moodOf(hs), sv = statsFor(hs.id).base; return `<div class="hcard"><canvas data-horse="o:${hs.id}"></canvas><h3>${esc(hs.name)}${hs.asc ? ` <span style="color:#ffb300">${'★'.repeat(hs.asc)}</span>` : ''}</h3><span class="muted">${esc(hs.def.breed)}${hs.foal ? ' · ' + esc(foalStage(hs)) : ` · Stufe ${hs.lvl}`}</span>
      ${hs.foal ? `<div class="bar foalbar"><i style="width:${Math.round(foalProgress(hs) * 100)}%;background:#ff9f43"></i></div>` : ''}
      <div style="margin-top:6px">${STATS.map(k => `<div class="mini"><span>${STAT_N[k]}</span><div class="bar"><i style="width:${Math.min(100, sv[k])}%;background:${STAT_C[k]}"></i></div><b>${Math.round(sv[k])}</b></div>`).join('')}</div>
      <div class="perkt">${esc(hs.def.pd || PERKS[hs.def.perk] || '')}</div>
      <div class="row"><span class="sc" style="background:${md.col}">${esc(md.n)}</span><span class="grow"></span>${S.active === hs.id ? '<b class="muted small">Aktiv</b>' : `<button class="btn mint sm" data-a="hride" data-v="${hs.id}">${hs.foal ? 'Pflegen' : 'Reiten'}</button>`}<button class="btn ghost sm" data-a="hname" data-v="${hs.id}">Name</button></div>${canGive(hs) ? `<button class="btn ghost sm wide" style="margin-top:6px" data-a="hgive" data-v="${hs.id}">In gute Hände geben ${coinTxt(horseWorth(hs))}</button>` : ''}</div>`; }).join('')}</div>`;
  }
  if (sub === 'breed') {
    const fl = S.park.fohlen || 0, growing = foalsGrowing();
    if (!fl) h += `<div class="card"><b>Du brauchst einen Fohlenstall.</b><p class="muted small" style="margin:4px 0 8px">Baue ihn unter „Gebäude“. Dann kannst du aus zwei deiner Pferde (oder mit einem Zuchtgutschein ${frT('deiner Freundin', 'von Freunden')}) ein Fohlen züchten. Es erbt Fellfarbe, Muster und Talente – manchmal sogar besser als die Eltern!</p><button class="btn sm" data-a="psub" data-v="build">Zu den Gebäuden</button></div>`;
    else {
      const ad = adultIds();
      SUB.ba = SUB.ba && S.horses[SUB.ba] && !S.horses[SUB.ba].foal ? SUB.ba : ad[0];
      SUB.bb = SUB.bb != null ? SUB.bb : (ad[1] || (S.genes.length ? 'g0' : null));
      const opt = (sel, key) => ad.map(id => { const x = S.horses[id], cool = x.cool && x.cool > now(); return `<button class="chip ${sel === id ? 'on' : ''}" data-a="bsel" data-k="${key}" data-v="${id}" ${cool ? 'disabled style="opacity:.45"' : ''}>${esc(x.name)}${cool ? ' (ruht)' : ''}</button>`; }).join('');
      h += `<p class="muted" style="margin:0 2px 10px">Fohlenstall Stufe ${fl}: ${growing}/${fl} Fohlen wachsen gerade. Ein Fohlen braucht etwa ${Math.round(foalDuration() / 864e5 * 10) / 10} Tage, bis es erwachsen ist.</p>
      <div class="card"><b>Mutter / Vater 1</b><div class="chipset">${opt(SUB.ba, 'ba')}</div><b>Partner</b><div class="chipset">${opt(SUB.bb, 'bb')}${S.genes.map((g, i) => `<button class="chip ${SUB.bb === 'g' + i ? 'on' : ''}" data-a="bsel" data-k="bb" data-v="g${i}">${esc(g.name)} (Gutschein von ${esc(g.from)})</button>`).join('')}</div>
      <canvas id="cv-breed" style="width:100%;height:120px;display:block;border-radius:14px;background:linear-gradient(#fff4e9,#eaf9e4)"></canvas>
      ${pairTxt()}
      <p class="muted small">Das Fohlen erbt Fell, Mähne und Muster von einem Elternteil (manchmal etwas ganz Neues!) und Talente aus beiden. Mit etwas Glück wird es besser als seine Eltern.</p>
      <label class="f" for="fname" style="font-size:16px">Name für das Fohlen</label><input id="fname" class="field" maxlength="14" placeholder="z. B. Sternchen">
      <div style="margin-top:10px">${(() => { const B = breedPartner(); const cost = B && SUB.ba ? breedCost(horseDef(SUB.ba), B.def) : 0; const ok = SUB.ba && B && SUB.ba !== SUB.bb && growing < fl && ownedCount() < capacity() && S.coins >= cost; return `<button class="btn wide" data-a="breed" ${ok ? '' : 'disabled'}>Fohlen züchten ${cost ? coinTxt(cost) : ''}</button>${growing >= fl ? '<p class="muted small">Alle Plätze im Fohlenstall sind belegt.</p>' : ownedCount() >= capacity() ? '<p class="muted small">Alle Boxen sind voll – baue den Stall aus.</p>' : ''}`; })()}</div></div>`;
    }
  }
  return h;
};
function pairTxt() {
  const B = breedPartner(); if (!B || !SUB.ba || SUB.ba === SUB.bb || !S.horses[SUB.ba]) return ''; const p = pairOf(SUB.ba, B), a = S.horses[SUB.ba].name, b = B.name;
  return `<p class="center small" style="margin:6px 0 0"><b>${esc(p.kin ? `${a} und ${b} sind eine Familie und albern nur miteinander herum.` : p.fit > .62 ? `${a} und ${b} weichen einander nicht mehr von der Seite.` : p.fit > .3 ? `${a} und ${b} beschnuppern sich neugierig.` : `${a} und ${b} grasen friedlich nebeneinander.`)}</b></p>`;
}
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
    c.fillStyle = '#ff5fa2'; heartPath(c, w / 2, h * .45, B && SUB.ba !== SUB.bb && SUB.ba ? 6 + 13 * pairOf(SUB.ba, B).love : 8);
  }
};
DRAW.park = (dt) => {
  const cvs = $('cv-park'); if (!cvs) return;
  const { c, w, h } = fitCanvas(cvs);
  drawPark(c, w, h, G.t, S.park, Object.values(S.horses).map(x => ({ def: x.def, foal: x.foal })), S.deko, NET.friends.length ? friendLook(NET.friends[Math.floor(now() / 864e5) % NET.friends.length]) : null, meLook());
};
