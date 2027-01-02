'use strict';
// Ideenwerkstatt, Helferaufgaben und Elternbereich
const features = require('./features');
const { meta } = require('./db');
const crypto = require('node:crypto');
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const rid = n => crypto.randomBytes(n).toString('base64url');

const VOTES = 3;           // so viele Stimmen hat jedes Kind in einer Monatsrunde
// Dazu kommt je angenommener neuer Idee eine Stimme und eine für Mitarbeit an Tickets in der Vorbereitung
// Feste Fristen im Monatstakt: Antwort auf neue Ideen nach Tagen, Vorbereiten und Bauen bis zum Monatstag
const ANSWER_DAYS = 7, PREP_UNTIL = 14, BUILD_UNTIL = 21;
const REMIND_DAYS = 5;     // ab so vielen Resttagen gibt es Post und den Hinweis auf der Karte
const NOTES_OPEN = 3, NOTES_MAX = 10; // Einfälle je Kind und Ticket: wartend und insgesamt
const REPORTS_DAY = 5, REPORTS_WAIT = 5; // Meldungen je Kind: pro Tag und unbeantwortet
// Fehler, Feedback und Fragen: Pflichtfelder a und b, Feld c nach Bedarf
const REPORT = { fehler: ['Was du gerade gemacht hast', 'Was passiert ist', 'Was eigentlich passieren sollte'], feedback: ['Wie du etwas findest', 'Das Weil', 'Was noch besser wäre'], frage: ['Worum es geht', 'Deine Frage oder Nachricht', 'Das Weil'] };
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const monthName = k => MONTHS[+k.slice(5, 7) - 1], lastDay = k => new Date(Date.UTC(+k.slice(0, 4), +k.slice(5, 7), 0)).getUTCDate();
const monthAdd = (k, n) => new Date(Date.UTC(+k.slice(0, 4), +k.slice(5, 7) - 1 + n, 1)).toISOString().slice(0, 7);
const STONE_COINS = 500;   // ein Baustein kostet so viele Spielmünzen oder einen Helferstern
const POT = [0, 10, 20, 30]; // Bausteine je Aufwand (1 bis 3 Hufeisen)
const IDEAS_DAY = 3, IDEAS_WAIT = 5, TASKS_MAX = 20;
const STATUS = ['neu', 'idee', 'auftrag', 'bau', 'test', 'fertig', 'spaeter'];
const KINDS = ['strecke', 'pferd', 'mode', 'freunde', 'spiel', 'fehler'];
const EVERY = ['tag', 'woche', 'immer'];
const ROOMS = ['kinder', 'bad', 'wohn', 'kueche', 'wasch', 'garten']; // Räume im Riesenhaus
const ROOM_AT = [1, 3, 5, 8, 12];  // so viele Sterne braucht ein Raum für Rennen 1 bis 5 (gleiche Werte in content/haus.js)

function createWerk(db, cfg, x) {
  const { auth, HttpError, dayKey, weekKey, json } = x, q = s => db.prepare(s);
  const st = {
    player: q('SELECT id, name, girl FROM players WHERE id = ?'), players: q('SELECT id, name, girl, last_seen FROM players ORDER BY created'),
    adultBy: q('SELECT * FROM adults WHERE token_hash = ?'), adult: q('SELECT * FROM adults WHERE id = ?'), adults: q('SELECT id, name, admin, last_seen FROM adults ORDER BY created'),
    adultSeen: q('UPDATE adults SET last_seen = ? WHERE id = ?'), kidsOf: q('SELECT p.id, p.name, p.girl FROM adult_kids k JOIN players p ON p.id = k.kid_id WHERE k.adult_id = ? ORDER BY p.created'), adultsOf: q('SELECT a.name FROM adult_kids k JOIN adults a ON a.id = k.adult_id WHERE k.kid_id = ? ORDER BY a.created'),
    tasks: q('SELECT id, title, stars, every, room FROM tasks WHERE kid_id = ? ORDER BY id'), task: q('SELECT * FROM tasks WHERE id = ?'),
    logOpen: q("SELECT id, task_id, title, stars, room, created FROM task_log WHERE kid_id = ? AND status = 'offen' ORDER BY id"), logLast: q("SELECT id, task_id, title, stars, room, status, note, by_name, created, done FROM task_log WHERE kid_id = ? AND status != 'offen' ORDER BY done DESC, id DESC LIMIT 12"), log: q('SELECT * FROM task_log WHERE id = ?'),
    stars: q("SELECT COALESCE(SUM(stars), 0) AS n FROM task_log WHERE kid_id = ? AND status = 'ja'"), rooms: q("SELECT room, SUM(stars) AS n FROM task_log WHERE kid_id = ? AND status = 'ja' GROUP BY room"), doneDay: q("SELECT COUNT(*) AS n FROM task_log WHERE task_id = ? AND day = ? AND status != 'nochmal'"), doneWeek: q("SELECT COUNT(*) AS n FROM task_log WHERE task_id = ? AND week = ? AND status != 'nochmal'"),
    spent: q('SELECT COALESCE(SUM(stones), 0) AS n FROM idea_pot WHERE player_id = ?'),
    ideas: q('SELECT * FROM ideas ORDER BY id'), idea: q('SELECT * FROM ideas WHERE id = ?'), ideasToday: q('SELECT COUNT(*) AS n FROM ideas WHERE by_id = ? AND created > ?'), ideasWait: q("SELECT COUNT(*) AS n FROM ideas WHERE by_id = ? AND status = 'neu'"),
    votes: q('SELECT idea_id, player_id, n FROM idea_votes WHERE n > 0'), voteGet: q('SELECT n FROM idea_votes WHERE idea_id = ? AND player_id = ?'), votePut: q('INSERT INTO idea_votes (idea_id, player_id, n) VALUES (?, ?, ?) ON CONFLICT(idea_id, player_id) DO UPDATE SET n = excluded.n'),
    votesMine: q("SELECT COALESCE(SUM(v.n), 0) AS n FROM idea_votes v JOIN ideas i ON i.id = v.idea_id WHERE v.player_id = ? AND i.status = 'idee'"),
    pots: q('SELECT * FROM idea_pot'), potOf: q('SELECT * FROM idea_pot WHERE idea_id = ?'), potAdd: q('INSERT INTO idea_pot (idea_id, player_id, stones, coins) VALUES (?, ?, ?, ?) ON CONFLICT(idea_id, player_id) DO UPDATE SET stones = stones + excluded.stones, coins = coins + excluded.coins'), potDel: q('DELETE FROM idea_pot WHERE idea_id = ?'),
    prompts: q('SELECT * FROM prompts ORDER BY id'), prompt: q('SELECT * FROM prompts WHERE id = ?'), promptPut: q('INSERT INTO prompts (idea_id, player_id, was, wie, fertig, updated) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(idea_id, player_id) DO UPDATE SET was = excluded.was, wie = excluded.wie, fertig = excluded.fertig, updated = excluded.updated'),
    rates: q('SELECT * FROM prompt_rates'), ratePut: q('INSERT INTO prompt_rates (prompt_id, player_id, a, b, c) VALUES (?, ?, ?, ?, ?) ON CONFLICT(prompt_id, player_id) DO UPDATE SET a = excluded.a, b = excluded.b, c = excluded.c'), rateDel: q('DELETE FROM prompt_rates WHERE prompt_id = ?'),
    testers: q('SELECT player_id, status FROM testers'), tester: q('SELECT status FROM testers WHERE player_id = ?'), testerPut: q('INSERT INTO testers (player_id, status, created) VALUES (?, ?, ?) ON CONFLICT(player_id) DO UPDATE SET status = excluded.status'), testerDel: q('DELETE FROM testers WHERE player_id = ?'),
    tests: q('SELECT * FROM tests ORDER BY created'), testPut: q('INSERT INTO tests (idea_id, round, player_id, steps, good, bad, verdict, created) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(idea_id, round, player_id) DO UPDATE SET steps = excluded.steps, good = excluded.good, bad = excluded.bad, verdict = excluded.verdict, created = excluded.created'),
    notes: q('SELECT * FROM idea_notes ORDER BY id'), note: q('SELECT * FROM idea_notes WHERE id = ?'), noteAdd: q('INSERT INTO idea_notes (idea_id, player_id, text, created) VALUES (?, ?, ?, ?)'), notesOf: q("SELECT COUNT(*) AS n, COALESCE(SUM(status = 'offen'), 0) AS open FROM idea_notes WHERE idea_id = ? AND player_id = ?"), noteSet: q('UPDATE idea_notes SET status = ?, reply = ?, month = ? WHERE id = ?'),
    accepted: q('SELECT COUNT(*) AS n FROM ideas WHERE by_id = ? AND ok_month = ?'), setOk: q('UPDATE ideas SET ok_month = ? WHERE id = ? AND ok_month IS NULL'), setCycle: q('UPDATE ideas SET cycle = ? WHERE id = ?'),
    bonus: q("SELECT COUNT(*) AS n FROM idea_notes WHERE player_id = ? AND status = 'ja' AND month = ?"), voteReset: q('DELETE FROM idea_votes'),
    reports: q('SELECT * FROM reports ORDER BY id DESC'), report: q('SELECT * FROM reports WHERE id = ?'), reportAdd: q('INSERT INTO reports (player_id, type, a, b, c, level, info, created, updated) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'), reportSet: q('UPDATE reports SET status = ?, reply = ?, month = ?, updated = ? WHERE id = ?'),
    reportsToday: q('SELECT COUNT(*) AS n FROM reports WHERE player_id = ? AND created > ?'), reportsWait: q("SELECT COUNT(*) AS n FROM reports WHERE player_id = ? AND status = 'neu'"), sames: q('SELECT * FROM report_same'), sameAdd: q('INSERT OR IGNORE INTO report_same (report_id, player_id) VALUES (?, ?)'),
    ratings: q('SELECT * FROM ratings ORDER BY updated DESC'), rating: q('SELECT * FROM ratings WHERE player_id = ? AND feature = ?'), ratingPut: q('INSERT OR REPLACE INTO ratings (player_id, feature, level, text, version, updated) VALUES (?, ?, ?, ?, ?, ?)'),
    bugs: q("SELECT COUNT(*) AS n FROM reports WHERE player_id = ? AND type = 'fehler' AND month = ?"),
    inbox: q('INSERT INTO inbox (to_id, from_id, type, payload, created) VALUES (?, ?, ?, ?, ?)')
  };
  // Freitext von Kindern: Steuerzeichen raus, Länge begrenzen
  function text(v, max, name, need) {
    const s = typeof v === 'string' ? v.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').replace(/\n{3,}/g, '\n\n').trim() : '';
    if (need && !s) throw new HttpError(400, `${name} fehlt noch.`); if ([...s].length > max) throw new HttpError(400, `${name}: höchstens ${max} Zeichen.`); return s;
  }
  const int = (v, lo, hi, d) => { const n = Math.floor(+v); return n >= lo && n <= hi ? n : d; };
  const roomOf = v => ROOMS.includes(v) ? v : 'wohn';
  const post = (to, type, payload) => st.inbox.run(to, 'spielleitung', type, JSON.stringify(payload), Date.now());
  const isTester = id => (st.tester.get(id) || {}).status === 'ja';
  const ideaOf = (id, ...ok) => { const i = st.idea.get(Math.floor(+id) || 0); if (!i || (ok.length && !ok.includes(i.status))) throw new HttpError(409, 'Das geht bei dieser Idee gerade nicht mehr. Schau noch einmal aufs Board.'); return i; };
  const starsOf = id => st.stars.get(id).n, stonesOf = id => Math.max(0, starsOf(id) - st.spent.get(id).n);

  // ---------- Monatsrunde ----------
  // Abgestimmt wird immer bis zum Monatsende. Dann rückt die Idee mit den meisten Punkten in die Vorbereitung,
  // und alle Stimmen sind wieder frei. Gezählt wird beim ersten Zugriff im neuen Monat und zur vollen Stunde.
  const month = () => dayKey().slice(0, 7);
  const daysLeft = () => lastDay(month()) - +dayKey().slice(8, 10) + 1;
  const earned = (id, k) => ({ ideas: st.accepted.get(id, k).n, work: st.bonus.get(id, k).n || st.bugs.get(id, k).n ? 1 : 0 }); // ein bestätigter Fehler zählt wie ein angenommener Einfall
  const votesFrom = (id, k) => { const e = earned(id, k); return VOTES + e.ideas + e.work; };
  const votesOf = id => votesFrom(id, monthAdd(month(), -1)); // was im Vormonat angenommen wurde, zählt in dieser Runde
  const dayOf = t => new Date(t).toLocaleDateString('sv-SE', { timeZone: cfg.tz });
  const nice = d => `${+d.slice(8, 10)}. ${monthName(d)}`, pad = n => String(n).padStart(2, '0');
  // Bis wann ein Ticket in seiner Spalte bleiben soll
  function due(i) {
    const k = i.cycle || month(); let d = '';
    if (i.status === 'neu') d = dayOf(i.created + ANSWER_DAYS * 864e5); else if (i.status === 'idee') d = `${month()}-${pad(lastDay(month()))}`; else if (i.status === 'auftrag') d = `${k}-${pad(PREP_UNTIL)}`; else if (i.status === 'bau') d = `${k}-${pad(BUILD_UNTIL)}`; else if (i.status === 'test') d = `${k}-${pad(lastDay(k))}`; else return null;
    return { date: nice(d), late: dayKey() > d, update: ['auftrag', 'bau', 'test'].includes(i.status) ? `1. ${monthName(monthAdd(k, 1))}` : '' };
  }
  // Rückt ein Ticket erst spät im Monat nach vorne, gilt der Takt des nächsten Monats
  const cycleNow = () => +dayKey().slice(8, 10) <= 7 ? month() : monthAdd(month(), 1);
  const roundOf = () => { const k = month(), won = json(meta(db, 'werk_won') || 'null', null); return { name: monthName(k), next: monthName(monthAdd(k, 1)), end: `${lastDay(k)}. ${monthName(k)}`, left: daysLeft(), days: lastDay(k), soon: daysLeft() <= REMIND_DAYS, won }; };
  function move(i, to, note, effort) { const goal = to === 'auftrag' ? i.goal || POT[effort] : i.goal; q('UPDATE ideas SET status = ?, effort = ?, note = ?, goal = ?, updated = ? WHERE id = ?').run(to, effort, note, goal, Date.now(), i.id); }
  function roll() {
    if (features.getOff(db).includes('werkstatt')) return;
    const k = month(), last = meta(db, 'werk_month'), everyone = () => st.players.all().map(r => r.id);
    if (!last) return void meta(db, 'werk_month', k);
    if (k > last) {
      db.exec('BEGIN IMMEDIATE');
      try {
        const votes = st.votes.all(), count = i => votes.filter(v => v.idea_id === i.id).reduce((a, v) => a + v.n, 0);
        const win = st.ideas.all().filter(i => i.status === 'idee' && count(i) > 0).sort((a, b) => count(b) / (b.effort || 1) - count(a) / (a.effort || 1) || count(b) - count(a) || a.id - b.id)[0];
        if (win) { move(win, 'auftrag', win.note || '', win.effort || 1); st.setCycle.run(k, win.id); meta(db, 'werk_won', JSON.stringify({ id: win.id, title: win.title, month: monthName(last) })); everyone().forEach(id => post(id, 'idee', { id: win.id, title: win.title, status: 'gewonnen', month: monthName(last) })); }
        else meta(db, 'werk_won', 'null');
        st.voteReset.run(); meta(db, 'werk_month', k); db.exec('COMMIT');
      } catch (e) { db.exec('ROLLBACK'); throw e; }
    }
    if (daysLeft() <= REMIND_DAYS && meta(db, 'werk_remind') !== k && st.ideas.all().some(i => i.status === 'idee')) {
      everyone().forEach(id => post(id, 'idee', { status: 'abstimmen', end: `${lastDay(k)}. ${monthName(k)}`, left: daysLeft() })); meta(db, 'werk_remind', k);
    }
  }
  const rollSafe = () => { try { roll(); } catch (e) { console.error('Monatsrunde:', e.message); } };
  rollSafe(); setInterval(rollSafe, 36e5).unref();

  // ---------- Ansicht für Kinder ----------
  function board(p, all) {
    const names = Object.fromEntries(st.players.all().map(r => [r.id, r.name])), nm = id => names[id] || 'Jemand', votes = st.votes.all(), pots = st.pots.all(), prompts = st.prompts.all(), rates = st.rates.all(), tests = st.tests.all(), notes = st.notes.all(), tester = p && isTester(p.id);
    const score = pr => { const r = rates.filter(o => o.prompt_id === pr.id), n = r.length, s = k => n ? r.reduce((a, o) => a + o[k], 0) / n : 0; return { n, a: s('a'), b: s('b'), c: s('c'), all: n ? (s('a') + s('b') + s('c')) / 3 : 0 }; };
    return st.ideas.all().filter(i => all || i.status !== 'neu' || i.by_id === p.id).map(i => {
      const v = votes.filter(o => o.idea_id === i.id), pt = pots.filter(o => o.idea_id === i.id), pr = prompts.filter(o => o.idea_id === i.id), win = pr.find(o => o.pick), te = tests.filter(o => o.idea_id === i.id), cur = te.filter(o => o.round === i.round), sum = a => a.reduce((x2, o) => x2 + o.stones + o.coins, 0);
      const o = { due: due(i), story: i.who ? { who: i.who, want: i.want, wenn: i.wenn } : null, id: i.id, title: i.title, why: i.why, kind: i.kind, status: i.status, effort: i.effort, note: i.note || '', version: i.version || '', round: i.round, by: nm(i.by_id), mine: !!p && i.by_id === p.id, updated: i.updated, created: i.created, votes: v.reduce((a, r) => a + r.n, 0), my: p ? (v.find(r => r.player_id === p.id) || { n: 0 }).n : 0, steps: json(i.steps, []) || [] };
      const nt = notes.filter(r => r.idea_id === i.id), view = r => ({ id: r.id, text: r.text, by: nm(r.player_id), mine: !!p && r.player_id === p.id, status: r.status, reply: r.reply || '' });
      o.notes = nt.filter(r => all || r.status === 'ja' || (p && r.player_id === p.id)).map(view); // ungeprüfte Einfälle sieht nur, wer sie geschrieben hat
      if (i.goal) o.pot = { n: sum(pt), goal: i.goal, me: p ? sum(pt.filter(r => r.player_id === p.id)) : 0, max: Math.ceil(i.goal / 2), who: pt.map(r => ({ name: nm(r.player_id), n: r.stones + r.coins })) };
      if (i.status === 'auftrag' && p) { // solange bewertet wird, bleibt geheim, von wem ein Auftrag ist
        const me = pr.find(r => r.player_id === p.id); o.myPrompt = me ? { was: me.was, wie: me.wie, fertig: me.fertig, n: score(me).n } : null;
        o.others = pr.filter(r => r.player_id !== p.id).map(r => { const m = rates.find(q2 => q2.prompt_id === r.id && q2.player_id === p.id); return { id: r.id, was: r.was, wie: r.wie, fertig: r.fertig, my: m ? [m.a, m.b, m.c] : null }; });
      }
      if (win) o.win = { was: win.was, wie: win.wie, fertig: win.fertig, by: nm(win.player_id), score: score(win).all };
      if (all) { o.byId = i.by_id; o.prompts = pr.map(r => Object.assign({ id: r.id, was: r.was, wie: r.wie, fertig: r.fertig, by: nm(r.player_id), pick: !!r.pick }, { score: score(r) })).sort((a, b) => b.score.all - a.score.all); }
      if (te.length) { o.tests = { ok: cur.filter(r => r.verdict === 'ok').length, neu: cur.filter(r => r.verdict === 'neu').length, who: [...new Set(te.map(r => nm(r.player_id)))] }; if (all || tester || i.by_id === (p && p.id)) o.reports = te.map(r => ({ by: nm(r.player_id), round: r.round, steps: json(r.steps, []), good: r.good, bad: r.bad, verdict: r.verdict })); }
      if (p) o.tested = cur.some(r => r.player_id === p.id);
      return o;
    });
  }
  // Eigene Meldungen sieht nur, wer sie geschrieben hat. Bestätigte Fehler sehen alle, damit niemand doppelt meldet.
  function reports(p) {
    const names = Object.fromEntries(st.players.all().map(r => [r.id, r.name])), sames = st.sames.all();
    const view = r => { const s = sames.filter(o => o.report_id === r.id); return { id: r.id, type: r.type, a: r.a, b: r.b, c: r.c, level: r.level, status: r.status, reply: r.reply, created: r.created, by: names[r.player_id] || 'Jemand', mine: !!p && r.player_id === p.id, same: s.length, me: !!p && s.some(o => o.player_id === p.id), due: r.status === 'neu' ? { date: nice(dayOf(r.created + ANSWER_DAYS * 864e5)), late: dayKey() > dayOf(r.created + ANSWER_DAYS * 864e5) } : null, info: p ? '' : r.info }; };
    return st.reports.all().map(view).filter(r => !p || r.mine || r.me || (r.type === 'fehler' && r.status === 'bekannt'));
  }
  // Nur in der Beta: die Funktionen, die mit der nächsten Version neu ins Spiel kommen
  function testList() {
    if (!cfg.beta) return [];
    const base = v => v.split('-')[0], off = features.getOff(db);
    return features.LIST.filter(f => f.v.includes('-beta') && base(f.v) === base(cfg.version) && !f.nurbeta && !off.includes(f.key)).map(f => ({ id: f.id, n: f.n, d: f.d.replace(/\.? *Aus geht es.*$/, '') }));
  }
  const testen = p => { const R = st.ratings.all().filter(r => r.player_id === p.id); return testList().map(f => { const r = R.find(o => o.feature === f.id); return Object.assign(f, { level: r ? r.level : 0, text: r ? r.text : '' }); }); };
  const urteile = () => { const names = Object.fromEntries(st.players.all().map(r => [r.id, r.name])), R = st.ratings.all(); return testList().map(f => Object.assign(f, { list: R.filter(r => r.feature === f.id).map(r => ({ by: names[r.player_id] || 'Jemand', level: r.level, text: r.text, version: r.version })) })); };
  function help(id) {
    const day = dayKey(), wk = weekKey(), open = st.logOpen.all(id);
    return { adults: st.adultsOf.all(id).map(a => a.name), stars: starsOf(id), rooms: Object.fromEntries(st.rooms.all(id).map(r => [r.room, r.n])), stones: stonesOf(id), open: open.map(o => ({ id: o.id, title: o.title, stars: o.stars, room: o.room, created: o.created })), last: st.logLast.all(id).map(o => ({ title: o.title, stars: o.stars, room: o.room, status: o.status, note: o.note || '', by: o.by_name || '', done: o.done })),
      tasks: st.tasks.all(id).map(t => Object.assign({}, t, { wait: open.some(o => o.task_id === t.id), done: t.every === 'tag' ? st.doneDay.get(t.id, day).n > 0 : t.every === 'woche' ? st.doneWeek.get(t.id, wk).n > 0 : false })) };
  }
  function werk(p) {
    const t = st.tester.get(p.id), todo = i =>  (i.status === 'auftrag' && i.others && i.others.some(o => !o.my)) || (i.status === 'test' && t && t.status === 'ja' && !i.tested), ideas = board(p);
    const votes = votesOf(p.id);
    return { ideas, votes, base: VOTES, earned: earned(p.id, month()), nextVotes: votesFrom(p.id, month()), rules: { answer: ANSWER_DAYS, prep: PREP_UNTIL, build: BUILD_UNTIL }, round: roundOf(), left: Math.max(0, votes - st.votesMine.get(p.id).n), stoneCoins: STONE_COINS, tester: t ? t.status : '', betaUrl: t && t.status === 'ja' ? cfg.betaUrl : '', help: help(p.id), reports: reports(p), testen: testen(p), todo: ideas.filter(todo).length };
  }

  // ---------- Elternbereich ----------
  function authAdult(req, admin) {
    const h = req.headers.authorization || '', t = h.startsWith('Bearer ') ? h.slice(7).trim() : '', a = t && st.adultBy.get(sha(t));
    if (!a) throw new HttpError(401, 'Dieser Eltern-Link ist nicht mehr gültig.'); if (admin && !a.admin) throw new HttpError(403, 'Das darf nur die Spielleitung.');
    st.adultSeen.run(Date.now(), a.id); return a;
  }
  const myKid = (a, id) => { const k = st.kidsOf.all(a.id).find(r => r.id === String(id)); if (!k) throw new HttpError(403, 'Dieses Kind ist dir nicht zugeordnet.'); return k; };
  function eltern(a) {
    const out = { me: { id: a.id, name: a.name, admin: !!a.admin }, kids: st.kidsOf.all(a.id).map(k => Object.assign({ id: k.id, name: k.name, girl: k.girl }, help(k.id))), version: cfg.version, roomAt: ROOM_AT };
    if (a.admin) { const T = Object.fromEntries(st.testers.all().map(r => [r.player_id, r.status])); out.ideas = board(null, true); out.reports = reports(null); out.urteile = urteile(); out.round = roundOf(); out.players = st.players.all().map(r => ({ id: r.id, name: r.name, seen: r.last_seen, tester: T[r.id] || '' })); out.adults = st.adults.all().map(r => ({ id: r.id, name: r.name, admin: !!r.admin, seen: r.last_seen, kids: st.kidsOf.all(r.id).map(k => k.id) })); out.betaUrl = cfg.betaUrl; out.pot = POT; const no = features.getOff(db); out.features = features.LIST.map(f => Object.assign({}, f, f.key ? { on: !no.includes(f.key) } : {})); }
    return out;
  }
  const setKids = (id, kids) => { db.prepare('DELETE FROM adult_kids WHERE adult_id = ?').run(id); (Array.isArray(kids) ? kids : []).slice(0, 30).forEach(k => { if (st.player.get(String(k))) db.prepare('INSERT OR IGNORE INTO adult_kids (adult_id, kid_id) VALUES (?, ?)').run(id, String(k)); }); };

  const routes = {
    'GET /api/werk': (req) => werk(auth(req)),
    'POST /api/werk/idee': (req, b) => {
      const p = auth(req); const title = text(b.title, 60, 'Der Name deiner Idee', true), cut = (v, re) => String(v || '').trim().replace(re, ''), who = text(cut(b.who, /^als\s+/i), 40, 'Wer du bist', true), want = text(cut(b.want, /^(möchte|will) ich\s+/i), 160, 'Was du möchtest', true), wenn = text(cut(b.wenn, /^wenn ich\s+/i), 160, 'Wann du das möchtest', true), why = text(cut(b.why, /^damit\s+/i), 300, 'Das Damit', true), kind = KINDS.includes(b.kind) ? b.kind : 'spiel', t = Date.now();
      if (st.ideasToday.get(p.id, t - 864e5).n >= IDEAS_DAY) throw new HttpError(429, 'Drei Ideen an einem Tag sind super! Morgen kannst du die nächste einreichen.'); if (st.ideasWait.get(p.id).n >= IDEAS_WAIT) throw new HttpError(429, 'Fünf Ideen von dir warten noch. Warte kurz, bis die Spielleitung sie angeschaut hat.');
      q('INSERT INTO ideas (by_id, title, why, who, want, wenn, kind, created, updated) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').run(p.id, title, why, who, want, wenn, kind, t, t); return werk(p);
    },
    'POST /api/werk/stimme': (req, b) => {
      const p = auth(req); const i = ideaOf(b.id, 'idee'), n = (st.voteGet.get(i.id, p.id) || { n: 0 }).n, up = b.n > 0;
      if (up && st.votesMine.get(p.id).n >= votesOf(p.id)) throw new HttpError(409, 'Alle deine Stimmen sind vergeben. Nimm erst eine zurück.'); if (!up && !n) throw new HttpError(409, 'Hier liegt keine Stimme von dir.');
      st.votePut.run(i.id, p.id, n + (up ? 1 : -1)); return werk(p);
    },
    'POST /api/werk/einfall': (req, b) => {
      const p = auth(req); const i = ideaOf(b.id, 'auftrag'), t = text(b.text, 300, 'Dein Einfall', true), c = st.notesOf.get(i.id, p.id);
      if (c.open >= NOTES_OPEN) throw new HttpError(429, 'Drei Einfälle von dir warten noch. Warte kurz, bis die Spielleitung sie gelesen hat.'); if (c.n >= NOTES_MAX) throw new HttpError(429, 'Zehn Einfälle zu einem Ticket sind stark. Jetzt sind die anderen dran!');
      st.noteAdd.run(i.id, p.id, t, Date.now()); return werk(p);
    },
    'POST /api/werk/meldung': (req, b) => {
      const p = auth(req), type = Object.hasOwn(REPORT, b.type) ? b.type : ''; if (!type) throw new HttpError(400, 'Was möchtest du melden?');
      const N = REPORT[type], a = text(b.a, 160, N[0], true), bb = text(b.b, 400, N[1], true), c = text(b.c, 300, N[2], type === 'fehler'), t = Date.now();
      if (st.reportsToday.get(p.id, t - 864e5).n >= REPORTS_DAY) throw new HttpError(429, 'Fünf Meldungen an einem Tag sind fleißig! Morgen geht es weiter.'); if (st.reportsWait.get(p.id).n >= REPORTS_WAIT) throw new HttpError(429, 'Fünf Meldungen von dir warten noch. Warte kurz, bis die Spielleitung geantwortet hat.');
      st.reportAdd.run(p.id, type, a, bb, c, type === 'fehler' ? int(b.level, 1, 3, 1) : type === 'feedback' ? int(b.level, 1, 3, 2) : 0, `Version ${cfg.version} · ${text(b.info, 60, 'Das Gerät', false)}`, t, t); return werk(p);
    },
    'POST /api/werk/urteil': (req, b) => {
      const p = auth(req), f = testList().find(o => o.id === Math.floor(+b.id)); if (!f) throw new HttpError(409, 'Das steht gerade nicht zum Testen.');
      const old = st.rating.get(p.id, f.id), level = int(b.level, 1, 3, old ? old.level : 0); if (!level) throw new HttpError(400, 'Tippe zuerst an, wie du es findest.');
      st.ratingPut.run(p.id, f.id, level, b.text === undefined ? (old ? old.text : '') : text(b.text, 300, 'Dein Satz', false) || '', cfg.version, Date.now()); return werk(p);
    },
    'POST /api/werk/auch': (req, b) => {
      const p = auth(req), r = st.report.get(Math.floor(+b.id) || 0); if (!r || r.type !== 'fehler' || r.status !== 'bekannt') throw new HttpError(409, 'Dieser Fehler ist schon erledigt.'); if (r.player_id !== p.id) st.sameAdd.run(r.id, p.id); return werk(p);
    },
    'POST /api/werk/stein': (req, b) => {
      const p = auth(req); const i = ideaOf(b.id, 'auftrag'), rows = st.potOf.all(i.id), sum = r => r.reduce((a, o) => a + o.stones + o.coins, 0), coin = b.mit === 'muenzen';
      if (sum(rows) >= i.goal) throw new HttpError(409, 'Der Topf ist schon voll!'); if (sum(rows.filter(r => r.player_id === p.id)) >= Math.ceil(i.goal / 2)) throw new HttpError(409, 'Du hast schon die Hälfte geschafft. Jetzt sind die anderen dran!');
      if (!coin && stonesOf(p.id) < 1) throw new HttpError(409, 'Du hast gerade keinen Baustein übrig.'); st.potAdd.run(i.id, p.id, coin ? 0 : 1, coin ? 1 : 0); return Object.assign(werk(p), { paid: coin ? STONE_COINS : 0 });
    },
    'POST /api/werk/auftrag': (req, b) => {
      const p = auth(req); const i = ideaOf(b.id, 'auftrag'), old = st.prompts.all().find(r => r.idea_id === i.id && r.player_id === p.id), was = text(b.was, 400, 'Was gebaut werden soll', true), wie = text(b.wie, 400, 'Wie es aussieht', false), fertig = text(b.fertig, 300, 'Woran ihr merkt, dass es fertig ist', true);
      st.promptPut.run(i.id, p.id, was, wie, fertig, Date.now()); if (old && (old.was !== was || old.wie !== wie || old.fertig !== fertig)) st.rateDel.run(old.id); return werk(p); // geänderte Aufträge werden neu bewertet
    },
    'POST /api/werk/bewerten': (req, b) => {
      const p = auth(req); const pr = st.prompt.get(Math.floor(+b.id) || 0); if (!pr) throw new HttpError(404, 'Diesen Auftrag gibt es nicht mehr.'); ideaOf(pr.idea_id, 'auftrag'); if (pr.player_id === p.id) throw new HttpError(409, 'Deinen eigenen Auftrag bewerten die anderen.');
      const [a, c, d] = [b.a, b.b, b.c].map(v => int(v, 1, 3, 0)); if (!a || !c || !d) throw new HttpError(400, 'Vergib in allen drei Fragen ein bis drei Sterne.'); st.ratePut.run(pr.id, p.id, a, c, d); return werk(p);
    },
    'POST /api/werk/tester': (req) => { const p = auth(req); if (!st.tester.get(p.id)) st.testerPut.run(p.id, 'frage', Date.now()); return werk(p); },
    'POST /api/werk/test': (req, b) => {
      const p = auth(req); if (!isTester(p.id)) throw new HttpError(403, 'Testen dürfen alle mit Testausweis.'); const i = ideaOf(b.id, 'test'), n = (json(i.steps, []) || []).length, steps = Array.from({ length: n }, (_, k) => ['ja', 'nein', 'offen'].includes((b.steps || [])[k]) ? b.steps[k] : 'offen'), good = text(b.good, 400, 'Was dir gefallen hat', true), bad = text(b.bad, 400, 'Was noch besser geht', false), v = b.verdict === 'neu' ? 'neu' : 'ok';
      if (v === 'neu' && !bad) throw new HttpError(400, 'Schreib dazu, was noch besser werden soll. Sonst weiß niemand, was zu tun ist.'); st.testPut.run(i.id, i.round, p.id, JSON.stringify(steps), good, bad, v, Date.now()); return werk(p);
    },
    'POST /api/helfen': (req, b) => {
      const p = auth(req); const t = st.task.get(Math.floor(+b.id) || 0); if (!t || t.kid_id !== p.id) throw new HttpError(404, 'Diese Aufgabe gibt es nicht mehr.'); const h = help(p.id).tasks.find(o => o.id === t.id);
      if (h.wait) throw new HttpError(409, 'Das liegt schon zum Bestätigen bereit.'); if (h.done) throw new HttpError(409, t.every === 'woche' ? 'Das hast du diese Woche schon geschafft!' : 'Das hast du heute schon geschafft!');
      q('INSERT INTO task_log (kid_id, task_id, title, stars, room, day, week, created) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(p.id, t.id, t.title, t.stars, t.room, dayKey(), weekKey(), Date.now()); return werk(p);
    },
    'POST /api/helfen/zurueck': (req, b) => { const p = auth(req); q("DELETE FROM task_log WHERE id = ? AND kid_id = ? AND status = 'offen'").run(Math.floor(+b.id) || 0, p.id); return werk(p); },

    'GET /api/eltern': (req) => eltern(authAdult(req)),
    'POST /api/eltern/aufgabe': (req, b) => {
      const a = authAdult(req), k = myKid(a, b.kid), id = Math.floor(+b.id) || 0; if (b.weg) { q('DELETE FROM tasks WHERE id = ? AND kid_id = ?').run(id, k.id); return eltern(a); }
      const title = text(b.title, 60, 'Die Aufgabe', true), stars = int(b.stars, 1, 3, 1), every = EVERY.includes(b.every) ? b.every : 'tag', room = roomOf(b.room);
      if (id) q('UPDATE tasks SET title = ?, stars = ?, every = ?, room = ? WHERE id = ? AND kid_id = ?').run(title, stars, every, room, id, k.id); else { if (st.tasks.all(k.id).length >= TASKS_MAX) throw new HttpError(409, 'Zwanzig Aufgaben reichen. Lösche erst eine.'); q('INSERT INTO tasks (kid_id, title, stars, every, room, created) VALUES (?, ?, ?, ?, ?, ?)').run(k.id, title, stars, every, room, Date.now()); } return eltern(a);
    },
    'POST /api/eltern/haken': (req, b) => {
      const a = authAdult(req), l = st.log.get(Math.floor(+b.id) || 0); if (!l) throw new HttpError(404, 'Das hat das Kind schon zurückgenommen.'); myKid(a, l.kid_id); if (l.status !== 'offen') return eltern(a); const ok = !!b.ok, note = text(b.note, 160, 'Die Nachricht', false);
      q('UPDATE task_log SET status = ?, note = ?, adult_id = ?, by_name = ?, done = ? WHERE id = ?').run(ok ? 'ja' : 'nochmal', note, a.id, a.name, Date.now(), l.id); post(l.kid_id, ok ? 'stern' : 'nochmal', { title: l.title, stars: l.stars, room: l.room, note, by: a.name }); return eltern(a);
    },
    'POST /api/eltern/lob': (req, b) => { const a = authAdult(req), k = myKid(a, b.kid), t = text(b.text, 120, 'Wofür es den Stern gibt', true), stars = int(b.stars, 1, 3, 1), room = roomOf(b.room); q("INSERT INTO task_log (kid_id, title, stars, room, status, adult_id, by_name, day, week, created, done) VALUES (?, ?, ?, ?, 'ja', ?, ?, ?, ?, ?, ?)").run(k.id, t, stars, room, a.id, a.name, dayKey(), weekKey(), Date.now(), Date.now()); post(k.id, 'lob', { title: t, stars, room, by: a.name }); return eltern(a); },

    // ---------- Spielleitung ----------
    'POST /api/eltern/funktion': (req, b) => { const a = authAdult(req, true); if (!features.setOff(db, String(b.key || ''), !!b.on)) throw new HttpError(400, 'Diese Funktion lässt sich nicht ausschalten.'); return eltern(a); },
    'POST /api/eltern/idee': (req, b) => {
      const a = authAdult(req, true), i = ideaOf(b.id), s = STATUS.includes(b.status) ? b.status : i.status, note = b.note === undefined ? i.note : text(b.note, 400, 'Die Nachricht', false), effort = b.effort === undefined ? i.effort : int(b.effort, 1, 3, i.effort), steps = b.steps === undefined ? json(i.steps, []) || [] : (Array.isArray(b.steps) ? b.steps : []).map(v => text(v, 160, 'Der Testschritt', false)).filter(Boolean).slice(0, 8), version = b.version === undefined ? i.version : text(b.version, 20, 'Die Version', false), t = Date.now();
      if (b.weg) { if (i.status !== 'neu' && i.status !== 'spaeter') throw new HttpError(409, 'Nur neue und zurückgestellte Ideen lassen sich löschen.'); ['ideas WHERE id', 'idea_notes WHERE idea_id', 'idea_votes WHERE idea_id', 'idea_pot WHERE idea_id', 'tests WHERE idea_id', 'prompts WHERE idea_id'].forEach(w => q('DELETE FROM ' + w + ' = ?').run(i.id)); return eltern(a); }
      if (s !== 'neu' && s !== 'spaeter' && !effort) throw new HttpError(400, 'Schätze zuerst den Aufwand mit ein bis drei Hufeisen.'); if (s === 'spaeter' && !note) throw new HttpError(400, 'Schreib einen kurzen Grund dazu. Ein begründetes Nein ist ein faires Nein.');
      if (s === 'test' && !steps.length) throw new HttpError(400, 'Trag mindestens einen Testschritt ein, damit die Testerinnen wissen, was sie prüfen sollen.');
      const goal = s === 'auftrag' ? i.goal || POT[effort] : i.goal, again = i.status === 'test' && s === 'bau', round = again ? i.round + 1 : i.round;
      q('UPDATE ideas SET title = ?, status = ?, effort = ?, note = ?, goal = ?, steps = ?, version = ?, round = ?, updated = ? WHERE id = ?').run(b.title === undefined ? i.title : text(b.title, 60, 'Der Name der Idee', true), s, effort, note || '', goal, JSON.stringify(steps), version || '', round, t, i.id);
      if (s !== i.status) {
        if (s !== 'neu' && s !== 'spaeter') st.setOk.run(month(), i.id); // angenommen: bringt im nächsten Monat eine Stimme
        if (s === 'auftrag') st.setCycle.run(cycleNow(), i.id);
        const all = st.players.all().map(r => r.id), pay = { id: i.id, title: i.title, status: s, note: note || '', again, version: version || '' };
        if (s === 'idee' || s === 'spaeter') post(i.by_id, 'idee', pay); else if (s === 'auftrag' || s === 'fertig') all.forEach(id => post(id, 'idee', pay)); else if (s === 'test') all.filter(isTester).forEach(id => post(id, 'idee', pay)); else if (again) all.filter(id => isTester(id) || id === i.by_id).forEach(id => post(id, 'idee', pay));
        if (s === 'spaeter') { st.potOf.all(i.id).filter(r => r.coins).forEach(r => post(r.player_id, 'topf', { title: i.title, coins: r.coins * STONE_COINS })); st.potDel.run(i.id); q('UPDATE ideas SET goal = 0 WHERE id = ?').run(i.id); } // Bausteine sind damit wieder frei, Münzen kommen per Post zurück
      }
      return eltern(a);
    },
    'POST /api/eltern/einfall': (req, b) => {
      const a = authAdult(req, true), n = st.note.get(Math.floor(+b.id) || 0); if (!n) throw new HttpError(404, 'Diesen Einfall gibt es nicht mehr.'); if (n.status === 'ja') return eltern(a); // einmal angenommen bleibt angenommen
      const ok = !!b.ok, reply = text(b.reply, 160, 'Die Antwort', false), i = st.idea.get(n.idea_id); if (!ok && !reply) throw new HttpError(400, 'Schreib kurz dazu, warum er nicht passt.');
      st.noteSet.run(ok ? 'ja' : 'nein', reply, ok ? month() : null, n.id); post(n.player_id, 'idee', { id: n.idea_id, title: i ? i.title : '', status: ok ? 'einfall_ja' : 'einfall_nein', note: reply, votes: votesFrom(n.player_id, month()), month: monthName(monthAdd(month(), 1)) }); return eltern(a);
    },
    'POST /api/eltern/meldung': (req, b) => {
      const a = authAdult(req, true), r = st.report.get(Math.floor(+b.id) || 0); if (!r) throw new HttpError(404, 'Diese Meldung gibt es nicht mehr.');
      const s = (r.type === 'fehler' ? ['bekannt', 'erledigt', 'zu'] : ['erledigt']).includes(b.status) ? b.status : ''; if (!s) throw new HttpError(400, 'Das geht bei dieser Meldung nicht.'); if (s === r.status) return eltern(a);
      const reply = text(b.reply, 300, 'Die Antwort', false); if (!reply && (s === 'zu' || r.type === 'frage')) throw new HttpError(400, s === 'zu' ? 'Schreib kurz dazu, warum.' : 'Eine Frage braucht eine Antwort.');
      const ok = r.type === 'fehler' && s !== 'zu'; st.reportSet.run(s, reply || r.reply, ok ? r.month || month() : null, Date.now(), r.id);
      const pay = { id: r.id, status: s === 'bekannt' ? 'meldung_ok' : s === 'zu' ? 'meldung_zu' : r.type === 'fehler' ? 'meldung_fertig' : r.type === 'frage' ? 'meldung_antwort' : 'meldung_danke', title: r.type === 'fehler' ? r.b : r.a, note: reply };
      post(r.player_id, 'idee', pay); if (s === 'erledigt' && r.type === 'fehler') st.sames.all().filter(o => o.report_id === r.id).forEach(o => post(o.player_id, 'idee', pay)); return eltern(a);
    },
    'POST /api/eltern/auftrag': (req, b) => { const a = authAdult(req, true), pr = st.prompt.get(Math.floor(+b.id) || 0); if (!pr) throw new HttpError(404, 'Diesen Auftrag gibt es nicht mehr.'); q('UPDATE prompts SET pick = (id = ?) WHERE idea_id = ?').run(pr.id, pr.idea_id); return eltern(a); },
    'POST /api/eltern/tester': (req, b) => { const a = authAdult(req, true), k = st.player.get(String(b.kid || '')); if (!k) throw new HttpError(404, 'Dieses Kind gibt es nicht.'); if (b.an) { const was = isTester(k.id); st.testerPut.run(k.id, 'ja', Date.now()); if (!was) post(k.id, 'tester', {}); } else st.testerDel.run(k.id); return eltern(a); },
    'POST /api/eltern/person': (req, b) => {
      const a = authAdult(req, true); let id = String(b.id || ''), token = null;
      if (b.weg) { if (id === a.id) throw new HttpError(409, 'Dich selbst kannst du hier nicht löschen.'); q('DELETE FROM adult_kids WHERE adult_id = ?').run(id); q('DELETE FROM adults WHERE id = ?').run(id); return eltern(a); }
      const name = text(b.name, 24, 'Der Name', !id); if (!id) { const r = addAdult(db, name, false); id = r.id; token = r.token; } else { if (!st.adult.get(id)) throw new HttpError(404, 'Diese Person gibt es nicht mehr.'); if (name) q('UPDATE adults SET name = ? WHERE id = ?').run(name, id); if (b.link) { token = rid(24); q('UPDATE adults SET token_hash = ? WHERE id = ?').run(sha(token), id); } }
      if (b.kids !== undefined) setKids(id, b.kids); return Object.assign(eltern(id === a.id ? st.adult.get(id) : a), token ? { link: { name: name || st.adult.get(id).name, path: '/eltern#' + token } } : {});
    }
  };
  Object.keys(routes).forEach(r => { const f = routes[r]; routes[r] = (req, b) => { rollSafe(); return f(req, b); }; });
  return { routes, inboxTypes: ['stern', 'nochmal', 'lob', 'idee', 'topf', 'tester'] };
}
// Neue Vertrauensperson anlegen. Den Schlüssel gibt es nur einmal im Klartext, gespeichert wird die Prüfsumme.
function addAdult(db, name, admin) { const id = rid(6), token = rid(24); db.prepare('INSERT INTO adults (id, name, token_hash, admin, created) VALUES (?, ?, ?, ?, ?)').run(id, name, sha(token), admin ? 1 : 0, Date.now()); return { id, token }; }
module.exports = { createWerk, addAdult };
