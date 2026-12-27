'use strict';
// Kurzer Funktionstest des Servers: zwei Spielerinnen anmelden, verbinden, Geschenk schicken, Post abholen.
//   node scripts/smoke.js                       startet einen eigenen Server auf einem freien Port
//   BASE=http://127.0.0.1:8095 PIN=xyz node scripts/smoke.js   testet einen laufenden Server/Container
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const PIN = process.env.PIN || 'smoke-1234';
let BASE = process.env.BASE, child = null, tmp = null;

async function call(method, p, body, token) {
  const h = { 'Content-Type': 'application/json' }; if (token) h.Authorization = 'Bearer ' + token;
  const r = await fetch(BASE + p, { method, headers: h, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${method} ${p} → ${r.status} ${j.error || ''}`);
  return j;
}
const ok = (cond, msg) => { if (!cond) throw new Error('Fehlgeschlagen: ' + msg); console.log('  ✓ ' + msg); };

async function main() {
  if (!BASE) {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'galopp-smoke-'));
    const port = 18000 + Math.floor(Math.random() * 2000); BASE = 'http://127.0.0.1:' + port;
    child = spawn(process.execPath, ['--disable-warning=ExperimentalWarning', path.join(__dirname, '..', 'server', 'index.js')], { env: Object.assign({}, process.env, { PORT: String(port), DATA_DIR: tmp, GAME_PIN: PIN, BACKUP_DAYS: '0' }), stdio: 'inherit' });
    for (let i = 0; i < 50; i++) { try { if ((await fetch(BASE + '/healthz')).ok) break; } catch (e) { } await new Promise(r => setTimeout(r, 100)); }
  }
  console.log('Teste ' + BASE);
  ok((await (await fetch(BASE + '/healthz')).text()) === 'ok', 'Server antwortet auf /healthz');
  const cfg = await call('GET', '/api/config');
  ok(cfg.version === fs.readFileSync(path.join(__dirname, '..', 'VERSION'), 'utf8').trim() || !!process.env.BASE, `Version ${cfg.version} wird gemeldet`);
  let denied = false; try { await call('POST', '/api/register', { pin: 'falsch', name: 'X', girl: 'leni' }); } catch (e) { denied = /403/.test(e.message); }
  ok(denied, 'Anmeldung ohne richtigen Familien-Code wird abgelehnt');
  const a = await call('POST', '/api/register', { pin: PIN, name: 'Leni', girl: 'leni' });
  const b = await call('POST', '/api/register', { pin: PIN, name: 'Lucie', girl: 'lucie' });
  ok(a.token && b.code, 'Zwei Spielerinnen angemeldet');
  const s = await call('PUT', '/api/save', { save: { v: 2, updated: Date.now(), coins: 10 }, rev: 0, public: { name: 'Leni' } }, a.token);
  ok(s.rev === 1, 'Spielstand gespeichert');
  const l = await call('POST', '/api/link', { code: a.code }, b.token);
  ok(l.friend && l.friend.name === 'Leni', 'Lucie hat sich mit Leni verbunden');
  await call('POST', '/api/send', { type: 'gift', payload: { kind: 'basket', label: 'Karotten-Korb' } }, b.token);
  await call('POST', '/api/send', { type: 'letter', payload: { h: 0, l: [1, 2], b: 0, s: ['heart'] } }, b.token);
  await call('POST', '/api/send', { type: 'shard', payload: {} }, b.token);
  let shard2 = false; try { await call('POST', '/api/send', { type: 'shard', payload: {} }, b.token); } catch (e) { shard2 = /429/.test(e.message); }
  ok(shard2, 'Nur ein Traumsplitter am Tag');
  const inbox = await call('GET', '/api/inbox', null, a.token);
  ok(inbox.items.filter(i => i.from === 'Lucie').length >= 2, `Leni hat Post von Lucie (${inbox.items.length} Sendungen)`);
  ok(inbox.friendship.xp > 0, `Freundschaftspunkte steigen (${inbox.friendship.xp})`);
  await call('POST', '/api/inbox/ack', { ids: inbox.items.map(i => i.id) }, a.token);
  ok((await call('GET', '/api/inbox', null, a.token)).items.length === 0, 'Post als gelesen markiert');
  await call('PUT', '/api/ghost', { L: 0, time: 42.5, data: 'AAAA', g: 3 }, a.token);
  const g = await call('GET', '/api/ghost?L=0&g=3', null, b.token);
  ok(g.ghost && g.ghost.time === 42.5, 'Geisterrennen-Bestzeit wird geteilt');
  await call('PUT', '/api/ghost', { L: 0, time: 31.5, data: 'CCCC' }, a.token);
  const xm = await call('GET', '/api/xmas', null, b.token);
  ok((await call('GET', '/api/ghost?L=0&g=3', null, b.token)).ghost.time === 42.5 && xm.rows.length === 1 && xm.rows[0].time === 31.5, 'Zeiten aus älteren Versionen bleiben getrennt (Weihnachts-Rekorde)');
  // 2.0: gemeinsames Abenteuer, Tausch, Rangliste
  const ra = await call('GET', '/api/raid', null, a.token);
  ok(ra.raid && ra.raid.hp === ra.raid.max && ra.left === 3, `Gemeinsames Abenteuer: ${ra.raid.boss}, ${ra.raid.max} Punkte`);
  const rh = await call('POST', '/api/raid/hit', { dmg: 700, week: ra.raid.week }, b.token);
  const ra2 = await call('GET', '/api/raid', null, a.token);
  ok(rh.left === 2 && ra2.raid.hp === ra.raid.max - 700 && ra2.raid.dmg.friend === 700, 'Abenteuer-Punkte werden für beide geteilt');
  const tr = await call('POST', '/api/trade', { give: { mats: { staub: 20 } }, want: { mats: { mond: 1 } } }, a.token);
  const ib = await call('GET', '/api/inbox', null, b.token);
  ok(ib.items.some(i => i.type === 'trade' && i.payload.tid === tr.id), 'Tauschangebot kommt bei der Freundin an');
  const ans = await call('POST', '/api/trade/answer', { id: tr.id, accept: true }, b.token);
  let twice = false; try { await call('POST', '/api/trade/answer', { id: tr.id, accept: true }, b.token); } catch (e) { twice = /409/.test(e.message); }
  ok(ans.give.mats.staub === 20 && twice, 'Tausch angenommen – und nur einmal');
  const ia = await call('GET', '/api/inbox', null, a.token);
  ok(ia.items.some(i => i.type === 'trade_done'), 'Die Anbieterin bekommt ihren Teil per Post');
  const bd = await call('GET', '/api/board', null, a.token);
  ok(bd.players.length >= 2, `Rangliste mit ${bd.players.length} Spielerinnen`);
  // 2.1: eigene Nachrichten
  const c1 = await call('POST', '/api/chat', { text: '  Hallo Leni!\n\n\n\nWie geht es Honig? <b>hi</b>  ' }, b.token);
  ok(c1.msg && c1.msg.me && c1.msg.text === 'Hallo Leni!\n\nWie geht es Honig? <b>hi</b>', 'Nachricht verschickt (Leerzeilen gekürzt, Text unverändert gespeichert)');
  const in2 = await call('GET', '/api/inbox', null, a.token);
  ok(in2.chatN === 1, 'Leni sieht eine ungelesene Nachricht');
  const ch = await call('GET', '/api/chat', null, a.token);
  ok(ch.msgs.length === 1 && ch.msgs[0].me === false && ch.on === true, 'Leni kann die Nachricht lesen');
  await call('POST', '/api/chat/read', { id: ch.msgs[0].id }, a.token);
  ok((await call('GET', '/api/inbox', null, a.token)).chatN === 0, 'Als gelesen markiert');
  await new Promise(r => setTimeout(r, 650));
  await call('POST', '/api/chat', { text: '', stk: 'heart' }, a.token);
  const ch2 = await call('GET', '/api/chat?after=' + ch.msgs[0].id, null, b.token);
  ok(ch2.msgs.length === 1 && ch2.msgs[0].stk === 'heart' && ch2.friendRead >= ch.msgs[0].id, 'Sticker-Nachricht kommt an, „gelesen“ wird gemeldet');
  let bad = 0; for (const body of [{ text: '' }, { text: 'x'.repeat(301) }, { text: '', stk: 'bombe' }]) { try { await new Promise(r => setTimeout(r, 650)); await call('POST', '/api/chat', body, a.token); } catch (e) { if (/400/.test(e.message)) bad++; } }
  ok(bad === 3, 'Leere, zu lange und unbekannte Sticker-Nachrichten werden abgelehnt');
  const outsider = await call('POST', '/api/register', { pin: PIN, name: 'Fremd', girl: 'leni' });
  const ch3 = await call('GET', '/api/chat', null, outsider.token);
  ok(ch3.msgs.length === 0, 'Eine dritte Spielerin sieht den Verlauf nicht');
  // Live zusammen reiten: Einladung, gemeinsamer Start, Positionen, Ergebnis
  if (typeof WebSocket === 'function') {
    const cl = async (token, v) => {
      const ws = new WebSocket(BASE.replace(/^http/, 'ws') + '/live'), log = [], c = { ws, log, send: o => ws.send(JSON.stringify(o)), wait: async (f, name) => { for (let i = 0; i < 160; i++) { const m = log.find(f); if (m) { log.splice(0, log.indexOf(m) + 1); return m; } await new Promise(r => setTimeout(r, 50)); } throw new Error('Live: keine Antwort – ' + name); } };
      ws.onmessage = e => log.push(JSON.parse(e.data)); await new Promise((ok2, no) => { ws.onopen = ok2; ws.onerror = () => no(new Error('Live-Verbindung kommt nicht zustande (WebSocket)')); });
      c.send({ t: 'hello', token, v }); return c;
    };
    const X = await cl('falsch', '1'); ok((await X.wait(m => m.t === 'err', 'Ablehnung')).auth === 1, 'Live: ohne gültige Anmeldung kommt niemand hinein');
    const A = await cl(a.token, '1'), B = await cl(b.token, '1'), O = await cl(outsider.token, '1');
    ok((await B.wait(m => m.t === 'hi', 'hi')).fr[a.id].on === true && (await A.wait(m => m.t === 'pres' && m.on, 'Anwesenheit')), 'Live: beide sehen, dass die andere da ist');
    A.send({ t: 'invite', mode: 'duell', wi: 1 }); const inv = await B.wait(m => m.t === 'room' && m.room, 'Einladung'); ok(inv.room.me.joined === false && inv.room.host === false && inv.room.mode === 'duell', 'Live: Einladung kommt an');
    B.send({ t: 'accept' }); await A.wait(m => m.t === 'room' && m.room && m.room.fr.joined, 'Zusage'); A.send({ t: 'ready', on: 1 }); B.send({ t: 'ready', on: 1 });
    const la = await A.wait(m => m.t === 'room' && m.room.st === 'load', 'Laden'), lb = await B.wait(m => m.t === 'room' && m.room.st === 'load', 'Laden'); ok(la.room.seed === lb.room.seed && la.room.seed > 0, 'Live: beide bekommen dieselbe Strecke');
    A.send({ t: 'loaded', round: 1 }); B.send({ t: 'loaded', round: 1 }); const ra1 = await A.wait(m => m.t === 'room' && m.room.st === 'run', 'Start'), rb1 = await B.wait(m => m.t === 'room' && m.room.st === 'run', 'Start'); ok(ra1.room.at === rb1.room.at && ra1.room.at > Date.now() + 2000, 'Live: gemeinsamer Startzeitpunkt');
    A.send({ t: 's', round: 1, at: 5, x: 123.4, y: 9, vy: 100, v: 250, f: 0, d: 0, c: 12 }); const s1 = await B.wait(m => m.t === 's', 'Position'); ok(s1.x === 123.4 && s1.c === 12, 'Live: Positionen kommen an');
    A.send({ t: 'fin', round: 1, ms: 48000, c: 50 }); B.send({ t: 'fin', round: 1, ms: 48500, c: 60 }); const e1 = await A.wait(m => m.t === 'end', 'Ergebnis'); ok(e1.me.fin === 48000 && e1.fr.fin === 48500 && e1.xp.add > 0, `Live: Ergebnis und Freundschaftspunkte (+${e1.xp.add})`);
    await B.wait(m => m.t === 'end', 'Ergebnis'); ok(!O.log.some(m => m.t !== 'hi' && m.t !== 'room') && !O.log.some(m => m.room), 'Live: eine dritte Spielerin bekommt nichts davon mit');
    [X, A, B, O].forEach(c => c.ws.close());
  } else console.log('  – Live-Test übersprungen (dieses Node kennt kein WebSocket)');
  // 2.8: mehrere Freundschaften. Leni und Lucie sind verbunden, Mia und Anna kommen dazu.
  {
    const no = async (code, f) => { try { await f(); } catch (e) { return e.message.includes(code); } return false; };
    const mia = await call('POST', '/api/register', { pin: PIN, name: 'Mia', girl: 'leni' });
    const q = await call('POST', '/api/link', { code: a.code }, mia.token);
    ok(q.pending && !q.friend && q.friends.length === 0 && q.req.out[0].name === 'Leni', 'Zweite Freundschaft: der Code allein genügt nicht, es entsteht eine Anfrage');
    ok(await no('409', () => call('POST', '/api/chat', { f: a.id, text: 'Hallo?' }, mia.token)) && (await call('GET', '/api/ghost?L=0&g=3&f=' + b.id, null, a.token)).ghost === null && await no('409', () => call('GET', '/api/chat?f=' + b.id, null, mia.token)), 'Ohne Zusage gibt es weder Nachrichten noch Einblick');
    const ri = await call('GET', '/api/inbox', null, a.token); ok(ri.req.length === 1 && ri.req[0].name === 'Mia', 'Leni sieht die Anfrage');
    ok(await no('404', () => call('POST', '/api/friend/answer', { id: mia.id, accept: true }, b.token)), 'Nur Leni selbst kann sie beantworten');
    const ac = await call('POST', '/api/friend/answer', { id: mia.id, accept: true }, a.token);
    ok(ac.friends.length === 2 && ac.friends[0].name === 'Lucie' && ac.friends[0].xp > 0 && ac.friends[1].name === 'Mia' && ac.friends[1].xp === 0 && !ac.req.in.length, 'Nach der Zusage hat Leni zwei Freundinnen, die Punkte mit Lucie bleiben');
    ok((await call('GET', '/api/inbox', null, mia.token)).items.some(i => i.type === 'linked' && i.fid === a.id), 'Mia bekommt Bescheid');
    ok((await call('GET', '/api/friends', null, b.token)).friends.length === 1 && await no('409', () => call('POST', '/api/send', { f: mia.id, type: 'hearts', payload: {} }, b.token)), 'Lucie und Mia sind dadurch nicht verbunden');
    // jede Freundschaft für sich
    await new Promise(r => setTimeout(r, 650));
    await call('POST', '/api/chat', { f: mia.id, text: 'Nur für Mia' }, a.token);
    ok((await call('GET', '/api/chat?f=' + a.id, null, mia.token)).msgs.map(m => m.text).join() === 'Nur für Mia' && !(await call('GET', '/api/chat?f=' + a.id, null, b.token)).msgs.some(m => m.text === 'Nur für Mia'), 'Jede Freundin hat ihren eigenen Chat');
    const un = await call('GET', '/api/inbox', null, mia.token); ok(un.chats[a.id] === 1 && un.chatN === 1, 'Ungelesene Nachrichten werden pro Freundin gezählt');
    for (const [f, n] of [[b, 3], [mia, 3]]) for (let i = 0; i < n; i++) await call('POST', '/api/send', { f: f.id, type: 'gift', payload: { kind: 'basket' } }, a.token);
    ok(await no('429', () => call('POST', '/api/send', { f: mia.id, type: 'gift', payload: { kind: 'basket' } }, a.token)) && (await call('GET', '/api/limits?f=' + b.id, null, a.token)).left.gift === 0, 'Drei Geschenke am Tag pro Freundin, höchstens sechs zusammen');
    await call('POST', '/api/send', { f: mia.id, type: 'shard', payload: {} }, a.token);
    ok(await no('429', () => call('POST', '/api/send', { f: b.id, type: 'shard', payload: {} }, a.token)), 'Ein Traumsplitter am Tag, egal an wen');
    const r1 = await call('GET', '/api/raid?f=' + b.id, null, a.token), r2 = await call('GET', '/api/raid?f=' + mia.id, null, a.token);
    ok(r1.raid.hp === r1.raid.max - 700 && r2.raid.hp === r2.raid.max && r1.left === r2.left, 'Eigenes Abenteuer mit jeder Freundin, die Versuche am Tag zählen zusammen');
    await call('PUT', '/api/ghost', { L: 0, time: 40.1, data: 'BBBB', g: 3 }, mia.token);
    const fr = await call('GET', '/api/friends', null, a.token); ok(fr.friends[1].ghosts[0].time === 40.1 && (await call('GET', '/api/ghost?L=0&g=3&f=' + mia.id, null, a.token)).ghost.data === 'BBBB', 'Bestzeiten und Geister pro Freundin');
    // Absage, gegenseitige Codes, Obergrenze
    const anna = await call('POST', '/api/register', { pin: PIN, name: 'Anna', girl: 'lucie' });
    await call('POST', '/api/link', { code: anna.code }, b.token); await call('POST', '/api/friend/answer', { id: b.id, accept: false }, anna.token);
    ok(await no('409', () => call('POST', '/api/link', { code: anna.code }, b.token)), 'Nach einer Absage kann man nicht gleich wieder fragen');
    await call('POST', '/api/link', { code: mia.code }, b.token); const both = await call('POST', '/api/link', { code: b.code }, mia.token);
    ok(both.friend && both.friend.name === 'Lucie' && both.friends.length === 2, 'Haben beide den Code der anderen eingegeben, sind sie sofort verbunden');
    ok(await no('429', async () => { for (let i = 0; i < 25; i++) { try { await call('POST', '/api/link', { code: 'PONY-0000' }, outsider.token); } catch (e) { if (!/404/.test(e.message)) throw e; } } }), 'Codes lassen sich nicht durchprobieren');
    // Tausch geht beim Lösen nicht verloren
    const t2 = await call('POST', '/api/trade', { f: mia.id, give: { mats: { perle: 2 } }, want: {} }, a.token); const ul = await call('POST', '/api/unlink', { f: mia.id }, a.token);
    ok(ul.friends.length === 1 && ul.friends[0].name === 'Lucie' && (await call('GET', '/api/inbox', null, a.token)).items.some(i => i.type === 'trade_back' && i.payload.tid === t2.id && i.payload.give.mats.perle === 2), 'Beim Lösen kommen offene Tauschsachen zurück, die andere Freundschaft bleibt');
    if (typeof WebSocket === 'function') {
      const cl = async token => { const ws = new WebSocket(BASE.replace(/^http/, 'ws') + '/live'), log = [], c = { ws, log, send: o => ws.send(JSON.stringify(o)), wait: async (f, name) => { for (let i = 0; i < 160; i++) { const m = log.find(f); if (m) { log.splice(0, log.indexOf(m) + 1); return m; } await new Promise(r => setTimeout(r, 25)); } throw new Error('Live wartet vergeblich: ' + name); } }; ws.onmessage = e => log.push(JSON.parse(e.data)); await new Promise(r => { ws.onopen = r; }); c.send({ t: 'hello', token, v: '1' }); return c; };
      const M = await cl(mia.token), A = await cl(a.token), B = await cl(b.token), hi = await B.wait(m => m.t === 'hi', 'hi');
      ok(hi.fr[a.id].on && hi.fr[mia.id].on, 'Live: Lucie sieht beide Freundinnen');
      A.send({ t: 'leave' }); await B.wait(m => m.t === 'room' && !m.room, 'Treffpunkt zu'); await new Promise(r => setTimeout(r, 60)); B.log.length = A.log.length = 0;
      A.send({ t: 'invite', f: b.id, mode: 'duell', wi: 1 }); ok((await B.wait(m => m.t === 'room' && m.room, 'Einladung')).room.f === a.id, 'Live: Die Einladung sagt, von wem sie kommt');
      M.send({ t: 'invite', f: b.id, mode: 'team', wi: 1 }); ok(/gerade schon eine Einladung/.test((await M.wait(m => m.t === 'err', 'Hinweis')).msg), 'Live: Eine zweite Einladung stört die erste nicht');
      M.send({ t: 'invite', f: a.id, mode: 'team', wi: 1 }); ok(/noch nicht verbunden/.test((await M.wait(m => m.t === 'err', 'Hinweis')).msg), 'Live: Einladen geht nur unter Freundinnen');
      B.send({ t: 'invite', f: mia.id, mode: 'boss', wi: 0 }); await A.wait(m => m.t === 'room' && !m.room && m.why === 'nein', 'Absage'); ok((await M.wait(m => m.t === 'room' && m.room, 'Einladung')).room.f === b.id, 'Live: Lucie kann stattdessen Mia einladen, Leni bekommt eine Absage');
      [M, A, B].forEach(c => c.ws.close());
    }
  }
  // 2.1: Familienturnier über die Verwaltung
  if (!process.env.BASE) {
    const { execFileSync } = require('node:child_process');
    const out = execFileSync(process.execPath, ['--disable-warning=ExperimentalWarning', path.join(__dirname, '..', 'server', 'admin.js'), 'turnier', '2', 'Test', 'Pokal'], { env: Object.assign({}, process.env, { DATA_DIR: tmp }) }).toString();
    ok(/Test Pokal/.test(out), 'Verwaltung startet ein Turnier');
    const cf = await call('GET', '/api/config');
    ok(cf.tourney && cf.tourney.active && cf.tourney.levels.length === 3, `Turnier steht in der Konfiguration (Rennen ${cf.tourney.levels.join(', ')})`);
    await call('PUT', '/api/tourney', { tid: cf.tourney.id, idx: 0, score: 900 }, a.token);
    await call('PUT', '/api/tourney', { tid: cf.tourney.id, idx: 0, score: 500 }, a.token);
    const tb = await call('PUT', '/api/tourney', { tid: cf.tourney.id, idx: 1, score: 1200 }, b.token);
    ok(tb.rows.length === 2 && tb.rows[0].name === 'Lucie' && tb.rows[1].total === 900, 'Rangliste zählt das beste Ergebnis je Rennen');
    const ti = await call('GET', '/api/inbox', null, a.token);
    ok(ti.items.some(i => i.type === 'tourney' && i.from === 'Spielleitung'), 'Alle bekommen Post zum Turnierstart');
    execFileSync(process.execPath, ['--disable-warning=ExperimentalWarning', path.join(__dirname, '..', 'server', 'admin.js'), 'turnier-ende'], { env: Object.assign({}, process.env, { DATA_DIR: tmp }) });
    let late = false; try { await call('PUT', '/api/tourney', { tid: cf.tourney.id, idx: 2, score: 99 }, a.token); } catch (e) { late = /409/.test(e.message); }
    ok(late && (await call('GET', '/api/config')).tourney.ended, 'Nach dem Ende zählen keine Ergebnisse mehr');
    execFileSync(process.execPath, ['--disable-warning=ExperimentalWarning', path.join(__dirname, '..', 'server', 'admin.js'), 'blitz', 'glitzer', '2'], { env: Object.assign({}, process.env, { DATA_DIR: tmp }) });
    const cb = await call('GET', '/api/config');
    ok(cb.blitz && cb.blitz.id === 'glitzer', 'Blitz-Event lässt sich von Hand starten');
    // Löschen – auch wenn der Datenordner jemand anderem gehört als die Datenbank-Dateien (Synology)
    const admin = (...x) => execFileSync(process.execPath, ['--disable-warning=ExperimentalWarning', path.join(__dirname, '..', 'server', 'admin.js'), ...x], { env: Object.assign({}, process.env, { DATA_DIR: tmp }) }).toString();
    const root = process.getuid && process.getuid() === 0; if (root) { fs.chmodSync(tmp, 0o755); fs.chownSync(tmp, 1000, 1000); }
    ok(/wurde gelöscht/.test(admin('delete', outsider.id)) && !admin('players').includes(outsider.id), 'Verwaltung löscht eine Spielerin' + (root ? ' (fremder Ordner-Besitzer)' : ''));
    if (root) fs.chownSync(tmp, 0, 0);

    // 3.2: Eltern, Helferaufgaben, Ideenwerkstatt
    const key = o => (/eltern#([\w-]+)/.exec(o) || [])[1], no = async (code, ...x) => { try { await call(...x); } catch (e) { return e.message.includes('→ ' + code); } return false; };
    const boss = key(admin('eltern', 'neu', 'Martin')), E = (p, b, t) => call(b ? 'POST' : 'GET', '/api/eltern' + p, b, t || boss), W = (p, b, t) => call(b ? 'POST' : 'GET', '/api/' + p, b, t);
    let e = await E('', null); ok(e.me.admin && e.players.length >= 2 && !e.kids.length, 'Spielleitung ist angelegt und angemeldet');
    ok(await no(401, 'GET', '/api/eltern', null, a.token) && await no(401, 'GET', '/api/werk', null, boss), 'Kinder kommen nicht in den Elternbereich und umgekehrt');
    e = await E('/person', { name: 'Mama', kids: [a.id] }); const mum = key(e.link.path); ok(mum && e.adults.find(x => x.name === 'Mama').kids[0] === a.id, 'Mama ist Leni zugeordnet');
    ok(await no(403, 'POST', '/api/eltern/idee', { id: 1 }, mum) && await no(403, 'POST', '/api/eltern/aufgabe', { kid: b.id, title: 'X' }, mum), 'Eltern sehen und ändern nur ihre eigenen Kinder');
    let m = await E('/aufgabe', { kid: a.id, title: 'Spülmaschine ausräumen', stars: 2, every: 'tag', room: 'kueche' }, mum); const task = m.kids[0].tasks[0]; ok(task.stars === 2 && task.room === 'kueche' && !m.ideas, 'Mama legt eine Aufgabe an');
    let w = await W('helfen', { id: task.id }, a.token); ok(w.help.tasks[0].wait && w.help.stars === 0 && await no(409, 'POST', '/api/helfen', { id: task.id }, a.token) && await no(404, 'POST', '/api/helfen', { id: task.id }, b.token), 'Leni meldet sie als erledigt, Sterne gibt es noch keine');
    m = await E('', null, mum); await E('/haken', { id: m.kids[0].open[0].id, ok: true, note: 'Super!' }, mum); w = await W('werk', null, a.token); ok(w.help.stars === 2 && w.help.stones === 2 && w.help.tasks[0].done, 'Mama bestätigt, Leni hat zwei Helfersterne');
    await E('/lob', { kid: a.id, text: 'Toll geübt', stars: 1, room: 'quatsch' }, mum); const hr = (await W('werk', null, a.token)).help; ok(JSON.stringify([hr.rooms.kueche, hr.rooms.wohn]) === '[2,1]', 'Sterne zählen im richtigen Raum'); ok(hr.stars === 3 && (await call('GET', '/api/inbox', null, a.token)).items.filter(i => ['stern', 'lob'].includes(i.type)).length === 2, 'Überraschungsstern und Post kommen an');
    w = await W('werk/idee', { title: 'Einhorn-Rennen', why: 'Weil Einhörner fliegen können', who: 'Reiterin', want: 'auf einem Einhorn reiten', wenn: 'spiele', kind: 'strecke' }, b.token); const idea = w.ideas[0].id; ok(w.ideas[0].status === 'neu' && !(await W('werk', null, a.token)).ideas.length, 'Neue Ideen sieht zuerst nur die Spielleitung');
    ok(await no(400, 'POST', '/api/eltern/idee', { id: idea, status: 'idee' }, boss), 'Ohne Aufwand geht keine Idee aufs Board'); await E('/idee', { id: idea, status: 'idee', effort: 1 });
    for (let i = 0; i < 3; i++) w = await W('werk/stimme', { id: idea, n: 1 }, a.token); ok(w.left === 0 && w.ideas[0].votes === 3 && await no(409, 'POST', '/api/werk/stimme', { id: idea, n: 1 }, a.token), 'Drei Stimmen, dann ist Schluss'); w = await W('werk/stimme', { id: idea, n: -1 }, a.token); ok(w.left === 1, 'Stimmen lassen sich zurücknehmen');
    await E('/idee', { id: idea, status: 'auftrag' }); w = await W('werk', null, a.token); ok(w.left === 3 && w.ideas[0].pot.goal === 10, 'Gewählte Idee gibt die Stimmen frei und hat einen Topf');
    for (let i = 0; i < 3; i++) w = await W('werk/stein', { id: idea }, a.token); ok(w.help.stones === 0 && w.help.stars === 3 && await no(409, 'POST', '/api/werk/stein', { id: idea }, a.token), 'Bausteine gehen in den Topf, Helfersterne bleiben');
    for (let i = 0; i < 2; i++) w = await W('werk/stein', { id: idea, mit: 'muenzen' }, a.token); ok(w.paid === 500 && w.ideas[0].pot.n === 5 && await no(409, 'POST', '/api/werk/stein', { id: idea, mit: 'muenzen' }, a.token), 'Niemand kann den Topf allein füllen');
    await W('werk/auftrag', { id: idea, was: 'Eine Strecke für Einhörner', wie: 'Mit Regenbogen', fertig: 'Man kann sie zu Ende reiten' }, a.token); w = await W('werk', null, b.token); const pr = w.ideas[0].others[0]; ok(pr && !('by' in pr), 'Fremde Aufträge sind beim Bewerten ohne Namen');
    w = await W('werk/bewerten', { id: pr.id, a: 3, b: 2, c: 3 }, b.token); ok(w.ideas[0].others[0].my[1] === 2 && await no(409, 'POST', '/api/werk/bewerten', { id: pr.id, a: 3, b: 3, c: 3 }, a.token), 'Bewerten geht, beim eigenen Auftrag nicht');
    e = await E('/auftrag', { id: pr.id }); ok(e.ideas[0].win.by === 'Leni' && Math.abs(e.ideas[0].win.score - 8 / 3) < .01, 'Der beste Auftrag ist gewählt'); await E('/idee', { id: idea, status: 'bau' });
    ok(await no(400, 'POST', '/api/eltern/idee', { id: idea, status: 'test' }, boss), 'Testen braucht Testschritte'); await W('werk/tester', {}, a.token); await E('/tester', { kid: a.id, an: true }); await E('/idee', { id: idea, status: 'test', steps: ['Reite das Einhorn-Rennen'], version: '9.9.0-beta.1' });
    ok(await no(403, 'POST', '/api/werk/test', { id: idea, good: 'x', verdict: 'ok' }, b.token) && await no(400, 'POST', '/api/werk/test', { id: idea, good: 'x', verdict: 'neu' }, a.token), 'Nur mit Testausweis, und „Überarbeiten“ braucht einen Grund');
    await W('werk/test', { id: idea, steps: ['nein'], good: 'Schöner Himmel', bad: 'Zu dunkel', verdict: 'neu' }, a.token); e = await E('/idee', { id: idea, status: 'bau', note: 'Wir machen es heller' }); ok(e.ideas[0].round === 2 && e.ideas[0].reports[0].bad === 'Zu dunkel', 'Zurück in die Werkstatt, zweite Runde');
    await E('/idee', { id: idea, status: 'test' }); w = await W('werk/test', { id: idea, steps: ['ja'], good: 'Jetzt hell', bad: '', verdict: 'ok' }, a.token); ok(w.ideas[0].tests.ok === 1 && w.ideas[0].tested, 'Zweite Runde ist freigegeben'); e = await E('/idee', { id: idea, status: 'fertig', version: '9.9.0' }); ok(e.ideas[0].status === 'fertig', 'Idee ist fertig');
    w = await W('werk/idee', { title: 'Zweite Idee', why: 'Darum', who: 'Reiter', want: 'ein Pony', wenn: 'spiele', kind: 'pferd' }, a.token); const i2 = w.ideas[1].id; await E('/idee', { id: i2, status: 'idee', effort: 3 }); await E('/idee', { id: i2, status: 'auftrag' }); await W('werk/stein', { id: i2, mit: 'muenzen' }, a.token);
    ok(await no(400, 'POST', '/api/eltern/idee', { id: i2, status: 'spaeter', note: '' }, boss), 'Ein Nein braucht einen Grund'); await E('/idee', { id: i2, status: 'spaeter', note: 'Zu groß für jetzt' }); ok((await call('GET', '/api/inbox', null, a.token)).items.some(i => i.type === 'topf' && i.payload.coins === 500), 'Zurückgestellt: Münzen kommen zurück');
    const old = mum; const neu = key((await E('/person', { id: e.adults.find(x => x.name === 'Mama').id, link: true })).link.path); ok(neu && await no(401, 'GET', '/api/eltern', null, old) && (await E('', null, neu)).kids.length === 1, 'Neuer Eltern-Link macht den alten ungültig');
    const fu = await E('/funktion', { key: 'chat', on: false }); ok(fu.features.find(f => f.key === 'chat').on === false && (await call('GET', '/api/config')).off.includes('chat') && await no(400, 'POST', '/api/eltern/funktion', { key: 'gibtsnicht', on: false }, boss) && await no(403, 'POST', '/api/eltern/funktion', { key: 'chat', on: true }, neu), 'Funktion ausschalten: nur die Spielleitung, nur mit Schalter');
    ok(/GF-16.*\[aus\]/.test(admin('funktionen')) && /eingeschaltet/.test(admin('funktion', 'GF-16', 'an')) && !(await call('GET', '/api/config')).off.length, 'Funktion per Befehl wieder einschalten');
    ok(/Spielleitung/.test(admin('eltern')) && (await fetch(BASE + '/eltern')).ok, 'Elternbereich und Übersicht erreichbar');
  }
  console.log('Alle Tests bestanden.');
}
main().catch(e => { console.error(e.message); process.exitCode = 1; }).finally(() => { if (child) child.kill('SIGTERM'); if (tmp) setTimeout(() => fs.rmSync(tmp, { recursive: true, force: true }), 300); });
