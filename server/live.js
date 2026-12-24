'use strict';
// Live zusammen reiten: kleine WebSocket-Verbindung ohne Zusatzpakete (RFC 6455).
// Immer nur zwei verbundene Freundinnen teilen sich einen Raum, und jede ist höchstens in einem. Jedes Handy rechnet sein eigenes Pferd,
// der Server reicht Positionen weiter, startet beide gleichzeitig und stellt das Ergebnis fest.
// Räume liegen nur im Arbeitsspeicher, in der Datenbank ändert sich nichts.
const crypto = require('node:crypto');

const GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11', MAX_MSG = 4096, MAX_CONN = 60;
const MODES = ['duell', 'boss', 'team'];
const T = {
  hello: 8000,      // so lange darf die Anmeldung dauern
  ping: 15000,      // Lebenszeichen
  dead: 40000,      // ohne Lebenszeichen gilt die Verbindung als weg
  lobby: 90000,     // Treffpunkt: so lange wartet der Platz nach einem Abbruch
  invite: 900000,   // Einladung gilt 15 Minuten
  run: 30000,       // im Rennen: so lange darf eine kurz weg sein (gesperrtes Handy, Funkloch)
  load: 20000,      // Strecke aufbauen
  count: 4200,      // Vorlauf für den Countdown
  late: 60000,      // nach dem ersten Zieleinlauf
  max: 300000       // länger dauert kein Rennen
};

// ---------- WebSocket ----------
class Sock {
  constructor(socket, onMsg, onClose) {
    this.s = socket; this.buf = Buffer.alloc(0); this.open = true; this.seen = Date.now(); this.n = 0; this.nT = 0; this.onMsg = onMsg; this.onClose = onClose;
    socket.setNoDelay(true); socket.setTimeout(0);
    socket.on('data', d => { try { this.data(d); } catch (e) { this.end(1002); } });
    socket.on('close', () => this.gone()); socket.on('error', () => this.gone()); socket.on('end', () => this.gone());
  }
  gone() { if (!this.open) return; this.open = false; try { this.s.destroy(); } catch (e) { } this.onClose(); }
  frame(op, body) {
    if (!this.open || this.s.destroyed) return;
    const n = body.length, h = n < 126 ? Buffer.from([0x80 | op, n]) : Buffer.from([0x80 | op, 126, n >> 8, n & 255]);
    this.s.write(Buffer.concat([h, body]));
  }
  send(o) { const b = Buffer.from(JSON.stringify(o)); if (b.length < 65536) this.frame(1, b); }
  // Positionen sind nach Sekundenbruchteilen veraltet: bei Stau lieber weglassen
  sendFast(o) { if (this.s.writableLength < 16384) this.send(o); }
  ping() { this.frame(9, Buffer.alloc(0)); }
  end(code) { if (!this.open) return; const b = Buffer.alloc(2); b.writeUInt16BE(code || 1000); this.frame(8, b); this.s.end(); this.gone(); }
  data(d) {
    this.buf = this.buf.length ? Buffer.concat([this.buf, d]) : d;
    while (this.open) {
      const b = this.buf; if (b.length < 2) return;
      const fin = b[0] & 0x80, op = b[0] & 15, masked = b[1] & 0x80; let n = b[1] & 127, p = 2;
      if (b[0] & 0x70 || !masked) return this.end(1002);
      if (n === 126) { if (b.length < 4) return; n = b.readUInt16BE(2); p = 4; } else if (n === 127) return this.end(1009);
      if (n > MAX_MSG) return this.end(1009);
      if (b.length < p + 4 + n) return;
      const m = b.subarray(p, p + 4), body = Buffer.from(b.subarray(p + 4, p + 4 + n)); for (let i = 0; i < n; i++) body[i] ^= m[i & 3];
      this.buf = b.subarray(p + 4 + n); this.seen = Date.now();
      if (op === 8) return this.end(1000);
      if (op === 9) { this.frame(10, body); continue; }
      if (op === 10) continue;
      if (op !== 1 || !fin) return this.end(1003);
      // Bremse: ein Handy schickt höchstens etwa 15 Nachrichten pro Sekunde
      const t = Date.now(); if (t - this.nT > 1000) { this.nT = t; this.n = 0; } if (++this.n > 80) { if (this.n > 400) return this.end(1008); continue; }
      let o; try { o = JSON.parse(body.toString('utf8')); } catch (e) { return this.end(1007); }
      if (o && typeof o === 'object' && typeof o.t === 'string') this.onMsg(o);
    }
  }
}

const num = (v, a, b) => { v = +v; return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : a; };

function createLive(api, opts) {
  const D = Object.assign({}, T, (opts && opts.times) || {});
  const conns = new Set(), online = new Map(), rooms = new Map(); // online: Spielerin → Verbindung, rooms: Paar → Raum

  const pairOf = (a, b) => a < b ? a + ':' + b : b + ':' + a;
  const roomOf = id => { for (const r of rooms.values()) if (r.p[id]) return r; return null; };
  const other = (r, id) => r.ids[0] === id ? r.ids[1] : r.ids[0];
  const to = (id, o, fast) => { const c = online.get(id); if (c) c.ws[fast ? 'sendFast' : 'send'](o); };
  const both = (r, f) => r.ids.forEach(id => to(id, typeof f === 'function' ? f(id) : f));

  function view(r, id) {
    const o = other(r, id), s = x => ({ joined: !!r.p[x].joined, ready: !!r.p[x].ready, on: online.has(x), gone: !!r.p[x].gone });
    return { id: r.id, f: o, st: r.st, mode: r.mode, wi: r.wi, host: r.host === id, me: s(id), fr: s(o), seed: r.seed, round: r.round, at: r.at };
  }
  function push(r) { both(r, id => ({ t: 'room', room: view(r, id) })); }
  const state = id => { const c = online.get(id), r = c && roomOf(id); return { on: !!c, busy: !!(c && (c.busy || (r && r.st !== 'lobby'))) }; };
  function presence(id) { // sagt allen Freundinnen, ob ich da bin
    const x = Object.assign({ t: 'pres', f: id }, state(id)); api.friendIds(id).forEach(f => to(f, x));
  }
  function close(r, why, by) { rooms.delete(r.pair); r.ids.forEach(id => to(id, { t: 'room', room: null, why, me: by === id })); }

  function newRoom(p, f, mode, wi) {
    const r = { id: crypto.randomBytes(6).toString('base64url'), pair: pairOf(p.id, f.id), ids: [p.id, f.id], host: p.id, mode, wi, st: 'lobby', seed: 0, round: 0, at: 0, t: Date.now(), hp: 0, p: {} };
    r.p[p.id] = { joined: 1, ready: 0, away: 0 }; r.p[f.id] = { joined: 0, ready: 0, away: 0 }; rooms.set(r.pair, r); return r;
  }
  function begin(r) {
    r.st = 'load'; r.t = Date.now(); r.seed = crypto.randomInt(1, 2 ** 31); r.round++; r.hp = 0; r.at = 0; r.firstFin = 0;
    r.ids.forEach(id => Object.assign(r.p[id], { ready: 0, loaded: 0, fin: null, gone: 0, d: 0, c: 0 }));
    push(r);
  }
  function go(r) { r.ids.forEach(presence); r.st = 'run'; r.t = Date.now(); r.at = Date.now() + D.count; push(r); }
  const dmg = r => r.ids.reduce((a, id) => a + r.p[id].d, 0);
  function finish(r, win) {
    if (r.st !== 'run') return;
    const [a, b] = r.ids, played = !r.p[a].gone && !r.p[b].gone;
    const xp = played ? api.award(a, b) : null;
    both(r, id => { const m = r.p[id], o = r.p[other(r, id)]; return { t: 'end', round: r.round, mode: r.mode, win: !!win, hp: Math.max(0, Math.round(r.hp - dmg(r))), max: r.hp, me: { fin: m.fin, d: m.d, c: m.c }, fr: { fin: o.fin, d: o.d, c: o.c, gone: !!o.gone }, xp }; });
    r.st = 'lobby'; r.t = Date.now(); r.at = 0; r.ids.forEach(presence);
    // Ist eine schon gegangen, löst sich der Raum auf – sonst geht es am Treffpunkt weiter
    if (r.ids.some(id => r.p[id].gone || !r.p[id].joined)) return close(r, 'weg');
    r.ids.forEach(id => { r.p[id].ready = 0; }); push(r);
  }
  function check(r) {
    if (r.st !== 'run') return;
    if (r.mode === 'boss' && r.hp > 0 && dmg(r) >= r.hp) return finish(r, true);
    if (r.ids.every(id => r.p[id].fin != null || r.p[id].gone)) finish(r, r.mode !== 'boss');
  }
  function lost(r, id) { // eine ist ganz weg: die andere darf allein zu Ende reiten
    const m = r.p[id]; if (m.gone || m.fin != null) return; m.gone = 1;
    if (r.mode === 'boss' && r.hp) r.hp = Math.round(dmg(r) + (r.hp - dmg(r)) * .5);
    to(other(r, id), { t: 'gone', hp: r.hp }); check(r);
  }
  function leave(id) {
    const r = roomOf(id); if (!r) return;
    if (r.st === 'run') { r.p[id].joined = 0; if (r.p[id].fin != null) { r.p[id].left = 1; to(other(r, id), { t: 'gone', hp: r.hp }); } else lost(r, id); return; }
    close(r, 'weg', id);
  }

  // ---------- Nachrichten ----------
  function onMsg(c, m) {
    if (m.t === 'ping') return c.ws.send({ t: 'pong', c: num(m.c, 0, 1e15), s: Date.now() });
    if (!c.id) { if (m.t === 'hello') hello(c, m); return; }
    const p = api.player(c.id); if (!p) return c.ws.end(4001);
    const err = msg => c.ws.send({ t: 'err', msg });
    if (m.t === 'busy') { const b = !!m.on; if (b !== c.busy) { c.busy = b; presence(c.id); } return; }
    if (m.t === 'leave') return leave(p.id);
    const r = roomOf(p.id), ids = api.friendIds(p.id);
    // Eingeladen wird immer eine bestimmte Freundin, alles andere gilt für den Raum, in dem ich gerade bin
    const fid = m.t === 'invite' ? (ids.includes(m.f) ? m.f : m.f == null ? ids[0] : null) : r ? other(r, p.id) : null;
    if (m.t === 'invite' && !fid) return err('Ihr seid noch nicht verbunden.');
    if (!fid) return m.t === 'accept' ? c.ws.send({ t: 'room', room: null, why: 'weg' }) : undefined;
    const f = api.player(fid), me = r && r.p[p.id], fc = online.get(fid); if (!f) return;
    const mode = MODES.includes(m.mode) ? m.mode : 'duell', wi = Math.floor(num(m.wi, 0, 63));
    const verOk = () => { if (!fc || fc.v === c.v) return true; err('Ihr habt verschiedene Spielversionen. Schließt das Spiel auf beiden Handys ganz und öffnet es neu.'); return false; };
    switch (m.t) {
      case 'invite': {
        if (api.sleeping()) return err('Jetzt ist Schlafenszeit – morgen könnt ihr zusammen reiten.');
        if (!verOk()) return;
        const mine = r && r.p[fid], hers = roomOf(fid);
        if (r && r.st !== 'lobby') return err(mine ? 'Ihr reitet schon zusammen.' : 'Du reitest gerade noch mit jemand anderem.');
        // beide laden gleichzeitig ein: dann ist es eine Zusage
        if (mine && mine.joined) { me.joined = 1; r.t = Date.now(); return push(r); }
        if (hers && !hers.p[p.id]) return err(hers.p[fid].joined ? `${f.name} ist gerade mit jemand anderem verabredet. Probier es gleich noch mal!` : `${f.name} hat gerade schon eine Einladung. Probier es gleich noch mal!`);
        if (r) { if (mine) rooms.delete(r.pair); else close(r, me.joined ? 'weg' : 'nein', p.id); }
        return push(newRoom(p, f, mode, wi));
      }
      case 'accept': if (!r || r.st !== 'lobby') return c.ws.send({ t: 'room', room: null, why: 'weg' }); if (!verOk()) return; me.joined = 1; r.t = Date.now(); return push(r);
      case 'decline': if (r && r.st === 'lobby') close(r, 'nein', p.id); return;
      case 'set': if (r && r.st === 'lobby' && r.host === p.id) { r.mode = mode; r.wi = wi; r.ids.forEach(id => r.p[id].ready = 0); push(r); } return;
      case 'ready':
        if (!r || r.st !== 'lobby' || !me.joined) return;
        if (m.on && api.sleeping()) return err('Jetzt ist Schlafenszeit – morgen könnt ihr zusammen reiten.');
        me.ready = m.on ? 1 : 0; r.t = Date.now();
        if (r.ids.every(id => r.p[id].joined && r.p[id].ready && online.has(id))) { if (!verOk()) { me.ready = 0; return push(r); } return begin(r); }
        return push(r);
      case 'loaded':
        if (!r || r.st !== 'load' || +m.round !== r.round) return;
        me.loaded = 1; if (r.host === p.id) r.hp = Math.round(num(m.hp, 0, 100000));
        if (r.ids.every(id => r.p[id].loaded)) go(r); return;
      case 's': { // Position: x, y, Sprungtempo, Tempo, Zustand · dazu Zählerstände (steigen nur an, deshalb schadet keine verlorene Nachricht)
        if (!r || r.st !== 'run' || me.gone || +m.round !== r.round) return;
        me.d = Math.max(me.d, num(m.d, 0, 1e5)); me.c = Math.max(me.c, num(m.c, 0, 1e6));
        to(f.id, { t: 's', round: r.round, at: num(m.at, 0, 1e15), x: num(m.x, -1000, 1e6), y: num(m.y, 0, 2000), vy: num(m.vy, -3000, 3000), v: num(m.v, 0, 2000), f: num(m.f, 0, 255) | 0, d: me.d, c: me.c }, true);
        return check(r);
      }
      case 'ev': if (r && r.st === 'run' && !me.gone && ['schild', 'hilfe', 'herz', 'unten'].includes(m.k)) to(f.id, { t: 'ev', k: m.k }); return;
      case 'fin':
        if (!r || r.st !== 'run' || me.gone || me.fin != null || +m.round !== r.round) return;
        me.fin = Math.round(num(m.ms, 1000, D.max)); me.d = Math.max(me.d, num(m.d, 0, 1e5)); me.c = Math.max(me.c, num(m.c, 0, 1e6));
        if (!r.firstFin) r.firstFin = Date.now(); to(f.id, { t: 'ffin', ms: me.fin }); return check(r);
    }
  }
  function hello(c, m) {
    const p = typeof m.token === 'string' ? api.byToken(m.token) : null; if (!p) { c.ws.send({ t: 'err', msg: 'Nicht angemeldet', auth: 1 }); return c.ws.end(4001); }
    c.id = p.id; c.v = String(m.v || '').slice(0, 20); c.busy = !!m.busy; clearTimeout(c.helloT);
    const old = online.get(p.id); online.set(p.id, c); if (old && old !== c) { old.id = null; old.ws.send({ t: 'taken' }); old.ws.end(4002); }
    const fr = {}; api.friendIds(p.id).forEach(id => { fr[id] = state(id); });
    c.ws.send({ t: 'hi', now: Date.now(), fr }); presence(p.id);
    const r = roomOf(p.id); if (r) { r.p[p.id].away = 0; push(r); } else c.ws.send({ t: 'room', room: null, why: 'keiner' });
  }
  function closed(c) {
    conns.delete(c); clearTimeout(c.helloT); if (!c.id || online.get(c.id) !== c) return;
    online.delete(c.id); presence(c.id); const r = roomOf(c.id); if (r) { r.p[c.id].away = Date.now(); push(r); }
  }

  // Freundschaft geschlossen oder gelöst, während beide im Spiel sind
  function linked(a, b) { to(a, Object.assign({ t: 'pres', f: b }, state(b))); to(b, Object.assign({ t: 'pres', f: a }, state(a))); }
  const nudge = id => to(id, { t: 'post' }); // im Postfach nachsehen
  function unlinked(a, b) { const r = rooms.get(pairOf(a, b)); if (r) close(r, 'weg'); [[a, b], [b, a]].forEach(([x, y]) => to(x, { t: 'pres', f: y, on: false, busy: false })); }

  // ---------- Aufräumen ----------
  const timer = setInterval(() => {
    const t = Date.now();
    for (const c of conns) { if (t - c.ws.seen > D.dead) c.ws.end(1001); else if (t - c.pingT > D.ping) { c.pingT = t; c.ws.ping(); } }
    for (const r of [...rooms.values()]) {
      const out = r.ids.filter(id => r.p[id].away && !online.has(id));
      if (r.st === 'lobby') {
        const left = out.find(id => r.p[id].joined && t - r.p[id].away > D.lobby);
        if (left) close(r, 'weg', left); else if (t - r.t > D.invite) close(r, 'zeit');
      } else if (r.st === 'load') { if (t - r.t > D.load) { r.st = 'lobby'; r.t = t; r.ids.forEach(id => { r.p[id].ready = 0; }); both(r, { t: 'err', msg: 'Eins der Handys war nicht rechtzeitig fertig. Versucht es noch mal!' }); push(r); } }
      else {
        out.filter(id => t - r.p[id].away > D.run).forEach(id => { if (rooms.has(r.pair) && r.st === 'run') lost(r, id); });
        if (r.st === 'run' && ((r.firstFin && t - r.firstFin > D.late) || t - r.at > D.max)) finish(r, r.mode !== 'boss');
      }
    }
  }, (opts && opts.tick) || 1000); timer.unref();

  function upgrade(req, socket, head) {
    const no = (code, txt) => { socket.end(`HTTP/1.1 ${code} ${txt}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`); };
    socket.on('error', () => { });
    if (new URL(req.url, 'http://x').pathname !== '/live') return no(404, 'Not Found');
    const key = req.headers['sec-websocket-key'];
    if ((req.headers.upgrade || '').toLowerCase() !== 'websocket' || !key || req.headers['sec-websocket-version'] !== '13') return no(400, 'Bad Request');
    if (conns.size >= MAX_CONN) return no(503, 'Service Unavailable');
    socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${crypto.createHash('sha1').update(key + GUID).digest('base64')}\r\n\r\n`);
    const c = { id: null, v: '', busy: false, pingT: Date.now(), ws: null };
    c.ws = new Sock(socket, m => { try { onMsg(c, m); } catch (e) { console.error(new Date().toISOString(), 'live', e); } }, () => { try { closed(c); } catch (e) { console.error(e); } });
    conns.add(c); c.helloT = setTimeout(() => { if (!c.id) c.ws.end(4001); }, D.hello);
    if (head && head.length) socket.unshift(head);
  }
  return { upgrade, linked, unlinked, nudge, stop: () => { clearInterval(timer); for (const c of conns) c.ws.end(1001); }, stats: () => ({ online: online.size, rooms: rooms.size }) };
}

module.exports = { createLive };
