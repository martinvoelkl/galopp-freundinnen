'use strict';
// ===================== 3.1: Tagesangebot, Schrank, Vitrine, Verkaufen, Weihnachts-Rekorde =====================
SUB.clg = 'k'; SUB.big = 'falke'; SUB.looks = false;
const num1 = v => String(Math.round(v * 10) / 10).replace('.', ',');
const scaleSt = (o, m) => { const r = {}; for (const k in o) r[k] = o[k] * m; return r; };
// Stufen-Schild: grau, wenn das Pferd das Teil tragen kann, sonst rosa
function lvTag(id) { const l = itemLv(id); return l <= 1 ? '' : `<span class="lvt ${canWear(id) ? '' : 'no'}">ab Stufe ${l}</span>`; }
function closetBar() {
  const n = closetIds().length, cap = closetCap(), w = S.wait.length;
  return `<button class="clob ${n >= cap ? 'full' : ''}" data-a="gocloset"><span class="ic">${ico('house', '#c58cff')}</span><span class="grow"><b>Schrank</b><small>${n >= cap ? 'Voll! Verkaufe etwas oder baue ihn aus.' : `${cap - n} von ${cap} Plätzen frei`}${w ? ` · ${w} ${w === 1 ? 'Fund wartet' : 'Funde warten'}` : ''}</small></span><span class="pips">${Array.from({ length: cap }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span></button>`;
}
function bigBar() { // Leiste im Stall: führt zur Vitrine
  const best = BIG_SETS.reduce((a, b) => bigOwned(b.id) > bigOwned(a.id) ? b : a), n = bigOwned(best.id);
  return `<button class="clob vitb" data-a="govit"><span class="coins4">${BIG_SETS.map(b => coinIco(b.id)).join('')}</span><span class="grow"><b>Vitrine</b><small>${n ? `${best.n}: ${n} von 12 Teilen` : 'Vier große Rüstungen. Welche willst du?'}</small></span></button>`;
}
const gearBars = () => `<div class="clo2">${closetBar()}${bigBar()}</div>`;

// ---------- Tagesangebot ----------
function viewDay() {
  const ids = dayShop(), selId = SUB.sel && ids.includes(SUB.sel) ? SUB.sel : ids.find(id => !haveR(id)) || ids[0], hs = horseState();
  if (!ids.length) return `${closetBar()}<div class="card center"><b>Heute ist nichts Neues dabei</b><p class="muted small">Du hast schon alles, was gerade zu deinen Pferden passt. Schau morgen wieder vorbei.</p></div>`;
  const it = ITEMS[selId], own = haveR(selId), wished = S.fr.wishes.includes(selId), set = setOf(selId); SUB.sel = selId;
  return `${closetBar()}<canvas class="prev" id="cv-prev"></canvas>
    <div class="abar"><span class="ii">${itemIco(it)}</span><div class="grow"><b class="f" style="font-size:18px">${esc(it.n)}</b> ${lvTag(selId)}<div class="stc" style="justify-content:flex-start;margin-top:3px">${chips(itemStats(selId, own || 1)) || '<span class="muted small">ohne Bonus</span>'}</div>${it.fx === 'pegasus' ? '<div class="muted small">Extra: Doppelsprung in der Luft!</div>' : ''}${set ? `<div class="muted small">Teil vom ${esc(set.n)}</div>` : ''}${own || canWear(selId) ? '' : `<div class="muted small">${esc(hs.name)} hat Stufe ${horseLvl(hs)}. Du kannst es schon kaufen und in den Schrank legen.</div>`}</div>${own ? '<b class="muted small">Gehört dir</b>' : `<span class="col2"><button class="btn sm" data-a="buy" data-v="${selId}" ${canPay(priceOf(it), it.gems) ? '' : 'disabled'}>${coinTxt(priceOf(it), it.gems)}</button><button class="btn ghost sm" data-a="wish" data-v="${selId}" aria-label="Auf den Wunschzettel">${ico('wish')}${wished ? '✓' : ''}</button></span>`}</div>
    <div class="items">${ids.map(id => { const i = ITEMS[id], o = haveR(id); return `<button class="item ${id === selId ? 'sel' : ''} ${o ? 'eq' : ''}" data-a="item" data-v="${id}">${S.fr.wishes.includes(id) ? `<span class="wishm">${ico('wish')}</span>` : ''}<span class="ii">${itemIco(i)}</span><b>${esc(i.n)}</b><span class="stc">${chips(itemStats(id, o || 1))}</span>${lvTag(id)}<span class="pr">${o ? 'Gehört dir' : coinTxt(priceOf(i), i.gems)}</span></button>`; }).join('')}</div>
    <p class="foot">Jeden Tag liegen hier sechs andere Teile, passend zu deinen Pferden. Mehr gibt es in Truhen, bei Bosspferden und in den Abenteuern.</p>`;
}

// ---------- Schrank ----------
function slotRow(id) {
  const it = itemFor(id), r = rarOf(id), worn = isWorn(id), fix = fixedItem(id), up = S.up[id] || 0;
  return `<div class="rc clrow ${worn ? 'worn' : ''}"><button class="ii r${r}" data-a="itemview" data-v="${id}" aria-label="${esc(it.n)} ansehen">${itemIco(it)}</button><div class="grow"><b>${esc(it.n)}${up ? ` +${up}` : ''}</b> ${r > 1 ? rarTag(r) : ''} ${lvTag(id)}<div class="stc" style="justify-content:flex-start;margin-top:3px">${chips(itemStats(id)) || '<span class="muted small">ohne Bonus</span>'}</div>${worn && !canWear(id) ? `<span class="muted small">Zu groß für ${esc(horseState().name)}, wirkt gerade nicht.</span>` : ''}</div>
    <span class="col2">${worn ? '<b class="muted small">Angezogen</b>' : `<button class="btn mint sm" data-a="equip" data-v="${id}" ${canWear(id) ? '' : 'disabled'}>Anziehen</button>`}${!worn && !fix ? `<button class="btn ghost sm" data-a="sell" data-v="${id}">${coinTxt(sellVal(id))}</button>` : ''}</span></div>`;
}
function storeRow(id, r) {
  const it = ITEMS[id];
  return `<div class="rc clrow"><button class="ii r${r}" data-a="itemview" data-v="${id}" aria-label="${esc(it.n)} ansehen">${itemIco(it)}</button><div class="grow"><b>${esc(it.n)}</b> ${r > 1 ? rarTag(r) : ''} ${lvTag(id)}<div class="stc" style="justify-content:flex-start;margin-top:3px">${chips(itemStats(id, r))}</div></div><span class="col2"><button class="btn mint sm" data-a="movein" data-v="${id}" ${closetFree() < 1 ? 'disabled' : ''}>Einräumen</button><button class="btn ghost sm" data-a="sell" data-v="${id}">${coinTxt(sellVal(id))}</button></span></div>`;
}
function viewCloset() {
  const g = SUB.clg, slot = SLOTS[SUB.slot[g]] ? SUB.slot[g] : g === 'k' ? 'helm' : 'sattel', n = closetIds().length, cap = closetCap(), cost = CLOSET.cost[S.closet], tr = Object.keys(S.truhe).filter(id => ITEMS[id]);
  const list = Object.keys(S.owned).filter(id => ITEMS[id] && ITEMS[id].slot === slot && (id !== 'dC' || S.custom)).sort((a, b) => isWorn(b) - isWorn(a) || itemPower(b) - itemPower(a)), cnt = k => closetIds().filter(id => ITEMS[id].slot === k).length;
  const look = S.look[slot], lks = Object.keys(S.looks).filter(id => ITEMS[id] && ITEMS[id].slot === slot && (id !== 'dC' || S.custom));
  let h = `<div class="card clohead"><div class="row"><div class="grow"><b class="f" style="font-size:20px">${n} von ${cap} Plätzen belegt</b><br><span class="muted small">Angezogenes, Geschenke und die großen Rüstungen brauchen keinen Platz.</span></div>${S.closet < CLOSET.max ? `<button class="btn sm" data-a="closetup" ${canPay(cost) ? '' : 'disabled'}>+${CLOSET.step} Plätze ${coinTxt(cost)}</button>` : ''}</div><div class="pips big">${Array.from({ length: cap }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div></div>`;
  if (S.wait.length) h += `<h3 class="sub">Wartet auf einen Platz</h3>${S.wait.map(x => storeRow(x.id, x.r)).join('')}<p class="muted small" style="margin:0 2px 10px">Hier warten höchstens ${WAIT_MAX} Funde. Kommt noch einer dazu, wird der älteste verkauft.</p>`;
  h += `<canvas class="prev" id="cv-prev"></canvas><div class="chips" style="margin-top:10px">${[['k', 'Kleidung'], ['p', 'Pferdezubehör']].map(([k, t]) => `<button class="chip ${g === k ? 'on' : ''}" data-a="clg" data-v="${k}">${t}</button>`).join('')}</div>
    <div class="chips">${Object.keys(SLOTS).filter(k => SLOTS[k].g === g).map(k => `<button class="chip ${slot === k ? 'on' : ''}" data-a="cslot" data-v="${k}">${SLOTS[k].n}${cnt(k) ? `<span class="nb soft">${cnt(k)}</span>` : ''}</button>`).join('')}</div>
    ${list.map(slotRow).join('')}
    ${lks.length > 1 ? `<div class="card"><div class="row"><div class="grow"><b>Aussehen</b><br><span class="muted small">${look ? `Sieht aus wie: ${esc(ITEMS[look].n)}` : 'Alles, was du je hattest, kannst du als Look tragen. Die Werte bleiben die vom angezogenen Teil.'}</span></div>${look ? `<button class="btn ghost sm" data-a="lookoff" data-v="${slot}">Zurück</button>` : ''}<button class="btn ghost sm" data-a="looks" data-v="${slot}">Ändern</button></div></div>` : ''}`;
  if (tr.length) h += `<h3 class="sub">Erinnerungstruhe</h3><p class="muted small" style="margin:0 2px 8px">Hier liegt, was beim großen Aufräumen keinen Platz hatte. Du kannst alles herausholen oder verkaufen, aber nichts zurücklegen.</p>${tr.sort((a, b) => S.truhe[b] - S.truhe[a] || itemLv(b) - itemLv(a)).slice(0, SUB.looks ? 999 : 6).map(id => storeRow(id, S.truhe[id])).join('')}${tr.length > 6 && !SUB.looks ? `<button class="btn ghost wide sm" data-a="truheall">Alle ${tr.length} Teile zeigen</button>` : ''}`;
  return h;
}
function sellDialog(id) {
  const it = ITEMS[id], r = haveR(id); if (!canSell(id)) return;
  modal(`<div class="center"><div class="bigii r${r}">${itemIco(it)}</div><h2>${esc(it.n)} verkaufen?</h2><p style="margin:4px 0">${rarTag(r)}${S.up[id] ? ` <b>+${S.up[id]}</b>` : ''}</p><p>Du bekommst <b>${fmt(sellVal(id))} Münzen</b>. Als Look bleibt es dir erhalten.</p>${it.uniq ? '<p class="muted small">Das ist ein Einzelstück. Bist du sicher?</p>' : ''}</div><div class="acts two"><button class="btn ghost" data-m="x">Behalten</button><button class="btn" data-m="ok">Verkaufen</button></div>`,
    { on: k => { if (k === 'ok') { const got = sellItem(id); if (got) toast(`${it.n} verkauft: +${fmt(got)} Münzen`); refreshView(); } } });
}
// Schrank voll, und das alte Teil muss irgendwohin
function roomDialog(id) {
  const it = ITEMS[id], old = S.eq[it.slot], o = ITEMS[old];
  modal(`<div class="center"><div class="bigii r${rarOf(old)}">${itemIco(o)}</div><h2>Dein Schrank ist voll</h2><p>Wenn du ${esc(it.n)} anziehst, braucht ${esc(o.n)} einen Platz.</p></div><div class="acts"><button class="btn" data-m="sell">${esc(o.n)} verkaufen ${coinTxt(sellVal(old))}</button><button class="btn mint" data-m="closet">Im Schrank Platz machen</button><button class="btn ghost" data-m="x">Lieber nicht</button></div>`, {
    on: k => {
      if (k === 'closet') return ACT.gocloset(); if (k !== 'sell') return;
      const v = sellVal(old); S.eq[it.slot] = id; sellItem(old); toast(`${o.n} verkauft: +${fmt(v)} Münzen`); checkBadges(); save(); refreshView();
    }
  });
}
function looksDialog(slot) {
  const ids = Object.keys(S.looks).filter(id => ITEMS[id] && ITEMS[id].slot === slot && (id !== 'dC' || S.custom)).sort((a, b) => S.looks[b] - S.looks[a]), cur = S.look[slot] || S.eq[slot];
  modal(`<h2>Aussehen: ${SLOTS[slot].n}</h2><p class="muted center small">Nur der Look ändert sich, nicht die Werte.</p><div class="items" style="margin-top:8px">${ids.map(id => `<button class="item r${S.looks[id]} ${cur === id ? 'eq' : ''}" data-m="${id}"><span class="ii">${itemIco(itemFor(id))}</span><b>${esc(ITEMS[id].n)}</b><span class="muted small">${id === S.eq[slot] ? 'Angezogen' : cur === id ? 'Aktueller Look' : ''}</span></button>`).join('')}</div>`, { cls: 'wide', on: id => { setLook(slot, id); SFX.pop(); refreshView(); } });
}

// ---------- Vitrine ----------
const srcLine = (n, got, max, extra) => `<div class="perk"><span class="grow">${n}${extra ? `<br><span class="muted small">${extra}</span>` : ''}</span>${got >= max ? '<b class="okm">geschafft</b>' : `<b>${got}/${max}</b>`}</div>`;
function coinHow(id) {
  const m = coinWeek(), k = p => Object.keys(m.k).filter(x => x[0] === p).length, C = COIN_SRC;
  if (id === 'falke') {
    if (!cityOpen()) return `<p class="muted small" style="margin:0">Falkenmünzen gibt es auf der <b>Städtereise</b>. Sie öffnet, sobald du alle Rennen bis „Paris bei Nacht“ geschafft hast.</p>`;
    const r = falkeRaces(); return `<p class="small" style="margin:0 0 6px">Hol <b>drei Sterne</b> auf den Falken-Strecken dieser Woche. Jede bringt eine Münze.${r.length < COIN_WEEK ? ` ${r.length ? 'Mit jedem ersten Sieg auf der Städtereise kommt eine Strecke dazu' : 'Gewinne dafür zuerst ein Rennen auf der Städtereise'}, bis es fünf sind.` : ''}</p>${r.map(L => { const I = levelInfo(L); return `<div class="perk"><span class="grow">${esc(I.name)}<br><span class="muted small">${esc(I.w.n)}</span></span>${m.k['f' + L] ? '<b class="okm">geschafft</b>' : `<button class="btn sm" data-a="lvl" data-v="${L}">Reiten</button>`}</div>`; }).join('')}`;
  }
  if (id === 'luchs') { const n = luchsNext(); return `<p class="small" style="margin:0 0 6px">Jede geschaffte Etage im <b>Sternenturm</b> bringt eine Münze, jede Etage einmal pro Woche. Es zählen Etagen ab ${luchsMin()}.</p><button class="btn sm wide" data-a="towergo" data-v="${n}" ${S.maxL < 3 ? 'disabled' : ''}>Etage ${n} reiten</button>`; }
  if (id === 'baer') return srcLine('Verschiedene Bosspferde besiegen', k('b'), C.baer.bossMax, 'je eine Münze') + srcLine('Gemeinsames Abenteuer schaffen', m.k.raid ? 1 : 0, 1, 'zwei Münzen') + `<button class="btn sm wide" style="margin-top:6px" data-a="goadv">Zum Abenteuer</button>`;
  return srcLine('Wochenmission', m.k.xweekly ? 1 : 0, 1, 'zwei Münzen') + srcLine('Wochenkiste ganz öffnen', m.k.xchest ? 1 : 0, 1, 'eine Münze') + srcLine('Team-Ziel zu zweit', m.k.xteam ? 1 : 0, 1, 'eine Münze') + srcLine('Doppel-Ziel zu zweit', m.k.xduo ? 1 : 0, 1, 'eine Münze') + `<button class="btn sm wide" style="margin-top:6px" data-a="gogoals">Zu den Zielen</button>`;
}
function viewVit() {
  const id = SUB.big, B = BIG[id], own = bigOwned(id), worn = bigWorn(eqOn(S.eq, horseState()))[id] || 0, wk = coinWeek().w[id] || 0;
  return `<p class="muted" style="margin:0 2px 10px">Vier Rüstungen für dich und dein Pferd, jede mit zwölf Teilen. Jede hat eigene, seltene Münzen. Eine ganze Rüstung ist ein Ziel für viele Monate.</p>
    <div class="chips vitc">${BIG_SETS.map(b => `<button class="chip ${b.id === id ? 'on' : ''}" data-a="bigsel" data-v="${b.id}">${coinIco(b.id)}${esc(b.kn)}<b>${S.sm.n[b.id]}</b></button>`).join('')}</div>
    <canvas class="prev vitcv" id="cv-prev" style="--v1:${shade(B.c1, .72)};--v2:${shade(B.c2, .8)}"></canvas>
    <div class="card" style="margin-top:10px"><div class="row"><span class="bigcoin">${coinIco(id)}</span><div class="grow"><b class="f" style="font-size:21px">${esc(B.n)}</b><br><span class="muted small">${esc(B.d)}</span></div><b class="f" style="font-size:24px">${own}/12</b></div>
      <div class="stc" style="margin:8px 0">${chips(scaleSt(st(B.st), 1))}</div>
      <div class="bonl">${BIG_BONUS.map(b => { const tx = `+${num1(b.main / (B.k2 ? 1.4 : 1))} ${STAT_N[B.k]}${B.k2 ? ` und ${STAT_N[B.k2]}` : ''}, +${b.all} auf alles`, L = b.leg != null ? LEGFX[B.leg[b.leg]] : null, m = b.n === 12 ? 1.6 : 1; return `<div class="${worn >= b.n ? 'on' : ''}"><b>${b.n}</b><span>${tx}${L ? `<br><b>${esc(L.n)}:</b> ${esc(L.d(m))}` : ''}</span></div>`; }).join('')}</div><p class="muted small" style="margin:6px 0 0">Die Boni zählen zusammen. Du trägst gerade ${worn} ${worn === 1 ? 'Teil' : 'Teile'}.</p></div>
    <h3 class="sub">${esc(B.coins)}: ${S.sm.n[id]}</h3><div class="card"><div class="row" style="margin-bottom:8px"><span class="grow small">Diese Woche <b>${wk} von ${COIN_WEEK}</b> gesammelt</span><span class="wkc">${Array.from({ length: COIN_WEEK }, (_, i) => `<i class="${i < wk ? 'on' : ''}">${coinIco(id)}</i>`).join('')}</span></div>${coinHow(id)}</div>
    <h3 class="sub">Die zwölf Teile</h3><div class="items big12">${B.items.map(i => { const it = ITEMS[i], o = S.owned[i], can = !o && S.sm.n[id] >= it.cost, ml = S.mei[i] || 0; return `<button class="item ${o ? 'r' + o + ' eq' : 'todo'} ${can ? 'can' : ''}" data-a="bigview" data-v="${i}">${ml ? `<span class="upn">${'★'.repeat(ml)}</span>` : ''}<span class="ii">${itemIco(it)}</span><b>${esc(it.n)}</b><span class="small muted">${SLOTS[it.slot].n}</span>${lvTag(i)}<span class="pr">${o ? (isWorn(i) ? 'Angezogen' : 'Im Besitz') : `${coinIco(id)}${it.cost}`}</span></button>`; }).join('')}</div>`;
}
function bigModal(id) {
  const it = ITEMS[id], B = BIG[it.big], o = S.owned[id], n = S.sm.n[it.big], ml = S.mei[id] || 0, mc = MASTER.cost[ml], worn = isWorn(id), en = o && S.ench[id] && ENCHANT[S.ench[id]];
  modal(`<div class="center"><div class="bigii r${o || 4}">${itemIco(it)}</div><h2>${esc(it.n)}${ml ? ` <span class="upn2">${'★'.repeat(ml)}</span>` : ''}</h2><p class="muted" style="margin:4px 0">${esc(B.n)} · ${SLOTS[it.slot].n} ${lvTag(id)}</p></div>
    <div class="stc">${chips(itemStats(id))}</div>${en ? `<div class="enbox"><b>${esc(en.n)}</b> ${esc(en.d)}</div>` : ''}
    ${o ? `${ml < MASTER.max ? `<div class="fact2"><div class="grow"><b>Meisterstufe ${ml + 1}</b><span class="muted small">+10 % auf die Werte${ml === 2 ? ', und das Teil beginnt zu leuchten' : ''}</span><div class="cost3">${coinIco(it.big)}${mc}</div></div><button class="btn sm sun" data-m="mei" ${n >= mc ? '' : 'disabled'}>Verbessern</button></div>` : '<p class="muted small center">Alle drei Meisterstufen geschafft!</p>'}
      <div class="fact2"><div class="grow"><b>Verzaubern</b><span class="muted small">${en ? 'ersetzt den jetzigen Zauber' : 'ein Zauber pro Teil'}</span></div><button class="btn sm ghost" data-m="ench">Zauber wählen</button></div>`
      : `<p class="center" style="margin:10px 0 0">Kostet <b class="cost3">${coinIco(it.big)}${it.cost} ${esc(B.coins)}</b>. Du hast ${n}.</p>${canWear(id) ? '' : `<p class="muted small center">Tragen kannst du es ab Pferdestufe ${itemLv(id)}. Kaufen geht schon früher.</p>`}`}
    <div class="acts two"><button class="btn ghost" data-m="x">Schließen</button>${o ? (worn ? '<button class="btn mint" disabled>Angezogen</button>' : '<button class="btn mint" data-m="eq">Anziehen</button>') : `<button class="btn" data-m="buy" ${n >= it.cost ? '' : 'disabled'}>${n >= it.cost ? 'Holen!' : `Noch ${it.cost - n} ${it.cost - n === 1 ? B.coin : B.coins}`}</button>`}</div>`, {
    cls: o ? 'r4' : '', on: k => {
      if (k === 'buy') { if (buyBig(id)) { SFX.win(); const c = bigOwned(it.big); toast(c === 12 ? `Du hast die ganze ${B.n}!` : `${it.n} gehört dir!`); refreshView(); setTimeout(() => bigModal(id), 0); } return; }
      if (k === 'mei') { if (meister(id)) { SFX.win(); toast(`${it.n}: Meisterstufe ${S.mei[id]}!`); refreshView(); setTimeout(() => bigModal(id), 0); } return; }
      if (k === 'eq') { if (wearItem(id)) { SFX.pop(); checkBadges(); save(); } refreshView(); return; }
      if (k === 'ench') setTimeout(() => enchantModal(id), 0);
    }
  });
}
// Kurze Zeile im Ergebnisfenster, wenn es Set-Münzen gab
function coinLine(id, n) { if (!n) return ''; const B = BIG[id]; return `<div class="shardl coinl">${coinIco(id)}<span><b>+${n} ${n === 1 ? B.coin : B.coins}</b> · du hast jetzt ${S.sm.n[id]}</span></div>`; }

// ---------- Vorschau ----------
function drawGearPrev(c, w, h, t) {
  const hs = horseState(), H = hs.foal ? HORSE.hafi : hs.def, sub = SUB.shop; let eq = lookEq(), rar = {}, near = false;
  if (sub === 'vit') { eq = {}; BIG[SUB.big].items.forEach(i => eq[ITEMS[i].slot] = i); for (const k in eq) rar[k] = S.owned[eq[k]] || 4; }
  else { if (sub === 'day' && ITEMS[SUB.sel]) eq = Object.assign({}, eq, { [ITEMS[SUB.sel].slot]: SUB.sel }); for (const k in eq) rar[k] = lookR(eq[k]); near = sub === 'closet' ? SUB.clg === 'k' : ITEMS[SUB.sel] && SLOTS[ITEMS[SUB.sel].slot].g === 'k'; }
  const s = near ? Math.min(w / 120, h / 150) * 1.05 : Math.min(w * .8 / 125, h * .8 / 135);
  if (!near) { c.fillStyle = 'rgba(80,40,70,.13)'; ell(c, w / 2 - 6 * s, h * .945, 48 * s, 5 * s); }
  drawHorse(c, { x: w / 2 + (near ? 8 : -6) * s, y: h * (near ? 1.3 : .94), s: near ? s * 1.35 / (H.size || 1) : s, mode: 'stand', h: H, eq: gearFrom(eq, S.custom, rar), saddled: true, rider: { girl: meLook(), eq: clothFrom(eq, rar) }, t, noShadow: 1, aura: sub === 'vit' ? 0 : maxRarEq(eq), glow: near || sub === 'vit' ? null : H.glow });
}

// ---------- Pferd abgeben ----------
const horseWorth = hs => Math.round((hs.def.market && HORSE[hs.def.market] ? Math.max(0, HORSE[hs.def.market].price) / HORSE_MUL * .35 : 800 + 300 * (hs.def.gen || 0)) + (hs.lvl || 1) * 40);
function canGive(hs) { return !hs.foal && !hs.gift && hs.id !== S.active && adultIds().length > 1 && hs.id !== 'h1'; }
function giveHorseDialog(id) {
  const hs = S.horses[id]; if (!hs || !canGive(hs)) return; const v = horseWorth(hs);
  modal(`<div class="center"><canvas class="hc" width="300" height="200" style="width:240px;height:160px"></canvas><h2>${esc(hs.name)} in gute Hände geben?</h2><p>${esc(hs.name)} zieht auf den Ferienhof Sonnenweide. Dort gibt es große Koppeln und viele Kinder. Das lässt sich nicht rückgängig machen.</p><p>Der Hof bedankt sich mit <b>${fmt(v)} Münzen</b>, und eine Box wird frei.</p></div><div class="acts two"><button class="btn ghost" data-m="x">${esc(hs.name)} bleibt hier</button><button class="btn" data-m="ok">Abschied nehmen</button></div>`,
    { open: m => drawHorse(m.querySelector('.hc').getContext('2d'), { x: 150, y: 190, s: 1.4, mode: 'stand', h: hs.def, t: 1 }), on: k => { if (k !== 'ok') return; delete S.horses[id]; S.coins += v; chron(null, `${hs.name} lebt jetzt auf dem Ferienhof Sonnenweide`, 'heart'); SFX.neigh(); checkBadges(); save(); toast(`${hs.name} winkt mit dem Schweif. Mach's gut!`); refreshView(); } });
}

// ---------- Weihnachts-Rekorde ----------
let xmasT = 0;
async function loadXmas() { if (!NET.token || xmasT) return; xmasT = 1; try { NET.xmas = (await api('GET', '/api/xmas')).rows; if (G.mode === 'hub' && TAB === 'adv') rerender(); } catch (e) { xmasT = 0; } }
function xmasHtml() {
  loadXmas(); const fr = NET.xmas || [], ls = new Set(Object.keys(S.bestAlt).map(Number)); fr.forEach(x => ls.add(x.L));
  const L2 = [...ls].filter(L => L < NLEV && L <= Math.max(S.maxL, 0)).sort((a, b) => a - b); if (!L2.length) return '';
  const rows = L2.map(L => { const a = fr.filter(x => x.L === L && friendBy(x.f)).map(x => ({ n: friendBy(x.f).name, t: x.time })); if (S.bestAlt[L]) a.push({ n: 'Du', t: S.bestAlt[L], me: 1 }); a.sort((x, y) => x.t - y.t); return a.length ? `<div class="xrow"><span class="grow"><b>${esc(levelInfo(L).name)}</b></span>${a.slice(0, 3).map((x, i) => `<span class="${x.me ? 'me' : ''}">${i ? '' : ico('crown', '#ffc53d')}${esc(x.n)} ${raceT(x.t)}</span>`).join('')}</div>` : ''; }).join('');
  return rows ? `<details class="card xmas"><summary><b class="f">Weihnachts-Rekorde 2026</b><br><span class="muted small">Eure Bestzeiten vom ersten Weihnachten. Sie bleiben für immer hier stehen.</span></summary>${rows}</details>` : '';
}

// ---------- „Neu in 3.1“ ----------
function v31Welcome(both) {
  // Wer schon vor 3.1 gespielt hat, bekommt ein Dankeschön: von jeder großen Rüstung die erste Münze
  const old = S.seen.v31 === 'pending'; if (old) { for (const b of BIG_SETS) S.sm.n[b.id] = (S.sm.n[b.id] || 0) + 1; S.seen.dabei = 1; checkBadges(); }
  S.seen.v31 = 1; if (both) S.seen.v28 = 1; save(); const P = (i, a, t) => `<p>${ico(i, a)}<span>${t}</span></p>`, n = Object.keys(S.truhe).length, city = cityOpen();
  modal(`<div class="center"><span class="coins4 big">${BIG_SETS.map(b => coinIco(b.id)).join('')}</span><h2>Ganz viel Neues!</h2>${old ? '<p style="margin:4px 0 0"><b>Danke, dass du von Anfang an dabei bist!</b> Zum Start schenken wir dir von jeder großen Rüstung die erste Münze.</p>' : ''}</div>
    <div class="card v21n">
      ${P('shield', '#2f66a8', '<b>Falke, Luchs, Bär und Fuchs:</b> Sammle ihre seltenen Münzen und hol dir Teil für Teil. Alle vier großen Rüstungen stehen in der Vitrine.')}
      ${P('house', '#c58cff', `<b>Schrank mit ${closetCap()} Plätzen:</b> Was du nicht brauchst, kannst du jetzt verkaufen und trotzdem weiter als Look tragen.${n ? ` ${n === 1 ? 'Ein weiteres Teil von dir liegt' : n + ' weitere Teile von dir liegen'} sicher in der Erinnerungstruhe.` : ''}`)}
      ${P('horseshoe', '', '<b>Pferdestufen zählen:</b> Neue Sachen passen ab einer bestimmten Stufe. Alles, was du schon hast, darfst du immer tragen.')}
      ${P('pin', '#e8457a', `<b>Jedes Pferd reist selbst:</b> Es sammelt eigene Stempel im Reisebuch, junge Pferde gehen vorher in die Pferdeschule.${gabeOpen(horseState()) ? ` ${esc(horseState().name)} darf sich schon ${gabeOpen(horseState()) === 1 ? 'eine Gabe' : gabeOpen(horseState()) + ' Gaben'} aussuchen!` : ''}`)}
      ${P('flag', '', `<b>Neue Werte bis 100:</b> 100 ist jetzt das große Ziel, darum sehen alle Zahlen kleiner aus, auch bei den Gegnerinnen. Der Turbo ist kürzer: Heb ihn dir für den richtigen Moment auf!${Object.keys(S.bestAlt).length ? ' Eure alten Zeiten stehen für immer bei den Weihnachts-Rekorden.' : ''}`)}
      ${P('pin', '', city ? '<b>Die Städtereise ist offen!</b> Schalte oben auf der Karte um.' : '<b>Die Städtereise ist da!</b> Sie öffnet nach „Paris bei Nacht“.')}
      ${both ? P('sparkle', '#ffc53d', `<b>Außerdem:</b> viel mehr Auswahl für deine Figur und bis zu ${NET.max} ${frT('Freundinnen', 'Freunde')}.`) : ''}
    </div>
    <div class="acts two"><button class="btn ghost" data-m="ok">Los geht's!</button><button class="btn sun" data-m="vit">Zur Vitrine</button></div>`, { on: k => { if (k === 'vit') ACT.govit(); } });
}
Object.assign(ACT_EXTRA, {
  gocloset: () => { SUB.shop = 'closet'; SUB.sel = null; setTab('shop'); $('main').scrollTop = 0; },
  govit: () => { SUB.shop = 'vit'; setTab('shop'); $('main').scrollTop = 0; },
  goadv: () => { SUB.adv = 'boss'; setTab('adv'); $('main').scrollTop = 0; }, gogoals: () => { SUB.goals = 'mis'; setTab('goals'); $('main').scrollTop = 0; },
  clg: v => { SUB.clg = v; SFX.pop(); rerender(); }, cslot: v => { SUB.slot[SUB.clg] = v; SFX.pop(); rerender(); },
  closetup: () => { if (closetUp()) { toast(`Dein Schrank hat jetzt ${closetCap()} Plätze!`); rerender(); } },
  sell: v => sellDialog(v), movein: v => { if (moveIn(v)) { SFX.pop(); toast(`${ITEMS[v].n} ist jetzt im Schrank.`); rerender(); } },
  looks: v => looksDialog(v), lookoff: v => { setLook(v, null); SFX.pop(); rerender(); }, truheall: () => { SUB.looks = true; rerender(); },
  bigsel: v => { SUB.big = v; SFX.pop(); rerender(); }, bigview: v => bigModal(v), hgive: v => giveHorseDialog(v)
});
