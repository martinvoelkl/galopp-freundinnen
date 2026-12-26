'use strict';
// REST-Schnittstelle für Spielstände, Freundschaft und Postfach
const crypto = require('node:crypto');
const { meta } = require('./db');
const { createWerk } = require('./werk');
const features = require('./features');

const WORDS = ['PONY', 'STERN', 'HERZ', 'MOND', 'BLUME', 'APFEL', 'KEKS', 'WOLKE', 'FEDER', 'SONNE', 'KLEE', 'PERLE', 'MUSCHEL', 'FOHLEN', 'SATTEL', 'ZOPF', 'KIRSCHE', 'TULPE', 'KOMET', 'HAFER'];
// Was darf verschickt werden: Tageslimit pro Freundin, all = Obergrenze für alle zusammen, get = so viel darf eine am Tag bekommen
const SEND = {
  gift: { limit: 3, all: 6, xp: 15 },
  shard: { limit: 1, all: 1, get: 2, xp: 10 },
  sticker: { limit: 3, xp: 8 },
  letter: { limit: 10, xp: 5 },
  hearts: { limit: 3, xp: 2 },
  care: { limit: 6, xp: 8 },
  ghostbeat: { limit: 10, xp: 3 },
  genes: { limit: 1, all: 1, xp: 20 },
  coins: { limit: 2, all: 4, xp: 10 },
  invite: { limit: 2, xp: 4 }
};
const RAID_IDS = ['frost', 'sturm', 'lava', 'mond', 'meer', 'sonne'], RAID_TRIES = 3, TRADE_DAY = 8, TRADE_OPEN = 6;
const CHAT_MAX = 300, CHAT_DAY = 200, CHAT_XP_DAY = 6, CHAT_STK = ['heart', 'star', 'horseshoe', 'flowers', 'clover', 'crown', 'rainbow', 'muffin'];
const LIVE_XP = 8, LIVE_XP_DAY = 4;
const LINK_DAY = 20, REQ_OPEN = 5, REQ_WAIT = 3 * 864e5; // Codes eintippen pro Tag, offene Anfragen, Pause nach einer Absage
const MAX_SAVE = 1024 * 1024, MAX_PUBLIC = 64 * 1024, MAX_PAYLOAD = 4096, MAX_GHOST = 16 * 1024;

class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const rid = n => crypto.randomBytes(n).toString('base64url');

function createApi(db, cfg) {
  const MAXF = Math.max(1, Math.min(20, Math.floor(+cfg.maxFriends) || 10)), hooks = { linked: null, unlinked: null };
  const st = {
    playerByHash: db.prepare('SELECT * FROM players WHERE token_hash = ?'),
    playerById: db.prepare('SELECT * FROM players WHERE id = ?'),
    playerByCode: db.prepare('SELECT * FROM players WHERE code = ?'),
    countPlayers: db.prepare('SELECT COUNT(*) AS n FROM players'),
    insertPlayer: db.prepare('INSERT INTO players (id, token_hash, name, girl, code, created, last_seen) VALUES (?, ?, ?, ?, ?, ?, ?)'),
    seen: db.prepare('UPDATE players SET last_seen = ? WHERE id = ?'),
    saveSave: db.prepare('UPDATE players SET save = ?, save_rev = save_rev + 1, save_at = ?, public = COALESCE(?, public) WHERE id = ? AND save_rev = ?'),
    setFriend: db.prepare('UPDATE players SET friend_id = ? WHERE id = ?'),
    frList: db.prepare('SELECT p.id, p.name, p.girl, p.last_seen, p.public, p.friend_id FROM friends f JOIN players p ON p.id = CASE WHEN f.a = ? THEN f.b ELSE f.a END WHERE f.a = ? OR f.b = ? ORDER BY f.created, f.rowid'),
    frIds: db.prepare('SELECT CASE WHEN a = ? THEN b ELSE a END AS id FROM friends WHERE a = ? OR b = ? ORDER BY created, rowid'),
    frAdd: db.prepare('INSERT OR IGNORE INTO friends (a, b, created) VALUES (?, ?, ?)'),
    frDel: db.prepare('DELETE FROM friends WHERE a = ? AND b = ?'),
    reqGet: db.prepare('SELECT * FROM friend_req WHERE from_id = ? AND to_id = ?'),
    reqPut: db.prepare("INSERT INTO friend_req (from_id, to_id, status, created) VALUES (?, ?, 'open', ?) ON CONFLICT(from_id, to_id) DO UPDATE SET status = 'open', created = excluded.created"),
    reqNo: db.prepare("UPDATE friend_req SET status = 'no', created = ? WHERE from_id = ? AND to_id = ? AND status = 'open'"),
    reqDel: db.prepare('DELETE FROM friend_req WHERE from_id = ? AND to_id = ?'),
    reqIn: db.prepare("SELECT p.id, p.name, p.girl, r.created FROM friend_req r JOIN players p ON p.id = r.from_id WHERE r.to_id = ? AND r.status = 'open' ORDER BY r.created LIMIT 20"),
    reqOut: db.prepare("SELECT p.id, p.name, r.created FROM friend_req r JOIN players p ON p.id = r.to_id WHERE r.from_id = ? AND r.status = 'open' ORDER BY r.created LIMIT 20"),
    setName: db.prepare('UPDATE players SET name = ?, girl = ? WHERE id = ?'),
    inboxCount: db.prepare('SELECT COUNT(*) AS n FROM inbox WHERE to_id = ? AND read = 0'),
    inboxList: db.prepare('SELECT id, from_id, type, payload, created FROM inbox WHERE to_id = ? AND read = 0 ORDER BY id LIMIT 100'),
    inboxAck: db.prepare('UPDATE inbox SET read = 1 WHERE id = ? AND to_id = ?'),
    inboxAdd: db.prepare('INSERT INTO inbox (to_id, from_id, type, payload, created) VALUES (?, ?, ?, ?, ?)'),
    inboxClean: db.prepare('DELETE FROM inbox WHERE read = 1 AND created < ?'),
    fsGet: db.prepare('SELECT xp FROM friendship WHERE a = ? AND b = ?'),
    fsAdd: db.prepare('INSERT INTO friendship (a, b, xp) VALUES (?, ?, ?) ON CONFLICT(a, b) DO UPDATE SET xp = xp + excluded.xp'),
    // Bestzeiten: ghosts3 seit 3.1, ghosts davor (für Handys, auf denen noch eine alte Version offen ist, und als Weihnachts-Rekorde)
    ...Object.fromEntries(['ghosts', 'ghosts3'].flatMap(t => [
      [t + 'Get', db.prepare(`SELECT level, time, data FROM ${t} WHERE player_id = ? AND level = ?`)],
      [t + 'List', db.prepare(`SELECT level, time FROM ${t} WHERE player_id = ?`)],
      [t + 'Put', db.prepare(`INSERT INTO ${t} (player_id, level, time, data, updated) VALUES (?, ?, ?, ?, ?) ON CONFLICT(player_id, level) DO UPDATE SET time = excluded.time, data = excluded.data, updated = excluded.updated WHERE excluded.time < ${t}.time`)]
    ])),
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
    tradesPair: db.prepare("SELECT * FROM trades WHERE status = 'open' AND ((from_id = ? AND to_id = ?) OR (from_id = ? AND to_id = ?))"),
    tradeOpenN: db.prepare('SELECT COUNT(*) AS n FROM trades WHERE from_id = ? AND status = \'open\''),
    board: db.prepare('SELECT id, name, girl, public FROM players ORDER BY last_seen DESC LIMIT 50'),
    chatAdd: db.prepare('INSERT INTO chat (pair, from_id, text, stk, created) VALUES (?, ?, ?, ?, ?)'),
    chatLast: db.prepare('SELECT * FROM chat WHERE pair = ? ORDER BY id DESC LIMIT ?'),
    chatAfter: db.prepare('SELECT * FROM chat WHERE pair = ? AND id > ? ORDER BY id LIMIT 200'),
    chatBefore: db.prepare('SELECT * FROM chat WHERE pair = ? AND id < ? ORDER BY id DESC LIMIT 60'),
    chatMine: db.prepare('SELECT created FROM chat WHERE pair = ? AND from_id = ? ORDER BY id DESC LIMIT 1'),
    chatUnread: db.prepare('SELECT COUNT(*) AS n FROM chat WHERE pair = ? AND from_id != ? AND id > ?'),
    chatTrim: db.prepare('DELETE FROM chat WHERE pair = ? AND id <= (SELECT id FROM chat WHERE pair = ? ORDER BY id DESC LIMIT 1 OFFSET 3000)'),
    readGet: db.prepare('SELECT last_id FROM chat_read WHERE player_id = ? AND pair = ?'),
    readSet: db.prepare('INSERT INTO chat_read (player_id, pair, last_id) VALUES (?, ?, ?) ON CONFLICT(player_id, pair) DO UPDATE SET last_id = MAX(last_id, excluded.last_id)'),
    tnPut: db.prepare('INSERT INTO tourney_scores (tid, player_id, idx, score, updated) VALUES (?, ?, ?, ?, ?) ON CONFLICT(tid, player_id, idx) DO UPDATE SET score = excluded.score, updated = excluded.updated WHERE excluded.score > tourney_scores.score'),
    tnAll: db.prepare('SELECT player_id, idx, score FROM tourney_scores WHERE tid = ?'),
    allPlayers: db.prepare('SELECT id, name, girl FROM players')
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
  // ---------- Freundschaften ----------
  // Wer auf 2.7.x zurückgeht und sich dort verbindet, findet die Freundin nach dem nächsten Update auch hier wieder.
  db.exec('INSERT OR IGNORE INTO friends (a, b, created) SELECT p.id, q.id, 0 FROM players p JOIN players q ON q.id = p.friend_id AND q.friend_id = p.id WHERE p.id < q.id');
  const friendIds = id => st.frIds.all(id, id, id).map(r => r.id);
  // Um welche Freundin geht es? Ohne Angabe (ältere Spielversion) um die erste.
  function friendOf(p, id) {
    const ids = friendIds(p.id); if (id == null || id === '') return ids.length ? st.playerById.get(ids[0]) : null;
    if (!ids.includes(String(id))) throw new HttpError(409, 'Ihr seid nicht mehr verbunden.');
    return st.playerById.get(String(id));
  }
  function connect(p, f, tell) {
    const t = Date.now(), [a, b] = pairKey(p.id, f.id);
    st.frAdd.run(a, b, t); st.reqDel.run(p.id, f.id); st.reqDel.run(f.id, p.id);
    if (!st.playerById.get(p.id).friend_id && !st.playerById.get(f.id).friend_id) { st.setFriend.run(f.id, p.id); st.setFriend.run(p.id, f.id); }
    if (tell) st.inboxAdd.run(f.id, p.id, 'linked', JSON.stringify({ name: p.name }), t);
    if (hooks.linked) hooks.linked(p.id, f.id);
  }
  function disconnect(p, f) {
    const [a, b] = pairKey(p.id, f.id), t = Date.now(); st.frDel.run(a, b);
    if (p.friend_id === f.id) st.setFriend.run(null, p.id); if (f.friend_id === p.id) st.setFriend.run(null, f.id);
    // offene Tauschangebote zurückgeben, sonst wären die Sachen verloren
    st.tradesPair.all(p.id, f.id, f.id, p.id).forEach(x => { if (st.tradeSet.run('cancel', t, x.id).changes) st.inboxAdd.run(x.from_id, x.to_id, 'trade_back', JSON.stringify({ tid: x.id, give: json(x.give, {}), why: 'unlink' }), t); });
    if (hooks.unlinked) hooks.unlinked(p.id, f.id);
  }
  function requests(p) { return { in: st.reqIn.all(p.id).map(r => ({ id: r.id, name: r.name, girl: r.girl })), out: st.reqOut.all(p.id).map(r => ({ id: r.id, name: r.name })) }; }
  function pubOf(f) { return { id: f.id, name: f.name, girl: f.girl, lastSeen: f.last_seen, public: json(f.public, null) }; }
  function str(v, max, name) { if (typeof v !== 'string') throw new HttpError(400, `${name} fehlt`); v = v.trim(); if (!v || v.length > max) throw new HttpError(400, `${name} ungültig`); return v; }
  function sleeping() {
    const m = /^(\d{1,2})-(\d{1,2})$/.exec(cfg.sleepHours || ''); if (!m) return false;
    const h = +new Date().toLocaleString('en-GB', { hour: '2-digit', hour12: false, timeZone: cfg.tz }).slice(0, 2), a = +m[1], b = +m[2];
    return a > b ? (h >= a || h < b) : (h >= a && h < b);
  }
  function used(p, kind) { return (st.sendGet.get(p.id, dayKey(), kind) || { n: 0 }).n; }
  function pairOf(p, f) { return f ? pairKey(p.id, f.id).join(':') : p.id; }
  function weekNum(wk) { const m = /^(\d{4})-W(\d{2})$/.exec(wk); return m ? +m[1] * 53 + +m[2] : 0; }
  function raidRow(p, f) {
    const pair = pairOf(p, f), wk = weekKey();
    let r = st.raidGet.get(pair, wk);
    if (!r) {
      const tier = st.raidKills.get(pair, wk).n, boss = RAID_IDS[weekNum(wk) % RAID_IDS.length];
      const max = Math.round(5000 * (1 + .6 * tier) * (pair.includes(':') ? 1 : .6) / 10) * 10;
      st.raidIns.run(pair, wk, boss, tier, max, max, '{}'); r = st.raidGet.get(pair, wk);
    }
    return r;
  }
  function raidOut(p, f, r) { const d = json(r.dmg, {}); return { f: f ? f.id : null, week: r.week, boss: r.boss, tier: r.tier, max: r.max, hp: r.hp, killed: r.killed || null, dmg: { me: d[p.id] || 0, friend: f ? (d[f.id] || 0) : 0 } }; }
  function cleanTrade(x) {
    const o = { mats: {}, item: null };
    if (x && x.mats && typeof x.mats === 'object') for (const k of Object.keys(x.mats).slice(0, 10)) { const n = Math.floor(+x.mats[k] || 0); if (/^[a-z]{2,12}$/.test(k) && n > 0 && n <= 99999) o.mats[k] = n; }
    if (x && x.item && typeof x.item.id === 'string' && /^[A-Za-z0-9_]{1,24}$/.test(x.item.id)) o.item = { id: x.item.id, r: Math.max(0, Math.min(5, x.item.r | 0)), up: Math.max(0, Math.min(10, x.item.up | 0)) };
    return o;
  }
  const isEmpty = x => !Object.keys(x.mats).length && !x.item;
  function tradeOut(t) { return { id: t.id, from: t.from_id, to: t.to_id, give: json(t.give, {}), want: json(t.want, {}), created: t.created }; }
  // Familienturnier und Blitz-Event (von den Eltern per admin.js gesteuert, liegen in der meta-Tabelle)
  function tourney() { const t = json(meta(db, 'tourney'), null); if (!t || !t.id) return null; const n = Date.now(); return Object.assign({}, t, { active: n >= t.start && n < t.end, ended: n >= t.end }); }
  function blitzOverride() { const b = json(meta(db, 'blitz'), null); return b && b.id && b.until > Date.now() ? b : null; }
  function standings(t) {
    const rows = {}; st.allPlayers.all().forEach(p => rows[p.id] = { id: p.id, name: p.name, girl: p.girl, scores: [0, 0, 0], total: 0, played: false });
    st.tnAll.all(t.id).forEach(r => { const x = rows[r.player_id]; if (x && r.idx >= 0 && r.idx < 3) { x.scores[r.idx] = r.score; x.played = true; } });
    const out = Object.values(rows).map(x => Object.assign(x, { total: x.scores.reduce((a, b) => a + b, 0) })).filter(x => x.played).sort((a, b) => b.total - a.total);
    out.forEach((x, i) => x.place = i > 0 && x.total === out[i - 1].total ? out[i - 1].place : i + 1);
    return out;
  }
  function chatMsg(p, m) { return { id: m.id, me: m.from_id === p.id, text: m.text, stk: m.stk || null, t: m.created }; }
  function chatUnread(p, fid) { const pair = pairKey(p.id, fid).join(':'); return st.chatUnread.get(pair, p.id, (st.readGet.get(p.id, pair) || { last_id: 0 }).last_id).n; }
  function counts(p) { const fs = {}, chats = {}; let chatN = 0; friendIds(p.id).forEach(id => { fs[id] = fsXp(p.id, id); chats[id] = chatUnread(p, id); chatN += chats[id]; }); return { fs, chats, chatN }; }
  function friendsOut(p) {
    const wk = weekKey(), week = id => json((st.weekGet.get(id, wk) || {}).counters, {});
    const list = st.frList.all(p.id, p.id, p.id).map(f => {
      const r = st.raidGet.get(pairOf(p, f), wk);
      return Object.assign(pubOf(f), { xp: fsXp(p.id, f.id), chatN: chatUnread(p, f.id), ghosts: st.ghosts3List.all(f.id).map(g => ({ L: g.level, time: g.time })), week: week(f.id), raid: r ? raidOut(p, f, r) : null });
    });
    return { friends: list, week: { key: wk, me: week(p.id) }, req: requests(p), max: MAXF };
  }
  function left(p, f) {
    const o = {}; for (const k in SEND) { const r = SEND[k]; o[k] = Math.max(0, Math.min(r.limit - (f ? used(p, k + '@' + f.id) : 0), r.all ? r.all - used(p, k) : 99)); } return o;
  }
  const chatOn = () => cfg.chat !== false && !features.getOff(db).includes('chat');
  function config() {
    const off = features.getOff(db);
    const t = tourney(), bz = blitzOverride();
    return { version: cfg.version, beta: !!cfg.beta, chat: cfg.chat !== false && !off.includes('chat'), off, tourney: t ? { id: t.id, name: t.name, start: t.start, end: t.end, levels: t.levels, active: t.active, ended: t.ended } : null, blitz: bz, needPin: !!cfg.pin, seasonStart, dropDays: cfg.dropDays, foalHours: cfg.foalHours, reminderMin: cfg.reminderMin, sleeping: sleeping(), sleepHours: cfg.sleepHours, day: dayKey(), week: weekKey(), now: Date.now() };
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
      const p = auth(req), f = friendOf(p), c = counts(p);
      return Object.assign({
        me: { id: p.id, name: p.name, girl: p.girl, code: p.code },
        friend: f ? pubOf(f) : null, friendship: { xp: fsXp(p.id, f && f.id) },
        save: json(p.save, null), rev: p.save_rev, inbox: st.inboxCount.get(p.id).n, chatN: c.chatN, config: config()
      }, friendsOut(p));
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
      if (used(p, 'link') >= LINK_DAY) throw new HttpError(429, 'Das waren heute schon viele Codes – morgen geht es weiter.');
      st.sendAdd.run(p.id, dayKey(), 'link');
      const f = st.playerByCode.get(code);
      if (!f) throw new HttpError(404, 'Diesen Freundschafts-Code gibt es nicht.');
      if (f.id === p.id) throw new HttpError(400, 'Das ist dein eigener Code.');
      const mine = friendIds(p.id), hers = friendIds(f.id), done = more => Object.assign({ friend: pubOf(st.playerById.get(f.id)), friendship: { xp: fsXp(p.id, f.id) } }, more, friendsOut(p));
      if (mine.includes(f.id)) return done({ already: true });
      if (mine.length >= MAXF) throw new HttpError(409, MAXF === 1 ? 'Du bist schon mit jemandem verbunden.' : `Du hast schon ${MAXF} Freunde. Löse zuerst eine Verbindung.`);
      if (hers.length >= MAXF) throw new HttpError(409, MAXF === 1 ? `${f.name} ist schon mit jemand anderem verbunden.` : `${f.name} hat schon ${MAXF} Freunde.`);
      const back = st.reqGet.get(f.id, p.id);
      // Die allererste Freundschaft klappt sofort. Danach muss die andere zustimmen – oder sie hat selbst schon gefragt.
      if ((!mine.length && !hers.length) || (back && back.status === 'open')) { connect(p, f, true); return done({}); }
      const old = st.reqGet.get(p.id, f.id), t = Date.now();
      if (old && old.status === 'no' && t - old.created < REQ_WAIT) throw new HttpError(409, `Das hat gerade nicht geklappt. Frag ${f.name} am besten selbst.`);
      if (!old || old.status !== 'open') { if (st.reqOut.all(p.id).length >= REQ_OPEN) throw new HttpError(429, 'Du hast schon viele offene Anfragen. Warte erst einmal auf eine Antwort.'); st.reqPut.run(p.id, f.id, t); if (hooks.asked) hooks.asked(f.id); }
      return Object.assign({ pending: true, to: { id: f.id, name: f.name } }, friendsOut(p));
    },

    'POST /api/friend/answer': (req, body) => {
      const p = auth(req), q = st.reqGet.get(String(body.id || ''), p.id);
      if (!q || q.status !== 'open') throw new HttpError(404, 'Diese Anfrage gibt es nicht mehr.');
      const f = st.playerById.get(q.from_id); if (!f) { st.reqDel.run(q.from_id, p.id); throw new HttpError(404, 'Diese Anfrage gibt es nicht mehr.'); }
      if (body.accept) {
        if (friendIds(p.id).length >= MAXF) throw new HttpError(409, `Du hast schon ${MAXF === 1 ? 'jemanden' : MAXF + ' Freunde'}. Löse zuerst eine Verbindung.`);
        if (friendIds(f.id).length >= MAXF) throw new HttpError(409, `${f.name} hat inzwischen schon ${MAXF === 1 ? 'jemand anderen' : MAXF + ' Freunde'}.`);
        connect(p, f, true);
      } else st.reqNo.run(Date.now(), f.id, p.id);
      return Object.assign({ ok: true, id: f.id }, friendsOut(p));
    },

    'POST /api/friend/cancel': (req, body) => { const p = auth(req), q = st.reqGet.get(p.id, String(body.id || '')); if (q && q.status === 'open') st.reqDel.run(p.id, q.to_id); return friendsOut(p); },

    'POST /api/unlink': (req, body) => {
      const p = auth(req), f = friendOf(p, body.f);
      if (f) disconnect(p, f);
      return Object.assign({ ok: true }, friendsOut(p));
    },

    'GET /api/friends': (req) => friendsOut(auth(req)),

    // Einzelabfrage für Handys, auf denen noch 2.7.x offen ist
    'GET /api/friend': (req) => {
      const p = auth(req), f = friendOf(p);
      if (!f) return { friend: null };
      const wk = weekKey();
      return {
        friend: pubOf(f), friendship: { xp: fsXp(p.id, f.id) },
        ghosts: st.ghostsList.all(f.id).map(g => ({ L: g.level, time: g.time })),
        week: { key: wk, friend: json((st.weekGet.get(f.id, wk) || {}).counters, {}), me: json((st.weekGet.get(p.id, wk) || {}).counters, {}) }
      };
    },

    'POST /api/send': (req, body) => {
      const p = auth(req), f = friendOf(p, body.f);
      if (!f) throw new HttpError(409, 'Ihr seid noch nicht verbunden.');
      const type = String(body.type || ''), rule = SEND[type];
      if (!rule) throw new HttpError(400, 'Unbekannte Sendung');
      const payload = JSON.stringify(body.payload || {});
      if (payload.length > MAX_PAYLOAD) throw new HttpError(413, 'Zu groß');
      const day = dayKey(), key = type + '@' + f.id, inKey = type + '_in';
      if (used(p, key) >= rule.limit || (rule.all && used(p, type) >= rule.all)) throw new HttpError(429, 'Für heute ist das Limit erreicht – morgen geht wieder was!');
      if (rule.get && used(f, inKey) >= rule.get) throw new HttpError(429, `${f.name} hat davon heute schon genug bekommen – morgen klappt es wieder!`);
      const t = Date.now();
      st.sendAdd.run(p.id, day, type); st.sendAdd.run(p.id, day, key); if (rule.get) st.sendAdd.run(f.id, day, inKey);
      st.inboxAdd.run(f.id, p.id, type, payload, t);
      const [a, b] = pairKey(p.id, f.id); st.fsAdd.run(a, b, rule.xp * (new Date().getMonth() === 1 ? 2 : 1)); // Februar: Herzklopfen-Event
      return { ok: true, f: f.id, left: left(p, f)[type], friendship: { xp: fsXp(p.id, f.id) } };
    },

    'GET /api/limits': (req, body, raw, url) => { const p = auth(req), f = friendOf(p, url.searchParams.get('f')); return { f: f ? f.id : null, left: left(p, f) }; },

    'GET /api/inbox': (req) => {
      const p = auth(req), f = friendOf(p);
      const names = { spielleitung: 'Spielleitung' }; const nameOf = id => names[id] || (names[id] = ((st.playerById.get(id) || {}).name || 'Jemand'));
      return Object.assign({ items: st.inboxList.all(p.id).map(r => ({ id: r.id, from: nameOf(r.from_id), fid: r.from_id, type: r.type, payload: json(r.payload, {}), created: r.created })), friendship: { xp: fsXp(p.id, f && f.id) }, req: requests(p).in }, counts(p));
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
      st[body.g === 3 ? 'ghosts3Put' : 'ghostsPut'].run(p.id, L, time, data, Date.now());
      return { ok: true };
    },

    'GET /api/ghost': (req, body, raw, url) => {
      const p = auth(req), f = friendOf(p, url.searchParams.get('f'));
      if (!f) return { ghost: null };
      const g = st[url.searchParams.get('g') === '3' ? 'ghosts3Get' : 'ghostsGet'].get(f.id, +url.searchParams.get('L'));
      return { ghost: g ? { L: g.level, time: g.time, data: g.data } : null };
    },

    // Bestzeiten der Freunde aus der Zeit vor 3.1
    'GET /api/xmas': (req) => { const p = auth(req); return { rows: friendIds(p.id).flatMap(f => st.ghostsList.all(f).map(g => ({ f, L: g.level, time: g.time }))) }; },

    'GET /api/raid': (req, body, raw, url) => { const p = auth(req), f = friendOf(p, url.searchParams.get('f')); return { raid: raidOut(p, f, raidRow(p, f)), left: Math.max(0, RAID_TRIES - used(p, 'raid')) }; },

    'POST /api/raid/hit': (req, body) => {
      const p = auth(req), f = friendOf(p, body.f), r = raidRow(p, f);
      if (body.week && body.week !== r.week) throw new HttpError(409, 'Das Abenteuer dieser Woche ist schon vorbei – ein neues wartet!');
      const n = used(p, 'raid'); if (n >= RAID_TRIES) throw new HttpError(429, 'Für heute sind alle Versuche verbraucht – morgen geht es weiter!');
      const dmg = Math.max(0, Math.min(8000, Math.floor(+body.dmg || 0)));
      st.sendAdd.run(p.id, dayKey(), 'raid');
      const d = json(r.dmg, {}); d[p.id] = (d[p.id] || 0) + dmg;
      const hp = Math.max(0, r.hp - dmg), killed = r.killed || (hp <= 0 ? Date.now() : null);
      st.raidUpd.run(hp, JSON.stringify(d), killed, r.pair, r.week);
      if (killed && !r.killed) { if (f) st.inboxAdd.run(f.id, p.id, 'raidwin', JSON.stringify({ boss: r.boss, week: r.week }), Date.now()); }
      if (f && dmg > 0) { const [a, b] = pairKey(p.id, f.id); st.fsAdd.run(a, b, 4); }
      return { raid: raidOut(p, f, st.raidGet.get(r.pair, r.week)), left: Math.max(0, RAID_TRIES - n - 1) };
    },

    'GET /api/trades': (req) => { const p = auth(req); return { mine: st.tradesFrom.all(p.id).map(tradeOut), forMe: st.tradesTo.all(p.id).map(tradeOut) }; },

    'POST /api/trade': (req, body) => {
      const p = auth(req), f = friendOf(p, body.f);
      if (!f) throw new HttpError(409, 'Ihr seid noch nicht verbunden.');
      if (used(p, 'trade') >= TRADE_DAY) throw new HttpError(429, 'Für heute sind genug Tauschangebote unterwegs – morgen geht wieder was!');
      if (st.tradeOpenN.get(p.id).n >= TRADE_OPEN) throw new HttpError(429, 'Du hast schon viele offene Angebote. Warte erst auf eine Antwort.');
      const give = cleanTrade(body.give), want = cleanTrade(body.want);
      if (isEmpty(give) && isEmpty(want)) throw new HttpError(400, 'Der Tausch ist leer.');
      const t = Date.now(), r = st.tradeIns.run(p.id, f.id, JSON.stringify(give), JSON.stringify(want), t, t), id = Number(r.lastInsertRowid);
      st.sendAdd.run(p.id, dayKey(), 'trade');
      st.inboxAdd.run(f.id, p.id, 'trade', JSON.stringify({ tid: id, give, want }), t);
      const [a, b] = pairKey(p.id, f.id); st.fsAdd.run(a, b, 6);
      return { id, f: f.id, friendship: { xp: fsXp(p.id, f.id) } };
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

    // ---------- eigene Nachrichten (immer nur zwischen zwei verbundenen Freundinnen) ----------
    'GET /api/chat': (req, body, raw, url) => {
      const p = auth(req), f = friendOf(p, url.searchParams.get('f'));
      if (!f) return { msgs: [], on: chatOn() };
      const pair = pairKey(p.id, f.id).join(':'), after = +url.searchParams.get('after') || 0, before = +url.searchParams.get('before') || 0;
      const rows = before ? st.chatBefore.all(pair, before).reverse() : after ? st.chatAfter.all(pair, after) : st.chatLast.all(pair, 80).reverse();
      return { msgs: rows.map(m => chatMsg(p, m)), friendRead: (st.readGet.get(f.id, pair) || { last_id: 0 }).last_id, on: chatOn(), more: !after && rows.length >= (before ? 60 : 80) };
    },

    'POST /api/chat': (req, body) => {
      const p = auth(req), f = friendOf(p, body.f);
      if (!chatOn()) throw new HttpError(403, 'Nachrichten sind auf diesem Server ausgeschaltet.');
      if (!f) throw new HttpError(409, 'Ihr seid noch nicht verbunden.');
      if (sleeping()) throw new HttpError(403, 'Jetzt ist Schlafenszeit – morgen könnt ihr weiterschreiben.');
      let text = typeof body.text === 'string' ? body.text.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, '').replace(/\n{3,}/g, '\n\n').trim() : '';
      if ([...text].length > CHAT_MAX) throw new HttpError(400, `Höchstens ${CHAT_MAX} Zeichen pro Nachricht.`);
      const stk = CHAT_STK.includes(body.stk) ? body.stk : null;
      if (!text && !stk) throw new HttpError(400, 'Die Nachricht ist leer.');
      const pair = pairKey(p.id, f.id).join(':'), t = Date.now(), lastMine = st.chatMine.get(pair, p.id);
      if (lastMine && t - lastMine.created < 600) throw new HttpError(429, 'Nicht so schnell!');
      if (used(p, 'chat') >= CHAT_DAY) throw new HttpError(429, 'Für heute habt ihr ganz schön viel geschrieben – morgen geht es weiter!');
      const n = used(p, 'chat@' + f.id); st.sendAdd.run(p.id, dayKey(), 'chat'); st.sendAdd.run(p.id, dayKey(), 'chat@' + f.id);
      const r = st.chatAdd.run(pair, p.id, text, stk, t), id = Number(r.lastInsertRowid);
      st.readSet.run(p.id, pair, id);
      if (n < CHAT_XP_DAY) { const [a, b] = pairKey(p.id, f.id); st.fsAdd.run(a, b, 2); }
      if (id % 50 === 0) st.chatTrim.run(pair, pair);
      return { msg: chatMsg(p, { id, from_id: p.id, text, stk, created: t }), f: f.id, friendship: { xp: fsXp(p.id, f.id) } };
    },

    'POST /api/chat/read': (req, body) => {
      const p = auth(req), f = friendOf(p, body.f);
      if (!f) return { ok: true };
      st.readSet.run(p.id, pairKey(p.id, f.id).join(':'), Math.max(0, Math.floor(+body.id || 0)));
      const c = counts(p); return { ok: true, chatN: c.chatN, chats: c.chats };
    },

    // ---------- Familienturnier ----------
    'GET /api/tourney': (req) => {
      const p = auth(req), t = tourney();
      return { tourney: t, rows: t ? standings(t) : [], me: p.id };
    },

    'PUT /api/tourney': (req, body) => {
      const p = auth(req), t = tourney();
      if (!t || body.tid !== t.id) throw new HttpError(409, 'Dieses Turnier gibt es nicht mehr.');
      if (!t.active) throw new HttpError(409, t.ended ? 'Das Turnier ist schon vorbei.' : 'Das Turnier hat noch nicht begonnen.');
      const idx = Math.floor(+body.idx), score = Math.floor(+body.score);
      if (!(idx >= 0 && idx < 3) || !(score >= 0 && score <= 200000)) throw new HttpError(400, 'Ungültiges Ergebnis');
      st.tnPut.run(t.id, p.id, idx, score, Date.now());
      return { rows: standings(t) };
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

  Object.assign(routes, createWerk(db, cfg, { auth, HttpError, dayKey, weekKey, json }).routes);

  // Zugriff für server/live.js (zusammen reiten). Freundschaftspunkte gibt es für die ersten Runden am Tag.
  const live = {
    byToken: t => st.playerByHash.get(sha(String(t))) || null, player: id => st.playerById.get(id) || null, friendIds, sleeping,
    award: (a, b) => {
      const [x, y] = pairKey(a, b), day = dayKey(), n = (st.sendGet.get(x, day, 'live@' + y) || { n: 0 }).n; st.sendAdd.run(x, day, 'live@' + y);
      const add = n < LIVE_XP_DAY ? LIVE_XP : 0; if (add) st.fsAdd.run(x, y, add); return { add, xp: fsXp(x, y) };
    }
  };

  return { routes, HttpError, config, live, hooks };
}

module.exports = { createApi, HttpError, sha, rid };
