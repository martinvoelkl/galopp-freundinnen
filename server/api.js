'use strict';
// REST-Schnittstelle für Spielstände, Freundschaft und Postfach
const crypto = require('node:crypto');
const { meta } = require('./db');

const WORDS = ['PONY', 'STERN', 'HERZ', 'MOND', 'BLUME', 'APFEL', 'KEKS', 'WOLKE', 'FEDER', 'SONNE', 'KLEE', 'PERLE', 'MUSCHEL', 'FOHLEN', 'SATTEL', 'ZOPF', 'KIRSCHE', 'TULPE', 'KOMET', 'HAFER'];
// Was darf verschickt werden: Tageslimit und Freundschaftspunkte
const SEND = {
  gift: { limit: 3, xp: 15 },
  sticker: { limit: 3, xp: 8 },
  letter: { limit: 10, xp: 5 },
  hearts: { limit: 3, xp: 2 },
  care: { limit: 6, xp: 8 },
  ghostbeat: { limit: 10, xp: 3 },
  genes: { limit: 1, xp: 20 },
  coins: { limit: 2, xp: 10 },
  invite: { limit: 2, xp: 4 }
};
const MAX_SAVE = 1024 * 1024, MAX_PUBLIC = 64 * 1024, MAX_PAYLOAD = 4096, MAX_GHOST = 16 * 1024;

class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const rid = n => crypto.randomBytes(n).toString('base64url');

function createApi(db, cfg) {
  const st = {
    playerByHash: db.prepare('SELECT * FROM players WHERE token_hash = ?'),
    playerById: db.prepare('SELECT * FROM players WHERE id = ?'),
    playerByCode: db.prepare('SELECT * FROM players WHERE code = ?'),
    countPlayers: db.prepare('SELECT COUNT(*) AS n FROM players'),
    insertPlayer: db.prepare('INSERT INTO players (id, token_hash, name, girl, code, created, last_seen) VALUES (?, ?, ?, ?, ?, ?, ?)'),
    seen: db.prepare('UPDATE players SET last_seen = ? WHERE id = ?'),
    saveSave: db.prepare('UPDATE players SET save = ?, save_rev = save_rev + 1, save_at = ?, public = COALESCE(?, public) WHERE id = ? AND save_rev = ?'),
    setFriend: db.prepare('UPDATE players SET friend_id = ? WHERE id = ?'),
    setName: db.prepare('UPDATE players SET name = ?, girl = ? WHERE id = ?'),
    inboxCount: db.prepare('SELECT COUNT(*) AS n FROM inbox WHERE to_id = ? AND read = 0'),
    inboxList: db.prepare('SELECT id, from_id, type, payload, created FROM inbox WHERE to_id = ? AND read = 0 ORDER BY id LIMIT 100'),
    inboxAck: db.prepare('UPDATE inbox SET read = 1 WHERE id = ? AND to_id = ?'),
    inboxAdd: db.prepare('INSERT INTO inbox (to_id, from_id, type, payload, created) VALUES (?, ?, ?, ?, ?)'),
    inboxClean: db.prepare('DELETE FROM inbox WHERE read = 1 AND created < ?'),
    fsGet: db.prepare('SELECT xp FROM friendship WHERE a = ? AND b = ?'),
    fsAdd: db.prepare('INSERT INTO friendship (a, b, xp) VALUES (?, ?, ?) ON CONFLICT(a, b) DO UPDATE SET xp = xp + excluded.xp'),
    ghostGet: db.prepare('SELECT level, time, data FROM ghosts WHERE player_id = ? AND level = ?'),
    ghostList: db.prepare('SELECT level, time FROM ghosts WHERE player_id = ?'),
    ghostPut: db.prepare('INSERT INTO ghosts (player_id, level, time, data, updated) VALUES (?, ?, ?, ?, ?) ON CONFLICT(player_id, level) DO UPDATE SET time = excluded.time, data = excluded.data, updated = excluded.updated WHERE excluded.time < ghosts.time'),
    weekGet: db.prepare('SELECT counters FROM weekly WHERE player_id = ? AND week = ?'),
    weekPut: db.prepare('INSERT INTO weekly (player_id, week, counters) VALUES (?, ?, ?) ON CONFLICT(player_id, week) DO UPDATE SET counters = excluded.counters'),
    sendGet: db.prepare('SELECT n FROM sendlog WHERE player_id = ? AND day = ? AND kind = ?'),
    sendAdd: db.prepare('INSERT INTO sendlog (player_id, day, kind, n) VALUES (?, ?, ?, 1) ON CONFLICT(player_id, day, kind) DO UPDATE SET n = n + 1')
  };

  // Saison-Start: ab hier werden neue Länder im Takt freigeschaltet
  let seasonStart = cfg.seasonStart || meta(db, 'season_start');
  if (!seasonStart) { seasonStart = dayKey(cfg.tz); meta(db, 'season_start', seasonStart); }

  function dayKey(tz) { return new Date().toLocaleDateString('sv-SE', { timeZone: tz || cfg.tz }); }
  function weekKey() {
    const d = new Date(dayKey() + 'T12:00:00Z'), day = (d.getUTCDay() + 6) % 7;
    d.setUTCDate(d.getUTCDate() - day + 3);
    const y = d.getUTCFullYear(), w1 = new Date(Date.UTC(y, 0, 4));
    const wk = 1 + Math.round(((d - w1) / 864e5 - 3 + ((w1.getUTCDay() + 6) % 7)) / 7);
    return y + '-W' + String(wk).padStart(2, '0');
  }
  function pairKey(a, b) { return a < b ? [a, b] : [b, a]; }
  function fsXp(a, b) { if (!a || !b) return 0; const [x, y] = pairKey(a, b); const r = st.fsGet.get(x, y); return r ? r.xp : 0; }
  function newCode() {
    for (let i = 0; i < 50; i++) { const c = WORDS[crypto.randomInt(WORDS.length)] + '-' + crypto.randomInt(1000, 10000); if (!st.playerByCode.get(c)) return c; }
    throw new HttpError(500, 'Kein freier Code');
  }
  function json(s, fallback) { try { return s ? JSON.parse(s) : fallback; } catch (e) { return fallback; } }
  function auth(req) {
    const h = req.headers.authorization || '';
    const t = h.startsWith('Bearer ') ? h.slice(7).trim() : '';
    if (!t) throw new HttpError(401, 'Nicht angemeldet');
    const p = st.playerByHash.get(sha(t));
    if (!p) throw new HttpError(401, 'Unbekanntes Gerät');
    st.seen.run(Date.now(), p.id);
    return p;
  }
  function friendOf(p) {
    if (!p.friend_id) return null;
    const f = st.playerById.get(p.friend_id);
    if (!f || f.friend_id !== p.id) return null;
    return f;
  }
  function pubOf(f) { return { id: f.id, name: f.name, girl: f.girl, lastSeen: f.last_seen, public: json(f.public, null) }; }
  function str(v, max, name) { if (typeof v !== 'string') throw new HttpError(400, `${name} fehlt`); v = v.trim(); if (!v || v.length > max) throw new HttpError(400, `${name} ungültig`); return v; }
  function sleeping() {
    const m = /^(\d{1,2})-(\d{1,2})$/.exec(cfg.sleepHours || ''); if (!m) return false;
    const h = +new Date().toLocaleString('en-GB', { hour: '2-digit', hour12: false, timeZone: cfg.tz }).slice(0, 2), a = +m[1], b = +m[2];
    return a > b ? (h >= a || h < b) : (h >= a && h < b);
  }
  function config() {
    return { version: cfg.version, needPin: !!cfg.pin, seasonStart, dropDays: cfg.dropDays, foalHours: cfg.foalHours, reminderMin: cfg.reminderMin, sleeping: sleeping(), sleepHours: cfg.sleepHours, day: dayKey(), week: weekKey(), now: Date.now() };
  }

  const routes = {
    'GET /api/config': () => config(),

    'POST /api/register': (req, body) => {
      if (cfg.pin && String(body.pin || '').trim() !== cfg.pin) throw new HttpError(403, 'Der Familien-Code stimmt nicht.');
      if (st.countPlayers.get().n >= cfg.maxPlayers) throw new HttpError(403, 'Auf diesem Server ist kein Platz mehr frei.');
      const name = str(body.name, 16, 'Name'), girl = ['leni', 'lucie'].includes(body.girl) ? body.girl : 'leni';
      const id = rid(9), token = rid(32), code = newCode(), t = Date.now();
      st.insertPlayer.run(id, sha(token), name, girl, code, t, t);
      return { id, token, code };
    },

    'GET /api/me': (req) => {
      const p = auth(req), f = friendOf(p);
      return {
        me: { id: p.id, name: p.name, girl: p.girl, code: p.code },
        friend: f ? pubOf(f) : null, friendship: { xp: fsXp(p.id, f && f.id) },
        save: json(p.save, null), rev: p.save_rev, inbox: st.inboxCount.get(p.id).n, config: config()
      };
    },

    'PUT /api/save': (req, body, raw) => {
      const p = auth(req);
      if (raw.length > MAX_SAVE + MAX_PUBLIC) throw new HttpError(413, 'Spielstand zu groß');
      if (!body.save || typeof body.save !== 'object') throw new HttpError(400, 'Spielstand fehlt');
      const save = JSON.stringify(body.save), pub = body.public ? JSON.stringify(body.public) : null;
      if (pub && pub.length > MAX_PUBLIC) throw new HttpError(413, 'Profil zu groß');
      const rev = body.force ? p.save_rev : +body.rev;
      const r = st.saveSave.run(save, Date.now(), pub, p.id, rev);
      if (!r.changes) { const cur = st.playerById.get(p.id); return { conflict: true, rev: cur.save_rev, save: json(cur.save, null) }; }
      if (body.save && body.save.player && typeof body.save.player.name === 'string') {
        const nm = body.save.player.name.trim().slice(0, 16), girl = ['leni', 'lucie'].includes(body.save.player.girl) ? body.save.player.girl : p.girl;
        if (nm && (nm !== p.name || girl !== p.girl)) st.setName.run(nm, girl, p.id);
      }
      return { rev: rev + 1 };
    },

    'POST /api/link': (req, body) => {
      const p = auth(req);
      const code = str(body.code, 20, 'Code').toUpperCase().replace(/\s+/g, '');
      const f = st.playerByCode.get(code);
      if (!f) throw new HttpError(404, 'Diesen Freundschafts-Code gibt es nicht.');
      if (f.id === p.id) throw new HttpError(400, 'Das ist dein eigener Code.');
      const cur = friendOf(f);
      if (cur && cur.id !== p.id) throw new HttpError(409, `${f.name} ist schon mit jemand anderem verbunden.`);
      st.setFriend.run(f.id, p.id); st.setFriend.run(p.id, f.id);
      const t = Date.now();
      st.inboxAdd.run(f.id, p.id, 'linked', JSON.stringify({ name: p.name }), t);
      return { friend: pubOf(st.playerById.get(f.id)), friendship: { xp: fsXp(p.id, f.id) } };
    },

    'POST /api/unlink': (req) => {
      const p = auth(req), f = friendOf(p);
      st.setFriend.run(null, p.id); if (f) st.setFriend.run(null, f.id);
      return { ok: true };
    },

    'GET /api/friend': (req) => {
      const p = auth(req), f = friendOf(p);
      if (!f) return { friend: null };
      const wk = weekKey();
      return {
        friend: pubOf(f), friendship: { xp: fsXp(p.id, f.id) },
        ghosts: st.ghostList.all(f.id).map(g => ({ L: g.level, time: g.time })),
        week: { key: wk, friend: json((st.weekGet.get(f.id, wk) || {}).counters, {}), me: json((st.weekGet.get(p.id, wk) || {}).counters, {}) }
      };
    },

    'POST /api/send': (req, body) => {
      const p = auth(req), f = friendOf(p);
      if (!f) throw new HttpError(409, 'Ihr seid noch nicht verbunden.');
      const type = String(body.type || ''), rule = SEND[type];
      if (!rule) throw new HttpError(400, 'Unbekannte Sendung');
      const payload = JSON.stringify(body.payload || {});
      if (payload.length > MAX_PAYLOAD) throw new HttpError(413, 'Zu groß');
      const day = dayKey(), used = (st.sendGet.get(p.id, day, type) || { n: 0 }).n;
      if (used >= rule.limit) throw new HttpError(429, 'Für heute ist das Limit erreicht – morgen geht wieder was!');
      const t = Date.now();
      st.sendAdd.run(p.id, day, type);
      st.inboxAdd.run(f.id, p.id, type, payload, t);
      const [a, b] = pairKey(p.id, f.id); st.fsAdd.run(a, b, rule.xp * (new Date().getMonth() === 1 ? 2 : 1)); // Februar: Herzklopfen-Event
      return { ok: true, left: rule.limit - used - 1, friendship: { xp: fsXp(p.id, f.id) } };
    },

    'GET /api/limits': (req) => {
      const p = auth(req), day = dayKey(), o = {};
      for (const k in SEND) o[k] = SEND[k].limit - ((st.sendGet.get(p.id, day, k) || { n: 0 }).n);
      return { left: o };
    },

    'GET /api/inbox': (req) => {
      const p = auth(req), f = friendOf(p);
      const names = {}; const nameOf = id => names[id] || (names[id] = ((st.playerById.get(id) || {}).name || 'Jemand'));
      return { items: st.inboxList.all(p.id).map(r => ({ id: r.id, from: nameOf(r.from_id), type: r.type, payload: json(r.payload, {}), created: r.created })), friendship: { xp: fsXp(p.id, f && f.id) } };
    },

    'POST /api/inbox/ack': (req, body) => {
      const p = auth(req);
      const ids = Array.isArray(body.ids) ? body.ids.slice(0, 200) : [];
      ids.forEach(id => st.inboxAck.run(+id, p.id));
      st.inboxClean.run(Date.now() - 30 * 864e5);
      return { ok: true };
    },

    'PUT /api/ghost': (req, body) => {
      const p = auth(req);
      const L = +body.L, time = +body.time, data = String(body.data || '');
      if (!(L >= 0 && L < 5000) || !(time > 1 && time < 3600) || data.length > MAX_GHOST) throw new HttpError(400, 'Ungültiges Geisterrennen');
      st.ghostPut.run(p.id, L, time, data, Date.now());
      return { ok: true };
    },

    'GET /api/ghost': (req, body, raw, url) => {
      const p = auth(req), f = friendOf(p);
      if (!f) return { ghost: null };
      const g = st.ghostGet.get(f.id, +url.searchParams.get('L'));
      return { ghost: g ? { L: g.level, time: g.time, data: g.data } : null };
    },

    'PUT /api/week': (req, body) => {
      const p = auth(req), wk = weekKey();
      if (body.week !== wk) return { week: wk, stale: true };
      const cur = json((st.weekGet.get(p.id, wk) || {}).counters, {});
      const c = body.counters && typeof body.counters === 'object' ? body.counters : {};
      Object.keys(c).slice(0, 40).forEach(k => { const v = Math.max(0, Math.min(1e9, Math.floor(+c[k] || 0))); if (/^[a-z_]{1,20}$/.test(k)) cur[k] = Math.max(cur[k] || 0, v); });
      st.weekPut.run(p.id, wk, JSON.stringify(cur));
      return { week: wk, counters: cur };
    }
  };

  return { routes, HttpError, config };
}

module.exports = { createApi, HttpError, sha, rid };
