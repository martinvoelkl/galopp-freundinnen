'use strict';
// ===================== 2.1: Logik für Wochenkiste, Blitz-Events, Turnier, Chronik und Rekorde =====================
// ---------- Spielstand erweitern ----------
function routineNormalize(o) {
  o.wk = o.wk || {}; if (!Array.isArray(o.wk.hc)) o.wk.hc = []; o.wk.duo = !!o.wk.duo;
  o.bz = o.bz && typeof o.bz.key === 'string' ? Object.assign({ pts: 0, claimed: [], cd: '', cp: 0 }, o.bz) : { key: '', id: '', pts: 0, claimed: [], cd: '', cp: 0 };
  o.tn = o.tn && typeof o.tn === 'object' ? o.tn : {};
  o.chron = Array.isArray(o.chron) ? o.chron : [];
  o.chronK = o.chronK || {};
  o.rec = o.rec || {};
  o.troph = Array.isArray(o.troph) ? o.troph : [];
  o.photo = Object.assign({ bg: 0, frame: 'polaroid', rider: 1, pose: 'stand', cap: '' }, o.photo || {});
  o.st = Object.assign({ blitzDone: 0, tourneys: 0, photos: 0, chat: 0 }, o.st || {});
  o.seen = o.seen || { stories: {}, events: {} };
  if (o.player && !o.seen.v21) o.seen.v21 = 'pending';
  if (o.player && !o.seen.v22) o.seen.v22 = 'pending';
  return o;
}

// ---------- Hufeisen & Wochenkiste ----------
function hufN() { return (S.wk.prog && S.wk.prog.huf) || 0; }
function addHuf(n) { ensureDaily(); S.wk.prog.huf = (S.wk.prog.huf || 0) + n; return n; }
function hufOpen() { return HUF_STAGES.filter((s, i) => hufN() >= s.n && !S.wk.hc.includes(i)).length; }
function claimHuf(i) {
  const s = HUF_STAGES[i]; if (!s || S.wk.hc.includes(i) || hufN() < s.n) return null;
  S.wk.hc.push(i); if (s.gems) S.gems += s.gems; if (s.shard) addShard(s.shard);
  const sid = s.sticker ? grantRandomSticker({}) : null, res = openChest(s.chest, { luck: i * .15 });
  if (i === HUF_STAGES.length - 1) res.fox = coinFox('chest');
  if (i === HUF_STAGES.length - 1) chron('huf' + S.wk.week, 'Die große Wochenkiste ganz geöffnet', 'horseshoe');
  checkBadges(); save(); return { s, res, gems: s.gems || 0, sid };
}
// Doppel-Ziel: es genügt, wenn eine der Freundinnen auch genug Hufeisen hat
function duoFriend() { return NET.friends.reduce((a, f) => !a || friendWk(f, 'huf') > friendWk(a, 'huf') ? f : a, null); }
function duoReady() { const f = duoFriend(); return !!f && !S.wk.duo && hufN() >= HUF_DUO && friendWk(f, 'huf') >= HUF_DUO; }
function claimDuo() {
  if (!duoReady()) return null;
  const df = duoFriend(); S.wk.duo = true; addShard(DREAM_SRC.duo); const res = openChest('gold', { luck: .4 }); res.shard = DREAM_SRC.duo; res.fox = coinFox('duo');
  chron(null, `Doppel-Ziel mit ${df.name} geschafft`, 'heart'); checkBadges(); save(); return res;
}

// ---------- Blitz-Events ----------
const NO_BLITZ = { ev: { id: '', n: '', d: '', col: '#8a6d98', ico: 'sparkle' }, key: 'aus', end: 4e12 };
function blitzNow(t) {
  if (!feat('blitz')) return NO_BLITZ;
  t = t || now();
  const o = CFG.blitz; if (o && o.until > t && BLITZ_BY[o.id]) return { ev: BLITZ_BY[o.id], key: 'x-' + o.id + '-' + o.until, end: o.until, manual: true };
  const d = new Date(t), y = d.getFullYear(), m = d.getMonth(), half = d.getDate() >= 16 ? 1 : 0, idx = y * 24 + m * 2 + half;
  return { ev: BLITZ[(idx * 5) % BLITZ.length], key: `${y}-${m + 1}-${half}`, end: (half ? new Date(y, m + 1, 1) : new Date(y, m, 16)).getTime() };
}
const blitzId = () => blitzNow().ev.id;
function blitzDaysLeft(b) { return Math.max(1, Math.ceil((b.end - now()) / 864e5)); }
function ensureBlitz() {
  const b = blitzNow();
  if (S.bz.key !== b.key) {
    const late = S.bz.key ? blitzSettle() : null;
    S.bz = { key: b.key, id: b.ev.id, pts: 0, claimed: [], cd: '', cp: 0 };
    if (late) blitzLateModal(late);
  }
  return b;
}
// Am Ende eines Events: erreichte, aber nicht abgeholte Stufen landen automatisch in der Schatzkammer
function blitzSettle() {
  const got = [];
  BLITZ_STAGES.forEach((s, i) => { if (S.bz.pts >= s.n && !S.bz.claimed.includes(i)) { blitzGive(s, true, BLITZ_BY[S.bz.id]); got.push(s.d); } });
  if (S.bz.claimed.length + got.length === BLITZ_STAGES.length && S.bz.pts >= BLITZ_STAGES[BLITZ_STAGES.length - 1].n && got.length) S.st.blitzDone = (S.st.blitzDone || 0) + 1;
  return got.length ? { n: (BLITZ_BY[S.bz.id] || {}).n || 'Blitz-Event', got } : null;
}
function blitzLateModal(x) {
  modal(`<div class="center"><span class="ic big">${ico('sparkle', '#7b61ff')}</span><h2>${esc(x.n)} ist vorbei</h2><p>Du hattest noch Belohnungen offen. Sie liegen jetzt für dich bereit:</p><p><b>${x.got.map(esc).join(' · ')}</b></p><p class="muted small">Truhen findest du im Abenteuer unter Schatzkammer.</p></div><div class="acts"><button class="btn" data-m="ok">Danke!</button></div>`);
}
function addBlitz(n) {
  if (!S) return 0; ensureBlitz(); n = Math.max(0, Math.round(n)); S.bz.pts += n;
  const r = S.rec.blitz; if (!r || S.bz.pts > r.v) S.rec.blitz = { v: S.bz.pts, d: dayKey() };
  return n;
}
function blitzOpen() { ensureBlitz(); return BLITZ_STAGES.filter((s, i) => S.bz.pts >= s.n && !S.bz.claimed.includes(i)).length; }
function blitzGive(s, silent, ev) {
  if (s.coins) S.coins += s.coins; if (s.gems) S.gems += s.gems;
  if (s.trophy) addTrophy('blitz', `${(ev || BLITZ_BY[S.bz.id] || {}).n || 'Blitz-Event'} geschafft`);
  if (s.chest) { if (silent) { storeChest(s.chest, {}); return null; } return openChest(s.chest, {}); }
  return null;
}
function claimBlitz(i) {
  ensureBlitz(); const s = BLITZ_STAGES[i];
  if (!s || S.bz.claimed.includes(i) || S.bz.pts < s.n) return null;
  S.bz.claimed.push(i); const res = blitzGive(s, false);
  if (S.bz.claimed.length === BLITZ_STAGES.length) S.st.blitzDone = (S.st.blitzDone || 0) + 1;
  checkBadges(); save(); return { s, res };
}
// Sonderregeln
function blitzLevel(I) {
  const id = blitzId();
  if (id === 'sternennacht') return Object.assign({}, I, { w: Object.assign({}, I.w, { night: 1, sky: ['#0d1440', '#3a3a7a'], part: 'shooting', aurora: 0 }) });
  if (id === 'schneegestoeber') return Object.assign({}, I, { w: Object.assign({}, I.w, { part: 'snow' }) });
  return I;
}
function blitzParams(p, X) {
  if (X || !S) return p;
  switch (blitzId()) {
    case 'muenzregen': p.coin *= 1.5; break;
    case 'rueckenwind': p.spd *= 1.1; break;
    case 'sternennacht': p.gemC *= 2; break;
    case 'huepfburg': p.jumpH *= 1.25; break;
    case 'schatzsuche': p.lootB = (p.lootB || 0) + 2; break;
  }
  return p;
}
function blitzCareMul(v) { return v > 0 && S && blitzId() === 'wellness' ? 1.5 : 1; }
function blitzCare() {
  if (blitzId() !== 'wellness') return;
  ensureBlitz(); const d = dayKey(); if (S.bz.cd !== d) { S.bz.cd = d; S.bz.cp = 0; }
  if (S.bz.cp >= BLITZ_PTS.careDay) return; S.bz.cp += BLITZ_PTS.care; addBlitz(BLITZ_PTS.care);
}
// Punkte nach einem Rennen. o: { ok, place, stars, perfect, jumps, special }
function blitzRace(o) {
  if (!feat('blitz')) { ensureBlitz(); return null; }
  const b = ensureBlitz(), id = b.ev.id; let n;
  if (o.special) n = o.ok ? BLITZ_PTS.special : 5;
  else n = o.ok ? BLITZ_PTS.race + BLITZ_PTS.place[clamp(o.place, 1, 4) - 1] + o.stars * BLITZ_PTS.star : 4;
  if (id === 'schneegestoeber' && o.ok && o.perfect) n *= 2;
  if (id === 'huepfburg') n += Math.min(BLITZ_PTS.jumpMax, Math.floor((o.jumps || 0) * BLITZ_PTS.jump));
  addBlitz(n);
  const sid = id === 'glitzer' && o.ok ? grantRandomSticker({}) : null;
  return { n, sid, ev: b.ev, open: blitzOpen() };
}

// ---------- Familienturnier ----------
function tourneyNow() { const t = CFG.tourney; return t && t.id ? t : null; }
function tourneyActive() { const t = tourneyNow(); return t && now() >= t.start && now() < t.end ? t : null; }
function tnState(t) { if (!S.tn[t.id]) { S.tn[t.id] = { best: [0, 0, 0], claimed: false }; const ks = Object.keys(S.tn); if (ks.length > 6) delete S.tn[ks[0]]; } return S.tn[t.id]; }
function tourneyRace(L, coins, place, stars) {
  const t = tourneyActive(); if (!t || !t.levels) return null; const i = t.levels.indexOf(L); if (i < 0) return null;
  const pts = leaguePoints(tourneyCoins(coins), place, stars), ts = tnState(t), better = pts > ts.best[i];
  if (better) { ts.best[i] = pts; if (NET.token) api('PUT', '/api/tourney', { tid: t.id, idx: i, score: pts }).then(r => { NET.tn = { tourney: t, rows: r.rows, me: NET.id }; }).catch(() => { }); }
  return { pts, better, i, t };
}
async function refreshTourney() {
  if (!NET.token) return null;
  try { const r = await api('GET', '/api/tourney'); NET.tn = r; CFG.tourney = r.tourney ? Object.assign({}, r.tourney) : null; return r; } catch (e) { return null; }
}
function myTourneyRow() { const r = NET.tn; if (!r || !r.rows) return null; return r.rows.find(x => x.id === (r.me || NET.id)) || null; }
function tourneyClaimable() {
  const t = tourneyNow(); if (!t || now() < t.end) return false;
  const ts = S.tn[t.id]; return !!ts && !ts.claimed && ts.best.some(v => v > 0);
}
function claimTourney() {
  const t = tourneyNow(), row = myTourneyRow(); if (!tourneyClaimable() || !row) return null;
  const place = row.place || NET.tn.rows.indexOf(row) + 1, rw = TOURNEY_RW[Math.min(place, TOURNEY_RW.length) - 1], ts = S.tn[t.id];
  ts.claimed = true; S.gems += rw.gems; S.st.tourneys = (S.st.tourneys || 0) + 1;
  addTrophy(rw.trophy, `${t.name}: ${place}. Platz`);
  const res = openChest(rw.chest, { luck: place === 1 ? .6 : .2 });
  checkBadges(); save(); return { place, rw, res };
}

// ---------- Chronik, Pokale, Rekorde ----------
function chron(key, txt, icon) {
  if (!S) return; if (key) { if (S.chronK[key]) return; S.chronK[key] = 1; }
  S.chron.push({ d: dayKey(), t: now(), txt: String(txt).slice(0, 120), ico: icon || 'star' });
  if (S.chron.length > 300) S.chron.splice(0, S.chron.length - 300);
}
function addTrophy(k, n) { S.troph.push({ k, n: String(n).slice(0, 60), d: dayKey() }); if (S.troph.length > 120) S.troph.shift(); chron(null, `Pokal gewonnen: ${n}`, 'trophy'); }
// Eigene Einträge plus alle Abzeichen mit Datum – so ist die Chronik auch für ältere Spielstände schon gefüllt
function chronList() {
  const out = S.chron.map(c => ({ d: c.d, t: c.t || 0, txt: c.txt, ico: c.ico || 'star' }));
  BADGES.forEach(b => { const d = S.badges[b.id]; if (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)) out.push({ d, t: 0, txt: b.n, ico: 'medal' }); });
  return out.sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : (b.t || 0) - (a.t || 0)));
}
function recRace(o) {
  const nw = [];
  ['coins', 'jumps', 'turbo'].forEach(k => { const v = Math.round(o[k] || 0), cur = S.rec[k]; if (v > 0 && (!cur || v > cur.v)) { if (cur && cur.v > 0) nw.push(k); S.rec[k] = { v, d: dayKey() }; } });
  return nw;
}
function recordRows() {
  const own = RECORDS.map(r => ({ n: r.n, ico: r.ico, v: S.rec[r.k] ? fmt(S.rec[r.k].v) + (r.unit || '') : '–', d: S.rec[r.k] ? S.rec[r.k].d : '' }));
  const stars = Object.values(S.lv).reduce((a, b) => a + b, 0);
  return own.concat([
    { n: 'Längste Serie', ico: 'heart', v: `${S.streak.best || 0} Tag${(S.streak.best || 0) === 1 ? '' : 'e'}` },
    { n: 'Höchstes Turm-Stockwerk', ico: 'tower', v: fmt(S.tower.best || 0) },
    { n: 'Höchste Pferdestufe', ico: 'horseshoe', v: fmt(rpgBadgeValue('horseLvl')) },
    { n: 'Ausrüstungswert', ico: 'shield', v: fmt(gearScore()) },
    { n: 'Rennen / Siege', ico: 'flag', v: `${fmt(S.st.races || 0)} / ${fmt(S.st.wins || 0)}` },
    { n: 'Sterne', ico: 'star', v: fmt(stars) },
    { n: 'Pferde im Stall', ico: 'foal', v: fmt(Object.keys(S.horses).length) },
    { n: 'Sticker im Album', ico: 'book', v: fmt(albumCount()) }
  ]);
}
function routinePublic() {
  return {
    chron: chronList().slice(0, 6).map(c => ({ d: c.d, txt: c.txt, ico: c.ico })),
    troph: S.troph.slice(-24).map(t => ({ k: t.k, n: t.n, d: t.d })), cups: S.st.cups || 0,
    rec: Object.fromEntries(Object.keys(S.rec).map(k => [k, S.rec[k].v])), blitz: { key: S.bz.key, pts: S.bz.pts }
  };
}
function trophyIco(k, size) { return ico('pokal', TROPHY_COL[k] || '#ffc53d').replace('<svg', `<svg style="width:${size || 40}px;height:${size || 40}px"`); }
