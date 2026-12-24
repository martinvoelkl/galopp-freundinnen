'use strict';
// ===================== Live zusammen reiten: Wettrennen, Bosspferd zu zweit, Teamlauf =====================
// Nutzt die normale Renn-Engine (race.js, boss.js), ohne an deren Modi etwas zu ändern: R.live ist nur hier gesetzt.
// Jedes Handy rechnet sein eigenes Pferd. Die Freundin kommt als Mitreiterin dazu, ihre Position wird vorausgerechnet.
const LIVE_MODE = {
  duell: { n: 'Wettrennen', ico: 'trophy', d: 'Seite an Seite: Wer ist zuerst im Ziel?', len: 13000,
    tips: ['Gleiche Strecke, gleich schnelle Pferde', 'Knapp hintereinander gibt es Windschatten', 'Stürze kosten nur Zeit'] },
  boss: { n: 'Bosspferd zu zweit', ico: 'raid', d: 'Werft gemeinsam Funkensterne, bis es müde wird.', len: 15000,
    tips: ['Ein Lebensbalken für euch beide', 'Funkensterne sammeln und Angriffen ausweichen', 'Nach einem Sturz helft ihr euch wieder auf'] },
  team: { n: 'Teamlauf', ico: 'coin', d: 'Sammelt zusammen in einen Topf und passt aufeinander auf.', len: 14000,
    tips: ['Nah beieinander zählen Münzen doppelt', 'Werft euch Schilde zu und helft euch auf', 'Kommt gemeinsam ins Ziel'] }
};
const LIVE_PU = { magnet: 1, double: 1, shield: 1, carrot: 1 }; // Power-Up-Stufen gelten hier für beide gleich
const LIVE_NEAR = 240, LIVE_SEND = 80, LIVE_POT = 1.35, LIVE_HP = 520, LIVE_FULL = 4; // LIVE_FULL: so viele Runden am Tag bringen volle Münzen
function liveSpec(o) {
  const wi = clamp(o.wi, 0, WORLDS.length - 1), li = levelInfo(wi * LPW + o.seed % LPW), k = wi < CITY0 ? wi / (CITY0 - 1) : li.D, M = LIVE_MODE[o.mode] || LIVE_MODE.duell;
  const b = BOSSES.find(x => x.wi === wi) || BOSSES[wi >= CITY0 ? (wi - CITY0) % BOSSES.length : 0], I = Object.assign({}, li, { name: M.n, len: M.len, D: .1 + .5 * k, finish: Math.min(180, li.finish) });
  return { I, M, b, hp: Math.round((LIVE_HP + 140 * k) / 10) * 10 };
}
// Beide bekommen dieselben Werte. Pferd, Kleidung und Hufspuren sieht man, sie bringen hier aber keinen Vorteil.
function livePar(mode, D, P0) {
  return {
    spd: 1.04 + .22 * D, stMax: 150, drain: .8, regen: 1.15, jumpH: 94 + 30 * D, coin: 1, hearts: mode === 'duell' ? 0 : 3, stumble: .6, gemC: 1, airJ: 1,
    startTurbo: 0, startShield: false, startMagnet: false, draft: mode === 'duell' ? .06 : 0, bossB: 1, hero: 0, friendCoin: 0, carrotHelp: false, magR: 0, goldhuf: 0, hopCoins: 0, starTrail: 0,
    turboSpd: 0, turboSave: 0, exhRec: 0, phoenix: 0, pumul: 1, pud: 0, shieldPlus: 0, quelle: 1, legs: {}, md: { k: 'happy', n: '', m: 1 }, trail: P0.trail, aura: P0.aura, setFx: P0.setFx, s: P0.s, gs: P0.gs
  };
}
function liveFriend() {
  const F = liveF(), pub = F.public || {}, h = pub.active && pub.active.def ? pub.active.def : HORSE.hafi, eq = pub.eq || START_EQ;
  return { name: F.name, net: 1, friend: true, x: 0, y: 0, vy: 0, v: 0, sp: 0, fin: null, look: { h, girl: friendLook(F), eq: clothFrom(eq, pub.rar), gear: gearFrom(eq, pub.custom, pub.rar) }, lane: -40, ph: 1, col: '#ff5fa2' };
}
// ---------- Start ----------
function liveStart(o) {
  closeModals(); LIVE.m = null; LIVE.v = '';
  const sp = liveSpec(o), boss = o.mode === 'boss', X = { kind: boss ? 'raid' : 'live', I: sp.I, seed: o.seed, mods: [], name: sp.b.n, h: sp.b.h, ab: sp.b.ab, hpMax: boss ? sp.hp : 0, rs: { hp: sp.hp, max: sp.hp } };
  const bo = S.boost; S.boost = null; startRace(-1, null, X).catch(e => console.error(e)); S.boost = bo; // das Power-Paket bleibt für normale Rennen
  const L = LIVE.run = {
    id: o.id, fid: o.f, round: o.round, mode: o.mode, M: sp.M, at: 0, lt: performance.now(), cd: 9, on: false, snap: null, fc: 0, fd: 0, hp: sp.hp, sentT: 0, jumps: 0, fin: null, finT: 0, ffin: null, res: null, showT: 0,
    down: false, downT: 0, ch: 1, cn: 0, gone: false, near: false, nearT: 0, help: 0, helped: 0, btnT: 0, lead: 0, goal: 0, fr: liveFriend()
  };
  R.P = livePar(o.mode, sp.I.D, R.P); L.spd = R.P.spd;
  const lv = genLevel(-1, 1, sp.I, X); // für beide dieselbe Strecke, ohne Edelsteine und Materialien
  lv.items = lv.items.filter(i => !['gem', 'perle', 'staub'].includes(i.t)); if (o.mode === 'duell') lv.items.forEach(i => { if (i.t === 'double') i.t = 'carrot'; });
  Object.assign(R, { live: L, obs: lv.obs, coins: lv.coins, items: lv.items, nCoins: lv.coins.length, tut: null, fl: [], banner: null, tier: 2, st: R.P.stMax, hearts: o.mode === 'duell' ? 99 : 3, shN: 0, shT: 0, mag: 0, turbo: 0, phoenix: 0, endT: Infinity, rivals: boss ? [L.fr, R.boss] : [L.fr], fly: boss ? null : flyWaves(sp.I, lv.obs, o.seed) });
  if (!boss) { R.X = null; R.boss = null; } else R.boss.ab = sp.b.ab.filter(a => a !== 'shield').concat(sp.b.ab.includes('stomp') ? [] : ['stomp']);
  L.goal = Math.max(20, Math.round(lv.coins.length * COIN_V * sp.I.cv * TIERS[2].m * 2 * LIVE_POT / 10) * 10);
  raceMusic(); liveBar(); liveSend({ t: 'loaded', round: o.round, hp: sp.hp });
}
// ---------- Schleife (statt updRace, nur bei R.live) ----------
function liveFrame() {
  const L = R.live, n = performance.now(); let el = (n - L.lt) / 1000; L.lt = n;
  if (LIVE.run !== L || R.done) return;
  const t = L.at ? liveNow() - L.at : -9999;
  if (t < 0) { // Countdown
    const c = L.at ? Math.ceil(-t / 1000) : 9; if (c !== L.cd) { if (c <= 3) SFX.pop(); L.cd = c; } updNet(L.fr, Math.min(el, .05)); return;
  }
  if (!L.on) { L.on = true; el = Math.min(el, t / 1000); SFX.power(); setBanner('Los!', .9); }
  // Echte Zeit nachrechnen, damit ein ruckelndes Handy nicht zurückfällt. War das Handy gesperrt, steht das Pferd so lange.
  el = el > 1.5 ? .05 : Math.min(el, .5);
  const pu = S.pu; S.pu = LIVE_PU;
  try { while (el > .0005 && !R.done) { const d = Math.min(el, .034); el -= d; liveStep(L, d); } } finally { S.pu = pu; }
  // Positionen verschicken: regelmäßig und sofort bei jedem Absprung
  if (n - L.sentT > LIVE_SEND || R.jumps !== L.jumps) { L.sentT = n; L.jumps = R.jumps; liveState(L); }
  if (L.fin != null && !L.res && n - L.finT > 3000) { L.finT = n; liveFinSend(L); }
  if (L.showT && n > L.showT) { L.showT = 0; if (L.res) { R.done = true; liveShow('result'); } else liveShow('wait'); }
}
function liveState(L) {
  liveSend({ t: 's', round: L.round, at: Math.round(liveNow()), x: Math.round(R.px * 10) / 10, y: Math.round(R.y * 10) / 10, vy: R.ground ? 0 : Math.round(R.vy), v: Math.round(R.spd), f: (L.down ? 1 : 0) | (R.shN > 0 ? 2 : 0) | (R.fin ? 4 : 0), d: Math.round(R.dmg), c: Math.round(R.coinV) });
}
function liveFinSend(L) { liveSend({ t: 'fin', round: L.round, ms: L.fin, d: Math.round(R.dmg), c: Math.round(R.coinV) }); }
function liveStep(L, dt) {
  const f = L.fr, team = L.mode === 'team', sh0 = R.shT, coop = L.mode !== 'duell', d = f.x - R.px, frDown = L.snap && L.snap.f & 1;
  // Teamlauf: nah beieinander zählt doppelt, und wer hinten liegt, holt etwas leichter auf
  L.near = team && !L.gone && !!L.snap && Math.abs(d) < LIVE_NEAR && !L.down && !frDown && !R.fin;
  if (L.near) { L.nearT += dt; R.dbl = Math.max(R.dbl, .12); }
  if (coop) R.P.spd = L.spd * (!L.gone && L.ffin == null && !frDown && d > LIVE_NEAR ? 1.1 : 1);
  if (R.X) R.X.rs.hp = Math.max(0, L.hp - L.fd);
  if (!R.fin && !R.over && R.px + R.spd * dt * 1.05 + 2 >= R.len) liveFinish(L);
  updRace(dt);
  if (coop) {
    if (R.shT > sh0 + 1) liveCharge(L); // Schild eingesammelt: einen zweiten kann man weitergeben
    if (R.coinN - L.cn >= 80) { L.cn = R.coinN; liveCharge(L); }
    if (L.down) { L.downT -= dt; if (L.downT <= 0) liveUp(L, false); }
    liveBarUpd(L);
  } else if (L.snap && !R.fin && R.px > 500) { const a = R.px > f.x + 30 ? 1 : R.px < f.x - 30 ? -1 : L.lead; if (a !== L.lead) { if (L.lead) { setBanner(a > 0 ? 'Du führst!' : `${f.name} zieht vorbei!`, 1.1); if (a > 0) SFX.up(); } L.lead = a; } }
}
// Mitreiterin aus dem Netz: letzte bekannte Lage weiterrechnen (Tempo und Sprungbogen), Abweichungen weich ausgleichen
function updNet(r, dt) {
  const L = LIVE.run, s = L && L.snap; if (!s) { r.sp = 0; return; }
  const age = clamp((liveNow() - s.at) / 1000, 0, .8), stale = liveNow() - s.at > 800, tx = s.x + s.v * age, x0 = r.x;
  if (Math.abs(tx - r.x) > 700) r.x = tx; else { r.x += (stale ? 0 : s.v * dt); r.x += (tx - r.x) * Math.min(1, dt * 7); }
  if (s.vy || s.y > 1) { r.y = Math.max(0, s.y + s.vy * age - GRAV / 2 * age * age); r.vy = s.vy - GRAV * age; if (r.y <= 0) r.vy = 0; } else { r.y = 0; r.vy = 0; }
  const sp = r.sp = lerp(r.sp || 0, clamp((r.x - x0) / Math.max(dt, .004), 0, 480), Math.min(1, dt * 6)); r.ph += stepPh(sp * dt, gaitStep(r, sp < 20 ? 0 : raceGait(sp), dt));
}
// ---------- Zusammenhalten ----------
function liveCharge(L) { if (L.ch >= 3) return; L.ch++; R.fl.push({ x: R.px + 20, y: R.y + 150, txt: `Schild für ${L.fr.name}!`, col: '#bfe9ff', t: 1.2 }); }
function liveDown() { // statt „Rennen vorbei“: kurz sitzen bleiben, bis die Freundin hilft oder das Pferd sich erholt hat
  const L = R.live; R.over = true; R.endT = Infinity; R.hearts = 0; L.down = true; L.downT = L.gone || L.ffin != null || (L.snap && L.snap.f & 1) ? 3 : 8; SFX.down();
  setBanner(L.downT > 4 ? `${horseState().name} braucht Hilfe!\n${L.fr.name} kann euch aufhelfen.` : `${horseState().name} verschnauft kurz.`, 2.6); liveSend({ t: 'ev', k: 'unten' }); liveState(L);
}
function liveUp(L, helped) {
  if (!L.down) return; L.down = false; R.over = false; R.hearts = helped ? 3 : 2; R.inv = 2.6; R.stumble = 0; R.tier = 2; R.exh = false; R.st = Math.max(R.st, R.P.stMax * .6); R.banner = null; SFX.power();
  if (helped) { L.helped++; R.fl.push({ x: R.px + 10, y: 140, txt: `${L.fr.name} hilft dir auf!`, col: '#ffd1e3', t: 1.6, big: true }); liveHearts(R.px, 60); } else R.fl.push({ x: R.px + 10, y: 140, txt: 'Weiter geht’s!', col: '#d9f7ef', t: 1.3, big: true });
  liveState(L);
}
function liveHearts(x, y) { for (let i = 0; i < 9; i++) R.fx.push({ x: x + (Math.random() - .5) * 60, y: y + Math.random() * 40, vx: (Math.random() - .5) * 60, vy: 40 + Math.random() * 60, t: 1.3, m: 1.3, k: 'set_heart', r: Math.random() * 6 }); }
function liveAct(k) {
  const L = R.live; if (!L || !L.on || R.done) return; const n = performance.now(), f = L.fr;
  if (k === 'herz') { if (n - L.btnT < 900) return; L.btnT = n; liveSend({ t: 'ev', k }); liveHearts(R.px + 20, R.y + 90); SFX.pop(); return; }
  if (L.gone || L.down) return;
  if (L.snap && L.snap.f & 1) { if (n - (L.helpT || 0) < 1500) return; L.helpT = n; L.help++; liveSend({ t: 'ev', k: 'hilfe' }); SFX.power(); R.fl.push({ x: R.px + 20, y: R.y + 140, txt: `Du hilfst ${f.name} auf!`, col: '#ffd1e3', t: 1.4, big: true }); return; }
  if (L.ch > 0 && L.ffin == null) { L.ch--; liveSend({ t: 'ev', k: 'schild' }); SFX.power(); R.fl.push({ x: R.px + 20, y: R.y + 140, txt: `Schild an ${f.name}!`, col: '#7fd4ff', t: 1.2 }); liveThrow(L, 1); liveBarUpd(L); }
}
function liveThrow(L, dir) { const a = dir > 0 ? R.px : L.fr.x, b = dir > 0 ? L.fr.x : R.px; for (let i = 0; i < 14; i++) { const u = i / 13; R.fx.push({ x: lerp(a, clamp(b, R.px - 320, R.px + 420), u), y: 70 + Math.sin(u * Math.PI) * 60, vx: 0, vy: 0, t: .35 + u * .5, m: .85, k: 'spark', c: '#7fd4ff' }); } }
// ---------- Nachrichten im Rennen ----------
function liveRace(m) {
  const L = LIVE.run; if (!L) return; const f = L.fr;
  if (m.t === 's') { if (m.round !== L.round || (L.snap && m.at < L.snap.at)) return; L.snap = m; L.fd = Math.max(L.fd, m.d); L.fc = Math.max(L.fc, m.c); return; }
  if (m.t === 'ffin') { L.ffin = m.ms; if (!R.fin && !R.done) { setBanner(`${f.name} ist im Ziel!`, 1.6); if (L.down) L.downT = Math.min(L.downT, 2); } return; }
  if (m.t === 'gone') { L.gone = true; if (m.hp) L.hp = m.hp; if (R.X) R.X.rs.max = Math.max(m.hp, 1); if (L.down) L.downT = Math.min(L.downT, 2); if (!L.res && !R.fin) setBanner(`${f.name} musste los.\nReite ruhig allein zu Ende!`, 3); return; }
  if (m.t === 'end') return m.round === L.round ? liveEnd(L, m) : 0;
  if (m.t !== 'ev' || R.done) return;
  if (m.k === 'schild') { R.shN = Math.max(R.shN, 1); R.shT = Math.max(R.shT, 12); SFX.power(); liveThrow(L, -1); R.fl.push({ x: R.px + 10, y: R.y + 150, txt: `Schild von ${f.name}!`, col: '#7fd4ff', t: 1.5, big: true }); }
  if (m.k === 'hilfe') liveUp(L, true);
  if (m.k === 'herz') { liveHearts(clamp(f.x, R.px - 40, R.px + 260), 90); R.fl.push({ x: R.px + 10, y: R.y + 165, txt: `Herz von ${f.name}!`, col: '#ff9ec7', t: 1.4, big: true }); SFX.pop(); }
  if (m.k === 'unten' && !L.down && !R.fin) { setBanner(`${f.name} braucht dich!\nTippe auf „Aufhelfen“.`, 2.4); SFX.mail(); }
}
function liveConfetti() { for (let i = 0; i < 90; i++) R.fx.push({ x: R.px + 60 + Math.random() * 200, y: 120 + Math.random() * 200, vx: (Math.random() - .5) * 200, vy: Math.random() * 150, t: 2.5, m: 2.5, k: 'conf', c: RAINBOW[i % 6], r: Math.random() * 6 }); }
const liveSec = ms => (ms / 1000).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' s';
function liveFinish(L) {
  R.fin = true; R.finT = R.t; L.fin = Math.max(1000, Math.round(liveNow() - L.at)); L.finT = performance.now(); const second = L.mode === 'duell' && L.ffin != null && L.ffin < L.fin; R.place = second ? 2 : 1;
  if (second) SFX.place(); else SFX.fanfare(); liveConfetti();
  setBanner(L.mode === 'duell' ? `Im Ziel!\n${liveSec(L.fin)}` : L.mode === 'team' ? 'Im Ziel!' : 'Ziel erreicht!', 2.4); L.showT = performance.now() + 2300; liveFinSend(L); liveState(L); liveBarUpd(L);
}
function liveEnd(L, m) {
  if (L.res) return; L.res = m; L.rw = liveReward(L, m); const wait = LIVE.m && LIVE.m.isConnected && LIVE.v === 'wait';
  if (!R.fin) {
    R.fin = true; R.over = false; L.down = false; R.place = m.win ? 1 : 2; L.showT = performance.now() + (m.win && L.mode === 'boss' ? 2600 : 1500);
    if (L.mode === 'boss' && m.win) { if (R.boss) { R.boss.tired = true; R.boss.warn = null; } SFX.fanfare(); liveConfetti(); setBanner(`${R.boss ? R.boss.name : 'Das Bosspferd'} ist müde!\nZusammen geschafft!`, 3); }
  } else if (wait || !L.showT) { R.done = true; liveShow('result'); }
  liveBarUpd(L);
}
function liveAbort(msg) { const was = G.mode === 'race' && R.live; liveOver(); closeModals(); LIVE.m = null; if (was) { R.done = true; goHub('friend'); } toast(msg); }
function liveMenu() { // Pause-Taste: das Rennen läuft weiter, denn die Freundin reitet ja auch
  if (document.hidden || R.done || !LIVE.run || document.querySelector('.modal')) return;
  modal(`<h2>Live-Rennen</h2><p class="center">${esc(R.live.fr.name)} reitet gerade mit – eine Pause gibt es hier nicht.</p><div class="acts"><button class="btn mint" data-m="go">Weiter reiten</button><button class="btn ghost" data-m="quit">Rennen verlassen</button></div>`,
    { now: true, on: k => { if (k === 'quit') liveQuit(); } });
}
function liveQuit() { liveSend({ t: 'leave' }); liveOver(); LIVE.room = null; R.done = true; closeModals(); LIVE.m = null; goHub('friend'); }
// ---------- Belohnung: freundliche Münzen, aber keine Abkürzung am Stall vorbei ----------
function liveDay() { const d = dayKey(); if (!S.live) S.live = { rounds: 0, me: 0, fr: 0, tie: 0, boss: 0, team: 0 }; if (S.live.d !== d) Object.assign(S.live, { d, n: 0, chest: 0 }); return S.live; }
// Siege gegen jede Freundin einzeln. Der Stand aus der Zeit mit nur einer Freundin gehört zur ersten.
function liveVs(id) { const v = liveDay(); if (!v.vs) v.vs = NET.friends[0] && (v.me || v.fr || v.tie) ? { [NET.friends[0].id]: { me: v.me, fr: v.fr, tie: v.tie } } : {}; return v.vs[id] || (v.vs[id] = { me: 0, fr: 0, tie: 0 }); }
function liveStars(L, m) { const pot = m.me.c + m.fr.c, both = m.me.fin != null && m.fr.fin != null; return [m.me.fin != null, pot >= L.goal, both && Math.abs(m.me.fin - m.fr.fin) <= 3000]; }
function liveReward(L, m) {
  const v = liveDay(), I = R.I, out = { lines: [], total: 0, chest: null, n: ++v.n }; v.rounds++; const add = (n, x) => { x = Math.round(x); if (x) { out.lines.push([n, x]); out.total += x; } };
  const alone = m.fr.gone; out.fly = bookFly();
  if (L.mode === 'duell') {
    const a = m.me.fin, b = m.fr.fin; out.r = a == null ? -1 : b == null ? 1 : Math.abs(a - b) < 30 ? 0 : a < b ? 1 : -1; if (!alone) { const k = out.r > 0 ? 'me' : out.r < 0 ? 'fr' : 'tie'; liveVs(L.fid)[k]++; v[k]++; }
    add('Münzen gesammelt', R.coinV); { const w = out.r >= 0 && !alone; add(w ? 'Sieg-Bonus' : 'Mitreit-Bonus', I.finish * (w ? 1 : .8)); }
  } else if (L.mode === 'boss') { if (m.win) v.boss++; add('Münzen gesammelt', R.coinV); add(m.win ? 'Bosspferd beruhigt' : 'Mitreit-Bonus', I.finish * (m.win ? 1.5 : .4)); }
  else { out.st = liveStars(L, m); v.team++; add('Dein Anteil am Topf', (m.me.c + m.fr.c) / 3); add('Sterne-Bonus', out.st.filter(Boolean).length * I.finish * .5); }
  if (out.fly) add(`Fliegende Würstchen (${out.fly.n})`, out.fly.v);
  if (v.n > LIVE_FULL && out.total > 3) { const cut = Math.round(out.total * .75); out.lines.push([`Mehr als ${LIVE_FULL} Live-Runden heute`, -cut]); out.total -= cut; }
  if (!v.chest && !alone && ((L.mode === 'boss' && m.win) || (L.mode === 'team' && out.st.every(Boolean)))) { v.chest = 1; storeChest('holz', {}); out.chest = 'holz'; }
  S.coins += out.total; S.st.earned = (S.st.earned || 0) + out.total; if (!alone) chron('live1', `Zum ersten Mal live mit ${L.fr.name} geritten`, 'flag');
  if (m.xp) setXp(L.fid, m.xp); checkBadges(); save(); return out;
}
// ---------- Tasten im Rennen ----------
function liveOver() { if (R && R.live) { const w = bookFly(); if (w && w.won) setTimeout(pulliModal, 500); } LIVE.run = null; const b = document.querySelector('.livebar'); if (b) b.remove(); } // danach ist alles wieder wie vor dem Live-Rennen
function liveBar() {
  const h = $('racehud'), old = h.querySelector('.livebar'); if (old) old.remove(); const b = document.createElement('div'); b.className = 'livebar';
  b.innerHTML = `${R.live.mode === 'duell' ? '' : `<button class="lbtn act" data-l="act"></button>`}<button class="lbtn" data-l="herz" aria-label="Herz schicken">${ico('heart', '#ff5fa2')}</button>`;
  b.addEventListener('pointerdown', e => { const t = e.target.closest('[data-l]'); if (!t) return; e.preventDefault(); audio(); liveAct(t.dataset.l); }); h.appendChild(b); R.live.bar = b; R.live.barK = ''; liveBarUpd(R.live);
}
function liveBarUpd(L) {
  const a = L.bar && L.bar.querySelector('.act'); if (!a) return; const help = !!(L.snap && L.snap.f & 1) && !L.gone && !L.down && !R.fin, k = L.gone || R.fin || L.down || !help && (L.ffin != null || !L.ch) ? 'x' : help ? 'h' : 's' + L.ch; if (k === L.barK) return; L.barK = k;
  a.hidden = k === 'x'; a.className = 'lbtn act' + (help ? ' hot' : ''); a.innerHTML = help ? `${ico('heart', '#fff')}<b>Aufhelfen</b>` : `${ico('shield')}<b>Zuwerfen</b><i>${L.ch}</i>`;
}
// ---------- Anzeige über dem Rennen ----------
function liveHud(c) {
  const L = R.live, vw = G.vw, top = G.safeT + 10, f = L.fr; if (LIVE.run !== L || R.done) return;
  const pill = (txt, x, y, col, al, size) => { c.font = `800 ${size || 12}px Nunito,sans-serif`; c.textAlign = 'center'; const w = c.measureText(txt).width + 18; const cx0 = al === 'l' ? x + w / 2 : al === 'r' ? x - w / 2 : x; c.fillStyle = col || 'rgba(59,31,74,.72)'; rrect(c, cx0 - w / 2, y - 11, w, 20, 10); c.fill(); c.fillStyle = '#fff'; c.fillText(txt, cx0, y + 3.5); return w; };
  if (!L.on) {
    const t = L.at ? -(liveNow() - L.at) / 1000 : 9, n = Math.ceil(t), u = t - Math.floor(t), y = G.gy * .42; c.textAlign = 'center';
    if (t > 3.05) { pill(L.at ? 'Gleich geht’s los!' : `Warte auf ${f.name} …`, vw / 2, y, 'rgba(232,69,122,.92)', '', 18); }
    else { c.save(); c.translate(vw / 2, y); const z = 1 + u * .5; c.scale(z, z); c.globalAlpha = Math.min(1, .35 + u); c.font = '800 92px "Baloo 2",sans-serif'; c.lineWidth = 10; c.strokeStyle = 'rgba(59,31,74,.8)'; c.strokeText(n, 0, 30); c.fillStyle = ['#7fdcc4', '#ffc53d', '#ff8fbf'][n - 1] || '#fff'; c.fillText(n, 0, 30); c.restore(); }
    pill(`${L.M.n} · ${R.w.n}`, vw / 2, top + 62); return;
  }
  // Freundin außerhalb des Bildes: Pfeil am Rand
  const Z = R.w.look2 ? R.zm : 1, vz = vw / Z, px0 = R.w.look2 ? Math.max(G.vh > G.vw ? 66 : 74, vz * .22) : Math.max(62, vw * .17), sx = f.x - R.px + px0, m = Math.round(Math.abs(f.x - R.px) / 20), ay = G.gy * .72;
  const stale = L.snap && liveNow() - L.snap.at > 2500;
  if (L.snap && !L.gone && !R.fin) { const col = L.snap.f & 1 ? 'rgba(232,69,122,.95)' : 'rgba(255,95,162,.9)'; if (sx > vz + 20) pill(`${f.name} ${m} m ▶`, vw - 8, ay, col, 'r'); else if (sx < -30) pill(`◀ ${f.name} ${m} m`, 8, ay, col, 'l'); }
  if (stale && !L.gone && L.ffin == null) pill(LIVE.on ? `${f.name} ist kurz weg …` : 'Verbindung wird gesucht …', vw / 2, G.gy * .6, 'rgba(59,31,74,.85)');
  const y = top + 62;
  if (L.mode === 'duell' && !R.fin && L.snap && !L.gone) { const d = R.px - f.x, me = d >= 0; pill(Math.abs(d) < 30 ? 'Kopf an Kopf!' : me ? `Du führst · ${m} m` : `${f.name} führt · ${m} m`, vw / 2, y, me ? 'rgba(34,165,150,.9)' : 'rgba(232,69,122,.88)'); if (!me && d < -30 && d > -260) pill('Windschatten!', vw / 2, y + 23, 'rgba(61,139,217,.85)'); }
  if (L.mode === 'team') {
    const w = Math.min(300, vw * .6), x = vw / 2 - w / 2, pot = R.coinV + L.fc, a = Math.min(1, R.coinV / L.goal), b = Math.min(1 - a, L.fc / L.goal);
    c.fillStyle = 'rgba(59,31,74,.62)'; rrect(c, x - 6, y - 14, w + 12, 31, 12); c.fill(); c.fillStyle = 'rgba(255,255,255,.22)'; rrect(c, x, y + 3, w, 9, 4.5); c.fill();
    c.save(); rrect(c, x, y + 3, w, 9, 4.5); c.clip(); c.fillStyle = '#ffc53d'; c.fillRect(x, y + 3, w * a, 9); c.fillStyle = '#ff5fa2'; c.fillRect(x + w * a, y + 3, w * b, 9); c.restore();
    c.fillStyle = '#fff'; c.font = '800 11.5px Nunito,sans-serif'; c.textAlign = 'center'; c.fillText(pot >= L.goal ? `Team-Topf ${fmt(pot)} – Ziel geschafft!` : `Team-Topf ${fmt(pot)} / ${fmt(L.goal)}`, vw / 2, y - 2);
    if (L.near) pill('Zusammen! Münzen ×2', vw / 2, y + 32, 'rgba(255,95,162,.9)');
  }
  if (L.down) { const s = Math.ceil(L.downT); pill(L.downT > 0 ? `Weiter in ${s} …` : '', vw / 2, G.gy * .55, 'rgba(59,31,74,.85)', '', 15); }
}
