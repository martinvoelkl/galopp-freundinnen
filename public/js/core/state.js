'use strict';
// ===================== Spielstand & Spiellogik =====================
let S = null;
function newHorseState(id, def, name) {
  return { id, name: name || (def.market && HORSE[def.market] ? HORSE[def.market].n : 'Fohlen'), def, care: { futter: 85, wasser: 85, sauber: 70, hufe: 80, liebe: 75 }, saddled: false, tr: { tempo: 0, ausdauer: 0, sprung: 0, glueck: 0 }, t: now(), dirt: null, bond: 0, lvl: 1, xp: 0, tal: {}, asc: 0, trip: {}, sch: 0, gab: [] };
}
function newSave(name, girl, avatar, hname) {
  const s = {
    v: 3, player: { name, girl, avatar }, coins: 150, gems: 0, created: now(), updated: now(),
    horses: {}, active: 'h1', hseq: 1,
    owned: Object.fromEntries(Object.values(START_EQ).map(id => [id, 1])), eq: Object.assign({}, START_EQ), custom: null,
    park: { stall: 1 }, deko: [], pu: { magnet: 0, double: 0, shield: 0, carrot: 0 },
    lv: {}, best: {}, maxL: 0, maxC: 0, evLv: {}, // maxL Weltreise, maxC Städtereise
    fr: { claimed: 0, helped: {}, wishes: [] }, buff: null, boost: null, genes: [],
    album: {}, albumDone: {}, badges: {},
    st: { races: 0, wins: 0, earned: 0, spent: 0, jumps: 0, turbo: 0, perfect: 0, brush: 0, feed: 0, care: 0, gifts: 0, letters: 0, ghostWins: 0, team: 0, foals: 0, cups: 0, gems: 0, pet: 0, hoof: 0, coins: 0 },
    mis: { day: '', list: [], prog: {}, claimed: [], bonus: false }, wk: { week: '', prog: {}, claimed: false, team: false, mi: 0 },
    league: { tier: 0, week: '', best: [0, 0, 0], won: false },
    streak: { n: 0, best: 0, last: '', freeze: 2, fweek: '' }, help: { stars: 0, box: 0, rooms: {} }, wind: 0, advent: { year: 0, opened: [] },
    seen: { stories: {}, events: {} }, tut: {}, set: { sound: true, music: true }
  };
  s.horses.h1 = newHorseState('h1', defFromMarket(HORSE.hafi), hname || 'Honig');
  return gear3Normalize(rpgNormalize(s));
}
function normalizeSave(o) {
  const d = newSave(o.player ? o.player.name : 'Leni', o.player ? o.player.girl : 'leni', (o.player && o.player.avatar) || Object.assign({}, GIRLS.leni));
  const g3 = o.g3; for (const k in d) if (o[k] == null) o[k] = d[k]; o.g3 = g3; // 3.1 rechnet alte Spielstände genau einmal um
  for (const k of ['st', 'mis', 'wk', 'league', 'streak', 'advent', 'seen', 'fr', 'pu', 'set', 'help']) o[k] = Object.assign({}, d[k], o[k]);
  for (const k in START_EQ) if (!ITEMS[o.eq[k]]) o.eq[k] = START_EQ[k];
  if (!o.horses[o.active]) o.active = Object.keys(o.horses)[0];
  if (o.st.races > 0 && !o.seen.v32) o.seen.v32 = 'pending';
  return gear3Normalize(rpgNormalize(o));
}
function save() { if (!S) return; S.updated = now(); lsSet('gf-save', S); queueSync(); }
const horseState = id => S.horses[id || S.active];
const horseDef = id => S.horses[id || S.active].def;
function meLook() { const j = ITEMS[lookEq().jacke] || ITEMS.j1; return Object.assign({ n: S.player.name }, S.player.avatar, { top: j.c1, jfx: j.fx }); }
function lookFromPublic(p) { const a = (p && p.avatar) || GIRLS.lucie; return Object.assign({ n: p ? p.name : 'Freundin' }, a, { top: p && p.eq && ITEMS[p.eq.jacke] ? ITEMS[p.eq.jacke].c1 : a.top || '#22a596', jfx: p && p.eq && ITEMS[p.eq.jacke] ? ITEMS[p.eq.jacke].fx : '' }); }
function capacity() { return (S.park.stall || 1) + 1; }
function ownedCount() { return Object.values(S.horses).filter(h => !h.gift).length; }
function adultIds() { return Object.keys(S.horses).filter(id => !S.horses[id].foal); }

// ---------- Ausrüstung ----------
function itemFor(id, custom) { const it = ITEMS[id]; if (id === 'dC') { const c = custom || S.custom || { c1: '#ff6fa8', c2: '#ffffff', pat: 'dots' }; return Object.assign({}, it, { c1: c.c1, c2: c.c2, custom: c }); } return it; }
// rar: Seltenheit je Platz (bei der Freundin aus dem öffentlichen Profil), sonst die eigene
function rarFor(id, k, rar) { return rar ? (rar[k] || 1) : lookR(id); }
function gearFrom(eq, custom, rar) { const o = {}; ['sattel', 'trense', 'pad', 'wraps', 'shoe', 'mane'].forEach(k => { const id = ITEMS[eq[k]] ? eq[k] : START_EQ[k]; o[k] = itemR(id, rarFor(id, k, rar), custom); }); return o; }
function clothFrom(eq, rar) { const o = {}; ['helm', 'jacke', 'hose', 'stiefel', 'hand', 'acc'].forEach(k => { const id = ITEMS[eq[k]] ? eq[k] : START_EQ[k]; o[k] = itemR(id, rarFor(id, k, rar)); }); return o; }
const gearEq = () => gearFrom(lookEq()), clothEq = () => clothFrom(lookEq());
function activeSets(eq) {
  const worn = new Set(Object.values(eq || eqOn(S.eq, horseState())));
  return SETS.map(s => ({ s, n: s.items.filter(i => worn.has(i)).length })).filter(x => x.n >= 3 || (x.n === x.s.items.length && x.n >= 3)).map(x => Object.assign(x, { full: x.n === x.s.items.length }));
}
function setsOwnedFull() { return SETS.filter(s => s.items.every(i => S.looks[i])).length; }

// ---------- Pflege ----------
function decayAll() {
  if (!S) return;
  const t = now(), pk = S.park;
  for (const id in S.horses) {
    const h = S.horses[id], hrs = Math.min(48, Math.max(0, (t - h.t) / 3.6e6));
    if (hrs > 0) {
      const m = { futter: 1 - (pk.weide || 0) * .12, wasser: 1, sauber: 1 - (pk.wasch || 0) * .12, hufe: 1 - (pk.schmied || 0) * .12, liebe: (1 - (pk.weide || 0) * .12) * (1 - (pk.deko || 0) * .15) };
      for (const k in DECAY) { const nv = h.care[k] - DECAY[k] * m[k] * hrs; h.care[k] = nv < CARE_FLOOR ? Math.min(h.care[k], CARE_FLOOR) : nv; }
    }
    h.t = t;
  }
  growFoals();
}
function careAvg(h) { const c = h.care; return (c.futter + c.wasser + c.sauber + c.hufe + c.liebe) / 5; }
function moodOf(h) {
  const a = careAvg(h), mn = Math.min(...Object.values(h.care));
  if (a >= 78 && mn >= 45) return { k: 'happy', n: 'Super glücklich', m: 1.05, col: '#22a596', d: '+5 % auf alle Werte' };
  if ((a >= 50 && mn >= 18) || hasGabe(h, 'froh')) return { k: 'ok', n: 'Zufrieden', m: 1, col: '#d99400', d: 'normale Leistung' };
  if (a >= 28) return { k: 'grumpy', n: 'Mürrisch', m: .95, col: '#e8457a', d: '−5 % auf alle Werte' };
  return { k: 'angry', n: 'Richtig sauer', m: .88, col: '#b92d5c', d: '−12 % auf alle Werte' };
}
function careBoost(h) { return h.def.perk === 'care' ? 1.2 : 1; }
function addCare(h, k, v) { const b = h.care[k]; h.care[k] = clamp(h.care[k] + v * careBoost(h) * blitzCareMul(v), 0, 100); return h.care[k] - b; }
function bondLevel(h) { let l = 0; while (l < 10 && h.bond >= BOND[l + 1]) l++; return l; }
function addBond(h, n) { const b = bondLevel(h); h.bond = (h.bond || 0) + n * (hasGabe(h, 'kuschel') ? 1.25 : 1); const a = bondLevel(h); if (a > b) { const tr = TRICKS.find(t => t.lvl === a); toast(tr ? `${h.name} hat einen neuen Trick gelernt: ${tr.n}!` : `Eure Bindung ist gewachsen: Stufe ${a}!`); } }
function tricksOf(h) { return TRICKS.filter(t => t.lvl <= bondLevel(h)); }

// ---------- Werte ----------
function statsFor(hid, eqo) {
  const def = horseDef(hid), hs = S.horses[hid], eq = eqOn(eqo || S.eq, hs), pk = S.park, o = {}, seen = {};
  const add = (b, m) => { for (const k in b) o[k] += b[k] * (m || 1); };
  STATS.forEach(k => o[k] = (def.st[k] || 0) * SCALE.horse);
  for (const k in hs.tr) o[k] += trainVal(hs.tr[k]) * SCALE.train;
  const gm = 1 + (pk.sattelk || 0) * .03;
  for (const sl in eq) { add(itemStats(eq[sl], 0, true), SLOTS[sl].g === 'p' ? gm : 1); const e = S.ench[eq[sl]]; if (e && !seen[e]) { seen[e] = 1; if (ENCHANT[e] && ENCHANT[e].b.st) add(st(ENCHANT[e].b.st)); } } // jeder Zauber zählt einmal
  activeSets(eq).forEach(x => add(st(x.full ? x.s.bf : x.s.b3), SCALE.set));
  add(bigBonus(eq).st);
  add({ sprung: pk.spring || 0, tempo: pk.bahn || 0, ausdauer: pk.halle || 0, schutz: pk.schmied || 0, glueck: pk.brunnen || 0 }, SCALE.park);
  add(talentFx(hs).st);
  const lb = bondLevel(hs) * SCALE.bond + ((hs.lvl || 1) - 1) * SCALE.level, am = 1 + (hs.asc || 0) * SCALE.asc; STATS.forEach(k => o[k] = (o[k] + lb) * am);
  const md = moodOf(hs), v = {}; STATS.forEach(k => v[k] = Math.round(o[k] * md.m * 10) / 10);
  return { base: o, v, md };
}
// Von Werten (0 bis 100) zu dem, was auf der Bahn passiert. Am Anfang wirkt jeder Punkt etwas stärker als am Ende.
const curve = (v, e, b, c) => { v = Math.max(0, v); return Math.pow(v / GOAL, e) - (b ? b * Math.exp(-v / c) - b * (v ? 0 : 1) : 0); }; // b, c: ganz am Anfang etwas sanfter
// Turbo ist etwas Besonderes: am Stück 6 Sekunden am Anfang und knapp 13 mit Ausdauer 100, danach muss sich das Pferd erholen
const paceStats = (tempo, ausdauer) => { const a = Math.max(0, curve(ausdauer, .5, .1, 8)); return { spd: 1 + .98 * Math.max(.04, curve(tempo, .35, .3, 8)), stMax: 100 + 50 * a, drain: Math.max(.8, 1.3 - .45 * a), regen: 1 }; };
function raceParams(hid, w, X) {
  const S0 = statsFor(hid), s = S0.v, def = horseDef(hid);
  const p = Object.assign(paceStats(s.tempo, s.ausdauer), {
    jumpH: 72 + 115 * Math.max(0, curve(s.sprung, .5, .1, 8)), coin: 1 + s.glueck * .016, hearts: Math.min(8, 3 + Math.floor(10 * curve(s.schutz, .7))), stumble: Math.max(.22, .75 - .53 * curve(s.schutz, .6)),
    gemC: 1, airJ: 0, startTurbo: 0, startShield: false, startMagnet: false, teamMul: 1, s, md: S0.md
  });
  switch (def.perk) {
    case 'coin15': p.coin *= 1.15; break;
    case 'tolt': p.regen = 2; if (w.snow) p.spd *= 1.1; break;
    case 'desert': if (w.hot) p.spd *= 1.15; break;
    case 'gems': p.gemC = 2; break;
    case 'stamina': p.drain *= .75; break;
    case 'heart': p.hearts += 1; break;
    case 'tank': p.stumble *= .35; break;
    case 'double': p.airJ = 1; break;
    case 'coin20': p.coin *= 1.2; break;
    case 'turbo': p.startTurbo = 6; break;
    case 'magic': p.startShield = true; p.startMagnet = true; break;
    case 'team': p.teamMul = 2; break;
  }
  if (S.eq.pad === 'd6' && canWear('d6', S.horses[hid])) p.airJ = Math.max(p.airJ, 1);
  activeSets().forEach(x => { if (x.full) p.coin *= 1 + x.s.coin; });
  const bf = bestFriend(), fl = bf ? friendLevel(bf.xp) : 0; // die engste Freundschaft zählt
  p.friendCoin = fl * .03 * p.teamMul; p.carrotHelp = fl >= 2; if (fl >= 5) p.startShield = true; if (fl >= 8) p.startMagnet = true;
  if (S.buff) p.coin *= 1 + S.buff.v;
  if (S.boost) { p.startShield = true; p.startMagnet = true; }
  return blitzParams(gabenParams(rpgParams(p, hid, w, X), S.horses[hid], w, X), X);
}

// ---------- Fohlenzucht ----------
function foalDuration() { return CFG.foalHours * 3600e3 / (1 + (S.park.paddock || 0) * .08); }
function foalProgress(h) { if (!h.foal) return 1; return clamp((now() - h.born + (h.boost || 0)) / foalDuration(), 0, 1); }
function foalStage(h) { const p = foalProgress(h); let n = FOAL_STAGES[0][1]; FOAL_STAGES.forEach(([v, name]) => { if (p >= v) n = name; }); return n; }
function growFoals() {
  for (const id in S.horses) { const h = S.horses[id]; if (h.foal && foalProgress(h) >= 1) { h.foal = 0; h.saddled = false; const gl = foalGrown(h); chron(null, `${h.name} ist erwachsen geworden`, 'foal'); modal(`<div class="center"><canvas class="hc" width="300" height="200" style="width:240px;height:160px"></canvas><h2>${esc(h.name)} ist erwachsen!</h2><p>${['Dein Fohlen ist groß geworden und kann jetzt geritten werden.', 'Dein Fohlen ist groß geworden und freut sich auf den ersten Ausritt mit dir.', 'Es weicht dir nicht von der Seite. Man merkt, wie gut du dich gekümmert hast.', 'Es strotzt vor Kraft und strahlt dich an. So ein Pferd sieht man selten!'][gl]}</p><p class="muted small">Im Stall wartet jetzt die Pferdeschule auf ${esc(h.name)}, danach die eigene Reise um die Welt.</p><div class="acts"><button class="btn" data-m="ok">Wie schön!</button></div></div>`, { open: m => drawHorse(m.querySelector('.hc').getContext('2d'), { x: 150, y: 190, s: 1.5, mode: 'stand', h: h.def, t: 1 }) }); } }
}
function foalsGrowing() { return Object.values(S.horses).filter(h => h.foal).length; }
function breedCost(a, b) { return 400 * (1 + Math.max(a.gen || 0, b.gen || 0)); }
function mixGenes(A, B, o) {
  const r = Math.random, pickP = (a, b, randArr) => { const x = r(); return x < .45 ? a : x < .9 ? b : randArr(); };
  const def = {};
  def.coat = pickP(A.coat, B.coat, () => pick(COATS)[1]);
  const rm = r(); def.mane = rm < .01 ? 'rainbow' : rm < .04 ? '#ff9ec7' : pickP(A.mane, B.mane, () => pick(MANES));
  def.pat = pickP(A.pat, B.pat, () => pick(PATS)[0]); def.pc = A.pc || B.pc || '#2f2f35';
  def.size = clamp(((A.size || 1) + (B.size || 1)) / 2 + (r() - .5) * .08, .8, 1.08);
  def.long = (A.long || B.long) && r() < .6 ? 1 : 0; def.feather = (A.feather || B.feather) && r() < .5 ? 1 : 0; def.socks = (A.socks || B.socks) && r() < .5 ? 1 : 0;
  def.st = foalStats(A, B, o || {});
  if (r() < .04) { def.perk = 'magic'; def.glitter = 1; def.pd = 'Glitzerfohlen: ' + PERKS.magic; }
  else { const src = r() < .5 ? A : B; def.perk = src.perk; def.pd = (src.pd || PERKS[src.perk] || '').replace(/^[^:]*:\s*/, 'Geerbt: '); def.glitter = (A.glitter && B.glitter) ? 1 : 0; }
  { const src = def.perk === A.perk ? A : B; if (def.perk === 'leg' && src.leg) { def.leg = src.leg; def.pd = `Geerbt: ${LEGFX[src.leg].n} – ${LEGFX[src.leg].d(1)}`; } }
  if ((A.wings || B.wings) && r() < .3) def.wings = A.wings || B.wings;
  if ((A.horn || B.horn) && r() < .3) def.horn = 1;
  if ((A.glow || B.glow) && r() < .5) def.glow = A.glow || B.glow;
  if ((A.pat === 'zebra' || B.pat === 'zebra') && def.pat !== 'zebra' && r() < .2) { def.pat = 'zebra'; def.pc = '#1d1c24'; }
  const ba = (A.breed || 'Pferd').split(/[ -]/)[0], bb = (B.breed || 'Pferd').split(/[ -]/)[0];
  def.breed = ba === bb ? A.breed : `${ba}-${bb}-Mix`; def.gen = Math.max(A.gen || 0, B.gen || 0) + 1;
  return def;
}
// Werte eines Fohlens: Es erbt je Wert eher vom stärkeren Elternteil. Wie sehr, hängt von den Eltern ab.
const FOAL = { cap: 24, capP: 14, sum: 72, sumGen: 4, sumMax: 104 };
const topStat = d => STATS.reduce((a, k) => (d.st[k] || 0) > (d.st[a] || 0) ? k : a, STATS[0]);
const statSum = d => STATS.reduce((a, k) => a + (d.st[k] || 0), 0);
const lineOf = id => ({ id: (NET.id || '') + ':' + id, anc: S.horses[id].def.anc || [] });
const isKin = (a, b) => a.id === b.id || a.anc.includes(b.id) || b.anc.includes(a.id) || a.anc.slice(0, 2).some(x => b.anc.slice(0, 2).includes(x));
function parentCare(h) { return clamp(bondLevel(h) / 8, 0, 1) * (moodOf(h).k === 'happy' ? 1 : .6); }
function pairFit(A, B, kin) { // 0 bis 1: Wie gut ergänzen sich zwei Pferde?
  if (kin) return 0; let hi = 0, both = 0; STATS.forEach(k => { const a = A.st[k] || 0, b = B.st[k] || 0; hi += Math.max(a, b); both = Math.max(both, a, b); });
  const gain = hi / Math.max(1, Math.max(statSum(A), statSum(B))) - 1; // was beide zusammen besser können als der bessere allein
  return clamp((topStat(A) !== topStat(B) ? .5 : 0) + gain * 4, 0, 1);
}
function pairOf(aId, B) { // für die Vorschau: B wie von breedPartner
  const pa = S.horses[aId], pb = B.id ? S.horses[B.id] : null, idb = pb ? lineOf(B.id) : { id: 'f:' + ((S.genes[B.gi] || {}).from || '') + ':' + B.name, anc: B.def.anc || [] }, kin = isKin(lineOf(aId), idb);
  return { kin, fit: pairFit(pa.def, B.def, kin), love: (parentCare(pa) + (pb ? parentCare(pb) : .6)) / 2 };
}
function foalLimit(o, gen) { STATS.forEach(k => o[k] = clamp(Math.round(o[k]), k === 'schutz' ? 0 : 1, k === 'schutz' ? FOAL.capP : FOAL.cap)); const lim = Math.min(FOAL.sumMax, FOAL.sum + FOAL.sumGen * gen); let n = STATS.reduce((a, k) => a + o[k], 0); while (n > lim) { const k = STATS.reduce((a, x) => o[x] > o[a] ? x : a, STATS[0]); o[k]--; n--; } return o; }
function foalStats(A, B, x) {
  const love = x.love || 0, fit = pairFit(A, B, x.kin), o = {}, R0 = Math.random, gen = Math.max(A.gen || 0, B.gen || 0) + 1;
  STATS.forEach(k => { const a = A.st[k] || 0, b = B.st[k] || 0, lo = Math.min(a, b), hi = Math.max(a, b); o[k] = lo + (hi - lo) * clamp(.35 + .35 * love + .25 * fit + (R0() - .5) * .4, 0, 1); });
  let n = x.kin ? -3 : Math.round(-1 + R0() * 2 + love * 1.5 + fit);
  const top = STATS.filter(k => k !== 'schutz').sort((p, q) => o[q] - o[p]); while (n !== 0) { const k = R0() < .6 ? top[Math.floor(R0() * 2)] : pick(STATS); o[k] += Math.sign(n); n -= Math.sign(n); }
  return foalLimit(o, gen);
}
// Beim Großwerden zählt, wie es dem Fohlen in dieser Zeit ging
function foalGrown(h) {
  const l = clamp((h.love || 0) / 24, 0, 1) * (moodOf(h).k === 'happy' ? 1 : .7), n = Math.round(l * 3), o = Object.assign({}, h.def.st), top = STATS.slice().sort((a, b) => o[b] - o[a]);
  for (let i = 0; i < n; i++) o[top[i]] += 1; h.def.st = foalLimit(o, h.def.gen || 1); delete h.love; delete h.fcare;
  if (h.heir) { for (const k in h.heir.tr) h.tr[k] = Math.max(h.tr[k], Math.floor(h.heir.tr[k] * (.25 + .4 * l))); h.lvl = Math.max(h.lvl, 1 + Math.floor((h.heir.lvl - 1) * (.2 + .3 * l))); delete h.heir; }
  return n;
}
function breedFoal(aId, bId, genesIdx, name) {
  const A = horseDef(aId), B = genesIdx != null ? S.genes[genesIdx].def : horseDef(bId);
  const pa = S.horses[aId], pb = genesIdx != null ? null : S.horses[bId], G2 = genesIdx != null ? S.genes[genesIdx] : null, ida = lineOf(aId), idb = pb ? lineOf(bId) : { id: 'f:' + (G2.from || '') + ':' + G2.name, anc: B.anc || [] };
  const def = mixGenes(A, B, { love: (parentCare(pa) + (pb ? parentCare(pb) : .6)) / 2, kin: isKin(ida, idb) }); def.parents = [pa.name, G2 ? G2.name : pb.name];
  def.anc = [ida.id, idb.id, ...ida.anc.slice(0, 2), ...idb.anc.slice(0, 2)];
  const id = 'h' + (++S.hseq);
  S.horses[id] = newHorseState(id, def, name); Object.assign(S.horses[id], { foal: 1, born: now(), boost: 0, love: 0 });
  { const P = [pa, pb].filter(Boolean), av = f => P.reduce((a, h) => a + f(h), 0) / P.length; S.horses[id].heir = { lvl: Math.round(av(h => horseLvl(h))), tr: Object.fromEntries(Object.keys(pa.tr).map(k => [k, Math.max(...P.map(h => h.tr[k]))])) }; }
  S.horses[aId].cool = now() + 2 * 864e5; if (bId) S.horses[bId].cool = now() + 2 * 864e5;
  if (genesIdx != null) S.genes.splice(genesIdx, 1);
  S.st.foals++; chron(null, `Fohlen ${S.horses[id].name} ist geboren`, 'foal'); checkBadges();
  return id;
}

// ---------- Zähler, Missionen, Woche ----------
function ensureDaily() {
  const d = dayKey();
  if (S.mis.day !== d) S.mis = { day: d, list: genMissions(d), prog: {}, claimed: [], bonus: false };
  const w = weekKey();
  if (S.wk.week !== w) S.wk = { week: w, prog: {}, claimed: false, team: false, mi: seedOf(w) % WEEKLY.length, hc: [], duo: false };
  if (S.league.week !== w) S.league = { tier: S.league.tier || 0, week: w, best: [0, 0, 0], won: false };
}
function genMissions(d) {
  const r = rng(seedOf(d + (NET.id || S.player.name))), hasFoal = Object.values(S.horses).some(h => h.foal);
  const pool = MISSIONS.filter(m => (!m.friend || NET.friend) && (m.k !== 'ghost' || feat('geist')) && (!m.foal || hasFoal) && (!m.need || m.need())), out = [];
  while (out.length < 3 && pool.length) { const m = pool.splice(Math.floor(r() * pool.length), 1)[0]; let n = m.n[Math.floor(r() * m.n.length)]; if (m.scale) n = Math.round(n * (1 + Math.floor(S.maxL / LPW) * .12) / 50) * 50; out.push({ k: m.k, n, d: m.d.replace('{n}', fmt(n)) }); }
  return out;
}
function track(k, n) {
  if (!S) return; n = n == null ? 1 : n; ensureDaily();
  S.mis.prog[k] = (S.mis.prog[k] || 0) + n; S.wk.prog[k] = (S.wk.prog[k] || 0) + n;
  S.st[k] = (S.st[k] || 0) + n;
  if (k === 'care') blitzCare();
}
function missionReward() { return 80 + 15 * Math.floor(S.maxL / LPW); }
function claimMission(i) {
  const m = S.mis.list[i]; if (!m || S.mis.claimed.includes(i) || (S.mis.prog[m.k] || 0) < m.n) return false;
  S.mis.claimed.push(i); const c = missionReward(); S.coins += c; addSeasonXp(60); addHuf(HUF_SRC.mission); addBlitz(BLITZ_PTS.mission); let txt = `+${fmt(c)} Münzen · +1 Hufeisen · +${BLITZ_PTS.mission} Blitz-Punkte`;
  if (S.mis.claimed.length === 3 && !S.mis.bonus) { S.mis.bonus = true; S.gems += 1; addHuf(HUF_SRC.allThree); addShard(DREAM_SRC.missions); const sid = grantRandomSticker({}); txt += ` · Alle Missionen geschafft: +1 Traumsplitter, +1 Edelstein, +1 Hufeisen und ein Sticker (${STICKER[sid].n})!`; }
  save(); return txt;
}
function weeklyMission() { const m = WEEKLY[S.wk.mi]; return { k: m.k, n: m.n, d: m.d.replace('{n}', fmt(m.n)) }; }
function teamGoal() { const g = TEAM_GOALS[seedOf(S.wk.week + 'team') % TEAM_GOALS.length]; const n = g.k === 'coins' ? Math.round(g.n * (1 + Math.floor(S.maxL / LPW) * .08) / 1000) * 1000 : g.n; return { k: g.k, n, d: g.d.replace('{n}', fmt(n)) }; }

// ---------- Liga ----------
function leagueRaces() {
  const r = rng(seedOf(S.league.week + 'liga')), hi = Math.max(0, Math.min(S.maxL, NLEV - 1)), lo = Math.max(0, hi - 8), out = [];
  while (out.length < 3) { const L = lo + Math.floor(r() * (hi - lo + 1)); if (!out.includes(L) || hi - lo < 2) out.push(L); }
  return out;
}
function leaguePoints(coins, place, stars) { return Math.round(coins + [300, 150, 75, 0][place - 1] + stars * 100); }
function leagueTotal() { return S.league.best.reduce((a, b) => a + b, 0); }

// ---------- Tägliche Treue ----------
function dailyLogin() {
  const d = dayKey(), s = S.streak; if (s.last === d) return null;
  const w = weekKey(); if (s.fweek !== w) { s.freeze = 2; s.fweek = w; }
  let saved = 0;
  if (!s.last) s.n = 1;
  else { const gap = daysBetween(s.last, d); if (gap === 1) s.n++; else if (gap - 1 <= s.freeze) { saved = gap - 1; s.freeze -= saved; s.n++; } else s.n = 1; }
  s.last = d; s.best = Math.max(s.best || 0, s.n);
  const coins = 50 + Math.min(s.n, 7) * 30, gems = s.n % 7 === 0 ? 2 : 0; addSeasonXp(50); addHuf(HUF_SRC.login); addBlitz(BLITZ_PTS.login);
  if ([7, 14, 30, 50, 100, 200, 365].includes(s.n)) chron('streak' + s.n + s.last, `${s.n} Tage in Folge dabei`, 'heart');
  S.coins += coins; S.gems += gems; checkBadges(); save();
  return { n: s.n, coins, gems, saved, freeze: s.freeze };
}

// ---------- Sammelalbum ----------
function albumCount() { return STICKERS.filter(s => S.album[s.id]).length; }
function grantSticker(id) {
  if (!STICKER[id]) return null;
  const isNew = !S.album[id]; S.album[id] = (S.album[id] || 0) + 1;
  ALBUM.forEach(p => {
    if (S.albumDone[p.id]) return;
    if (STICKERS.filter(s => s.page === p.id).every(s => S.album[s.id])) { S.albumDone[p.id] = 1; chron('album' + p.id, `Album-Seite „${p.n}“ komplett`, 'book'); S.gems += p.reward.gems || 0; S.coins += p.reward.coins || 0; modal(`<div class="center"><span class="ic big">${ico('book')}</span><h2>Seite komplett!</h2><p>„${esc(p.n)}“ ist voll. Belohnung: ${p.reward.gems} Edelsteine${p.reward.coins ? ` und ${fmt(p.reward.coins)} Münzen` : ''}.</p><div class="acts"><button class="btn" data-m="ok">Juhu!</button></div></div>`); }
  });
  checkBadges(); return { id, isNew };
}
function grantRandomSticker(ctx) {
  const r = Math.random(), open = WORLDS.map((w, i) => i).filter(i => lvOpen(i * LPW));
  let pool;
  if (ctx.ev && r < .7) pool = STICKERS.filter(s => s.ev === ctx.ev);
  else if (ctx.wi != null && ctx.wi >= 0 && r < .35) pool = [STICKER['l_' + WORLDS[ctx.wi].id]];
  else if (r < .45) pool = STICKERS.filter(s => s.page === 'rassen' && !['herz', 'schnee'].includes(s.h));
  else if (r < .55) pool = STICKERS.filter(s => s.page === 'glitzer');
  else pool = open.map(i => STICKER['l_' + WORLDS[i].id]);
  const s = pick(pool); grantSticker(s.id); return s.id;
}

// ---------- Abzeichen ----------
function worldDone(i) { for (let k = 0; k < LPW; k++) if (!S.lv[i * LPW + k]) return false; return true; }
function badgeValue(b) {
  switch (b.key) {
    case 'starsTotal': return Object.values(S.lv).reduce((a, x) => a + x, 0);
    case 'world': return worldDone(b.v) ? 1 : 0;
    case 'horses': return Object.keys(S.horses).length;
    case 'stickers': return albumCount();
    case 'flevel': { const f = bestFriend(); return f ? friendLevel(f.xp) : 0; }
    case 'items': return Object.keys(S.looks).length;
    case 'built': return Object.values(S.park).filter(l => l > 0).length;
    case 'maxed': return BUILD.filter(b2 => (S.park[b2.id] || 0) >= b2.max).length;
    case 'tier': return S.league.tier || 0;
    case 'tricksKnown': return Math.max(0, ...Object.values(S.horses).map(h => tricksOf(h).length));
    case 'event': return S.seen.events[b.v] ? 1 : 0;
    case 'sets': return setsOwnedFull();
    case 'streakBest': return S.streak.best || 0;
    case 'helpStars': return S.help.stars; case 'kuer': return S.st.kuer || 0;
    default: { const v = rpgBadgeValue(b.key); return v != null ? v : S.st[b.key] || 0; }
  }
}
function badgeDone(b) { const v = badgeValue(b); return (b.key === 'world' || b.key === 'event') ? v >= 1 : v >= b.v; }
let badgeQueue = [];
function checkBadges() {
  if (!S) return;
  BADGES.forEach(b => {
    if (S.badges[b.id] || !badgeDone(b)) return;
    S.badges[b.id] = dayKey(); S.coins += b.rw.coins || 0; S.gems += b.rw.gems || 0; badgeQueue.push(b);
  });
  if (badgeQueue.length) { const b = badgeQueue.shift(); toast(`Abzeichen: ${b.n}!${badgeQueue.length ? ` (+${badgeQueue.length} weitere)` : ''}`); badgeQueue = []; }
}

// ---------- Freundschafts-Meilensteine ----------
// Die großen Geschenke gibt es einmal, für die Stufe der engsten Freundschaft. Jede weitere Freundschaft feiert ihre Stufen mit einem kleinen.
function checkFriendMilestones() {
  if (!S || !NET.friends.length) return;
  if (!S.fr.lv) { const f = NET.friends[0]; S.fr.lv = { [f.id]: Math.min(S.fr.claimed, friendLevel(f.xp)) }; } // Stand aus der Zeit mit nur einer Freundin
  let any = false;
  NET.friends.forEach(fr => {
    const l = friendLevel(fr.xp), f = lookFromPublic(fr.public || { name: fr.name });
    while ((S.fr.lv[fr.id] || 0) < l) {
      const lvl = S.fr.lv[fr.id] = (S.fr.lv[fr.id] || 0) + 1; let g; any = true;
      if (lvl > S.fr.claimed) {
        S.fr.claimed = lvl; g = FGIFT[lvl];
        if (g.t === 'coins') S.coins += g.v; if (g.t === 'gems') S.gems += g.v;
        if (g.t === 'item') { ownItem(g.v); if (g.gems) S.gems += g.gems; }
        if (g.t === 'horse' && !Object.values(S.horses).some(h => h.def.market === g.v)) { const id = 'h' + (++S.hseq); S.horses[id] = newHorseState(id, defFromMarket(HORSE[g.v])); S.horses[id].gift = 1; }
      } else { g = { t: 'coins', v: 100 * lvl, d: `${fmt(100 * lvl)} Münzen` }; S.coins += g.v; }
      modal(`<div class="center"><div class="duo"><canvas class="g1" width="180" height="180"></canvas><canvas class="g2" width="180" height="180"></canvas></div>
        <h2>Freundschaft Stufe ${lvl}!</h2><p class="muted">Du und ${esc(fr.name)} seid ein super Team. Du bekommst:</p>
        <div class="card row" style="justify-content:center"><span class="ic">${g.t === 'coins' ? ico('coin') : g.t === 'gems' ? ico('gem') : g.t === 'item' ? itemIco(ITEMS[g.v]) : ico('heart', '#ff5fa2')}</span><b class="f" style="font-size:19px">${esc(g.d)}</b></div>
        <div class="acts"><button class="btn" data-m="ok">Danke!</button></div></div>`,
        { open: m => { drawGirl(m.querySelector('.g1').getContext('2d'), 90, 86, .85, meLook(), { t: 1 }); drawGirl(m.querySelector('.g2').getContext('2d'), 90, 86, .85, f, { t: 1 }); } });
    }
  });
  if (any) SFX.win();
  checkBadges(); save();
}

// ---------- Post auspacken ----------
function giftBoost() { return 1 + (S.park.picknick || 0) * .15; }
function applyInbox(it) {
  const p = it.payload || {}, f = it.from, h = horseState(), gb = giftBoost();
  const x = rpgInbox(it) || werkInbox(it); if (x) { checkBadges(); save(); return x; }
  const r = { title: '', text: '', ico: 'gift' };
  switch (it.type) {
    case 'linked': Object.assign(r, { title: `${f} ist jetzt mit dir verbunden!`, text: 'Ab jetzt könnt ihr euch Geschenke, Briefe, Sticker und eigene Nachrichten schicken.', ico: 'link' }); chron(null, `Mit ${f} verbunden`, 'link'); break;
    case 'tourney': Object.assign(r, { title: `Familienturnier: ${p.name || 'Turnier'}`, text: `Es geht los! Drei Rennen, ${p.days || 3} Tage lang. Es zählt immer das beste Ergebnis. Du findest es unter Ziele → Turnier.`, ico: 'trophy', go: 'turnier' }); refreshTourney(); break;
    case 'blitz': Object.assign(r, { title: `Blitz-Event: ${p.n || 'Überraschung'}`, text: `${(BLITZ_BY[p.id] || {}).d || ''} Mehr unter Ziele → Blitz.`, ico: 'sparkle', go: 'blitz' }); break;
    case 'gift': {
      const g = GIFTS.find(x => x.id === p.kind) || {}; r.title = `${f} schenkt dir: ${p.label || g.n || 'ein Geschenk'}`;
      if (p.kind === 'basket') { addCare(h, 'futter', 30 * gb); addCare(h, 'liebe', 20 * gb); r.text = `${h.name} freut sich riesig über die Karotten!`; r.ico = 'carrot'; }
      if (p.kind === 'treats') { addCare(h, 'liebe', 40 * gb); addBond(h, Math.round(10 * gb)); r.text = `${h.name} liebt die Leckerli!`; r.ico = 'treats'; }
      if (p.kind === 'luck') { S.buff = { v: .2, n: 1, d: `Glücksbringer von ${f}: +20 % Münzen im nächsten Rennen` }; r.text = 'Dein nächstes Rennen bringt 20 % mehr Münzen.'; r.ico = 'clover'; }
      if (p.kind === 'power') { S.boost = { from: f }; r.text = 'Du startest das nächste Rennen mit Magnet und Schild.'; r.ico = 'shield'; }
      if (p.kind === 'deko') { S.deko.push({ k: p.k, from: f }); r.text = `${(DEKO.find(d => d.id === p.k) || {}).n || 'Deko'} steht jetzt in deinem Pferdepark.`; r.ico = 'flowers'; }
      if (p.kind === 'egg') { const pool = ITEM_LIST.filter(i => i.price > 0 && i.price <= 3500 && !i.ev && !haveR(i.id)); if (pool.length) { const i = pick(pool); ownItem(i.id); r.text = `Im Ei steckt: ${i.n}!`; r.item = i.id; } else { S.coins += 500; r.text = 'Im Ei stecken 500 Münzen!'; } r.ico = 'egg'; }
      if (p.kind === 'bond' && ITEMS[p.id] && ITEMS[p.id].src === 'bond') { const got = grantItem(p.id, ITEMS[p.id].r0); r.text = got && got.kind === 'dust' ? `${ITEMS[p.id].n} hattest du schon. Dafür gibt es ${got.dust} Sternenstaub.` : `${ITEMS[p.id].n} – so etwas kann man nicht kaufen, nur geschenkt bekommen!`; r.item = p.id; r.ico = 'gift'; chron('bond' + p.id, `Freundschaftsstück von ${f}: ${ITEMS[p.id].n}`, 'heart'); }
      if (p.kind === 'item' && ITEMS[p.id]) { ownItem(p.id); S.fr.wishes = S.fr.wishes.filter(w => w !== p.id); r.text = `${ITEMS[p.id].n} – direkt von deinem Wunschzettel!`; r.item = p.id; }
      break;
    }
    case 'shard': addShard(DREAM_SRC.friend); S.dream.mail = dayKey(); Object.assign(r, { title: `${f} schenkt dir einen Traumsplitter!`, text: S.dream.id ? `Für dein Traumstück „${ITEMS[S.dream.id].n}“: ${Math.min(S.dream.n, dreamNeed(S.dream.id))} von ${dreamNeed(S.dream.id)}${dreamReady() ? ' – es ist fertig! Hol es dir im Shop.' : '.'}` : 'Such dir im Shop ein Traumstück aus, dann zählt er dafür.', ico: 'dream' }); break;
    case 'coins': S.coins += Math.max(0, Math.min(5000, p.n | 0)); Object.assign(r, { title: `${f} schenkt dir ${fmt(p.n)} Münzen!`, ico: 'coin' }); break;
    case 'sticker': { const g = grantSticker(p.id); Object.assign(r, { title: `${f} schenkt dir einen Sticker!`, text: g && g.isNew ? 'Er ist neu in deinem Album!' : 'Den hattest du schon – jetzt hast du ihn doppelt zum Tauschen.', sticker: p.id, ico: 'book' }); break; }
    case 'letter': Object.assign(r, { title: `Ein Brief von ${f}`, letter: p, ico: 'letter' }); break;
    case 'hearts': addCare(h, 'liebe', 5 * (p.n || 1)); Object.assign(r, { title: `${f} war auf deinem Hof!`, text: `Auf dem Hof liegen ${p.n || 1} Herzchen für dich. ${h.name} ist ganz gerührt.`, ico: 'visit' }); break;
    case 'care': { const hh = S.horses[p.hid]; if (hh && ['futter', 'wasser', 'liebe'].includes(p.k)) addCare(hh, p.k, Math.min(30, p.v | 0) * gb); Object.assign(r, { title: `${f} hat sich um ${hh ? hh.name : 'dein Pferd'} gekümmert`, text: { futter: 'Es gab frisches Futter.', wasser: 'Es gab frisches Wasser.', liebe: 'Es gab lange Streicheleinheiten.' }[p.k] || '', ico: 'heart' }); break; }
    case 'ghostbeat': Object.assign(r, { title: `${f} hat deine Bestzeit geknackt!`, text: `„${p.name}“ gehört dir gerade nicht mehr. Holst du dir die Bestzeit zurück?`, ico: 'ghost', race: p.L }); break;
    case 'genes': S.genes.push({ def: p.def, name: p.name, from: f, t: now() }); Object.assign(r, { title: `${f} schenkt dir einen Zuchtgutschein`, text: `Du darfst ${p.name} für ein Fohlen nutzen. Du brauchst dafür einen Fohlenstall im Park.`, ico: 'foal' }); break;
    default: Object.assign(r, { title: `Post von ${f}` });
  }
  checkBadges(); save(); return r;
}

// ---------- öffentliches Profil (sieht die Freundin) ----------
function publicProfile() {
  const hs = horseState();
  return {
    name: S.player.name, girl: S.player.girl, avatar: S.player.avatar, eq: lookEq(), custom: S.custom,
    active: { id: S.active, name: hs.name, def: hs.def },
    horses: Object.values(S.horses).slice(0, 40).map(h => ({ id: h.id, name: h.name, def: h.def, care: h.care, t: h.t, foal: h.foal ? foalProgress(h) : 0, bond: bondLevel(h), lvl: h.lvl, asc: h.asc })),
    park: S.park, deko: S.deko.slice(-12), stars: Object.values(S.lv).reduce((a, b) => a + b, 0), maxL: S.maxL, maxC: cityOpen() ? S.maxC : -1, tier: S.league.tier,
    album: Object.keys(S.album), dups: Object.keys(S.album).filter(k => S.album[k] > 1), badges: Object.keys(S.badges).length,
    wishes: S.fr.wishes, league: leagueTotal(), streak: S.streak.n, v: APP_VERSION,
    rar: Object.fromEntries(Object.entries(lookEq()).map(([k, id]) => [k, lookR(id)])), gs: gearScore(), hero: S.hero.max, tower: S.tower.best,
    season: { id: S.season.id, xp: S.season.xp, tier: seasonTier() }, bosses: rpgBadgeValue('bossKinds'), tamed: rpgBadgeValue('tamed'), lvl: hs.lvl, asc: hs.asc,
    own: Object.fromEntries([...new Set([...Object.keys(S.owned), ...Object.keys(S.truhe), ...S.wait.map(x => x.id)])].filter(k => ITEMS[k] && (ITEMS[k].price > 0 || ITEMS[k].uniq) && !ITEMS[k].ev && !ITEMS[k].big).map(k => [k, haveR(k)])),
    ...routinePublic(), ...dreamPublic()
  };
}
