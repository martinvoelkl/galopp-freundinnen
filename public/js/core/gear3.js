'use strict';
// ===================== 3.1: Schrank, Verkaufen, große Sets, Tagesangebot =====================
// ---------- Spielstand erweitern und einmalig umrechnen ----------
function gear3Normalize(o) {
  if (!o.player) return o;
  const old = !o.g3; o.g3 = 1;
  o.looks = o.looks || {}; o.look = o.look || {}; o.truhe = o.truhe || {}; o.wait = Array.isArray(o.wait) ? o.wait : []; o.closet = o.closet || 0;
  o.grand = o.grand || {}; o.mei = o.mei || {}; o.shopd = o.shopd || { d: '', ids: [] }; o.bestAlt = o.bestAlt || {};
  o.sm = Object.assign({ wk: '', w: {}, k: {}, fs: [], all: 0 }, o.sm || {}); o.sm.n = Object.assign({ falke: 0, luchs: 0, baer: 0, fuchs: 0 }, o.sm.n || {});
  o.seen = o.seen || { stories: {}, events: {} };
  if (old) {
    // Was schon da ist, bleibt tragbar. Angezogenes und die vier besten Teile kommen in den Schrank (zwei Plätze bleiben frei), der Rest in die Erinnerungstruhe.
    const worn = new Set(Object.values(o.eq)), rank = id => o.owned[id] * 12 + itemLv(id) + (o.up[id] || 0) * 2, spare = Object.keys(o.owned).filter(id => ITEMS[id] && !fixedItem(id) && !worn.has(id)).sort((a, b) => rank(b) - rank(a));
    for (const id in o.owned) o.grand[id] = 1;
    spare.slice(CLOSET.base + o.closet * CLOSET.step - 2).forEach(id => { o.truhe[id] = o.owned[id]; delete o.owned[id]; });
    // Die Pferde laufen auf der neuen Skala anders, alte Bestzeiten kommen in die Ehrentafel
    if (Object.keys(o.best || {}).length) { o.bestAlt = o.best; o.best = {}; }
    if (o.tower) o.tower.hi = Math.floor((o.tower.best || 0) * .6);
    if (o.dream) o.dream.n *= DREAM_MUL;
    delete o.pace; o.row = 0; // die Gegnerinnen lernen das Tempo neu
    for (const h of Object.values(o.horses)) if (h.foal && h.love == null) h.love = 12;
    if ((o.st.races || 0) > 0) o.seen.v31 = 'pending';
  }
  tripNormalize(o, old);
  for (const m of [o.owned, o.truhe]) for (const id in m) if (ITEMS[id]) o.looks[id] = Math.max(o.looks[id] || 0, m[id]);
  o.wait = o.wait.filter(x => x && ITEMS[x.id]); o.wait.forEach(x => { o.looks[x.id] = Math.max(o.looks[x.id] || 0, x.r); });
  for (const k in o.look) if (!ITEMS[o.look[k]] || !o.looks[o.look[k]]) delete o.look[k];
  return o;
}

// ---------- Schrank ----------
// Grundausstattung, Geschenke und die großen Sets brauchen keinen Platz und lassen sich nicht verkaufen
function fixedItem(id) { const it = ITEMS[id]; return !it || START_IDS.has(id) || id === 'dC' || it.price === -1 || it.src === 'bond' || it.src === 'wurst' || !!it.big; }
const closetCap = () => CLOSET.base + S.closet * CLOSET.step;
const isWorn = id => !!ITEMS[id] && S.eq[ITEMS[id].slot] === id;
function closetIds() { return Object.keys(S.owned).filter(id => ITEMS[id] && !fixedItem(id) && !isWorn(id)); }
const closetFree = () => closetCap() - closetIds().length;
const waitOf = id => S.wait.find(x => x.id === id);
const haveR = id => S.owned[id] || S.truhe[id] || (waitOf(id) || {}).r || 0;
function seeLook(id, r) { S.looks[id] = Math.max(S.looks[id] || 0, r || 1); }
// legt ein neues Teil ab: in den Schrank, sonst auf die Warteliste. Gibt true zurück, wenn es im Schrank liegt.
function placeItem(id, r) {
  seeLook(id, r);
  if (fixedItem(id) || closetFree() > 0) { S.owned[id] = r; return true; }
  S.wait.push({ id, r }); while (S.wait.length > WAIT_MAX) { const x = S.wait.shift(), v = sellPrice(x.id, x.r); S.coins += v; toast(`Kein Platz mehr: ${ITEMS[x.id].n} für ${fmt(v)} Münzen verkauft.`); }
  return false;
}
function raiseItem(id, r) { seeLook(id, r); if (S.owned[id]) S.owned[id] = Math.max(S.owned[id], r); else if (S.truhe[id]) S.truhe[id] = Math.max(S.truhe[id], r); else { const w = waitOf(id); if (w) w.r = Math.max(w.r, r); } }
function moveIn(id) {
  if (S.owned[id]) return true; if (closetFree() < 1) { toast('Dein Schrank ist voll. Verkaufe etwas oder baue ihn aus.'); return false; }
  const r = S.truhe[id] || (waitOf(id) || {}).r; if (!r) return false;
  S.owned[id] = r; delete S.truhe[id]; S.wait = S.wait.filter(x => x.id !== id); save(); return true;
}
const sellVal = id => Math.round(sellPrice(id, haveR(id)) * (1 + (S.up[id] || 0) * .06) / 10) * 10;
function canSell(id) { return !!haveR(id) && !fixedItem(id) && !isWorn(id); }
function sellItem(id) {
  if (!canSell(id)) return 0; const v = sellVal(id);
  delete S.owned[id]; delete S.truhe[id]; S.wait = S.wait.filter(x => x.id !== id); delete S.up[id]; delete S.ench[id]; delete S.aff[id]; delete S.grand[id];
  S.coins += v; S.st.sold = (S.st.sold || 0) + 1; SFX.buy(); save(); return v;
}
function closetUp() { const c = CLOSET.cost[S.closet]; if (S.closet >= CLOSET.max || !pay(c)) return false; S.closet++; SFX.win(); save(); return true; }

// ---------- Pferdestufe ----------
const horseLvl = hs => hs.foal ? 0 : hs.asc ? HORSE_MAX_LVL : hs.lvl || 1;
const canWear = (id, hs) => itemLv(id) <= horseLvl(hs || horseState()) || !!S.grand[id];
const bestLvl = () => Math.max(1, ...Object.values(S.horses).map(horseLvl));
// Ausrüstung, die für dieses Pferd zählt. Zu große Teile bleiben angezogen, ruhen aber.
function eqOn(eq, hs) { const o = {}; for (const k in eq) if (ITEMS[eq[k]] && canWear(eq[k], hs)) o[k] = eq[k]; return o; }
// Große Rüstungen und Geschenke belegen keinen Platz. Das Teil, das sie ablösen, braucht aber einen.
const needsRoom = id => fixedItem(id) && !fixedItem(S.eq[ITEMS[id].slot]) && !isWorn(id) && closetFree() < 1;
function wearItem(id) {
  const it = ITEMS[id]; if (!it || !S.owned[id]) return false;
  if (!canWear(id)) { toast(`${it.n} passt erst ab Pferdestufe ${itemLv(id)}. ${horseState().name} hat Stufe ${horseLvl(horseState())}.`); return false; }
  if (needsRoom(id)) { roomDialog(id); return false; }
  S.eq[it.slot] = id; return true;
}

// ---------- Aussehen ----------
// Jedes Teil, das man einmal hatte, bleibt als Look: Es verändert nur, wie Pferd und Reiterin aussehen
function lookEq() { const o = {}; for (const k in S.eq) o[k] = S.look[k] && S.looks[S.look[k]] ? S.look[k] : S.eq[k]; return o; }
const lookR = id => (S && S.looks && S.looks[id]) || (S && S.owned[id]) || 1;
function setLook(slot, id) { if (!id || id === S.eq[slot]) delete S.look[slot]; else if (S.looks[id]) S.look[slot] = id; save(); }

// ---------- Große Sets ----------
function bigWorn(eq) { const o = {}; for (const k in eq) { const it = ITEMS[eq[k]]; if (it && it.big) o[it.big] = (o[it.big] || 0) + 1; } return o; }
function bigBonus(eq) { // Werte und Effekte der getragenen großen Sets
  const w = bigWorn(eq), out = { st: {}, legs: {} };
  for (const id in w) { const B = BIG[id]; BIG_BONUS.forEach(b => { if (w[id] < b.n) return; [B.k, B.k2].filter(Boolean).forEach(k => { out.st[k] = (out.st[k] || 0) + b.main / (B.k2 ? 1.4 : 1); }); STATS.forEach(k => { out.st[k] = (out.st[k] || 0) + b.all; }); if (b.leg != null) out.legs[B.leg[b.leg]] = b.n === 12 ? 1.6 : 1; }); }
  return out;
}
const bigOwned = id => BIG[id].items.filter(i => S.owned[i]).length;
function coinWeek() { const m = S.sm, w = weekKey(); if (m.wk !== w) { m.wk = w; m.w = {}; m.k = {}; m.fs = []; } return m; }
const coinLeft = id => COIN_WEEK - (coinWeek().w[id] || 0);
// n Münzen gutschreiben, höchstens fünf pro Woche und Set. key: dieselbe Quelle zählt nur einmal pro Woche
function addCoin(id, n, key) {
  const m = coinWeek(); if (key && m.k[key]) return 0; n = Math.min(n, coinLeft(id)); if (n <= 0) return 0;
  if (key) m.k[key] = 1; m.w[id] = (m.w[id] || 0) + n; m.n[id] += n; m.all += n; return n;
}
function buyBig(id) {
  const it = ITEMS[id]; if (!it || !it.big || S.owned[id] || S.sm.n[it.big] < it.cost) return false;
  S.sm.n[it.big] -= it.cost; S.owned[id] = 4; seeLook(id, 4); const n = bigOwned(it.big), B = BIG[it.big];
  chron('big' + id, `${B.n}: ${it.n}`, 'shield'); if (n === 12) chron('bigset' + it.big, `${B.n} komplett!`, 'crown');
  checkBadges(); save(); return true;
}
const meisterCost = id => MASTER.cost[S.mei[id] || 0];
function meister(id) { const it = ITEMS[id], l = S.mei[id] || 0; if (!it || !it.big || !S.owned[id] || l >= MASTER.max || S.sm.n[it.big] < MASTER.cost[l]) return false; S.sm.n[it.big] -= MASTER.cost[l]; S.mei[id] = l + 1; if (l + 1 === MASTER.max) { S.owned[id] = 5; seeLook(id, 5); } save(); return true; }

// ---------- Münzquellen ----------
// Falke: fünf Strecken der Woche in den offenen Städten
function falkeRaces() {
  if (!cityOpen()) return []; const m = coinWeek(), open = []; for (let L = CL0; L < HL0; L++) if (S.lv[L] || (lvOpen(L) && !isProfi(L))) open.push(L); // nur Strecken, die man schon geschafft hat
  if (m.fs.length < COIN_WEEK && m.fs.length < open.length) { const r = rng(seedOf(m.wk + 'falke' + (NET.id || S.player.name) + m.fs.length)), pool = open.filter(L => !m.fs.includes(L)); while (m.fs.length < COIN_WEEK && pool.length) m.fs.push(pool.splice(Math.floor(r() * pool.length), 1)[0]); m.fs.sort((a, b) => a - b); }
  return m.fs;
}
const falkeOpen = L => falkeRaces().includes(L) && !coinWeek().k['f' + L];
function coinRace(L, stars) { return stars === 3 && falkeOpen(L) ? addCoin('falke', COIN_SRC.falke.star, 'f' + L) : 0; }
// Luchs: jede Etage einmal pro Woche, aber nicht zu weit unter der höchsten seit 3.1
const luchsMin = () => Math.max(1, (S.tower.hi || 0) - 4);
function luchsNext() { const m = coinWeek(); let f = luchsMin(); while (m.k['t' + f]) f++; return f; }
function coinFloor(f) { const n = f >= luchsMin() ? addCoin('luchs', COIN_SRC.luchs.floor, 't' + f) : 0; S.tower.hi = Math.max(S.tower.hi || 0, f); return n; }
// Bär: drei verschiedene Bosspferde und ein gemeinsames Abenteuer
function coinBoss(b) { const m = coinWeek(); if (Object.keys(m.k).filter(k => k[0] === 'b').length >= COIN_SRC.baer.bossMax) return 0; return addCoin('baer', COIN_SRC.baer.boss, 'b' + b.id); }
const coinRaid = () => addCoin('baer', COIN_SRC.baer.raid, 'raid');
const coinFox = (k) => addCoin('fuchs', COIN_SRC.fuchs[k], 'x' + k);

// ---------- Tagesangebot ----------
function dayShop() {
  const d = dayKey(); if (S.shopd.d === d) return S.shopd.ids;
  const r = rng(seedOf(d + 'laden' + (NET.id || S.player.name))), lv = bestLvl(), ids = [];
  // je Gruppe ein günstiges, ein mittleres und ein teures Teil, möglichst für verschiedene Plätze
  for (const g of ['k', 'p']) {
    const all = ITEM_LIST.filter(i => i.price > 0 && !i.ev && SLOTS[i.slot].g === g && !haveR(i.id) && itemLv(i.id) <= lv + DAY_SHOP.ahead).sort((x, y) => x.price - y.price), slots = new Set(), N = DAY_SHOP[g];
    for (let n = 0; n < N; n++) {
      const part = all.slice(Math.floor(all.length * n / N), Math.ceil(all.length * (n + 1) / N)).filter(i => !ids.includes(i.id)), pool = part.filter(i => !slots.has(i.slot)), i = (pool.length ? pool : part)[Math.floor(r() * (pool.length || part.length))];
      if (i) { slots.add(i.slot); ids.push(i.id); }
    }
  }
  S.shopd = { d, ids }; return ids;
}
// Kaufen: anziehen, wenn es passt, sonst in den Schrank. Braucht einen Platz.
function buyItem(id) {
  const it = ITEMS[id]; if (!it || haveR(id) || !(it.price > 0)) return false;
  const wear = canWear(id), old = S.eq[it.slot], need = wear ? (fixedItem(old) ? 0 : 1) : 1;
  if (closetFree() < need) { toast('Dein Schrank ist voll. Verkaufe zuerst etwas.'); return false; }
  if (!pay(priceOf(it), it.gems)) return false;
  S.owned[id] = 1; seeLook(id, 1); if (wear) S.eq[it.slot] = id; S.fr.wishes = S.fr.wishes.filter(w => w !== id); track('buy'); checkBadges(); save();
  toast(wear ? `${it.n} gekauft und angezogen!` : `${it.n} liegt im Schrank, bis dein Pferd Stufe ${itemLv(id)} hat.`); return true;
}
