'use strict';
// ===================== 2.0: Rollenspiel-Logik =====================
// ---------- Spielstand erweitern (läuft bei jedem Laden, alte Spielstände bleiben gültig) ----------
function rpgNormalize(o) {
  const wasOld = (o.v || 0) < 3 && !!o.player;
  o.v = 3;
  o.up = o.up || {}; o.aff = o.aff || {}; o.ench = o.ench || {};
  o.mat = Object.assign({ staub: 0, perle: 0, faden: 0, mond: 0, einhorn: 0, phoenix: 0 }, o.mat || {});
  o.chests = Array.isArray(o.chests) ? o.chests : [];
  o.boss = o.boss || {};
  o.hero = Object.assign({ sel: 0, max: 0, beat: {} }, o.hero || {});
  o.tower = Object.assign({ best: 0 }, o.tower || {});
  o.prof = Object.assign({ sammel: 0, schneid: 0, sattl: 0 }, o.prof || {});
  o.buffs = Array.isArray(o.buffs) ? o.buffs : [];
  o.raidC = o.raidC || {};
  o.season = o.season && o.season.id ? o.season : { id: '', xp: 0, claimed: [] };
  o.st = Object.assign({ chests: 0, upgrades: 0, crafts: 0, raidKills: 0, raidhit: 0, bosswin: 0, towerup: 0, seasonBest: 0 }, o.st || {});
  for (const id in o.horses || {}) { const h = o.horses[id]; if (!(h.lvl >= 1)) h.lvl = 1; if (!(h.xp >= 0)) h.xp = 0; h.tal = h.tal || {}; h.asc = h.asc || 0; }
  for (const k in o.owned || {}) { const v = o.owned[k]; o.owned[k] = typeof v === 'number' && v >= 1 ? Math.min(5, Math.floor(v)) : 1; }
  if (wasOld) { o.seen = o.seen || { stories: {}, events: {} }; if (!o.seen.v2) o.seen.v2 = 'pending'; }
  return dreamNormalize(routineNormalize(o));
}
function ownItem(id, r) { if (haveR(id)) raiseItem(id, r || 1); else placeItem(id, r || 1); }

// ---------- Seltenheit, Zusatzwerte, Werte ----------
function rarOf(id, map) { const v = map ? map[id] : S ? haveR(id) : 0; return v ? clamp(v | 0, 1, 5) : 0; }
const ITEMR = {};
function itemR(id, r, custom) {
  r = clamp(r || 1, 1, 5);
  if (id === 'dC') return Object.assign({}, itemFor(id, custom), { r });
  const it = ITEMS[id]; if (!it) return null;
  const k = id + ':' + r; return ITEMR[k] || (ITEMR[k] = Object.assign({}, it, { r }));
}
function affSeed(id) { return (S && S.aff && S.aff[id]) || 0; }
function affixesOf(id, r) {
  r = r || rarOf(id); const n = RARITY[r] ? RARITY[r].aff : 0; if (!n || !ITEMS[id] || ITEMS[id].big) return [];
  const rr = rng(seedOf(id + '#' + affSeed(id))), pool = AFFIX.slice(), out = [];
  for (let i = 0; i < n && pool.length; i++) {
    const a = pool.splice(Math.floor(rr() * pool.length), 1)[0], q = .75 + rr() * .5, base = a.v[r - 1];
    const v = a.k === 'st' ? Math.round(base * q * 10) / 10 : a.k === 'pud' ? Math.max(.5, Math.round(base * q * 2) / 2) : Math.max(1, Math.round(base * q));
    const o = { k: a.k, v, q }; if (a.k === 'st') o.s = STATS[Math.floor(rr() * STATS.length)];
    o.t = a.k === 'st' ? a.n(v, o.s) : a.n(v); out.push(o);
  }
  return out;
}
function legOf(id, r) {
  r = r || rarOf(id); const it = ITEMS[id]; if (!it || r < 4 || it.big) return null;
  const k = it.leg || LEGKEYS[Math.floor(rng(seedOf(id + '#leg' + affSeed(id)))() * LEGKEYS.length)];
  const m = RARITY[r].leg; return { k, m, n: LEGFX[k].n, d: LEGFX[k].d(m) };
}
// bare = ohne Zauber (statsFor rechnet Zauber selbst dazu, weil jeder nur einmal zählt)
function itemStats(id, r, bare) {
  const it = ITEMS[id]; if (!it) return {}; r = r || haveR(id) || 1;
  const o = {}, m = it.big ? 1 + MASTER.step * ((S && S.mei[id]) || 0) : RAR_M[r] * (1 + UP_STEP * ((S && S.up[id]) || 0));
  for (const k in it.st) o[k] = Math.round((it.big ? it.st[k] : packStat(it.st[k])) * m * 10) / 10;
  affixesOf(id, r).forEach(a => { if (a.k === 'st') o[a.s] = (o[a.s] || 0) + a.v; });
  const e = !bare && S && S.ench[id] && ENCHANT[S.ench[id]]; if (e && e.b.st) { const es = st(e.b.st); for (const k in es) o[k] = (o[k] || 0) + es[k]; }
  return o;
}
function itemPower(id, r) {
  if (!ITEMS[id]) return 0; r = r || haveR(id) || 1; const s = itemStats(id, r); let p = 0;
  for (const k in s) p += s[k];
  return Math.round(p * 8 + RARITY[r].aff * 4 + (r >= 4 ? 15 * RARITY[r].leg : 0) + (S && S.ench[id] ? 5 : 0));
}
function gearScore(eq) { eq = eq || eqOn(S.eq, horseState()); let g = 0; for (const sl in eq) g += itemPower(eq[sl]); return g; }
function maxRarEq(eq) { eq = eq || lookEq(); let m = 1; for (const sl in eq) m = Math.max(m, lookR(eq[sl])); return m; }
function gearBonus(eq) {
  eq = eq || eqOn(S.eq, horseState()); const seen = {}, b = { coin: 0, loot: 0, xp: 0, boss: 0, regen: 0, pud: 0, gem: 0, mat: 0, season: 0, legs: {} };
  for (const sl in eq) {
    const id = eq[sl], r = rarOf(id); if (!r) continue;
    affixesOf(id, r).forEach(a => { if (a.k !== 'st') b[a.k] += a.v; });
    const ek = S.ench[id], e = ek && !seen[ek] && ENCHANT[ek]; if (e) seen[ek] = 1; if (e) for (const k in e.b) if (k !== 'st') b[k] += e.b[k];
    const L = legOf(id, r); if (L) b.legs[L.k] = Math.max(b.legs[L.k] || 0, L.m);
  }
  activeSets(eq).forEach(x => { if (x.full && x.s.raid) b.loot += 10; });
  const bg = bigBonus(eq).legs; for (const k in bg) b.legs[k] = Math.max(b.legs[k] || 0, bg[k]);
  return b;
}
function slotGroup(id) { const it = ITEMS[id]; return it && SLOTS[it.slot].g === 'k' ? 'schneid' : 'sattl'; }

// ---------- Materialien ----------
function addMat(k, n) { n = Math.max(0, Math.round(n || 0)); if (!n) return 0; S.mat[k] = (S.mat[k] || 0) + n; return n; }
function hasMats(c) { for (const k in c) { if (k === 'coins') { if (S.coins < c[k]) return false; } else if (k === 'gems') { if (S.gems < c[k]) return false; } else if ((S.mat[k] || 0) < c[k]) return false; } return true; }
function payMats(c) {
  if (!hasMats(c)) { const miss = Object.keys(c).filter(k => (k === 'coins' ? S.coins : k === 'gems' ? S.gems : S.mat[k] || 0) < c[k]).map(k => k === 'coins' ? 'Münzen' : k === 'gems' ? 'Edelsteine' : MAT[k].n); toast(`Dir fehlt noch: ${miss.join(', ')}.`); return false; }
  for (const k in c) { if (k === 'coins') { S.coins -= c[k]; spent(c[k]); } else if (k === 'gems') S.gems -= c[k]; else S.mat[k] -= c[k]; }
  SFX.buy(); return true;
}
function matTxt(c, cls) {
  return Object.keys(c).filter(k => c[k]).map(k => {
    const have = k === 'coins' ? S.coins : k === 'gems' ? S.gems : (S.mat[k] || 0), low = cls !== 'got' && have < c[k];
    return `<span class="mt ${low ? 'low' : ''} ${cls || ''}">${ico(k === 'coins' ? 'coin' : k === 'gems' ? 'gem' : k)}${fmt(c[k])}</span>`;
  }).join('');
}

// ---------- Berufe ----------
function profLevel(p) { const xp = (S.prof && S.prof[p]) || 0; let l = 1; while (l < 10 && xp >= PROF_XP[l + 1]) l++; return l; }
function profXp(p, n) {
  n = Math.round(n); if (!n) return; const b = profLevel(p); S.prof[p] = (S.prof[p] || 0) + n; const a = profLevel(p);
  if (a > b) { const pr = PROFS.find(x => x.id === p); setTimeout(() => toast(`${pr.n}: Stufe ${a} erreicht!`), 400); }
}

// ---------- Beute & Truhen ----------
function lootLuck(extra) { return Math.max(0, (extra || 0) + (S.hero.sel || 0) * .1); }
// Nach einem legendären Fund wird der nächste erst über ein paar Tage wieder wahrscheinlich. So bleibt Legendäres etwas Besonderes, egal wie viel jemand spielt.
function legBrake() { return clamp((now() - (S.dream.leg || 0)) / (LEG_DAYS * 864e5), .04, 1); }
function rollRarity(w, luck, maxR, lb) {
  const ww = w.map((x, r) => r >= 3 ? x * (1 + luck) * (r >= 4 && lb != null ? lb : 1) : x);
  if (maxR < 5) { ww[4] += ww[5]; ww[5] = 0; }
  const tot = ww.reduce((a, b) => a + b, 0); let v = Math.random() * tot;
  for (let r = 1; r <= 5; r++) { v -= ww[r]; if (v <= 0) return r; }
  return 1;
}
function lootPool(ctx) {
  const cap = ctx.cap || (1500 + S.maxL * 560) * (1 + (S.hero.sel || 0) * .3);
  const lv = bestLvl() + 12; return ITEM_LIST.filter(i => i.price > 0 && !i.ev && i.price <= cap && itemLv(i.id) <= lv && (i.price < TOP_PRICE || haveR(i.id))); // die Spitzenstücke gibt es nur im Shop oder als Traumstück
}
function pickLoot(ctx, r) {
  if (ctx.uniq && ctx.uniq.length && Math.random() < (ctx.uniqP || 0) * (ctx.uniqP >= 1 ? 1 : legBrake())) {
    const miss = ctx.uniq.filter(id => !haveR(id)), pool = miss.length ? miss : ctx.uniq;
    return { id: pick(pool), r: Math.max(4, r) };
  }
  const pool = lootPool(ctx), wts = pool.map(i => { const o = haveR(i.id); return o === 0 ? 3 : o < r ? 2 : 1; });
  let v = Math.random() * wts.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) { v -= wts[i]; if (v <= 0) return { id: pool[i].id, r }; }
  return { id: pool[0].id, r };
}
function grantItem(id, r) {
  const it = ITEMS[id]; if (!it) return null;
  r = clamp(Math.max(r || 1, it.r0 || 1, it.uniq && !it.r0 ? 4 : 1), 1, 5);
  const cur = haveR(id);
  if (r >= 4 && r > cur) chron('it' + id + r, `${RARITY[r].n}: ${it.n}`, 'sparkle');
  if (!cur) { const in3 = placeItem(id, r); checkBadges(); return { id, r, kind: 'new', wait: !in3 }; }
  if (r > cur) { raiseItem(id, r); checkBadges(); return { id, r, from: cur, kind: 'up' }; }
  const dust = [0, 6, 12, 24, 45, 90][r]; addMat('staub', dust); if (r >= 3) addMat('perle', r - 2);
  return { id, r, kind: 'dust', dust, perle: r >= 3 ? r - 2 : 0 };
}
function openChest(kind, ctx) {
  ctx = ctx || {}; const C = CHESTS[kind] || CHESTS.holz, out = { kind, items: [], mats: {}, coins: 0 };
  const luck = lootLuck(ctx.luck), maxR = ((S.hero.sel || 0) >= 3 || ctx.myth) ? 5 : 4;
  const n = C.items[0] + Math.floor(Math.random() * (C.items[1] - C.items[0] + 1));
  for (let i = 0; i < n; i++) { if (i >= (C.g || (ctx.uniqP >= 1 ? 1 : 0)) && Math.random() >= C.p) continue; const p = pickLoot(ctx, rollRarity(C.w, luck, maxR, legBrake())); const g = grantItem(p.id, p.r); if (g) { out.items.push(g); if (g.r >= 4) S.dream.leg = now(); } }
  const mb = 1 + (ctx.matB || 0);
  for (const m in C.mats) { const [a, b] = C.mats[m]; const v = addMat(m, (a + Math.random() * (b - a + .99)) * mb); if (v) out.mats[m] = v; }
  if (ctx.phoenix) { out.mats.phoenix = (out.mats.phoenix || 0) + addMat('phoenix', ctx.phoenix); }
  out.coins = Math.round((C.coins[0] + Math.random() * (C.coins[1] - C.coins[0])) * (1 + (S.hero.sel || 0) * .1)); S.coins += out.coins;
  track('chests'); checkBadges();
  return out;
}
function storeChest(k, ctx) { S.chests.push({ k, ctx: ctx || {} }); if (S.chests.length > 40) S.chests.shift(); }

// ---------- Schmiede ----------
function doUpgrade(id) {
  const r = rarOf(id), up = S.up[id] || 0; if (!r || up >= 10 || ITEMS[id].big) return false;
  const c = upgradeCostOf(r, up); if (!payMats({ staub: c.staub, coins: c.coins })) return false;
  S.up[id] = up + 1; profXp(slotGroup(id), 4 + r * 2); track('upgrades'); checkBadges(); save(); return true;
}
function doRefine(id) {
  const r = rarOf(id); if (!r || r >= 5 || ITEMS[id].big) return false;
  if (!payMats(REFINE[r + 1])) return false;
  raiseItem(id, r + 1); profXp(slotGroup(id), 12 * r); track('upgrades'); checkBadges(); save(); return true;
}
function doReroll(id) {
  const r = rarOf(id); if (r < 2 || ITEMS[id].big) return false; if (!payMats(rerollCostOf(r))) return false;
  S.aff[id] = (S.aff[id] || 0) + 1; profXp(slotGroup(id), 6 + r * 2); save(); return true;
}
// Jeder weitere gleiche Zauber wird teurer: Wer ihn schon auf zwei Teilen hat, zahlt fürs dritte dreimal so viel
function enchSame(eid, id) { let n = 0; for (const k in S.ench) if (k !== id && S.ench[k] === eid && S.owned[k]) n++; return n; }
function enchCost(eid, id) { const c = ENCHANT[eid].cost, n = enchSame(eid, id) + 1, o = {}; for (const k in c) o[k] = c[k] * n * (k === 'perle' ? ENCH_MUL : 1); return o; }
function doEnchant(id, eid) {
  const e = ENCHANT[eid]; if (!e || !S.owned[id]) return false;
  if (profLevel(slotGroup(id)) < e.lvl) { toast(`Dafür brauchst du ${PROFS.find(p => p.id === slotGroup(id)).n} Stufe ${e.lvl}.`); return false; }
  if (!payMats(enchCost(eid, id))) return false;
  S.ench[id] = eid; profXp(slotGroup(id), 8 + e.lvl * 3); save(); return true;
}

// ---------- Werkstatt ----------
function buffBonus() { const o = {}; (S.buffs || []).forEach(b => { for (const k in b.b) o[k] = (o[k] || 0) + b.b[k]; }); return o; }
function useBuffs() { if (!S.buffs.length) return; S.buffs.forEach(b => b.n--); S.buffs = S.buffs.filter(b => b.n > 0); }
function craft(rid) {
  const rc = RECIPES.find(x => x.id === rid); if (!rc) return null;
  if (profLevel(rc.prof) < rc.lvl) { toast(`Dafür brauchst du ${PROFS.find(p => p.id === rc.prof).n} Stufe ${rc.lvl}.`); return null; }
  const cost = Object.assign({}, rc.cost, rc.coins ? { coins: rc.coins } : {});
  if (rc.kind === 'buff' && S.buffs.length >= 3 && !S.buffs.some(b => b.id === rc.id)) { toast('Es wirken schon drei Leckereien – erst mal reiten!'); return null; }
  if (!payMats(cost)) return null;
  let res = { rc };
  if (rc.kind === 'buff') { const ex = S.buffs.find(b => b.id === rc.id); if (ex) ex.n += 3; else S.buffs.push({ id: rc.id, n: 3, b: rc.b, name: rc.n }); }
  if (rc.kind === 'chest') storeChest(rc.v, {});
  if (rc.kind === 'item') res.item = grantItem(rc.v, ITEMS[rc.v].r0 || 3);
  profXp(rc.prof, 15 + rc.lvl * 6); track('crafts'); checkBadges(); save();
  return res;
}

// ---------- Pferde: Stufe, Talente, Sternenpferd ----------
const horseXpMul = hs => (hs.lvl < bestLvl() - 1 ? HERD.xp : 1) * draftMul(); // junge Pferde lernen von den älteren schneller
function addHorseXp(hs, n) {
  if (!hs || hs.foal) return 0; let ups = 0; n *= horseXpMul(hs);
  if (hs.lvl >= HORSE_MAX_LVL) { hs.xp = 0; return 0; }
  hs.xp += Math.max(0, Math.round(n));
  while (hs.lvl < HORSE_MAX_LVL && hs.xp >= xpNeed(hs.lvl)) { hs.xp -= xpNeed(hs.lvl); hs.lvl++; ups++; }
  if (hs.lvl >= HORSE_MAX_LVL) hs.xp = 0;
  return ups;
}
function talentPts(hs) { return (hs.lvl || 1) - 1 + (hs.asc || 0) * 2; }
function talentSpent(hs, tree) { let n = 0; for (const k in hs.tal || {}) if (TNODE[k] && (!tree || TNODE[k].tree === tree)) n += hs.tal[k]; return n; }
function talentFree(hs) { return talentPts(hs) - talentSpent(hs); }
function talentOpen(hs, id) { const n = TNODE[id]; return n && talentSpent(hs, n.tree) >= n.tier * 5; }
function canLearn(hs, id) { const n = TNODE[id]; return !!n && !hs.foal && (hs.tal[id] || 0) < n.max && horseLvl(hs) >= talentLv(n, (hs.tal[id] || 0) + 1) && talentFree(hs) > 0 && talentOpen(hs, id); }
function learnTalent(hs, id) { if (!canLearn(hs, id)) return false; hs.tal[id] = (hs.tal[id] || 0) + 1; save(); return true; }
function resetCost(hs) { return talentSpent(hs) ? 150 * (hs.lvl || 1) : 0; }
function talentFx(hs) {
  const o = { st: {}, legs: {} };
  for (const id in (hs && hs.tal) || {}) {
    const n = TNODE[id], r = hs.tal[id]; if (!n || !r) continue;
    for (const k in n.fx) {
      if (k === 'st') { const s = st(n.fx.st); for (const sk in s) o.st[sk] = (o.st[sk] || 0) + s[sk] * r; }
      else if (k === 'leg') o.legs[n.fx.leg] = 1;
      else o[k] = (o[k] || 0) + n.fx[k] * r;
    }
  }
  return o;
}
function canAscend(hs) { return !!hs && hs.lvl >= HORSE_MAX_LVL && (hs.asc || 0) < MAX_ASC; }
function ascendHorse(hs) { if (!canAscend(hs)) return false; hs.asc = (hs.asc || 0) + 1; hs.lvl = 1; hs.xp = 0; hs.tal = {}; checkBadges(); save(); return true; }

// ---------- Renn-Werte (wird am Ende von raceParams aufgerufen) ----------
// Münz-Bonus aus Glück, Sets, Zusatzwerten und Talenten: bis +25 % voll, danach immer langsamer (höchstens +55 %)
function coinCap(v) { return softcap(v, 1.25, .3); }
function softcap(v, c, k) { return v <= c ? v : c + k * (1 - Math.exp(-(v - c) / k)); }
function rpgParams(p, hid, w, X) {
  const hs = S.horses[hid], gb = gearBonus(), tf = talentFx(hs), bf = buffBonus();
  const legs = Object.assign({}, gb.legs);
  for (const k in tf.legs) legs[k] = Math.max(legs[k] || 0, 1);
  if (hs.def.leg) legs[hs.def.leg] = Math.max(legs[hs.def.leg] || 0, 1);
  const B = k => (gb[k] || 0) + (tf[k] || 0) + (bf[k] || 0);
  p.legs = legs;
  p.coin *= 1 + B('coin') / 100;
  p.lootB = B('loot') / 100 + (legs.schatzsucher ? .3 * legs.schatzsucher : 0);
  p.xpB = Math.min(.6, B('xp') / 100); p.seasonB = B('season') / 100;
  p.matB = B('mat') / 100 + (profLevel('sammel') - 1) * .05;
  p.bossB = 1 + B('boss') / 100 + (legs.funkenregen ? .25 * legs.funkenregen : 0);
  p.regen = Math.min(2.2, p.regen * (1 + B('regen') / 100));
  p.pud = B('pud'); p.pumul = 1 + (legs.zeitfee ? .5 * legs.zeitfee : 0);
  p.gemC *= 1 + B('gem') / 100; if (legs.kristall) p.gemC *= legs.kristall > 1 ? 3 : 2;
  p.turboSave = Math.min(.35, (tf.turboSave || 0) + (legs.sturm ? .15 * legs.sturm : 0));
  p.turboSpd = tf.turboSpd || 0; p.draft = tf.draft || 0; p.exhRec = tf.exhRec || 0;
  p.stumble *= Math.max(.35, 1 - (tf.stumble || 0)); p.jumpH *= 1 + (tf.jumpH || 0);
  p.hearts = Math.min(10, p.hearts + (tf.heart || 0) + (legs.herzschlag ? (legs.herzschlag > 1 ? 2 : 1) : 0));
  p.shieldPlus = tf.shieldT || 0; p.airJ += (tf.airJ || 0) + (legs.wolkenlauf ? 1 : 0);
  p.startTurbo = Math.max(p.startTurbo, (tf.startTurbo || 0) + (legs.blitzstart ? Math.round(5 * legs.blitzstart) : 0));
  if (legs.schutzengel) p.startShield = true;
  p.phoenix = legs.phoenix ? (legs.phoenix > 1 ? 2 : 1) : 0;
  p.goldhuf = legs.goldhuf ? (legs.goldhuf > 1 ? 5 : 3) : 0;
  p.magR = legs.magnetherz ? Math.round(70 * legs.magnetherz) : 0;
  p.starTrail = legs.sternschweif ? .15 * legs.sternschweif : 0;
  p.quelle = legs.quelle ? Math.min(legs.quelle > 1 ? 2 : 1.5, 3 / p.regen) : 1;
  p.hopCoins = legs.regenbogen ? Math.round(3 * legs.regenbogen) : 0;
  p.coin = coinCap(p.coin);
  if (legs.freundschaft) p.friendCoin *= legs.freundschaft > 1 ? 3 : 2;
  p.friendCoin = Math.min(.4, p.friendCoin);
  p.trail = (ITEMS[lookEq().shoe] || {}).fx || ''; p.aura = maxRarEq(); p.setFx = setFxOf(lookEq()); p.gs = gearScore();
  p.hero = X && (X.kind === 'tower' || X.kind === 'schule') ? 0 : (S.hero.sel || 0);
  return p;
}
// Heldenstufe macht Rennen schwerer und lohnender
function heroAdjust(I, h) {
  if (!h) return I;
  return Object.assign({}, I, { r1: I.r1 * (1 + .06 * h), r2: I.r2 * (1 + .06 * h), D: Math.min(1.12, I.D + .035 * h), cv: I.cv * (1 + .1 * h), finish: Math.round(I.finish * (1 + .1 * h)), hero: h });
}
function heroBeat(h, bossId) {
  const a = S.hero.beat[h] || (S.hero.beat[h] = []); if (!a.includes(bossId)) a.push(bossId);
  if (h === S.hero.max && a.length >= 3 && S.hero.max < HERO_MAX) { S.hero.max++; checkBadges(); return true; }
  return false;
}

// ---------- Bosse ----------
function bossUnlocked(b) { return worldDone(b.wi) && worldReleased(b.wi); }
function bossesOpen() { return BOSSES.filter(bossUnlocked).length; }
function bossState(b) { return S.boss[b.id] || (S.boss[b.id] = { w: 0, tr: 0, tamed: 0, hw: {} }); }
function bossSpec(b) {
  const h = S.hero.sel || 0, L = b.wi * LPW + 4, li = levelInfo(L);
  const I = heroAdjust(Object.assign({}, li, { name: b.n, len: Math.round(li.len * .85) }), h);
  return { kind: 'boss', b, I, hpMax: Math.round(100 * (1 + .35 * h) * (1 + b.wi * .03)), v: (208 + b.wi * 4.6) * (1 + .06 * h), h: b.h, ab: b.ab, name: b.n, seed: seedOf(b.id + ':' + h) };
}
function bossHorseDef(b) {
  const H = HORSE[b.hid];
  return { breed: 'Bosspferd', coat: H.coat, mane: H.mane, pat: H.pat, pc: H.pc, size: Math.min(1.06, H.size || 1), long: H.long || 0, feather: H.feather || 0, socks: H.socks || 0, glitter: 0, wings: H.wings, horn: H.horn, glow: H.glow, st: Object.assign({}, H.st), perk: 'leg', leg: b.leg, pd: H.pd, market: H.id, boss: b.id, gen: 0 };
}
function tameBoss(b) {
  const bs = bossState(b); if (bs.tamed || bs.tr < 10) return false;
  if (ownedCount() >= capacity()) { toast('Alle Boxen sind belegt – baue zuerst den Stall aus.'); return false; }
  const id = 'h' + (++S.hseq); S.horses[id] = newHorseState(id, bossHorseDef(b), b.n); S.horses[id].gift = 1;
  bs.tamed = 1; chron('tame' + b.id, `${b.n} ist bei dir eingezogen`, 'heart'); checkBadges(); save(); return id;
}

// ---------- Sternenturm ----------
function towerOpenWorlds() { const o = []; WORLDS.forEach((w, i) => { if (i * LPW <= S.maxL && worldReleased(i)) o.push(i); }); return o.length ? o : [0]; }
function towerSpec(f) {
  const open = towerOpenWorlds(), wi = open[(f - 1) % open.length], w = WORLDS[wi];
  const r = rng(seedOf('turm' + f)), D = Math.min(1.1, .1 + f * .012);
  const n = f < 10 ? 1 : f < 30 ? 2 : 3, mods = [];
  const pool = TOWER_MODS.slice();
  while (mods.length < n && pool.length) { const m = pool.splice(Math.floor(r() * pool.length), 1)[0]; if ((m.id === 'nacht' && mods.includes('nebel')) || (m.id === 'nebel' && mods.includes('nacht')) || (m.id === 'rueckenwind' && mods.includes('gegenwind')) || (m.id === 'gegenwind' && mods.includes('rueckenwind'))) continue; mods.push(m.id); }
  const len = (360 + Math.min(f, 80) * 5) * 20, v = Math.min(460, 200 + f * 3.2);
  const I = { L: Math.min(NLEV - 1, Math.round(D * (NLEV - 1))), wi, li: 0, w, name: `Etage ${f}`, len, cv: 1 + Math.min(f, 100) * .012, finish: 60 + Math.min(f, 100) * 5, r1: v, r2: v * .9, D, tower: f };
  const guard = f % 5 === 0;
  return { kind: 'tower', f, I, mods, v, guard, hpMax: guard ? Math.round(70 + f * 5) : 0, name: guard ? 'Turmwächterin Stella' : 'Turmläuferin Nova', ab: guard ? ['stomp', 'dash', f >= 20 ? 'fog' : 'shield'] : [], h: { coat: '#2e3b8c', mane: '#c9b8ff', pat: 'dots', pc: '#ffe066', size: 1.04, long: 1, glow: guard ? '#c9b8ff' : null }, seed: seedOf('turm' + f) };
}
function towerRewards(f) {
  const o = { coins: 100 + Math.min(f, 100) * 8, mats: { staub: 5 + Math.floor(f / 2) }, chest: null, uniq: null };
  if (f % 5 === 0) o.mats.mond = 1 + Math.floor(f / 50);
  if (f % 10 === 0) o.chest = f >= 30 ? 'gold' : 'turm';
  const u = ITEM_LIST.find(i => i.src === 'tower' && i.floor === f); if (u) o.uniq = u.id;
  if (f > 200 && f % 25 === 0) { o.chest = 'gold'; o.mats.phoenix = 1; }
  return o;
}

// ---------- Gemeinsame Abenteuer ----------
function raidSpec(rs) {
  const rd = RAID[rs.boss] || RAIDS[0], wi = Math.max(0, WORLDS.findIndex(w => w.id === rd.w)), L = Math.min(NLEV - 1, wi * LPW + 3);
  const li = levelInfo(L), h = S.hero.sel || 0;
  const I = Object.assign({}, li, { name: rd.n, len: 11000, finish: 200 });
  return { kind: 'raid', rd, I, rs, h: rd.h, ab: rd.ab, name: rd.n, hpMax: rs.max, v: 0, seed: seedOf(rd.id + rs.week + (S.st.raidhit || 0)) };
}

// ---------- Saison ----------
function seasonId() { return dayKey().slice(0, 7); }
function ensureSeason() { const id = seasonId(); if (S.season.id !== id) S.season = { id, xp: 0, claimed: [], d0: new Date().getDate() }; }
function seasonTier() { ensureSeason(); return Math.min(SEASON_TIERS, Math.floor(S.season.xp / SEASON_XP)); }
function addSeasonXp(n, mult) {
  ensureSeason(); const b = seasonTier(); S.season.xp += Math.max(0, Math.round(n * (1 + (mult || 0))));
  const a = seasonTier(); S.st.seasonBest = Math.max(S.st.seasonBest || 0, a); return a - b;
}
function seasonItem() { const m = +seasonId().slice(5, 7) - 1; return SEASON_ITEMS[m][1]; }
function claimSeason(t) {
  ensureSeason(); if (t < 1 || t > seasonTier() || S.season.claimed.includes(t)) return null;
  S.season.claimed.push(t); const rw = seasonReward(t), res = { rw };
  if (rw.k === 'coins') S.coins += rw.v;
  if (rw.k === 'gems') S.gems += rw.v;
  if (rw.k === 'mat') for (const k in rw.v) addMat(k, rw.v[k]);
  if (rw.k === 'chest') storeChest(rw.v, {});
  if (rw.k === 'item') res.item = grantItem(seasonItem(), 4);
  checkBadges(); save(); return res;
}
function seasonOpen() { ensureSeason(); let n = 0; for (let t = 1; t <= seasonTier(); t++) if (!S.season.claimed.includes(t)) n++; return n; }

// ---------- Abzeichen-Werte ----------
function rpgBadgeValue(key) {
  switch (key) {
    case 'bossKinds': return Object.values(S.boss).filter(b => b.w > 0).length;
    case 'tamed': return Object.values(S.boss).filter(b => b.tamed).length;
    case 'towerBest': return S.tower.best || 0;
    case 'legendItems': return Object.values(S.looks).filter(r => r >= 4).length;
    case 'mythicItems': return Object.values(S.looks).filter(r => r >= 5).length;
    case 'horseLvl': return Math.max(1, ...Object.values(S.horses).map(h => (h.asc ? HORSE_MAX_LVL : h.lvl || 1)));
    case 'ascTotal': return Object.values(S.horses).reduce((a, h) => a + (h.asc || 0), 0);
    case 'heroMax': return S.hero.max || 0;
    case 'bigParts': return BIG_SETS.reduce((a, b) => a + bigOwned(b.id), 0);
    case 'bigFull': return BIG_SETS.filter(b => bigOwned(b.id) === 12).length;
    default: return tripBadge(key);
  }
}

// ---------- Belohnungen nach jedem Rennen ----------
function rpgReward(o) {
  const P = R.P, hs = horseState(), h = o.kind === 'tower' ? 0 : (S.hero.sel || 0), out = { mats: {}, chest: null };
  let xp = { world: 25 + (o.L || 0) * .6, event: 45, boss: 120 + (o.wi || 0) * 6, tower: 60 + (o.f || 0) * 2, raid: 150 }[o.kind] || 30;
  const dm = dayMul(); xp *= (!o.ok ? .4 : o.place === 1 ? 1.3 : 1) * dm * (o.wind ? WIND.mul : 1);
  out.xp = Math.round(xp * (1 + .2 * h) * (1 + (P.xpB || 0)));
  const lv0 = hs.lvl, xm = horseXpMul(hs); out.ups = addHorseXp(hs, out.xp); out.xp *= xm; out.lvl = hs.lvl; out.lv0 = lv0;
  const mb = (1 + (P.matB || 0)) * (1 + .2 * h) * dm;
  const am = (k, n) => { const v = addMat(k, n * mb); if (v) out.mats[k] = (out.mats[k] || 0) + v; };
  am('staub', 2 + Math.floor(R.coinN / 25));
  for (const k in R.mpick || {}) am(k, R.mpick[k]);
  if (Math.random() < .15 * dm) am('perle', 1);
  if (o.kind === 'boss' && o.ok) { am('faden', 1 + (Math.random() < .5 ? 1 : 0)); if (h >= 3 && Math.random() < .1 + (P.lootB || 0) * .05) am('phoenix', 1); }
  const got = Object.values(out.mats).reduce((a, b) => a + b, 0); profXp('sammel', got * .6);
  const sx = ({ world: 40, event: 50, boss: 100, tower: 70, raid: 120 }[o.kind] || 30) * (o.ok ? 1 : .5) * (o.place === 1 ? 1.25 : 1);
  out.season = Math.round(sx * (1 + (P.seasonB || 0))); out.tiers = addSeasonXp(sx, P.seasonB);
  if (o.kind === 'world' || o.kind === 'event') {
    if (o.worldFinal) out.chest = 'silber';
    else if (o.first3) out.chest = 'holz';
    else if (o.ok && o.place === 1 && Math.random() < (.15 + (P.lootB || 0) * .05 + h * .02) * dm) out.chest = 'holz';
    if (out.chest) storeChest(out.chest, { luck: P.lootB, matB: P.matB });
  }
  useBuffs();
  return out;
}

// ---------- Post: Tausch, Abenteuer, Truhen-Geschenk ----------
function tradeTake(x) { // x = { mats, item } von der anderen Seite – zu mir
  const got = [];
  for (const k in (x && x.mats) || {}) if (MAT[k]) { const n = Math.max(0, Math.min(9999, x.mats[k] | 0)); if (n) { addMat(k, n); got.push(`${n} ${MAT[k].n}`); } }
  if (x && x.item && ITEMS[x.item.id]) { const g = grantItem(x.item.id, x.item.r | 0); if (g && g.kind !== 'dust' && x.item.up) S.up[x.item.id] = Math.max(S.up[x.item.id] || 0, Math.min(10, x.item.up | 0)); got.push(ITEMS[x.item.id].n + (g && g.kind === 'dust' ? ` (doppelt → ${g.dust} Sternenstaub)` : '')); }
  return got;
}
function tradeCan(x) { // habe ich das, was abgegeben werden soll?
  for (const k in (x && x.mats) || {}) if ((S.mat[k] || 0) < (x.mats[k] | 0)) return false;
  if (x && x.item) { const id = x.item.id; if (!haveR(id) || Object.values(S.eq).includes(id) || (x.item.r && haveR(id) < x.item.r)) return false; }
  return true;
}
function tradePay(x) {
  if (!tradeCan(x)) return false;
  for (const k in (x && x.mats) || {}) S.mat[k] -= x.mats[k] | 0;
  if (x && x.item) { const id = x.item.id; delete S.owned[id]; delete S.truhe[id]; S.wait = S.wait.filter(w => w.id !== id); delete S.up[id]; delete S.ench[id]; delete S.aff[id]; S.fr.wishes = S.fr.wishes.filter(w => w !== id); }
  return true;
}
function tradeTxt(x) {
  const a = [];
  for (const k in (x && x.mats) || {}) if (x.mats[k]) a.push(`${x.mats[k]} ${MAT[k] ? MAT[k].n : k}`);
  if (x && x.item && ITEMS[x.item.id]) a.push(`${ITEMS[x.item.id].n}${x.item.r ? ` (${RARITY[x.item.r].n})` : ''}`);
  return a.join(', ') || 'nichts';
}
function rpgInbox(it) {
  const p = it.payload || {}, f = it.from;
  switch (it.type) {
    case 'trade': return { title: `${f} möchte mit dir tauschen`, text: `Du bekommst: ${tradeTxt(p.give)}. Du gibst dafür: ${tradeTxt(p.want)}.`, ico: 'trade', trade: p };
    case 'trade_done': { const got = tradeTake(p.want); return { title: `${f} hat deinen Tausch angenommen!`, text: got.length ? `Du bekommst: ${got.join(', ')}.` : 'Danke fürs Schenken!', ico: 'trade' }; }
    case 'trade_back': { const got = tradeTake(p.give); return { title: p.why === 'declined' ? `${f} hat den Tausch abgelehnt` : 'Tausch zurückgegeben', text: got.length ? `Du bekommst zurück: ${got.join(', ')}.` : '', ico: 'trade' }; }
    case 'raidwin': return { title: 'Gemeinsam geschafft!', text: `${f} hat ${(RAID[p.boss] || {}).n || 'das Abenteuer'} den letzten Funkenstern zugeworfen. Holt euch eure Abenteuertruhe im Tab „Abenteuer“!`, ico: 'raid', raidwin: 1 };
    case 'gift': if (p.kind === 'chest') { storeChest('holz', {}); return { title: `${f} schenkt dir eine Glückstruhe!`, text: 'Du findest sie im Tab „Abenteuer“ unter „Schatzkammer“.', ico: 'chest' }; } return null;
  }
  return null;
}
