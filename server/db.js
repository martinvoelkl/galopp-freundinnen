'use strict';
// SQLite-Datenbank (eingebaut in Node 22, keine Zusatzpakete nötig)
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const MIGRATIONS = [
  // 1: Grundschema
  `CREATE TABLE meta (k TEXT PRIMARY KEY, v TEXT);
   CREATE TABLE players (
     id TEXT PRIMARY KEY,
     token_hash TEXT NOT NULL UNIQUE,
     name TEXT NOT NULL,
     girl TEXT NOT NULL,
     code TEXT NOT NULL UNIQUE,
     friend_id TEXT,
     created INTEGER NOT NULL,
     last_seen INTEGER NOT NULL,
     save TEXT,
     save_rev INTEGER NOT NULL DEFAULT 0,
     save_at INTEGER,
     public TEXT
   );
   CREATE TABLE inbox (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     to_id TEXT NOT NULL,
     from_id TEXT NOT NULL,
     type TEXT NOT NULL,
     payload TEXT NOT NULL,
     created INTEGER NOT NULL,
     read INTEGER NOT NULL DEFAULT 0
   );
   CREATE INDEX inbox_to ON inbox (to_id, read);
   CREATE TABLE friendship (a TEXT NOT NULL, b TEXT NOT NULL, xp INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (a, b));
   CREATE TABLE ghosts (player_id TEXT NOT NULL, level INTEGER NOT NULL, time REAL NOT NULL, data TEXT NOT NULL, updated INTEGER NOT NULL, PRIMARY KEY (player_id, level));
   CREATE TABLE weekly (player_id TEXT NOT NULL, week TEXT NOT NULL, counters TEXT NOT NULL, PRIMARY KEY (player_id, week));
   CREATE TABLE sendlog (player_id TEXT NOT NULL, day TEXT NOT NULL, kind TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (player_id, day, kind));`,
  // 2 (Version 2.0): gemeinsame Abenteuer und Tauschbörse
  `CREATE TABLE raids (pair TEXT NOT NULL, week TEXT NOT NULL, boss TEXT NOT NULL, tier INTEGER NOT NULL, max INTEGER NOT NULL, hp INTEGER NOT NULL, dmg TEXT NOT NULL DEFAULT '{}', killed INTEGER, PRIMARY KEY (pair, week));
   CREATE TABLE trades (id INTEGER PRIMARY KEY AUTOINCREMENT, from_id TEXT NOT NULL, to_id TEXT NOT NULL, give TEXT NOT NULL, want TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'open', created INTEGER NOT NULL, updated INTEGER NOT NULL);
   CREATE INDEX trades_to ON trades (to_id, status);
   CREATE INDEX trades_from ON trades (from_id, status);`,
  // 3 (Version 2.1): eigene Nachrichten zwischen den Freundinnen, Familienturnier
  `CREATE TABLE chat (id INTEGER PRIMARY KEY AUTOINCREMENT, pair TEXT NOT NULL, from_id TEXT NOT NULL, text TEXT NOT NULL, stk TEXT, created INTEGER NOT NULL);
   CREATE INDEX chat_pair ON chat (pair, id);
   CREATE TABLE chat_read (player_id TEXT NOT NULL, pair TEXT NOT NULL, last_id INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (player_id, pair));
   CREATE TABLE tourney_scores (tid TEXT NOT NULL, player_id TEXT NOT NULL, idx INTEGER NOT NULL, score INTEGER NOT NULL, updated INTEGER NOT NULL, PRIMARY KEY (tid, player_id, idx));`,
  // 4: mehrere Freundschaften. players.friend_id bleibt gepflegt, damit man auf 2.7.x zurückgehen kann.
  `
  CREATE TABLE friends (a TEXT NOT NULL, b TEXT NOT NULL, created INTEGER NOT NULL, PRIMARY KEY (a, b));
  CREATE INDEX friends_b ON friends (b);
  CREATE TABLE friend_req (from_id TEXT NOT NULL, to_id TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'open', created INTEGER NOT NULL, PRIMARY KEY (from_id, to_id));
  CREATE INDEX friend_req_to ON friend_req (to_id, status);
  INSERT INTO friends (a, b, created) SELECT p.id, q.id, 0 FROM players p JOIN players q ON q.id = p.friend_id AND q.friend_id = p.id WHERE p.id < q.id;
  `,
  // 5 (Version 3.1): neue Werteskala, also neue Bestzeiten. Die alten bleiben in ghosts und sind die Weihnachts-Rekorde.
  `CREATE TABLE ghosts3 (player_id TEXT NOT NULL, level INTEGER NOT NULL, time REAL NOT NULL, data TEXT NOT NULL, updated INTEGER NOT NULL, PRIMARY KEY (player_id, level));`,
  // 6 (Version 3.2): Eltern, Helferaufgaben, Ideenwerkstatt und Testerinnen
  `CREATE TABLE adults (id TEXT PRIMARY KEY, name TEXT NOT NULL, token_hash TEXT NOT NULL UNIQUE, admin INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL, last_seen INTEGER NOT NULL DEFAULT 0);
   CREATE TABLE adult_kids (adult_id TEXT NOT NULL, kid_id TEXT NOT NULL, PRIMARY KEY (adult_id, kid_id));
   CREATE TABLE tasks (id INTEGER PRIMARY KEY AUTOINCREMENT, kid_id TEXT NOT NULL, title TEXT NOT NULL, stars INTEGER NOT NULL DEFAULT 1, every TEXT NOT NULL DEFAULT 'tag', room TEXT NOT NULL DEFAULT 'wohn', created INTEGER NOT NULL);
   CREATE INDEX tasks_kid ON tasks (kid_id);
   CREATE TABLE task_log (id INTEGER PRIMARY KEY AUTOINCREMENT, kid_id TEXT NOT NULL, task_id INTEGER, title TEXT NOT NULL, stars INTEGER NOT NULL, room TEXT NOT NULL DEFAULT 'wohn', status TEXT NOT NULL DEFAULT 'offen', note TEXT, adult_id TEXT, by_name TEXT, day TEXT NOT NULL, week TEXT NOT NULL, created INTEGER NOT NULL, done INTEGER);
   CREATE INDEX task_log_kid ON task_log (kid_id, status);
   CREATE INDEX task_log_task ON task_log (task_id, day);
   CREATE TABLE ideas (id INTEGER PRIMARY KEY AUTOINCREMENT, by_id TEXT NOT NULL, title TEXT NOT NULL, why TEXT NOT NULL, kind TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'neu', effort INTEGER NOT NULL DEFAULT 0, note TEXT, goal INTEGER NOT NULL DEFAULT 0, steps TEXT, version TEXT, round INTEGER NOT NULL DEFAULT 1, created INTEGER NOT NULL, updated INTEGER NOT NULL);
   CREATE TABLE idea_votes (idea_id INTEGER NOT NULL, player_id TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (idea_id, player_id));
   CREATE TABLE idea_pot (idea_id INTEGER NOT NULL, player_id TEXT NOT NULL, stones INTEGER NOT NULL DEFAULT 0, coins INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (idea_id, player_id));
   CREATE TABLE prompts (id INTEGER PRIMARY KEY AUTOINCREMENT, idea_id INTEGER NOT NULL, player_id TEXT NOT NULL, was TEXT NOT NULL, wie TEXT NOT NULL, fertig TEXT NOT NULL, pick INTEGER NOT NULL DEFAULT 0, updated INTEGER NOT NULL, UNIQUE (idea_id, player_id));
   CREATE TABLE prompt_rates (prompt_id INTEGER NOT NULL, player_id TEXT NOT NULL, a INTEGER NOT NULL, b INTEGER NOT NULL, c INTEGER NOT NULL, PRIMARY KEY (prompt_id, player_id));
   CREATE TABLE testers (player_id TEXT PRIMARY KEY, status TEXT NOT NULL, created INTEGER NOT NULL);
   CREATE TABLE tests (idea_id INTEGER NOT NULL, round INTEGER NOT NULL, player_id TEXT NOT NULL, steps TEXT NOT NULL, good TEXT NOT NULL, bad TEXT NOT NULL, verdict TEXT NOT NULL, created INTEGER NOT NULL, PRIMARY KEY (idea_id, round, player_id));`,
  // 7 (Version 3.3.2): Einfälle der Kinder zu einem Ticket in der Vorbereitung
  `CREATE TABLE idea_notes (id INTEGER PRIMARY KEY AUTOINCREMENT, idea_id INTEGER NOT NULL, player_id TEXT NOT NULL, text TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'offen', reply TEXT, month TEXT, created INTEGER NOT NULL);
   CREATE INDEX idea_notes_idea ON idea_notes (idea_id);
   ALTER TABLE ideas ADD COLUMN who TEXT; ALTER TABLE ideas ADD COLUMN want TEXT; ALTER TABLE ideas ADD COLUMN wenn TEXT;
   ALTER TABLE ideas ADD COLUMN ok_month TEXT; ALTER TABLE ideas ADD COLUMN cycle TEXT;
   UPDATE ideas SET ok_month = strftime('%Y-%m', 'now', 'localtime') WHERE status NOT IN ('neu', 'spaeter');
   UPDATE ideas SET cycle = strftime('%Y-%m', 'now', 'localtime', 'start of month', '+1 month') WHERE status IN ('auftrag', 'bau', 'test');`,
  // 8 (Version 3.4): Meldungen der Kinder: Fehler, Feedback und Fragen an die Entwickler
  `CREATE TABLE reports (id INTEGER PRIMARY KEY AUTOINCREMENT, player_id TEXT NOT NULL, type TEXT NOT NULL, a TEXT NOT NULL, b TEXT NOT NULL, c TEXT NOT NULL DEFAULT '', level INTEGER NOT NULL DEFAULT 0, info TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'neu', reply TEXT NOT NULL DEFAULT '', month TEXT, created INTEGER NOT NULL, updated INTEGER NOT NULL);
   CREATE INDEX reports_player ON reports (player_id);
   CREATE TABLE report_same (report_id INTEGER NOT NULL, player_id TEXT NOT NULL, PRIMARY KEY (report_id, player_id));`,
  // 9 (Version 3.4): Urteile aus der Beta zu den neuen Funktionen
  `CREATE TABLE ratings (player_id TEXT NOT NULL, feature INTEGER NOT NULL, level INTEGER NOT NULL, text TEXT NOT NULL DEFAULT '', version TEXT NOT NULL DEFAULT '', updated INTEGER NOT NULL, PRIMARY KEY (player_id, feature));`
];

function openDb(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const db = new DatabaseSync(path.join(dir, 'galopp.db'));
  db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA busy_timeout = 3000;');
  db.exec('CREATE TABLE IF NOT EXISTS schema_version (v INTEGER NOT NULL)');
  const row = db.prepare('SELECT v FROM schema_version').get();
  let v = row ? row.v : 0;
  if (!row) db.prepare('INSERT INTO schema_version (v) VALUES (0)').run();
  while (v < MIGRATIONS.length) {
    db.exec('BEGIN');
    try { db.exec(MIGRATIONS[v]); v++; db.prepare('UPDATE schema_version SET v = ?').run(v); db.exec('COMMIT'); }
    catch (e) { db.exec('ROLLBACK'); throw e; }
  }
  return db;
}
function meta(db, k, v) {
  if (v === undefined) { const r = db.prepare('SELECT v FROM meta WHERE k = ?').get(k); return r ? r.v : null; }
  db.prepare('INSERT INTO meta (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v').run(k, String(v));
}
module.exports = { openDb, meta };
