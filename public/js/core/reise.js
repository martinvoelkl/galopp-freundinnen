'use strict';
// ===================== Reise pro Pferd: Stempel, Schule und Gaben im Spielstand =====================
// h.trip: { Land: [erledigte Rennen als Bits, Tag des ersten Sieges] }, h.sch: Lektionen als Bits, h.gab: Gaben
function tripNormalize(o, old) {
  for (const h of Object.values(o.horses || {})) { h.trip = h.trip || {}; h.sch = h.sch || 0; h.gab = Array.isArray(h.gab) ? h.gab.filter(g => GABE[g]) : []; }
  if (!old) return;
  // Bisher hatte die Reise kein eigenes Pferd: Sie gehört dem, das am weitesten ist. Alle anderen fangen ihre eigene an.
  const m = Object.values(o.horses).filter(h => !h.foal).sort((a, b) => (b.asc || 0) - (a.asc || 0) || (b.lvl || 1) - (a.lvl || 1) || (b.bond || 0) - (a.bond || 0))[0]; if (!m) return;
  for (const L in o.lv) if (o.lv[L] && WORLDS[Math.floor(L / LPW)]) { const wi = Math.floor(L / LPW); m.trip[wi] = [(m.trip[wi] ? m.trip[wi][0] : 0) | 1 << L % LPW, '']; }
}
const TRIP_FULL = (1 << LPW) - 1;
const tripMask = (hs, wi) => hs.trip[wi] ? hs.trip[wi][0] : 0;
const tripWon = (hs, L) => !!(tripMask(hs, Math.floor(L / LPW)) >> L % LPW & 1);
const tripN = (hs, a, b) => Object.keys(hs.trip).filter(w => +w >= (a || 0) && +w <= (b == null ? 999 : b)).length;
const tripGoldN = hs => Object.values(hs.trip).filter(x => x[0] === TRIP_FULL).length;
const tripTitle = hs => { const n = tripN(hs), t = TRIP_TITLES.find(x => n >= x[0]); return t ? t[1] : ''; };
// Wohin geht die Reise dieses Pferdes? Erst das nächste Land ohne Stempel, dann das nächste neue Rennen, zuletzt goldene Stempel.
function tripNext(hs, t) {
  if (t === 'h') return hausNext(hs);
  const [lo, hi] = trackOf(t === 'c' || t === true ? CITY0 : 0), at = mapCur(lo); let gold = -1; if (at < 0) return -1;
  for (let wi = lo; wi <= hi && worldOpen(wi); wi++) {
    const m = tripMask(hs, wi), fr = Math.floor(at / LPW) === wi && !S.lv[at];
    if (!m) return fr ? at : wi * LPW;
    if (m !== TRIP_FULL && gold < 0) { let i = 0; while (m >> i & 1) i++; if (lvOpen(wi * LPW + i)) gold = wi * LPW + i; }
  }
  if (worldOpen(Math.floor(at / LPW)) && (!S.lv[at] || gold < 0)) return at; if (gold >= 0) return gold;
  let wi = Math.floor(at / LPW); while (wi > lo && !worldOpen(wi)) wi--; return wi * LPW + LPW - 1; // das nächste Land wird erst noch entdeckt
}
// Im Riesenhaus: erst ein neues Rennen, dann ein fehlender Stempel, sonst das letzte offene Rennen im Raum. -1, wenn alles zu ist.
function roomNext(hs, wi) { const n = [0, 1, 2, 3, 4].filter(i => lvOpen(wi * LPW + i)); if (!n.length) return -1; const m = tripMask(hs, wi), a = n.find(i => !S.lv[wi * LPW + i]), b = n.find(i => !(m >> i & 1)); return wi * LPW + (a != null ? a : b != null ? b : n[n.length - 1]); }
function hausNext(hs) { const W = (HROOM >= 0 && hausOpen(HROOM) ? [HROOM] : HAUS.map((w, k) => HAUS0 + k)).map(wi => roomNext(hs, wi)).filter(L => L >= 0); if (!W.length) return -1; const a = W.find(L => !S.lv[L]), b = W.find(L => !tripWon(hs, L)); return a != null ? a : b != null ? b : W[0]; }
// Nach einem Sieg: Stempel ins Reisebuch dieses Pferdes. Gibt zurück, was neu ist.
function tripWin(hs, L) {
  const wi = Math.floor(L / LPW), was = tripMask(hs, wi); if (was >> L % LPW & 1) return null;
  const m = was | 1 << L % LPW, stamp = !was, gold = m === TRIP_FULL, g0 = gabeOpen(hs); hs.trip[wi] = [m, stamp ? dayKey() : hs.trip[wi][1]];
  const l0 = hs.lvl, x = TRIP_XP.win + (stamp ? TRIP_XP.stamp : 0) + (gold ? TRIP_XP.gold : 0), xp = x * horseXpMul(hs); addHorseXp(hs, x); addBond(hs, stamp ? 5 : gold ? 10 : 1);
  return { wi, L, stamp, gold, xp, up: hs.lvl > l0, left: LPW - bitN(m), gabe: gabeOpen(hs) > g0 };
}
const bitN = m => { let n = 0; for (; m; m &= m - 1) n++; return n; };

// ---------- Gaben ----------
const gabeEarned = hs => GABE_AT.filter(n => tripN(hs) >= n).length;
const gabeOpen = hs => hs.foal || !feat('gaben') ? 0 : Math.max(0, gabeEarned(hs) - hs.gab.length);
const hasGabe = (hs, id) => !!hs.gab && hs.gab.includes(id);
// Drei Vorschläge, für jedes Pferd andere. Sie bleiben gleich, bis man sich entscheidet.
function gabeOffer(hs) { const r = rng(seedOf(S.created + hs.id + ':' + hs.gab.length)), pool = GABEN.filter(g => !hs.gab.includes(g.id) && (g.id !== 'stadt' || cityOpen())), out = []; while (out.length < 3) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]); return out; }
function takeGabe(hs, id) { if (gabeOpen(hs) < 1 || !gabeOffer(hs).some(g => g.id === id)) return false; hs.gab.push(id); chron(null, `${hs.name} hat eine Gabe: ${GABE[id].n}`, 'sparkle'); save(); return true; }
function gabenParams(p, hs, w, X) { for (const id of hs.gab || []) { const g = GABE[id]; if (g && g.p) g.p(p, w, X); } return p; }

// ---------- Pferdeschule ----------
const schoolDone = hs => hs.sch === SCHOOL_ALL;
const schoolOpen = hs => feat('schule') && !hs.foal && !hs.asc && !schoolDone(hs) && (hs.sch > 0 || hs.lvl <= SCHOOL_MAX || !tripN(hs));
const schoolNext = hs => LESSONS.findIndex((l, i) => !(hs.sch >> i & 1));
function tripBadge(key) {
  const H = Object.values(S.horses), n = H.map(h => tripN(h)).sort((a, b) => b - a);
  switch (key) {
    case 'firstDays': return S.seen.dabei ? 1 : 0;
    case 'schoolDone': return H.filter(schoolDone).length;
    case 'tripBest': return n[0] || 0;
    case 'tripTwo': return n[1] || 0;
    case 'tripGold': return Math.max(0, ...H.map(tripGoldN));
    default: return null;
  }
}
