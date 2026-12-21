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
  const inbox = await call('GET', '/api/inbox', null, a.token);
  ok(inbox.items.filter(i => i.from === 'Lucie').length >= 2, `Leni hat Post von Lucie (${inbox.items.length} Sendungen)`);
  ok(inbox.friendship.xp > 0, `Freundschaftspunkte steigen (${inbox.friendship.xp})`);
  await call('POST', '/api/inbox/ack', { ids: inbox.items.map(i => i.id) }, a.token);
  ok((await call('GET', '/api/inbox', null, a.token)).items.length === 0, 'Post als gelesen markiert');
  await call('PUT', '/api/ghost', { L: 0, time: 42.5, data: 'AAAA' }, a.token);
  const g = await call('GET', '/api/ghost?L=0', null, b.token);
  ok(g.ghost && g.ghost.time === 42.5, 'Geisterrennen-Bestzeit wird geteilt');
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
  console.log('Alle Tests bestanden.');
}
main().catch(e => { console.error(e.message); process.exitCode = 1; }).finally(() => { if (child) child.kill('SIGTERM'); if (tmp) setTimeout(() => fs.rmSync(tmp, { recursive: true, force: true }), 300); });
