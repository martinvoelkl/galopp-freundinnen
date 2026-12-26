'use strict';
// ===================== 2.3: Logik für Traumstück und Freundschaftsstücke =====================
function dreamNormalize(o) {
  o.dream = Object.assign({ id: null, n: 0, got: 0, all: 0, boss: '', mail: '', out: {}, leg: 0 }, o.dream || {}); // n = Splitter, got = erfüllte Traumstücke, all = je gesammelt, boss/mail = Tag des letzten, out = verschenkte Freundschaftsstücke, leg = Zeitpunkt des letzten legendären Truhenfunds
  if (o.dream.id && (!ITEMS[o.dream.id] || ((o.owned || {})[o.dream.id] || 0) >= 4)) o.dream.id = null;
  o.seen = o.seen || { stories: {}, events: {} };
  if (o.player && !o.seen.v23) o.seen.v23 = 'pending';
  if (o.player && !o.seen.v28) o.seen.v28 = 'pending';
  return o;
}
function dreamNeed(id) { const it = ITEMS[id]; return !it ? DREAM_NEED.einzel : it.uniq ? DREAM_NEED.einzel : it.price >= TOP_PRICE ? DREAM_NEED.einzel : it.price >= 5000 ? DREAM_NEED.gross : DREAM_NEED.klein; }
// Was man sich wünschen darf: Einzelstücke von Bosspferden (in offenen Ländern) und aus Abenteuern, dazu alle Shop-Teile in Legendär
function dreamPool(kind) {
  const free = i => rarOf(i.id) < 4;
  if (kind === 'boss') return ITEM_LIST.filter(i => i.src === 'boss' && free(i) && worldReleased(BOSS[i.boss].wi));
  if (kind === 'raid') return ITEM_LIST.filter(i => i.src === 'raid' && free(i));
  return ITEM_LIST.filter(i => i.price > 0 && !i.ev && free(i) && SLOTS[i.slot].g === kind).sort((a, b) => b.price - a.price);
}
function setDream(id) { if (!ITEMS[id] || rarOf(id) >= 4) return false; S.dream.id = id; save(); if (typeof queueSync === 'function') queueSync(300); return true; }
function addShard(n) { if (!S || !(n > 0)) return 0; S.dream.n += n; S.dream.all += n; return n; }
function dreamReady() { return !!S && !!S.dream.id && S.dream.n >= dreamNeed(S.dream.id); }
function claimDream() {
  if (!dreamReady()) return null;
  const id = S.dream.id, g = grantItem(id, 4); S.dream.n -= dreamNeed(id); S.dream.id = null; S.dream.got++;
  if (S.owned[id] && canWear(id)) S.eq[ITEMS[id].slot] = id; chron('dream' + S.dream.got, `Traumstück erfüllt: ${ITEMS[id].n}`, 'dream'); checkBadges(); save(); return g;
}
// Erstes besiegtes Bosspferd des Tages
function dreamBoss() { const d = dayKey(); if (S.dream.boss === d) return 0; S.dream.boss = d; return addShard(DREAM_SRC.boss); }
function dreamPublic() { return { dream: S.dream.id ? { id: S.dream.id, n: S.dream.n, need: dreamNeed(S.dream.id) } : null }; }

// ---------- Rennen am Tag: die ersten bringen volle Belohnungen ----------
function raceDay() { const d = dayKey(); if (!S.rd || S.rd.d !== d) { windEarn(S.rd, d); S.rd = { d, n: 0 }; } return S.rd; }
function fullRacesLeft() { return Math.max(0, FRESH[0] - raceDay().n); }
// zählt das Rennen mit und kürzt die Münzen, wenn heute schon viele Rennen gelaufen sind (dayMul gilt danach auch für Erfahrung und Material)
const dayMul = () => freshMul(raceDay().n);
function dayCoins(total, lines) {
  const rd = raceDay(); rd.n++; const m = dayMul(); if (m === 1 || total < 2) return total;
  const cut = Math.floor(total * (1 - m)); lines.push([`Schon ${rd.n - 1} Rennen heute: ${m === .5 ? 'die Hälfte' : 'ein Viertel'}`, -cut]); return total - cut;
}

// ---------- Freundschaftsstücke ----------
function bondNow() { return BOND_IDS[new Date().getMonth()]; }
function friendHas(id) { const p = (NET.friend && NET.friend.public) || {}; return !!(p.own && p.own[id]); }

// ---------- Optik: volle Sets ----------
function setFxOf(eq) { const a = activeSets(eq).filter(x => x.full); if (!a.length) return ''; a.sort((x, y) => y.s.items.length - x.s.items.length); return a[0].s.fx || ''; }
function legCount(rar) { let n = 0; for (const k in rar) if (rar[k] >= 4) n++; return n; }
function legCountEq(eq) { eq = eq || S.eq; let n = 0; for (const sl in eq) if (rarOf(eq[sl]) >= 4) n++; return n; }
