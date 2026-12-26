'use strict';
// ===================== 2.3: Oberfläche für Traumstück und Freundschaftsstücke =====================
const DREAM_KATS = [['k', 'Kleidung'], ['p', 'Pferdezubehör'], ['boss', 'Bosspferde'], ['raid', 'Abenteuer']];
SUB.dk = 'k'; SUB.dsel = null;
const baseR = it => it.r0 || (it.uniq ? 4 : 1);
const splitter = n => `${fmt(n)} Splitter${n === 1 ? '' : 'n'}`;
function shardLine(n, why) { return `<div class="shardl">${ico('dream')}<span><b>+${n} Traumsplitter</b> · ${esc(why)}</span></div>`; }

// ---------- Leiste im Stall und im Shop ----------
function dreamBar() {
  const D = S.dream;
  if (!D.id) return `<button class="dreamb" data-a="godream"><span class="ic">${ico('dream')}</span><span class="grow"><b>Such dir dein Traumstück aus!</b><small>Sammle Traumsplitter und hol dir ein legendäres Lieblingsteil.${D.n ? ` Du hast schon ${D.n}.` : ''}</small></span></button>`;
  const it = itemFor(D.id), need = dreamNeed(D.id), rdy = dreamReady();
  return `<button class="dreamb ${rdy ? 'rdy' : ''}" data-a="${rdy ? 'dreamclaim' : 'godream'}"><span class="ii r4">${itemIco(it)}</span><span class="grow"><small>Dein Traumstück</small><b>${esc(it.n)}</b><span class="bar"><i style="width:${Math.min(100, D.n / need * 100)}%"></i></span><small>${rdy ? 'Fertig! Tippe hier und hol es dir.' : `${Math.min(D.n, need)} von ${need} Splittern – noch ${need - D.n}`}</small></span></button>`;
}
// Kleine Zeile im Ergebnisfenster nach einem Rennen
function dreamLine() {
  if (!S.dream.id) return '';
  const need = dreamNeed(S.dream.id), it = ITEMS[S.dream.id];
  return `<p class="dreaml">${ico('dream')}<span>${dreamReady() ? `<b>${esc(it.n)}</b> ist fertig! Hol dir dein Traumstück im Stall.` : `Traumstück <b>${esc(it.n)}</b>: noch ${need - S.dream.n} von ${splitter(need)}`}</span></p>`;
}

// Hinweis vor dem Rennen: wie viele Rennen heute noch volle Münzen bringen
function raceDayTxt() { if (!feat('tageslimit')) return ''; const n = fullRacesLeft(); return `<p class="muted center small" style="margin:8px 0 0">${n ? `Heute noch ${n} Rennen mit voller Belohnung` : `${esc(horseState().name)} ist heute schon viel gelaufen: ${dayMul() < .5 || raceDay().n === FRESH[1] ? 'ein Viertel' : 'die Hälfte'} an Münzen und Erfahrung. Sterne, Sticker und Bestzeiten zählen voll.`}</p>`; }

// ---------- Auswahl im Shop ----------
function dreamSel() {
  const kat = SUB.dk, ok = id => ITEMS[id] && dreamPool(kat).some(i => i.id === id);
  if (ok(SUB.dsel)) return SUB.dsel;
  if (ok(S.dream.id)) return S.dream.id;
  const l = dreamPool(kat); return l.length ? l[0].id : null;
}
function viewDream() {
  const kat = SUB.dk, list = dreamPool(kat), id = dreamSel(), D = S.dream;
  let h = `<p class="muted" style="margin:0 2px 10px">Such dir ein Teil aus, das du unbedingt haben willst. Mit genug Traumsplittern bekommst du es <b>legendär</b>: stärkere Werte, ein Spezial-Effekt, und es leuchtet!</p>`;
  if (id) {
    const it = itemFor(id), need = dreamNeed(id), lg = legOf(id, 4), mine = D.id === id, set = setOf(id);
    h += `<canvas class="prev" id="cv-prev"></canvas>
      <div class="card dreamc"><div class="row"><span class="ii r4">${itemIco(it)}</span><div class="grow"><b class="f" style="font-size:19px">${esc(it.n)}</b> ${rarTag(4)}<br><span class="muted small">${SLOTS[it.slot].n}${it.price > 0 ? '' : ' · ' + esc(itemSrc(it))}${set && set.n ? ` · ${esc(set.n)}` : ''}</span></div></div>
      <div class="stc" style="margin:8px 0">${chips(itemStats(id, 4))}</div>
      ${lg ? `<div class="legbox"><b>${ico('star', '#ffb300')} ${esc(lg.n)}</b><span>${esc(lg.d)}</span></div>` : ''}
      <div class="shards">${ico('dream')}<div class="bar"><i style="width:${Math.min(100, D.n / need * 100)}%"></i></div><b>${Math.min(D.n, need)} / ${need}</b></div>
      ${mine ? (dreamReady() ? `<button class="btn sun wide" data-a="dreamclaim">Traumstück abholen!</button>` : `<p class="muted center small" style="margin:8px 0 0">Das ist gerade dein Traumstück. Noch ${splitter(need - D.n)}!</p>`)
        : `<button class="btn wide" data-a="dreamset" data-v="${id}">${D.id ? 'Lieber dieses als Traumstück' : 'Das wird mein Traumstück'}</button>${D.id ? '<p class="muted center small" style="margin:6px 0 0">Deine Splitter behältst du beim Wechseln.</p>' : ''}`}</div>`;
  }
  h += `<div class="chips" style="margin-top:12px">${DREAM_KATS.map(([k, n]) => `<button class="chip ${kat === k ? 'on' : ''}" data-a="dreamkat" data-v="${k}">${n}</button>`).join('')}</div>`;
  h += list.length ? `<div class="items">${list.map(it => `<button class="item r4 ${it.id === id ? 'sel' : ''}" data-a="dreamsel" data-v="${it.id}">${D.id === it.id ? `<span class="wishm">${ico('dream')}</span>` : ''}<span class="ii">${itemIco(it)}</span><b>${esc(it.n)}</b><span class="small muted">${SLOTS[it.slot].n}</span><span class="pr">${dreamNeed(it.id)} Splitter</span></button>`).join('')}</div>`
    : `<p class="muted center">${kat === 'boss' ? 'Schaffe zuerst ein ganzes Land. Dann wartet dort ein Bosspferd mit eigenen Schätzen.' : 'Hier hast du schon alles!'}</p>`;
  const d = dayKey(), done = [S.mis.bonus, D.boss === d, D.mail === d, S.wk.hc.includes(2), S.wk.duo, Object.keys(S.raidC).some(k => k.startsWith(S.wk.week + ':'))];
  h += `<h3 class="sub">So bekommst du Traumsplitter</h3><div class="card">${DREAM_HOW.map(([i, n, w], k) => `<div class="perk"><span class="ic">${ico(i, '#ff5fa2')}</span><span class="grow">${esc(n)}</span>${done[k] ? `<b class="okm">geschafft</b>` : `<b>${esc(w)}</b>`}</div>`).join('')}</div>
    <p class="muted small" style="margin:8px 2px">${D.got ? `Schon ${D.got} Traumstück${D.got === 1 ? '' : 'e'} erfüllt. ` : ''}Splitter verfallen nie. Hast du mehr als nötig, zählen sie für das nächste Traumstück.</p>`;
  return h;
}
function drawDreamPrev(c, w, h) {
  const id = dreamSel(); if (!id) return;
  const t = G.t, it = ITEMS[id], eq = Object.assign({}, lookEq(), { [it.slot]: id }), rar = {}; for (const k in eq) rar[k] = k === it.slot ? 4 : lookR(eq[k]);
  const hs = horseState(), H = hs.foal ? HORSE.hafi : hs.def, near = SLOTS[it.slot].g === 'k', s = near ? Math.min(w / 120, h / 150) * 1.05 : Math.min(w * .8 / 125, h * .8 / 135);
  drawHorse(c, { x: w / 2 + (near ? 8 : -6) * s, y: h * (near ? 1.3 : .94), s: near ? s * 1.35 / (H.size || 1) : s, mode: 'stand', h: H, eq: gearFrom(eq, S.custom, rar), saddled: true, rider: { girl: meLook(), eq: clothFrom(eq, rar) }, t, noShadow: near ? 1 : 0, aura: 4, glow: near ? null : H.glow });
}
function dreamCelebrate(g) {
  const it = ITEMS[g.id], lg = legOf(g.id, 4), eq = Object.assign({}, lookEq(), { [it.slot]: g.id }), near = SLOTS[it.slot].g === 'k', hs = horseState(), H = hs.foal ? HORSE.hafi : hs.def;
  SFX.win();
  modal(`<div class="center"><canvas class="dreamcv" width="640" height="440"></canvas><h2>Dein Traumstück!</h2><p style="margin:2px 0"><b class="f" style="font-size:20px">${esc(it.n)}</b> ${rarTag(4)}</p></div>
    <div class="stc" style="margin:8px 0">${chips(itemStats(g.id))}</div>${lg ? `<div class="legbox"><b>${ico('star', '#ffb300')} ${esc(lg.n)}</b><span>${esc(lg.d)}</span></div>` : ''}
    <p class="muted center small" style="margin:8px 0 0">${isWorn(g.id) ? 'Schon angezogen!' : S.owned[g.id] ? `Es liegt im Schrank, bis dein Pferd Stufe ${itemLv(g.id)} hat.` : 'Dein Schrank ist voll, es wartet dort auf einen Platz.'}${S.dream.n ? ` ${splitter(S.dream.n)} hast du noch übrig.` : ''}</p>
    <div class="acts two"><button class="btn ghost" data-m="ok">Wie schön!</button><button class="btn sun" data-m="next">Nächstes aussuchen</button></div>`, {
    cls: 'r4', open: m => {
      const cv = m.querySelector('.dreamcv'), c = cv.getContext('2d'), t0 = performance.now();
      const loop = () => {
        if (!m.isConnected) return; const t = (performance.now() - t0) / 1000, k = Math.min(1, t / .8), w = 640, h = 440;
        c.clearRect(0, 0, w, h); c.save(); c.translate(w / 2, h * .55);
        for (let i = 0; i < 16; i++) { c.rotate(TAU / 16); c.fillStyle = i % 2 ? 'rgba(255,205,90,.34)' : 'rgba(255,150,200,.22)'; c.save(); c.rotate(t * .25); c.beginPath(); c.moveTo(0, 0); c.lineTo(-34 * k, -420 * k); c.lineTo(34 * k, -420 * k); c.fill(); c.restore(); }
        c.restore();
        const s = near ? 4.1 : 2.9; drawHorse(c, { x: w / 2 + (near ? 18 : -14), y: h * (near ? 1.16 : .95), s: s / (H.size || 1), mode: 'stand', h: H, eq: gearFrom(eq, S.custom), saddled: true, rider: { girl: meLook(), eq: clothFrom(eq), face: 'laugh' }, t, aura: 4, setFx: 'gold', noShadow: near ? 1 : 0, face: 'joy' });
        requestAnimationFrame(loop);
      }; loop();
    }, on: k => { if (k === 'next') { SUB.shop = 'dream'; SUB.dsel = null; setTab('shop'); $('main').scrollTop = 0; } }
  });
}

// ---------- Freundin: ihr Traumstück und Freundschaftsstücke ----------
const monthName = m => new Date(2026, m, 1).toLocaleDateString('de-DE', { month: 'long' });
function friendDreamHtml(f, p) {
  const D = p.dream && ITEMS[p.dream.id] ? p.dream : null, lim = NET.limits || {}, no = lim.shard === 0;
  const [a, b] = bondNow().map(id => ITEMS[id]);
  return `<h3 class="sub">Für ${esc(f.name)}</h3><div class="card">
    <div class="row"><span class="ii ${D ? 'r4' : ''}">${D ? itemIco(ITEMS[D.id]) : ico('dream')}</span><div class="grow"><b>${D ? `${esc(f.name)}s Traumstück: ${esc(ITEMS[D.id].n)}` : `${esc(f.name)}s Traumstück`}</b>${D ? `<div class="bar" style="margin:5px 0 3px"><i style="width:${Math.min(100, D.n / D.need * 100)}%;background:linear-gradient(90deg,#c58cff,#ff5fa2)"></i></div>` : '<br>'}<span class="muted small">${D ? `${Math.min(D.n, D.need)} von ${D.need} Splittern` : 'Noch keins ausgesucht. Splitter zählen trotzdem schon.'}</span></div></div>
    <button class="btn wide sm" style="margin-top:8px" data-a="fshard" ${no || !canPay(SHARD_PRICE) ? 'disabled' : ''}>${no ? 'Heute schon einen Splitter geschenkt' : `Traumsplitter schenken ${coinTxt(SHARD_PRICE)}`}</button>
    <div class="bondrow"><span class="ii r3">${itemIco(a)}</span><span class="ii r4">${itemIco(b)}</span><div class="grow"><b>Freundschaftsstücke im ${monthName(new Date().getMonth())}</b><br><span class="muted small">Kann man nicht für sich selbst kaufen, nur verschenken.</span></div></div>
    <button class="btn wide sm mint" style="margin-top:8px" data-a="fbond">Ansehen und verschenken</button></div>`;
}
// Freundschaftsstücke gibt es für jede Freundin einmal. Einträge ohne Namen stammen aus der Zeit mit nur einer Freundin.
const bondSent = id => S.dream.out[id + '@' + NET.friend.id] || (NET.friend === NET.friends[0] && S.dream.out[id]);
function bondDialog() {
  const f = NET.friend.name, fid = NET.friend.id, p = friendPub(), ids = bondNow(), left = NET.limits && NET.limits.gift === 0;
  modal(`<h2>Freundschaftsstücke</h2><p class="muted center small">Nur im ${monthName(new Date().getMonth())}. Nächsten Monat gibt es zwei andere, nächstes Jahr kommen diese wieder.</p>
    <canvas class="bondcv" style="width:100%;height:210px;display:block;border-radius:18px;background:linear-gradient(#ffe3ee,#fff6ef)"></canvas><p class="muted center small" style="margin:4px 0 8px">So würde ${esc(f)} damit aussehen.</p>
    ${ids.map(id => { const it = ITEMS[id], r = baseR(it), lg = r >= 4 ? legOf(id, r) : null, has = friendHas(id), sent = bondSent(id); return `<div class="inbox-it" style="align-items:flex-start"><span class="ii r${r} bico">${itemIco(it)}</span><div class="grow"><b>${esc(it.n)}</b> ${rarTag(r)}<br><span class="stc" style="justify-content:flex-start;margin:4px 0">${chips(itemStats(id, r))}</span>${lg ? `<span class="small muted">${esc(lg.n)}: ${esc(lg.d)}</span>` : ''}
      <button class="btn sm wide" style="margin-top:6px" data-m="${id}" ${has || sent || left || !canPay(it.bp) ? 'disabled' : ''}>${has ? 'Schon vorhanden' : sent ? 'Schon verschenkt' : left ? 'Heute hast du schon 3 Geschenke gemacht' : `Schenken ${coinTxt(it.bp)}`}</button></div></div>`; }).join('')}
    <p class="muted small center">Aus sechs Freundschaftsstücken wird ein Set: Winter, Frühling, Sommer und Herbst.</p>
    <div class="acts"><button class="btn ghost" data-m="x">Schließen</button></div>`, {
    cls: 'wide', open: m => {
      const cv = m.querySelector('.bondcv'), eq = Object.assign({}, START_EQ, p.eq || {}), rar = Object.assign({}, p.rar || {}); ids.forEach(id => { eq[ITEMS[id].slot] = id; rar[ITEMS[id].slot] = baseR(ITEMS[id]); });
      const H = (p.active && p.active.def) || HORSE.hafi;
      const loop = () => { if (!m.isConnected) return; const { c, w, h } = fitCanvas(cv); c.clearRect(0, 0, w, h); const s = Math.min(w * .8 / 125, h * .86 / 135); drawHorse(c, { x: w / 2 - 6 * s, y: h * .95, s, mode: 'stand', h: H, eq: gearFrom(eq, p.custom, rar), saddled: true, rider: { girl: lookFromPublic(p.name ? p : { name: f, avatar: GIRLS[NET.friend.girl] }), eq: clothFrom(eq, rar) }, t: G.t, aura: 4 }); requestAnimationFrame(loop); }; loop();
    },
    on: id => { const it = ITEMS[id]; if (!it || it.src !== 'bond') return; doSend('gift', { kind: 'bond', id, label: it.n }, it.bp, `${it.n} ist unterwegs – ${f} wird Augen machen!`).then(ok => { if (ok) { S.dream.out[id + '@' + fid] = dayKey(); save(); refreshLimits(); } }); }
  });
}
function giveShard() {
  const f = NET.friend.name;
  return doSend('shard', {}, SHARD_PRICE, `Ein Traumsplitter fliegt zu ${f}!`).then(ok => ok && refreshLimits().then(() => rerender()));
}

// ---------- „Neu in 2.3“ ----------
function v23Welcome() {
  S.seen.v23 = 1; addShard(3); save();
  const f = NET.friend ? esc(NET.friend.name) : frT('deiner Freundin', 'deinen Freunden');
  modal(`<div class="center"><span class="ic big">${ico('dream')}</span><h2>Dein Traumstück wartet!</h2></div>
    <div class="card v21n">
      <p>${ico('dream')}<span><b>Traumstück:</b> Such dir im Shop ein Lieblingsteil aus und sammle Traumsplitter dafür. Dann bekommst du es legendär!</span></p>
      <p>${ico('sparkle')}<span><b>Legendäres leuchtet:</b> Jedes legendäre Teil strahlt jetzt selbst. Volle Sets haben eigene Effekte: Schneeflocken, Herzen, Blitze und mehr.</span></p>
      <p>${ico('gift')}<span><b>Freundschaftsstücke:</b> Jeden Monat zwei besondere Teile, die du nur verschenken kannst – und nur von ${f} bekommst.</span></p>
      <p>${ico('coin')}<span><b>Münzen sind wertvoller:</b> Die ersten Rennen am Tag bringen am meisten. Legendäres ist seltener. Alles, was du schon hast, behältst du.</span></p>
    </div><div class="warn ok" style="margin-top:10px">Zum Start gibt es 3 Traumsplitter!</div>
    <div class="acts two"><button class="btn ghost" data-m="ok">Später</button><button class="btn sun" data-m="go">Traumstück aussuchen</button></div>`, { on: k => { if (k === 'go') ACT.godream(); } });
}
Object.assign(ACT_EXTRA, {
  godream: () => { SUB.shop = 'dream'; const it = ITEMS[S.dream.id]; if (it) { SUB.dk = it.src === 'boss' || it.src === 'raid' ? it.src : SLOTS[it.slot].g; SUB.dsel = null; } setTab('shop'); $('main').scrollTop = 0; },
  dreamkat: v => { SUB.dk = v; SUB.dsel = null; SFX.pop(); rerender(); },
  dreamsel: v => { SUB.dsel = v; SFX.pop(); rerender(); $('main').scrollTop = 0; },
  dreamset: v => { if (setDream(v)) { SFX.win(); toast(`${ITEMS[v].n} ist jetzt dein Traumstück!`); rerender(); } },
  dreamclaim: () => { const g = claimDream(); if (!g) return; rerender(); dreamCelebrate(g); },
  fshard: () => giveShard(), fbond: () => Promise.all([refreshFriend(), refreshLimits()]).then(bondDialog)
});
