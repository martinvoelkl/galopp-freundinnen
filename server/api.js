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
const RAID_IDS = ['frost', 'sturm', 'lava', 'mond', 'meer', 'sonne'], RAID_TRIES = 3, TRADE_DAY = 8, TRADE_OPEN = 6;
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
    sendAdd: db.prepare('INSERT INTO sendlog (player_id, day, kind, n) VALUES (?, ?, ?, 1) ON CONFLICT(player_id, day, kind) DO UPDATE SET n = n + 1'),
    raidGet: db.prepare('SELECT * FROM raids WHERE pair = ? AND week = ?'),
    raidIns: db.prepare('INSERT OR IGNORE INTO raids (pair, week, boss, tier, max, hp, dmg) VALUES (?, ?, ?, ?, ?, ?, ?)'),
    raidKills: db.prepare('SELECT COUNT(*) AS n FROM raids WHERE pair = ? AND killed IS NOT NULL AND week < ?'),
    raidUpd: db.prepare('UPDATE raids SET hp = ?, dmg = ?, killed = ? WHERE pair = ? AND week = ?'),
    tradeIns: db.prepare('INSERT INTO trades (from_id, to_id, give, want, status, created, updated) VALUES (?, ?, ?, ?, \'open\', ?, ?)'),
    tradeGet: db.prepare('SELECT * FROM trades WHERE id = ?'),
    tradeSet: db.prepare('UPDATE trades SET status = ?, updated = ? WHERE id = ? AND status = \'open\''),
    tradesFrom: db.prepare('SELECT * FROM trades WHERE from_id = ? AND status = \'open\' ORDER BY id DESC LIMIT 20'),
    tradesTo: db.prepare('SELECT * FROM trades WHERE to_id = ? AND status = \'open\' ORDER BY id DESC LIMIT 20'),
    tradeOpenN: db.prepare('SELECT COUNT(*) AS n FROM trades WHERE from_id = ? AND status = \'open\''),
    board: db.prepare('SELECT id, name, girl, public FROM players ORDER BY last_seen DESC LIMIT 50')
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
  function used(p, kind) { return (st.sendGet.get(p.id, dayKey(), kind) || { n: 0 }).n; }
  function pairOf(p) { const f = friendOf(p); return f ? pairKey(p.id, f.id).join(':') : p.id; }
  function weekNum(wk) { const m = /^(\d{4})-W(\d{2})$/.exec(wk); return m ? +m[1] * 53 + +m[2] : 0; }
  function raidRow(p) {
    const pair = pairOf(p), wk = weekKey();
    let r = st.raidGet.get(pair, wk);
    if (!r) {
      const tier = st.raidKills.get(pair, wk).n, boss = RAID_IDS[weekNum(wk) % RAID_IDS.length];
      const max = Math.round(5000 * (1 + .6 * tier) * (pair.includes(':') ? 1 : .6) / 10) * 10;
      st.raidIns.run(pair, wk, boss, tier, max, max, '{}'); r = st.raidGet.get(pair, wk);
    }
    return r;
  }
  function raidOut(p, r) { const d = json(r.dmg, {}), f = friendOf(p); return { week: r.week, boss: r.boss, tier: r.tier, max: r.max, hp: r.hp, killed: r.killed || null, dmg: { me: d[p.id] || 0, friend: f ? (d[f.id] || 0) : 0 } }; }
  function cleanTrade(x) {
    const o = { mats: {}, item: null };
    if (x && x.mats && typeof x.mats === 'object') for (const k of Object.keys(x.mats).slice(0, 10)) { const n = Math.floor(+x.mats[k] || 0); if (/^[a-z]{2,12}$/.test(k) && n > 0 && n <= 99999) o.mats[k] = n; }
    if (x && x.item && typeof x.item.id === 'string' && /^[A-Za-z0-9_]{1,24}$/.test(x.item.id)) o.item = { id: x.item.id, r: Math.max(0, Math.min(5, x.item.r | 0)), up: Math.max(0, Math.min(10, x.item.up | 0)) };
    return o;
  }
  const isEmpty = x => !Object.keys(x.mats).length && !x.item;
  function tradeOut(t) { return { id: t.id, from: t.from_id, to: t.to_id, give: json(t.give, {}), want: json(t.want, {}), created: t.created }; }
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

    'GET /api/raid': (req) => { const p = auth(req); return { raid: raidOut(p, raidRow(p)), left: Math.max(0, RAID_TRIES - used(p, 'raid')) }; },

    'POST /api/raid/hit': (req, body) => {
      const p = auth(req), r = raidRow(p);
      if (body.week && body.week !== r.week) throw new HttpError(409, 'Das Abenteuer dieser Woche ist schon vorbei – ein neues wartet!');
      const n = used(p, 'raid'); if (n >= RAID_TRIES) throw new HttpError(429, 'Für heute sind alle Versuche verbraucht – morgen geht es weiter!');
      const dmg = Math.max(0, Math.min(8000, Math.floor(+body.dmg || 0)));
      st.sendAdd.run(p.id, dayKey(), 'raid');
      const d = json(r.dmg, {}); d[p.id] = (d[p.id] || 0) + dmg;
      const hp = Math.max(0, r.hp - dmg), killed = r.killed || (hp <= 0 ? Date.now() : null);
      st.raidUpd.run(hp, JSON.stringify(d), killed, r.pair, r.week);
      if (killed && !r.killed) { const f = friendOf(p); if (f) st.inboxAdd.run(f.id, p.id, 'raidwin', JSON.stringify({ boss: r.boss, week: r.week }), Date.now()); }
      if (r.pair.includes(':') && dmg > 0) { const f = friendOf(p); if (f) { const [a, b] = pairKey(p.id, f.id); st.fsAdd.run(a, b, 4); } }
      return { raid: raidOut(p, st.raidGet.get(r.pair, r.week)), left: Math.max(0, RAID_TRIES - n - 1) };
    },

    'GET /api/trades': (req) => { const p = auth(req); return { mine: st.tradesFrom.all(p.id).map(tradeOut), forMe: st.tradesTo.all(p.id).map(tradeOut) }; },

    'POST /api/trade': (req, body) => {
      const p = auth(req), f = friendOf(p);
      if (!f) throw new HttpError(409, 'Ihr seid noch nicht verbunden.');
      if (used(p, 'trade') >= TRADE_DAY) throw new HttpError(429, 'Für heute sind genug Tauschangebote unterwegs – morgen geht wieder was!');
      if (st.tradeOpenN.get(p.id).n >= TRADE_OPEN) throw new HttpError(429, 'Du hast schon viele offene Angebote. Warte, bis deine Freundin antwortet.');
      const give = cleanTrade(body.give), want = cleanTrade(body.want);
      if (isEmpty(give) && isEmpty(want)) throw new HttpError(400, 'Der Tausch ist leer.');
      const t = Date.now(), r = st.tradeIns.run(p.id, f.id, JSON.stringify(give), JSON.stringify(want), t, t), id = Number(r.lastInsertRowid);
      st.sendAdd.run(p.id, dayKey(), 'trade');
      st.inboxAdd.run(f.id, p.id, 'trade', JSON.stringify({ tid: id, give, want }), t);
      const [a, b] = pairKey(p.id, f.id); st.fsAdd.run(a, b, 6);
      return { id, friendship: { xp: fsXp(p.id, f.id) } };
    },

    'POST /api/trade/answer': (req, body) => {
      const p = auth(req), t = st.tradeGet.get(+body.id);
      if (!t || t.to_id !== p.id) throw new HttpError(404, 'Diesen Tausch gibt es nicht.');
      const acc = !!body.accept, n = Date.now();
      if (!st.tradeSet.run(acc ? 'done' : 'declined', n, t.id).changes) throw new HttpError(409, 'Dieser Tausch ist nicht mehr offen.');
      if (acc) st.inboxAdd.run(t.from_id, p.id, 'trade_done', JSON.stringify({ tid: t.id, want: json(t.want, {}) }), n);
      else st.inboxAdd.run(t.from_id, p.id, 'trade_back', JSON.stringify({ tid: t.id, give: json(t.give, {}), why: 'declined' }), n);
      return { ok: true, give: json(t.give, {}), want: json(t.want, {}) };
    },

    'POST /api/trade/cancel': (req, body) => {
      const p = auth(req), t = st.tradeGet.get(+body.id);
      if (!t || t.from_id !== p.id) throw new HttpError(404, 'Diesen Tausch gibt es nicht.');
      if (!st.tradeSet.run('cancel', Date.now(), t.id).changes) throw new HttpError(409, 'Dieser Tausch ist nicht mehr offen.');
      return { ok: true, give: json(t.give, {}) };
    },

    'GET /api/board': (req) => {
      auth(req); const month = dayKey().slice(0, 7);
      return { players: st.board.all().map(r => { const pu = json(r.public, {}) || {}; return { id: r.id, name: r.name, girl: r.girl, season: pu.season && pu.season.id === month ? pu.season.xp || 0 : 0, tower: pu.tower || 0, gs: pu.gs || 0, bosses: pu.bosses || 0, hero: pu.hero || 0 }; }) };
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
