'use strict';
// ===================== Tab „Abenteuer“: Bosse, Turm, gemeinsames Abenteuer, Schatzkammer, Werkstatt, Saison, Rangliste =====================
SUB.adv = 'boss'; SUB.board = 'season'; SUB.forge = 'all';
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
function rarTag(r) { return r ? `<span class="rtag r${r}">${RARITY[r].n}</span>` : ''; }
function itemSrc(it) {
  if (it.src === 'boss') { const b = BOSS[it.boss]; return `Bosstruhe von ${b.n} (${WORLDS[b.wi].n})`; }
  if (it.src === 'raid') return `Abenteuertruhe: ${RAID[it.raid].n}`;
  if (it.src === 'tower') return `Sternenturm, Etage ${it.floor}`;
  if (it.src === 'season') return 'Saison-Stufe 40';
  if (it.src === 'craft') return 'Werkstatt';
  if (it.src === 'wurst') return `${WURST_GOAL} fliegende Würstchen in der Wurstwelt fangen (${Math.min(WURST_GOAL, wurstN())} geschafft)`;
  if (it.src === 'big') return BIG[it.big].n;
  if (it.src === 'bond') return `Nur als Geschenk ${frT('von deiner Freundin', 'von Freunden')}, immer im ${monthName(it.month)}`;
  if (it.price > 0) return it.price < TOP_PRICE ? 'Reitershop und Truhen' : 'Reitershop oder als Traumstück';
  return 'Geschenk';
}
function matBar() { return `<div class="matbar">${MATS.map(m => `<button class="mt" data-a="matinfo" data-v="${m.id}" aria-label="${esc(m.n)}">${ico(m.id)}${fmt(S.mat[m.id] || 0)}</button>`).join('')}</div>`; }
VIEWS.adv = () => {
  ensureSeason();
  const sub = SUB.adv, h = S.hero.sel || 0, gs = gearScore(), rec = heroRec(h);
  const nCh = S.chests.length, nSe = seasonOpen();
  let o = `<div class="herocard"><div class="grow"><span class="small muted2">Heldenstufe</span><div class="hsel"><button class="btn ghost sm" data-a="hero" data-v="-1" ${h <= 0 ? 'disabled' : ''} aria-label="Leichter">◀</button><b class="f">${HERO_N[h]}</b><button class="btn ghost sm" data-a="hero" data-v="1" ${h >= S.hero.max ? 'disabled' : ''} aria-label="Schwerer">▶</button></div>
    <span class="small muted2">${h ? `Gegnerinnen +${h * 6} % schneller · Münzen +${h * 10} % · bessere Beute` : 'Besiege 3 Bosspferde, um Heldenstufe I freizuschalten.'}</span></div>
    <div class="gsbox ${rec && gs < rec ? 'low' : ''}"><span class="small">Ausrüstungswert</span><b class="f">${fmt(gs)}</b>${rec ? `<span class="small">empfohlen ${fmt(rec)}</span>` : ''}</div></div>`;
  o += matBar();
  o += `<div class="chips">${[['boss', 'Bosspferde'], ['turm', 'Sternenturm'], ['raid', 'Gemeinsam'], ['schatz', 'Schatzkammer', nCh], ['werk', 'Werkstatt'], ['saison', 'Saison', nSe], ['rang', 'Rangliste']].map(([k, n, b]) => `<button class="chip ${sub === k ? 'on' : ''}" data-a="advsub" data-v="${k}">${n}${b ? `<span class="nb">${b}</span>` : ''}</button>`).join('')}</div>`;
  if (sub === 'boss') o += viewBosses();
  if (sub === 'turm') o += viewTower();
  if (sub === 'raid') o += viewRaid();
  if (sub === 'schatz') o += viewTreasure();
  if (sub === 'werk') o += viewWorkshop();
  if (sub === 'saison') o += viewSeason();
  if (sub === 'rang') o += viewBoard();
  return o;
};
// ---------- Bosspferde ----------
function viewBosses() {
  const open = BOSSES.filter(bossUnlocked);
  let o = `<p class="muted" style="margin:0 2px 10px">In jedem Land wohnt ein legendäres Bosspferd. Hast du alle fünf Rennen eines Landes geschafft, kannst du es herausfordern. Funkensterne bremsen es – und mit genug Vertrauen kommt es mit in deinen Stall!</p>`;
  if (!open.length) o += `<div class="card center"><b>Noch kein Bosspferd in Sicht</b><p class="muted small">Schaffe alle fünf Rennen auf dem Bauernhof – dann wartet dort ${esc(BOSSES[0].n)} auf dich.</p></div>`;
  o += `<div class="bcards">${BOSSES.map(b => {
    const un = bossUnlocked(b), bs = S.boss[b.id] || { w: 0, tr: 0 }, it = ITEMS[b.drop[1]], own = rarOf(it.id);
    if (!un && !worldOpen(b.wi)) return '';
    return `<div class="bcard ${un ? '' : 'lock'}"><canvas data-bossc="${b.id}"></canvas><div class="bi"><b class="f">${un ? esc(b.n) : '???'}</b><span class="small muted">${esc(WORLDS[b.wi].n)} · ${esc(un ? b.t : 'Schaffe zuerst alle Rennen hier')}</span>
      ${un ? `<div class="hearts sm">${Array.from({ length: 10 }, (_, i) => `<span class="${i < bs.tr ? '' : 'off'}">${ico('heart', '#ff5fa2')}</span>`).join('')}</div>
      <div class="row small"><span class="ii sm r${own || 4}">${itemIco(it)}</span><span class="grow">${esc(it.n)}${own ? ' · ' + rarTag(own) : ' <span class="muted">(Beute)</span>'}</span></div>
      <div class="row" style="margin-top:6px">${bs.tamed ? `<span class="sc" style="background:#22a596">Im Stall</span>` : bs.tr >= 10 ? `<button class="btn mint sm" data-a="tame" data-v="${b.id}">Mitnehmen</button>` : ''}<span class="grow muted small">${bs.w ? `${bs.w}× besiegt` : ''}</span><button class="btn sm" data-a="bossgo" data-v="${b.id}">Herausfordern</button></div>` : ''}</div></div>`;
  }).join('')}</div>`;
  return o;
}
// ---------- Sternenturm ----------
function viewTower() {
  if (S.maxL < 3) return `<div class="card center"><b>Der Sternenturm öffnet bald</b><p class="muted small">Schaffe die ersten drei Rennen auf dem Bauernhof.</p></div>`;
  const nf = S.tower.best + 1, X = towerSpec(nf), tr = towerRewards(nf);
  let o = `<div class="towerc"><canvas id="cv-tower"></canvas><div class="tinfo"><span class="small">Beste Etage</span><b class="f">${S.tower.best}</b></div></div>
    <div class="card" style="margin-top:10px"><div class="row"><div class="grow"><b class="f" style="font-size:22px">Etage ${nf}</b><br><span class="muted small">${esc(WORLDS[X.I.wi].n)} · ${X.guard ? 'Turmwächterin mit Funkensternen' : 'Wettlauf gegen die Turmläuferin'}</span></div><button class="btn" data-a="towergo" data-v="${nf}">Los!</button></div>
    <div class="chipset" style="margin:8px 0 0">${X.mods.map(m => `<span class="modc ${TOWER_MOD[m].bad ? '' : 'good'}"><b>${esc(TOWER_MOD[m].n)}</b> ${esc(TOWER_MOD[m].d)}</span>`).join('')}</div>
    <p class="small" style="margin:8px 0 0">Belohnung: ${matTxt(Object.assign({ coins: tr.coins }, tr.mats), 'got')}${tr.chest ? ` · ${esc(CHESTS[tr.chest].n)}` : ''}${tr.uniq ? ` · <b>${esc(ITEMS[tr.uniq].n)}</b>` : ''}</p></div>`;
  if (S.tower.best > 0) o += `<button class="btn ghost wide" style="margin-top:10px" data-a="towergo" data-v="${S.tower.best}">Etage ${S.tower.best} trainieren (kleine Belohnung)</button>`;
  o += `<h3 class="sub">Turmschätze</h3><div class="items">${TOWER_UNIQ.map(id => { const it = ITEMS[id], r = rarOf(id); return `<button class="item ${r ? 'r' + r : ''}" data-a="itemview" data-v="${id}"><span class="ii">${itemIco(it)}</span><b>${esc(it.n)}</b>${r ? rarTag(r) : `<span class="muted small">Etage ${it.floor}</span>`}</button>`; }).join('')}</div>
    <p class="foot">Der Turm ist endlos: Alle 5 Etagen wartet eine Turmwächterin, alle 10 eine Truhe. Die Heldenstufe gilt hier nicht – der Turm hat seine eigene Schwierigkeit.</p>`;
  return o;
}
// ---------- Gemeinsames Abenteuer ----------
let raidT = 0;
async function refreshRaid() {
  if (!NET.token) return null; const f = NET.friend;
  try { const r = await api('GET', '/api/raid' + forFriend(f)), x = friendBy(r.raid.f); if (x) x.raid = r.raid; NET.raidLeft = r.left; if ((NET.friend ? NET.friend.id : null) === r.raid.f) NET.raid = r.raid; return r; } catch (e) { return null; }
}
// Mit jeder Freundin gibt es ein eigenes Abenteuer. Schlüssel ohne Namen stammen aus der Zeit mit nur einer Freundin.
function raidKey(rs) { return rs.week + ':' + rs.boss + ':' + rs.tier + (rs.f ? ':' + rs.f : ''); }
const raidGot = rs => !!(S.raidC[raidKey(rs)] || (rs.f && NET.friends[0] && NET.friends[0].id === rs.f && S.raidC[raidKey(Object.assign({}, rs, { f: null }))]));
const raidOpen = rs => !!(rs && rs.hp <= 0 && rs.dmg.me > 0 && !raidGot(rs));
const raidFirst = rs => !Object.keys(S.raidC).some(k => k.startsWith(rs.week + ':'));
function viewRaid() {
  if (!NET.token) return `<div class="card"><p>Gemeinsame Abenteuer laufen über den Spiel-Server. Sobald das Handy wieder online ist, geht es weiter.</p></div>`;
  if (S.maxL < 5) return `<div class="card center"><b>Bald geht es los</b><p class="muted small">Schaffe zuerst alle fünf Rennen auf dem Bauernhof. Dann könnt ihr jede Woche gemeinsam ein riesiges Zauberpferd aufhalten.</p></div>`;
  const top = friendPicker(x => raidOpen(x.raid)), rs = NET.raid; if (!rs) return `${top}<div class="card center"><p class="muted">Abenteuer wird geladen …</p></div>`;
  const rd = RAID[rs.boss], me = rs.dmg.me || 0, fr = rs.dmg.friend || 0, done = rs.hp <= 0, claimed = raidGot(rs), f = NET.friend;
  let o = `${top}<div class="raidc" style="--rc:${rd.col}"><canvas id="cv-raid"></canvas><div class="rlbl"><span class="small">Abenteuer dieser Woche · Stufe ${rs.tier + 1}</span><b class="f">${esc(rd.n)}</b></div></div>
    <div class="card" style="margin-top:10px"><p style="margin:0 0 8px">${esc(rd.d)}</p>
    <div class="bar raidbar" style="height:16px"><i class="me" style="width:${Math.min(100, me / rs.max * 100)}%"></i><i class="fr" style="width:${Math.min(100, fr / rs.max * 100)}%"></i></div>
    <div class="row small" style="margin-top:6px"><span><i class="dotc me"></i>Du: <b>${fmt(me)}</b></span>${f ? `<span><i class="dotc fr"></i>${esc(f.name)}: <b>${fmt(fr)}</b></span>` : ''}<span class="grow"></span><span>${done ? '<b>Geschafft!</b>' : `noch ${fmt(rs.hp)} / ${fmt(rs.max)}`}</span></div>
    ${done ? (claimed ? `<p class="muted small" style="margin:10px 0 0">Eure Truhe ist abgeholt. Nächste Woche wartet ein neues Abenteuer – noch ein bisschen stärker.</p>` : me > 0 ? `<button class="btn sun wide" style="margin-top:10px" data-a="raidclaim">${ico('chest')} ${raidFirst(rs) ? 'Abenteuertruhe' : 'Goldtruhe'} abholen</button>` : `<p class="muted small" style="margin:10px 0 0">${f ? esc(f.name) + ' hat' : 'Ihr habt'} es geschafft! Reite nächste Woche mit, dann gibt es auch für dich eine Truhe.</p>`)
      : `<button class="btn wide" style="margin-top:10px" data-a="raidgo" ${NET.raidLeft > 0 ? '' : 'disabled'}>Losreiten! (heute noch ${NET.raidLeft || 0} Versuch${NET.raidLeft === 1 ? '' : 'e'})</button>`}
    </div>
    <p class="muted small" style="margin:10px 2px">${f ? `Ihr teilt euch das Abenteuer: Jede Punktzahl von dir und ${esc(f.name)} zählt zusammen. Wer mitgeritten ist, bekommt eine Abenteuertruhe mit Einhornhaar und der Chance auf Teile vom ${esc(rd.set[0])}.${NET.friends.length > 1 ? ' Ihr habt zu zweit jeweils ein eigenes Abenteuer. Deine drei Versuche am Tag verteilst du, wie du magst. Die Abenteuertruhe gibt es einmal pro Woche, für jedes weitere geschaffte Abenteuer eine Goldtruhe.' : ''}` : 'Verbinde dich mit jemandem, dann teilt ihr euch das Abenteuer und schafft es doppelt so schnell!'}</p>
    <h3 class="sub">${esc(rd.set[0])}</h3><div class="items">${rd.items.map(id => { const it = ITEMS[id], r = rarOf(id); return `<button class="item ${r ? 'r' + r : ''}" data-a="itemview" data-v="${id}"><span class="ii">${itemIco(it)}</span><b>${esc(it.n)}</b>${r ? rarTag(r) : '<span class="muted small">Abenteuer-Beute</span>'}</button>`; }).join('')}</div>
    <p class="foot">Mit 3 Teilen: +1,5 auf alle Werte · Komplett: +3 auf alle Werte, +12 % Münzen und +10 % Beute-Glück</p>`;
  return o;
}
// ---------- Schatzkammer & Schmiede ----------
function ownedLoot() { return Object.keys(S.owned).filter(id => ITEMS[id] && id !== 'dC' && !(ITEMS[id].fx === 'none')); }
function viewTreasure() {
  let o = '';
  if (S.chests.length) o += `<h3 class="sub" style="margin-top:2px">Ungeöffnete Truhen</h3><div class="chestrow">${S.chests.map((c, i) => `<button class="chestb" data-a="chestopen" data-v="${i}" style="--cc:${CHESTS[c.k].col}">${ico('chest', CHESTS[c.k].col)}<b>${esc(CHESTS[c.k].n)}</b></button>`).join('')}</div>`;
  const f = SUB.forge;
  o += `<h3 class="sub">Schmiede</h3><p class="muted small" style="margin:0 2px 8px">Tippe auf ein Teil: Aufwerten (+1 bis +10), Veredeln (höhere Seltenheit), Umschmieden (neue Zusatzwerte) und Verzaubern.</p>
    <div class="chips">${[['all', 'Alle'], ['eq', 'Angezogen'], ['k', 'Kleidung'], ['p', 'Pferdezubehör'], ['leg', 'Legendär+']].map(([k, n]) => `<button class="chip ${f === k ? 'on' : ''}" data-a="forgef" data-v="${k}">${n}</button>`).join('')}</div>`;
  let ids = ownedLoot();
  if (f === 'eq') ids = ids.filter(id => S.eq[ITEMS[id].slot] === id);
  if (f === 'k' || f === 'p') ids = ids.filter(id => SLOTS[ITEMS[id].slot].g === f);
  if (f === 'leg') ids = ids.filter(id => rarOf(id) >= 4);
  ids.sort((a, b) => rarOf(b) - rarOf(a) || itemPower(b) - itemPower(a));
  o += ids.length ? `<div class="items">${ids.map(id => { const it = ITEMS[id], r = rarOf(id), up = S.up[id] || 0, eq = S.eq[it.slot] === id; return `<button class="item r${r} ${eq ? 'eq' : ''}" data-a="itemview" data-v="${id}">${up ? `<span class="upn">+${up}</span>` : ''}${S.ench[id] ? `<span class="enm">${ico('sparkle')}</span>` : ''}<span class="ii">${itemIco(it)}</span><b>${esc(it.n)}</b>${rarTag(r)}<span class="small muted">${SLOTS[it.slot].n} · Wert ${itemPower(id)}</span></button>`; }).join('')}</div>` : '<p class="muted center">Hier ist noch nichts.</p>';
  return o;
}
function itemModal(id) {
  const it = ITEMS[id]; if (!it) return; if (it.big) return bigModal(id);
  const r = rarOf(id), own = r > 0, up = S.up[id] || 0, eq = S.eq[it.slot] === id, sts = itemStats(id, r || baseR(it)), aff = own ? affixesOf(id, r) : [], lg = legOf(id, own ? r : (it.uniq ? baseR(it) : 0)), en = own && S.ench[id] && ENCHANT[S.ench[id]];
  const ucost = own && up < 10 ? upgradeCostOf(r, up) : null, rcost = own && r < 5 ? REFINE[r + 1] : null, xcost = own && r >= 2 ? rerollCostOf(r) : null;
  const grp = slotGroup(id), pl = profLevel(grp), pn = PROFS.find(p => p.id === grp).n;
  modal(`<div class="center"><div class="bigii r${r || baseR(it)}">${itemIco(it)}</div><h2>${esc(it.n)}${up ? ` <span class="upn2">+${up}</span>` : ''}</h2>
    <p class="muted" style="margin:4px 0">${rarTag(r || baseR(it))} ${SLOTS[it.slot].n}${own ? ` · Wert ${itemPower(id)}` : ''} ${lvTag(id)}</p></div>
    <div class="stc">${chips(sts) || '<span class="muted small">ohne Grundwerte</span>'}</div>
    ${aff.length ? `<div class="afl">${aff.map(a => `<div>${ico('sparkle')}<span>${esc(a.t)}</span></div>`).join('')}</div>` : ''}
    ${lg ? `<div class="legbox"><b>${ico('star', '#ffb300')} ${esc(lg.n)}</b><span>${esc(lg.d)}</span></div>` : ''}
    ${en ? `<div class="enbox"><b>${esc(en.n)}</b> ${esc(en.d)}</div>` : ''}
    ${!own ? `<p class="muted center small">Noch nicht in deiner Sammlung. Zu finden: ${esc(itemSrc(it))}.</p>` : `
    ${up < 10 ? `<div class="fact2"><div class="grow"><b>Aufwerten auf +${up + 1}</b><span class="muted small">+3 % auf die Werte</span><div>${matTxt({ staub: ucost.staub, coins: ucost.coins })}</div></div><button class="btn sm" data-m="up">Aufwerten</button></div>` : '<p class="muted small center">Voll aufgewertet (+10)!</p>'}
    ${r < 5 ? `<div class="fact2"><div class="grow"><b>Veredeln zu ${RARITY[r + 1].n}</b><span class="muted small">${r + 1 >= 4 ? 'Bekommt einen legendären Effekt und mehr Zusatzwerte' : 'Stärkere Werte und ein Zusatzwert mehr'}</span><div>${matTxt(rcost)}</div></div><button class="btn sm sun" data-m="ref">Veredeln</button></div>` : ''}
    ${r >= 2 ? `<div class="fact2"><div class="grow"><b>Umschmieden</b><span class="muted small">Neue Zusatzwerte${!it.leg && r >= 4 ? ' und ein neuer legendärer Effekt' : ''} – mit Glück bessere!</span><div>${matTxt(xcost)}</div></div><button class="btn sm ghost" data-m="rer">Umschmieden</button></div>` : ''}
    <div class="fact2"><div class="grow"><b>Verzaubern</b><span class="muted small">${pn} Stufe ${pl} · ${en ? 'ersetzt den jetzigen Zauber' : 'ein Zauber pro Teil'}</span></div><button class="btn sm ghost" data-m="ench">Zauber wählen</button></div>`}
    ${canSell(id) ? `<div class="fact2"><div class="grow"><b>Verkaufen</b><span class="muted small">Der Look bleibt dir erhalten</span></div><button class="btn sm ghost" data-m="sell">${coinTxt(sellVal(id))}</button></div>` : ''}
    <div class="acts ${own && !eq ? 'two' : ''}">${own && !eq ? (S.owned[id] ? `<button class="btn mint" data-m="eq" ${canWear(id) ? '' : 'disabled'}>${canWear(id) ? 'Anziehen' : `Ab Stufe ${itemLv(id)}`}</button>` : `<button class="btn mint" data-m="in" ${closetFree() < 1 ? 'disabled' : ''}>In den Schrank</button>`) : ''}<button class="btn ghost" data-m="x">${eq ? 'Angelegt · Schließen' : 'Schließen'}</button></div>`, {
    cls: 'wide', on: k => {
      if (k === 'eq') { if (wearItem(id)) { SFX.pop(); checkBadges(); save(); } refreshView(); return; }
      if (k === 'in') { if (moveIn(id)) SFX.pop(); refreshView(); return; }
      if (k === 'sell') { setTimeout(() => sellDialog(id), 0); return; }
      if (k === 'up' && doUpgrade(id)) { toast(`${it.n} ist jetzt +${S.up[id]}!`); setTimeout(() => itemModal(id), 0); refreshView(); return; }
      if (k === 'ref' && doRefine(id)) { SFX.win(); toast(`${it.n} ist jetzt ${RARITY[rarOf(id)].n}!`); setTimeout(() => itemModal(id), 0); refreshView(); return; }
      if (k === 'rer' && doReroll(id)) { SFX.power(); setTimeout(() => itemModal(id), 0); refreshView(); return; }
      if (k === 'ench') { setTimeout(() => enchantModal(id), 0); return; }
      if (k === 'up' || k === 'ref' || k === 'rer') return false;
    }
  });
}
function enchantModal(id) {
  const it = ITEMS[id], grp = slotGroup(id), pl = profLevel(grp);
  modal(`<h2>${esc(it.n)} verzaubern</h2><p class="muted center small">${PROFS.find(p => p.id === grp).n} Stufe ${pl}. Höhere Stufen erreichst du durchs Aufwerten, Veredeln und Herstellen. Jeder weitere gleiche Zauber kostet mehr.</p>
    ${ENCH.map(e => `<button class="opt row" data-m="${e.id}" ${e.lvl > pl ? 'disabled style="opacity:.5"' : ''}><span class="grow"><b>${esc(e.n)}</b> · ${esc(e.d)}<br><span class="small">${e.lvl > pl ? `ab Stufe ${e.lvl}` : matTxt(enchCost(e.id, id)) + (enchSame(e.id, id) ? ` · schon auf ${enchSame(e.id, id)} ${enchSame(e.id, id) === 1 ? 'Teil' : 'Teilen'}` : '')}</span></span>${S.ench[id] === e.id ? '<b class="muted">aktiv</b>' : ''}</button>`).join('')}`, {
    on: k => { if (doEnchant(id, k)) { SFX.win(); toast(`${ENCHANT[k].n} wirkt jetzt!`); setTimeout(() => itemModal(id), 0); refreshView(); return; } return false; }
  });
}
// ---------- Truhen öffnen ----------
function openStoredChest(i) {
  const c = S.chests[i]; if (!c) return;
  S.chests.splice(i, 1); const res = openChest(c.k, c.ctx); save(); refreshView(); chestModal(res);
}
function lootCards(items) {
  return `<div class="lootg">${items.filter(Boolean).map((g, i) => { const it = ITEMS[g.id]; return `<div class="loot r${g.r}" style="animation-delay:${i * .18}s"><span class="ii">${itemIco(it)}</span><b>${esc(it.n)}</b>${rarTag(g.r)}<span class="small">${g.kind === 'new' ? (g.wait ? 'Neu! Wartet beim Schrank' : 'Neu!') : g.kind === 'up' ? `${RARITY[g.from].n} → ${RARITY[g.r].n}` : `doppelt → +${g.dust} Sternenstaub`}</span></div>`; }).join('')}</div>`;
}
function chestModal(res) {
  const best = Math.max(1, ...res.items.map(g => g.r)), C = CHESTS[res.kind];
  SFX.unwrap();
  modal(`<div class="center"><canvas class="chestc" width="320" height="220"></canvas><h2 class="chestt">${esc(C.n)}</h2></div>
    <div class="chestres">${res.items.length ? lootCards(res.items) : '<p class="center muted" style="margin:4px 0 0">Diesmal war kein Teil dabei.</p>'}<p class="center" style="margin:10px 0 0">${matTxt(Object.assign({ coins: res.coins }, res.mats), 'got')}</p>${res.shard ? shardLine(res.shard, 'für dein Traumstück') : ''}${coinLine('fuchs', res.fox)}${coinLine('baer', res.bear)}</div>
    <div class="acts"><button class="btn" data-m="ok">${res.items.length ? 'Super!' : 'Weiter'}</button></div>`, {
    cls: 'chestm r' + best, open: m => {
      const cvs = m.querySelector('.chestc'), c = cvs.getContext('2d'), t0 = performance.now(); let shown = false;
      const show = () => { if (shown) return; shown = true; m.classList.add('open'); if (best >= 4) SFX.win(); else SFX.gem(); };
      m.addEventListener('click', show);
      const loop = () => { if (!m.isConnected) return; const tt = (performance.now() - t0) / 1000; drawChest(c, 320, 220, tt, C.col, RARITY[best].col, best); if (tt > 1.35) show(); requestAnimationFrame(loop); };
      loop();
    }
  });
}
function drawChest(c, w, h, tt, col, beam, best) {
  c.clearRect(0, 0, w, h);
  const open = clamp((tt - .9) / .35, 0, 1), sh = tt < .9 ? Math.sin(tt * 40) * 3 * (tt / .9) : 0, cx0 = w / 2 + sh, by = h - 30;
  if (open > 0) {
    c.save(); c.globalAlpha = open * (.6 + Math.sin(tt * 5) * .15);
    const g = c.createLinearGradient(0, by - 60, 0, 0); g.addColorStop(0, beam); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(cx0 - 40, by - 60); c.lineTo(cx0 - 90, 0); c.lineTo(cx0 + 90, 0); c.lineTo(cx0 + 40, by - 60); c.fill();
    for (let i = 0; i < (best >= 4 ? 18 : 8); i++) { const a = tt * 1.5 + i * 2.1; sparkle(c, cx0 + Math.cos(a) * (50 + i * 4), by - 80 - ((tt * 60 + i * 23) % 140), 2 + (i % 3), i % 2 ? '#fff' : beam); }
    c.restore();
  }
  c.fillStyle = 'rgba(60,30,60,.18)'; ell(c, cx0, by + 4, 80, 10);
  c.fillStyle = shade(col, -.15); rrect(c, cx0 - 70, by - 60, 140, 60, 10); c.fill();
  c.fillStyle = col; rrect(c, cx0 - 66, by - 56, 132, 52, 8); c.fill();
  c.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 1; i < 4; i++) c.fillRect(cx0 - 66, by - 56 + i * 13, 132, 2);
  c.fillStyle = '#ffd23f'; c.fillRect(cx0 - 70, by - 36, 140, 7); c.fillRect(cx0 - 8, by - 60, 16, 60);
  if (open > 0) { c.fillStyle = '#3b1f2a'; ell(c, cx0, by - 60, 66, 9 * open); c.fillStyle = rgba(beam, .7 * open); ell(c, cx0, by - 61, 50, 6 * open); }
  c.save(); c.translate(cx0 - 70, by - 60 - open * 26); c.rotate(-open * .35); c.scale(1, 1 - open * .45);
  c.fillStyle = shade(col, -.1); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(0, -40, 70, -42); c.quadraticCurveTo(140, -40, 140, 0); c.closePath(); c.fill();
  c.fillStyle = '#ffd23f'; c.fillRect(62, -42, 16, 42); c.fillStyle = 'rgba(255,255,255,.25)'; ell(c, 40, -26, 22, 6, -.3);
  c.restore();
  c.fillStyle = '#e09a00'; rrect(c, cx0 - 10, by - 44, 20, 18, 5); c.fill(); c.fillStyle = '#7a4a00'; circ(c, cx0, by - 36, 3);
}
// ---------- Werkstatt ----------
function viewWorkshop() {
  let o = `<p class="muted" style="margin:0 2px 10px">Drei Berufe: Als <b>Sammlerin</b> findest du mehr Materialien, als <b>Schneiderin</b> und <b>Sattlerin</b> stellst du besondere Sachen her und verzauberst sie. Jeder Beruf wird durchs Tun besser.</p>`;
  o += PROFS.map(p => { const l = profLevel(p.id), xp = S.prof[p.id] || 0, a = PROF_XP[l], b = PROF_XP[Math.min(10, l + 1)]; return `<div class="rc"><span class="ic">${ico(p.ico)}</span><div class="grow"><b>${esc(p.n)} · Stufe ${l}</b><p>${esc(p.d(l))}</p><div class="bar" style="margin-top:4px"><i style="width:${l >= 10 ? 100 : (xp - a) / (b - a) * 100}%;background:#ff9f43"></i></div></div></div>`; }).join('');
  if (S.buffs.length) o += `<div class="card" style="margin-bottom:10px"><b>Wirkt gerade</b>${S.buffs.map(b => `<div class="row small" style="margin-top:4px"><span class="ic sm">${ico('treats')}</span><span class="grow">${esc(b.name)}</span><span class="muted">noch ${b.n} Rennen</span></div>`).join('')}</div>`;
  [['sammel', 'Leckereien & Truhen'], ['schneid', 'Schneiderei'], ['sattl', 'Sattlerei']].forEach(([pid, title]) => {
    o += `<h3 class="sub">${title}</h3>` + RECIPES.filter(rc => rc.prof === pid).map(rc => {
      const lock = profLevel(pid) < rc.lvl, it = rc.kind === 'item' ? ITEMS[rc.v] : null, cost = Object.assign({}, rc.cost, rc.coins ? { coins: rc.coins } : {}), has = hasMats(cost);
      const nm = it ? it.n : rc.n, ds = it ? `${RARITY[it.r0].n} · ${SLOTS[it.slot].n}${it.leg ? ' · ' + LEGFX[it.leg].n : ''}` : rc.d;
      return `<div class="rc ${lock ? 'lockr' : ''}"><span class="ic ${it ? 'r' + it.r0 : ''}">${it ? itemIco(it) : ico(rc.kind === 'chest' ? 'chest' : 'treats')}</span><div class="grow"><b>${esc(nm)}</b><p>${esc(ds)}${it && haveR(it.id) ? ' · schon in deiner Sammlung' : ''}</p><div>${lock ? `<span class="muted small">ab Stufe ${rc.lvl}</span>` : matTxt(cost)}</div></div><button class="btn sm" data-a="craft" data-v="${rc.id}" ${lock || !has ? 'disabled' : ''}>Herstellen</button></div>`;
    }).join('');
  });
  return o;
}
// ---------- Saison ----------
function viewSeason() {
  ensureSeason();
  const tier = seasonTier(), xp = S.season.xp, inT = tier >= SEASON_TIERS ? SEASON_XP : xp - tier * SEASON_XP, d = new Date(), last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(), left = last - d.getDate();
  const sid = seasonItem(), si = ITEMS[sid];
  let o = `<div class="card seasonh"><div class="row"><span class="ic big" style="width:64px;height:64px">${ico('season')}</span><div class="grow"><b class="f" style="font-size:22px">Saison ${MONTHS[d.getMonth()]}</b><br><span class="muted small">Noch ${left + 1} Tag${left ? 'e' : ''} · Stufe ${tier} von ${SEASON_TIERS}</span></div></div>
    <div class="bar" style="height:14px;margin-top:8px"><i style="width:${inT / SEASON_XP * 100}%;background:linear-gradient(90deg,#ff5fa2,#ffc53d)"></i></div>
    <p class="muted small" style="margin:6px 0 0">${tier >= SEASON_TIERS ? 'Alle Stufen geschafft – du bist ' + (meSex() === 'm' ? 'ein Saison-Held!' : 'eine Saison-Heldin!') : `${fmt(SEASON_XP - inT)} Saisonpunkte bis Stufe ${tier + 1}. Punkte gibt es für jedes Rennen, Bosse, den Turm, Abenteuer und Missionen.`}</p></div>
    <div class="card row" style="margin-top:10px"><span class="ii sm r4">${itemIco(si)}</span><div class="grow"><b>${esc(si.n)}</b><br><span class="small muted">Legendär · nur in dieser Saison auf Stufe 40</span></div><button class="btn ghost sm" data-a="itemview" data-v="${sid}">Ansehen</button></div>
    <div class="strack">`;
  for (let t = 1; t <= SEASON_TIERS; t++) {
    const rw = seasonReward(t), got = S.season.claimed.includes(t), can = t <= tier && !got;
    const ic = rw.k === 'coins' ? ico('coin') : rw.k === 'gems' ? ico('gem') : rw.k === 'chest' ? ico('chest', CHESTS[rw.v].col) : rw.k === 'item' ? itemIco(si) : ico(Object.keys(rw.v)[0]);
    o += `<button class="stier ${got ? 'got' : can ? 'can' : ''} ${t % 10 === 0 ? 'big' : ''}" data-a="sclaim" data-v="${t}" ${can ? '' : 'disabled'}><span class="tn">${t}</span><span class="ii">${ic}</span><span class="small">${esc(rw.n)}</span>${got ? `<span class="ok">${ico('star', '#22a596')}</span>` : ''}</button>`;
  }
  return o + `</div><p class="foot">Am Monatsende beginnt eine neue Saison mit einem neuen legendären Preis.</p>`;
}
// ---------- Rangliste ----------
let boardData = null, boardT = 0;
async function refreshBoard() { if (!NET.token) return; try { boardData = await api('GET', '/api/board'); boardT = now(); } catch (e) { } }
function npcBoard() {
  const d = new Date(), day = Math.max(0, d.getDate() - ((S.season && S.season.d0) || 1) + 1), out = [];
  WORLDS.slice(0, 10).forEach((w, i) => { const hsh = hash(i * 31 + d.getMonth() * 7); out.push({ name: w.rivals[0], npc: w.land, season: Math.round(day * (160 + hsh * 260)), tower: Math.round(4 + hsh * 38 + day * .6), gs: Math.round(120 + hsh * 520 + day * 4), bosses: Math.round(hsh * 14) }); });
  return out;
}
const boardChips = () => [['season', 'Saison'], ['zeit', 'Bestzeiten'], ['tower', 'Sternenturm'], ['gs', 'Ausrüstung'], ['bosses', 'Bosspferde']].map(([k, n]) => `<button class="chip ${SUB.board === k ? 'on' : ''}" data-a="boardsub" data-v="${k}">${n}</button>`).join('');
function viewBoard() {
  if (SUB.board === 'zeit') return `<div class="chips">${boardChips()}</div>${bestAllHtml()}`;
  const sub = SUB.board, key = { season: 'season', tower: 'tower', gs: 'gs', bosses: 'bosses' }[sub];
  const meRow = { name: S.player.name, me: 1, season: S.season.xp, tower: S.tower.best, gs: gearScore(), bosses: rpgBadgeValue('bossKinds'), avatar: S.player.avatar };
  const players = ((boardData && boardData.players) || []).filter(p => p.id !== NET.id).map(p => ({ name: p.name, season: p.season, tower: p.tower, gs: p.gs, bosses: p.bosses, avatar: p.avatar, friend: !!friendBy(p.id), f: friendBy(p.id) }));
  const rows = [meRow, ...players, ...npcBoard()].sort((a, b) => (b[key] || 0) - (a[key] || 0));
  const unit = { season: 'Punkte', tower: 'Etage', gs: 'Wert', bosses: 'Bosse' }[sub];
  let o = `<div class="chips">${boardChips()}</div>`;
  o += `<div class="board">${rows.slice(0, 14).map((r, i) => `<div class="brow ${r.me ? 'me' : r.friend ? 'fr' : ''}"><span class="rk ${i < 3 ? 'top' + i : ''}">${i + 1}</span><span class="grow"><b>${esc(r.name)}</b>${r.npc ? `<span class="muted small"> · ${esc(r.npc)} (Computer)</span>` : r.me ? '<span class="muted small"> · du</span>' : r.friend ? `<span class="muted small"> · ${pf(r.f, 'Freundin', 'Freund', 'befreundet')}</span>` : ''}</span><b class="f">${fmt(r[key] || 0)}</b><span class="muted small">${unit}</span></div>`).join('')}</div>`;
  o += `<p class="foot">Hier stehen alle von eurem Server und ein paar Reiterinnen aus aller Welt (Computer). Die Saison-Wertung beginnt jeden Monat neu.</p>`;
  return o;
}
// ---------- Vor dem Start ----------
function preSpecial(X) {
  decayAll(); if (CFG.sleeping) { sleepScreen(); return; }
  const hs = horseState(), md = moodOf(hs), gs = gearScore(), h = X.kind === 'tower' ? 0 : (S.hero.sel || 0), rec = X.kind === 'tower' ? Math.round(X.f * 9) : heroRec(h) + (X.b ? X.b.wi * 8 : 0);
  if (hs.foal) { toast('Ein Fohlen kann noch nicht mitreiten – wähle im Stall ein anderes Pferd.'); return goHub('stall'); }
  if (X.kind === 'raid' && !(NET.raidLeft > 0)) { toast('Für heute sind alle Versuche verbraucht. Morgen geht es weiter!'); return; }
  let info = '';
  if (X.kind === 'boss') { const b = X.b, bs = bossState(b), it = ITEMS[b.drop[1]]; info = `<div class="bubble">${esc(b.n)}: ${esc(b.say)}</div><div class="chipset">${b.ab.map(a => `<span class="modc">${esc({ stomp: 'Wirft Hindernisse', dash: 'Sprintet', shield: 'Schutzschild', fog: 'Nebel', dust: 'Staubwolke', herd: 'Schickt Tiere' }[a])}</span>`).join('')}</div><p class="small" style="margin:6px 0">Beute: Bosstruhe – mit Glück <b>${esc(it.n)}</b> (${esc(LEGFX[it.leg].n)}) · Vertrauen ${bs.tr}/10</p>`; }
  if (X.kind === 'tower') info = `<div class="chipset">${X.mods.map(m => `<span class="modc ${TOWER_MOD[m].bad ? '' : 'good'}"><b>${esc(TOWER_MOD[m].n)}</b> ${esc(TOWER_MOD[m].d)}</span>`).join('')}</div>`;
  if (X.kind === 'raid') info = `<p class="center small">${esc(X.rd.d)}</p><p class="center small muted">Sammle Funkensterne und weiche den Angriffen aus – jeder Treffer zählt fürs ganze Team.</p>`;
  modal(`<div class="center"><canvas class="pboss" width="360" height="220"></canvas><h2>${esc(X.kind === 'tower' ? `Sternenturm · Etage ${X.f}` : X.name)}</h2><p class="muted" style="margin:2px 0 0">${X.kind === 'boss' ? esc(X.b.t) : X.kind === 'raid' ? `Gemeinsames Abenteuer · Stufe ${X.rs.tier + 1}` : X.guard ? 'Turmwächterin' : 'Wettlauf'}${h ? ' · ' + HERO_N[h] : ''}</p></div>${info}
    <div class="card" style="padding:10px 12px"><div class="row"><div class="grow"><b class="f" style="font-size:19px">${esc(hs.name)}</b> <span class="muted small">Stufe ${hs.lvl}${hs.asc ? ' ' + '★'.repeat(hs.asc) : ''}</span></div><span class="sc" style="background:${md.col}">${esc(md.n)}</span></div>
    <p class="small" style="margin:6px 0 0">Ausrüstungswert <b>${fmt(gs)}</b>${rec ? ` · empfohlen ${fmt(rec)}` : ''}${rec && gs < rec ? ' – das wird schwer!' : ''}</p></div>${X.kind === 'raid' ? '' : raceDayTxt()}
    <div class="acts">${hs.saddled ? `<button class="btn" data-m="go">Los geht's!</button>` : `<button class="btn sun" data-m="saddle">Aufsatteln</button><button class="btn" data-m="go" disabled id="b-go2">Los geht's!</button>`}<button class="btn ghost sm" data-m="x">Zurück</button></div>`, {
    cls: 'wide', open: m => { const c = m.querySelector('.pboss').getContext('2d'); drawHorse(c, { x: 180, y: 210, s: 1.45, mode: 'stand', h: X.h || HORSE.hafi, t: 1, glow: X.h && X.h.glow, face: X.kind === 'tower' && !X.guard ? 'happy' : 'determined', noShadow: 0 }); },
    on: (k, b, mm) => {
      if (k === 'saddle') { hs.saddled = true; save(); SFX.buy(); b.remove(); mm.querySelector('#b-go2').disabled = false; return false; }
      if (k === 'go') { if (G.mode === 'race' && !R.done) R.done = true; startRace(-1, null, X); }
    }
  });
}
// ---------- Zeichnen ----------
DRAW.adv = () => {
  const tc = $('cv-tower'); if (tc) { const { c, w, h } = fitCanvas(tc); drawTowerArt(c, w, h, G.t); }
  const rc = $('cv-raid'); if (rc && NET.raid) { const { c, w, h } = fitCanvas(rc), rd = RAID[NET.raid.boss]; c.clearRect(0, 0, w, h); const wi = WORLDS.findIndex(x => x.id === rd.w); { const key = 'raid' + wi + (w | 0); if (!STILL[key]) STILL[key] = still2(WORLDS[wi], 1, w, h, 2, { z: .8, g: .88, cx: 420, rail: false }); c.drawImage(STILL[key], 0, 0, w, h); } drawHorse(c, { x: w / 2 + 10, y: h - 14, s: Math.min(1.5, h / 150), mode: 'run', ph: G.t * 8, h: HORSE[rd.hid], t: G.t, glow: rd.h.glow, face: 'determined' }); }
};
AFTER.adv = () => {
  document.querySelectorAll('canvas[data-bossc]').forEach(cvs => {
    const b = BOSS[cvs.dataset.bossc], { c, w, h } = fitCanvas(cvs), un = bossUnlocked(b); c.clearRect(0, 0, w, h);
    const g = c.createRadialGradient(w / 2, h * .6, 4, w / 2, h * .6, w * .6); g.addColorStop(0, un ? rgba(b.h.glow, .45) : 'rgba(80,60,90,.2)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const H = un ? HORSE[b.hid] : Object.assign({}, HORSE[b.hid], { coat: '#4a3a5a', mane: '#3a2a4a', pat: 'plain', wings: b.h.wings ? '#4a3a5a' : null, glow: null });
    drawHorse(c, { x: w / 2 - 4, y: h * .94, s: Math.min(w * .7 / 130, h * .8 / 120), mode: 'stand', h: H, t: 1, glow: un ? b.h.glow : null, face: un ? 'happy' : 'sleepy', alpha: un ? 1 : .55 });
  });
  if (SUB.adv === 'raid' && NET.token && now() - raidT > 15000) { raidT = now(); refreshRaid().then(() => { if (TAB === 'adv' && SUB.adv === 'raid' && G.mode === 'hub' && !document.querySelector('.modal')) rerender(); }); }
  if (SUB.adv === 'rang' && NET.token && now() - boardT > 30000) { boardT = now(); refreshBoard().then(() => { if (TAB === 'adv' && SUB.adv === 'rang' && G.mode === 'hub' && !document.querySelector('.modal')) rerender(); }); }
};
function drawTowerArt(c, w, h, t) {
  const g = vgrad(c, 0, h, '#1b1440', '#5a3a8a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) { const a = .3 + .7 * Math.abs(Math.sin(t * 1.3 + i)); c.fillStyle = `rgba(255,255,240,${a})`; circ(c, hash(i) * w, hash(i + 50) * h * .8, hash(i + 9) * 1.4 + .3); }
  c.fillStyle = 'rgba(255,255,255,.12)'; cloud(c, ((t * 8) % (w + 120)) - 80, h * .7, .9); cloud(c, ((t * 5 + w / 2) % (w + 120)) - 80, h * .45, .6);
  const tx = w / 2, base = h - 8, tw = Math.min(90, w * .25), floors = 9, fh = (h - 40) / floors;
  for (let i = 0; i < floors; i++) {
    const y = base - (i + 1) * fh, ww = tw * (1 - i * .045), lit = i < Math.min(floors, (S.tower.best % 9) + 1) || S.tower.best >= 9 && i < floors;
    c.fillStyle = i % 2 ? '#c9b8ff' : '#b4a2f0'; rrect(c, tx - ww / 2, y, ww, fh + 1, 4); c.fill();
    c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(tx + ww * .15, y, ww * .35, fh);
    c.fillStyle = lit ? `rgba(255,230,140,${.7 + Math.sin(t * 3 + i) * .2})` : '#5a4a8a'; rrect(c, tx - 6, y + fh * .25, 12, fh * .5, 5); c.fill();
  }
  c.fillStyle = '#ffd23f'; c.save(); c.translate(tx, base - floors * fh - 16); c.rotate(Math.sin(t) * .1); starPath(c, 0, 0, 16); c.restore();
  sparkles(c, tx, base - floors * fh - 16, 30, 20, 6, t, '#fff3b0', 2);
}
// ---------- Aktionen ----------
Object.assign(ACT_EXTRA, {
  advsub: v => { SUB.adv = v; if (v === 'raid') raidT = 0; if (v === 'rang') boardT = 0; rerender(false); },
  hero: v => { const n = clamp((S.hero.sel || 0) + (+v), 0, S.hero.max); if (n === S.hero.sel) return; S.hero.sel = n; SFX.pop(); save(); rerender(); toast(n ? `${HERO_N[n]}: schwerer, aber mehr Belohnung!` : 'Normale Schwierigkeit'); },
  bossgo: v => preSpecial(bossSpec(BOSS[v])),
  tame: v => { const b = BOSS[v], id = tameBoss(b); if (id) { SFX.win(); modal(`<div class="center"><canvas class="hc" width="300" height="200" style="width:240px;height:160px"></canvas><h2>${esc(b.n)} wohnt jetzt bei dir!</h2><p>${esc(LEGFX[b.leg].n)}: ${esc(LEGFX[b.leg].d(1))}</p></div><div class="acts two"><button class="btn ghost" data-m="ok">Wie schön!</button><button class="btn" data-m="ride">Gleich reiten</button></div>`, { open: m => drawHorse(m.querySelector('.hc').getContext('2d'), { x: 150, y: 190, s: 1.3, mode: 'stand', h: S.horses[id].def, t: 1, face: 'joy' }), on: k => { if (k === 'ride') { S.active = id; save(); setTab('stall'); } } }); rerender(); } },
  towergo: v => preSpecial(towerSpec(+v)),
  raidgo: () => { if (NET.raid) preSpecial(raidSpec(NET.raid)); },
  raidclaim: () => {
    const rs = NET.raid; if (!raidOpen(rs)) return; const first = raidFirst(rs);
    S.raidC[raidKey(rs)] = 1; S.st.raidKills = (S.st.raidKills || 0) + 1;
    grantSticker('x_' + rs.boss);
    if (!first) { const r2 = openChest('gold', { luck: .2 }); checkBadges(); save(); rerender(); return chestModal(r2); }
    const res = openChest('raid', { uniq: RAID[rs.boss].items, uniqP: Math.min(.3, .15 + rs.tier * .02), myth: rs.tier >= 2, luck: Math.min(.6, .2 + rs.tier * .05) });
    addShard(DREAM_SRC.raid);
    if (rs.tier >= 2 && Math.random() < .3) res.mats.phoenix = (res.mats.phoenix || 0) + addMat('phoenix', 1);
    res.kind = 'raid'; res.shard = DREAM_SRC.raid; res.bear = coinRaid(); checkBadges(); save(); rerender(); chestModal(res);
  },
  chestopen: v => openStoredChest(+v),
  forgef: v => { SUB.forge = v; rerender(); },
  itemview: v => itemModal(v),
  matinfo: v => { const m = MAT[v]; modal(`<div class="center"><span class="ic big">${ico(v)}</span><h2>${esc(m.n)}</h2><p>${esc(m.d)}</p><p class="muted">Du hast ${fmt(S.mat[v] || 0)}.</p></div><div class="acts"><button class="btn" data-m="ok">Okay</button></div>`); },
  craft: v => { const res = craft(v); if (!res) return; SFX.win(); if (res.item) { modal(`<h2>Hergestellt!</h2>${lootCards([res.item])}<div class="acts"><button class="btn" data-m="ok">Toll!</button></div>`); } else toast(`${res.rc.n} ist fertig!`); rerender(); },
  sclaim: v => { const res = claimSeason(+v); if (!res) return; SFX.win(); if (res.item) modal(`<h2>Saison-Preis!</h2>${lootCards([res.item])}<div class="acts"><button class="btn" data-m="ok">Wow!</button></div>`); else toast(`Saisonstufe ${v}: ${res.rw.n}${res.rw.k === 'chest' ? ' – in der Schatzkammer' : ''}!`); rerender(); },
  boardsub: v => { SUB.board = v; rerender(); }
});

// ---------- Willkommen in Version 2.0 ----------
function v2Welcome() {
  S.seen.v2 = 1; storeChest('gold', { luck: .2 }); addMat('staub', 50); addMat('perle', 3); save();
  const f = NET.friend ? NET.friend.name : frT('deiner Freundin', 'deinen Freunden');
  modal(`<div class="center"><span class="ic big">${ico('castle', '#e8457a')}</span><h2>Das große Abenteuer beginnt!</h2><p class="muted" style="margin:4px 0 8px">Neu in Version 2.0</p></div>
    <div class="afl">${[
      ['crown', `Neuer Tab „Abenteuer“: 24 Bosspferde, der endlose Sternenturm und jede Woche ein gemeinsames Abenteuer mit ${esc(f)}.`],
      ['star', 'Beute in fünf Seltenheiten – bis Legendär und Mythisch, mit Flügeln, Einhorn-Horn, Feuermähne und leuchtenden Hufen.'],
      ['anvil', 'Schmiede und Werkstatt: Sachen aufwerten, veredeln, verzaubern und selbst herstellen.'],
      ['talent', 'Jedes Pferd sammelt Erfahrung, lernt Talente und kann zum Sternenpferd werden.'],
      ['season', 'Jeden Monat eine neue Saison mit 40 Belohnungen und einer Rangliste.']
    ].map(([i, t]) => `<div>${ico(i)}<span>${esc(t)}</span></div>`).join('')}</div>
    <div class="warn ok" style="margin-top:10px">Willkommensgeschenk: eine Goldtruhe, 50 Sternenstaub und 3 Glitzerperlen!</div>
    <div class="acts two"><button class="btn ghost" data-m="x">Später</button><button class="btn sun" data-m="open">${ico('chest')} Truhe öffnen</button></div>`, {
    on: k => { if (k === 'open') { SUB.adv = 'schatz'; setTab('adv'); setTimeout(() => openStoredChest(S.chests.length - 1), 50); } }
  });
}
