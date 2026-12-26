'use strict';
// ===================== Testkoffer: nur in der Beta (BETA=1) =====================
// Fertige Spielstände für jede Etappe, damit man auch das späte Spiel ausprobieren kann. Echte Spielstände liegen auf einem anderen Server.
const KSTAND = [
  { id: 'start', n: 'Ganz am Anfang', d: 'Frisches Spiel, erstes Pferd', w: 0, c: 0, lvl: 1, r: 1, coins: 150, gems: 0, help: 0, park: 1, mehr: [] },
  { id: 'zwei', n: 'Nach zwei Wochen', d: 'Fünf Länder, Pferd Stufe 8', w: 25, c: 0, lvl: 8, r: 2, coins: 9000, gems: 12, help: 3, park: 2, mehr: ['shetty'] },
  { id: 'mitte', n: 'Mitten im Spiel', d: 'Halbe Weltreise, Städte offen', w: 65, c: 6, lvl: 22, r: 3, coins: 40000, gems: 40, help: 9, park: 3, mehr: ['shetty', 'iceland', 'arab'] },
  { id: 'ende', n: 'Ganz weit hinten', d: 'Alles offen, Pferd Stufe 50', w: 999, c: 60, lvl: 50, r: 4, coins: 250000, gems: 150, help: 20, park: 5, mehr: ['shetty', 'iceland', 'arab'] }
];
function kLoad(id) {
  const k = KSTAND.find(x => x.id === id), p = S.player, keep = { set: S.set, seen: Object.assign({}, S.seen, { stories: {}, events: {} }) }, r = rng(seedOf(id + now()));
  S = newSave(p.name, p.girl, p.avatar, horseState().name); Object.assign(S, keep, { coins: k.coins, gems: k.gems }); S.seen.v32 = 1; delete S.seen.map;
  const hs = horseState(), W = Math.min(k.w, NLEV - 1), C = Math.min(k.c, NCITY - 1), star = L => { S.lv[L] = r() < .3 ? 3 : r() < .6 ? 2 : 1; };
  for (let L = 0; L < W; L++) { star(L); if (L % LPW < 3 || L < W * .6) hs.trip[Math.floor(L / LPW)] = [(tripMask(hs, Math.floor(L / LPW)) | 1 << L % LPW), dayKey()]; } S.maxL = W;
  if (cityOpen()) { for (let i = 0; i < C; i++) { star(CL0 + i); hs.trip[CITY0 + Math.floor(i / LPW)] = [(tripMask(hs, CITY0 + Math.floor(i / LPW)) | 1 << i % LPW), dayKey()]; } S.maxC = C; }
  hs.lvl = k.lvl; hs.sch = k.lvl > 5 ? SCHOOL_ALL : 0; hs.bond = k.lvl * 12; for (const s in hs.tr) hs.tr[s] = Math.min(8, Math.floor(k.lvl / 6));
  S.st.races = W * 3 + C * 3; S.st.wins = W + C; S.help.stars = k.help; S.help.rooms = {}; for (let i = 0; i < k.help; i++) { const q = ['kueche', 'kinder', 'wohn', 'wasch'][[0, 0, 1, 0, 1, 2, 0, 1, 3][i % 9]]; S.help.rooms[q] = (S.help.rooms[q] || 0) + 1; } for (const b of ['stall', 'fohlen', 'paddock']) if (BUILDING[b] && k.park > 1) S.park[b] = Math.min(BUILDING[b].max, k.park);
  k.mehr.forEach((m, i) => { const h2 = 'h' + (++S.hseq); S.horses[h2] = newHorseState(h2, defFromMarket(HORSE[m])); S.horses[h2].lvl = Math.max(1, Math.round(k.lvl * (.6 - i * .15))); });
  if (k.lvl > 1) for (const sl in S.eq) { const l = ITEM_LIST.filter(i => i.slot === sl && i.price > 0 && !i.ev && itemLv(i.id) <= k.lvl).sort((a, b) => itemLv(b.id) - itemLv(a.id)).slice(0, 5); if (!l.length) continue; const it = l[Math.floor(r() * l.length)]; S.owned[it.id] = k.r; S.eq[sl] = it.id; seeLook(it.id, k.r); }
  for (const h in S.horses) for (const c in S.horses[h].care) S.horses[h].care[c] = 95;
  S = normalizeSave(JSON.parse(JSON.stringify(S))); S.seen.v32 = 1; ensureDaily(); checkBadges(); closeModals(); save(); mapLast = -1; SFX.win(); goHub('race'); toast(`Spielstand „${k.n}“ ist geladen.`);
}
const KTOOL = {
  coins: ['+20.000 Münzen', 'coin', () => { S.coins += 20000; }], gems: ['+50 Edelsteine', 'gem', () => { S.gems += 50; }],
  lvl: ['Pferd +5 Stufen', 'horseshoe', () => { const h = horseState(); if (h.foal) return 'Fohlen lernen erst später.'; h.lvl = Math.min(HORSE_MAX_LVL, h.lvl + 5); }], care: ['Pferde satt und sauber', 'heart', () => { for (const h in S.horses) for (const c in S.horses[h].care) S.horses[h].care[c] = 100; }],
  world: ['Alle Strecken öffnen', 'flag', () => { S.maxL = NLEV - 1; S.maxC = NCITY - 1; }], haus: ['Alle Räume öffnen', 'house', () => { for (const w of HAUS) S.help.rooms[w.room] = HAUS_AT[LPW - 1]; S.help.stars = Math.max(S.help.stars, HAUS.length * HAUS_AT[LPW - 1]); }], raum: ['In jedem Raum ein Stern mehr', 'helfer', () => { for (const w of HAUS) S.help.rooms[w.room] = (S.help.rooms[w.room] || 0) + 1; S.help.stars += HAUS.length; }],
  foal: ['Fohlen groß werden lassen', 'foal', () => { for (const h in S.horses) if (S.horses[h].foal) S.horses[h].boost = 1e10; decayAll(); }], chest: ['Fünf Truhen', 'chest', () => { ['holz', 'silber', 'gold', 'boss', 'turm'].forEach(c => storeChest(c, {})); }],
  mats: ['Handwerksmaterial', 'staub', () => { for (const m in S.mat) S.mat[m] += 50; }], ruhe: ['Pferde ausgeruht', 'moon', () => { raceDay(); S.wind = WIND.max; }], dream: ['+20 Traumsplitter', 'dream', () => { addShard(20); }]
};
function kofferModal() {
  modal(`<div class="center"><span class="ic big">${ico('lupe', '#ffd23f')}</span><h2>Testkoffer</h2><p>Das hier ist die Beta. Probier alles aus, dein echter Spielstand ist auf einem anderen Server und bleibt, wie er ist.</p></div>
    <h3 class="sub">Spielstand laden</h3><div class="kstat">${KSTAND.map(k => `<button data-m="st" data-v="${k.id}"><b>${k.n}</b><small>${k.d}</small></button>`).join('')}</div>
    <h3 class="sub">Nachhelfen</h3><div class="wkinds">${Object.entries(KTOOL).map(([k, [n, i]]) => `<button class="chip" data-m="tool" data-v="${k}">${ico(i, '#ffc53d')}${n}</button>`).join('')}</div>
    <p class="muted small" style="margin:12px 0 0">Fehler gefunden? Merk dir, wo du warst und was du getippt hast. Das schreibst du in deine Rückmeldung im echten Spiel.</p>
    <div class="acts"><button class="btn" data-m="ok">Fertig</button></div>`, { cls: 'wide', close: () => { if (G.mode === 'hub') { updTop(); quietly(); } }, on: (k, b) => {
    if (k === 'st') { kLoad(b.dataset.v); return; } if (k !== 'tool') return; const t = KTOOL[b.dataset.v], m = t[2](); if (!m) { SFX.coin(); checkBadges(); save(); updTop(); } toast(m || t[0]); return false;
  } });
}
Object.assign(ACT_EXTRA, { koffer: () => kofferModal() });
if (CFG.beta) { const e = document.createElement('div'); e.className = 'betab'; e.textContent = 'BETA'; $('app').appendChild(e); document.title = 'Galopp Beta'; }
