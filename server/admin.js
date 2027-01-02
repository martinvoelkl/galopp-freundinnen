'use strict';
// Verwaltung für Eltern:  docker exec -it galopp node server/admin.js <befehl>
const path = require('node:path');
const { openDb, meta } = require('./db');
const BLITZ = require('./blitz');
const { sha, rid } = require('./api');
const { addAdult } = require('./werk');
const features = require('./features');

const DATA = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
// Wird der Befehl als root ausgeführt (docker exec), möglichst als Besitzer des Datenordners arbeiten, damit keine
// Datenbank-Dateien entstehen, die der Server später nicht mehr schreiben darf. Darf der Besitzer dort nicht schreiben
// (Synology-Zugriffsrechte – dann läuft auch der Server als root, siehe docker-entrypoint.sh), bleibt es bei root.
function dropRoot() {
  const fs = require('node:fs'); if (!process.getuid || process.getuid() !== 0) return;
  let st; try { st = fs.statSync(DATA); } catch (e) { return; } if (st.uid === 0) return;
  let ok = false;
  try {
    process.setegid(st.gid); process.seteuid(st.uid);
    const probe = path.join(DATA, '.admintest'); fs.writeFileSync(probe, ''); fs.unlinkSync(probe);
    fs.readdirSync(DATA).filter(f => f.startsWith('galopp.db')).forEach(f => fs.closeSync(fs.openSync(path.join(DATA, f), 'r+')));
    ok = true;
  } catch (e) { }
  process.seteuid(0); process.setegid(0);
  if (ok) { process.setgid(st.gid); process.setuid(st.uid); }
}
dropRoot();
const db = openDb(DATA);
const [cmd, ...args] = process.argv.slice(2), arg = args[0];
const jsonOf = s => { try { return s ? JSON.parse(s) : null; } catch (e) { return null; } };
const dayFmt = t => new Date(t).toLocaleString('de-DE', { weekday: 'short', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });
function notifyAll(type, payload) { const t = Date.now(); db.prepare('SELECT id FROM players').all().forEach(p => db.prepare('INSERT INTO inbox (to_id, from_id, type, payload, created) VALUES (?, ?, ?, ?, ?)').run(p.id, 'spielleitung', type, JSON.stringify(payload), t)); }
const fmt = t => (t ? new Date(t).toLocaleString('de-DE') : '–');

switch (cmd) {
  case 'players': {
    const rows = db.prepare('SELECT id, name, girl, code, last_seen, save_rev FROM players ORDER BY created').all(), fr = db.prepare('SELECT p.name, p.id FROM friends f JOIN players p ON p.id = CASE WHEN f.a = ? THEN f.b ELSE f.a END WHERE f.a = ? OR f.b = ? ORDER BY f.created, f.rowid');
    if (!rows.length) console.log('Noch keine Spielerinnen.');
    rows.forEach(r => console.log(`${r.id}  ${r.name.padEnd(12)} (${r.girl})  Code ${r.code}  Verbunden mit: ${fr.all(r.id, r.id, r.id).map(f => `${f.name} (${f.id})`).join(', ') || '–'}  zuletzt: ${fmt(r.last_seen)}  Speicherstand #${r.save_rev}`));
    break;
  }
  case 'restore': {
    // neues Geräte-Passwort ausstellen (z. B. wenn ein Handy verloren ging)
    const p = db.prepare('SELECT id, name FROM players WHERE id = ?').get(arg || '');
    if (!p) { console.log('Unbekannte ID. Erst "players" aufrufen.'); process.exit(1); }
    const token = rid(32);
    db.prepare('UPDATE players SET token_hash = ? WHERE id = ?').run(sha(token), p.id);
    console.log(`Wiederherstellungs-Code für ${p.name} (im Spiel unter „Ich habe schon einen Spielstand“ eingeben):\n\n  ${p.id}.${token}\n\nDas alte Gerät ist damit abgemeldet.`);
    break;
  }
  case 'unlink': {
    // unlink <id>  löst alle Freundschaften, unlink <id> <id>  nur die eine
    const p = db.prepare('SELECT id, name FROM players WHERE id = ?').get(arg || '');
    if (!p) { console.log('Unbekannte ID.'); process.exit(1); }
    const all = db.prepare('SELECT CASE WHEN a = ? THEN b ELSE a END AS id FROM friends WHERE a = ? OR b = ?').all(p.id, p.id, p.id).map(r => r.id), ids = args[1] ? all.filter(id => id === args[1]) : all, t = Date.now();
    if (!ids.length) { console.log(args[1] ? 'Diese beiden sind nicht verbunden.' : `${p.name} ist mit niemandem verbunden.`); break; }
    ids.forEach(id => {
      db.prepare('DELETE FROM friends WHERE (a = ? AND b = ?) OR (a = ? AND b = ?)').run(p.id, id, id, p.id);
      db.prepare('UPDATE players SET friend_id = NULL WHERE (id = ? AND friend_id = ?) OR (id = ? AND friend_id = ?)').run(p.id, id, id, p.id);
      // offene Tauschangebote zurückgeben
      db.prepare("SELECT * FROM trades WHERE status = 'open' AND ((from_id = ? AND to_id = ?) OR (from_id = ? AND to_id = ?))").all(p.id, id, id, p.id).forEach(x => {
        db.prepare("UPDATE trades SET status = 'cancel', updated = ? WHERE id = ?").run(t, x.id);
        db.prepare('INSERT INTO inbox (to_id, from_id, type, payload, created) VALUES (?, ?, ?, ?, ?)').run(x.from_id, x.to_id, 'trade_back', JSON.stringify({ tid: x.id, give: jsonOf(x.give) || {}, why: 'unlink' }), t);
      });
    });
    console.log(ids.length === 1 ? 'Verbindung gelöst.' : `${ids.length} Verbindungen gelöst.`);
    break;
  }
  case 'delete': {
    const p = db.prepare('SELECT id, name FROM players WHERE id = ?').get(arg || '');
    if (!p) { console.log('Unbekannte ID.'); process.exit(1); }
    db.prepare('UPDATE players SET friend_id = NULL WHERE friend_id = ?').run(p.id);
    ['DELETE FROM inbox WHERE to_id = ? OR from_id = ?', 'DELETE FROM chat_read WHERE player_id = ? OR player_id = ?', 'DELETE FROM tourney_scores WHERE player_id = ? OR player_id = ?', 'DELETE FROM ghosts WHERE player_id = ? OR player_id = ?', 'DELETE FROM ghosts3 WHERE player_id = ? OR player_id = ?', 'DELETE FROM weekly WHERE player_id = ? OR player_id = ?', 'DELETE FROM friendship WHERE a = ? OR b = ?', 'DELETE FROM friends WHERE a = ? OR b = ?', 'DELETE FROM friend_req WHERE from_id = ? OR to_id = ?', 'DELETE FROM trades WHERE from_id = ? OR to_id = ?', 'DELETE FROM players WHERE id = ? OR id = ?'].forEach(q => db.prepare(q).run(p.id, p.id));
    db.prepare("DELETE FROM raids WHERE pair = ? OR pair LIKE ? OR pair LIKE ?").run(p.id, p.id + ':%', '%:' + p.id);
    db.prepare("DELETE FROM chat WHERE pair LIKE ? OR pair LIKE ?").run(p.id + ':%', '%:' + p.id);
    db.prepare('DELETE FROM report_same WHERE report_id IN (SELECT id FROM reports WHERE player_id = ?)').run(p.id);
    ['ratings WHERE player_id', 'report_same WHERE player_id', 'reports WHERE player_id', 'adult_kids WHERE kid_id', 'tasks WHERE kid_id', 'task_log WHERE kid_id', 'idea_votes WHERE player_id', 'idea_pot WHERE player_id', 'testers WHERE player_id', 'tests WHERE player_id', 'idea_notes WHERE player_id', 'prompt_rates WHERE player_id'].forEach(w => db.prepare(`DELETE FROM ${w} = ?`).run(p.id));
    db.prepare('DELETE FROM prompt_rates WHERE prompt_id IN (SELECT id FROM prompts WHERE player_id = ?)').run(p.id); db.prepare('DELETE FROM prompts WHERE player_id = ?').run(p.id); // angenommene Ideen bleiben auf dem Board
    db.prepare("DELETE FROM ideas WHERE by_id = ? AND status IN ('neu', 'spaeter')").run(p.id);
    console.log(`${p.name} wurde gelöscht.`);
    break;
  }
  case 'backup': {
    const fs = require('node:fs');
    const dir = path.join(process.env.DATA_DIR || path.join(__dirname, '..', 'data'), 'backups'); fs.mkdirSync(dir, { recursive: true });
    const f = path.join(dir, `manuell-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.db`);
    db.exec(`VACUUM INTO '${f.replace(/'/g, "''")}'`);
    console.log('Sicherung geschrieben: ' + f);
    break;
  }
  case 'turnier': {
    // turnier [tage] [name …]  – startet ein Familienturnier mit drei Rennen, die alle schon freigeschaltet haben
    const days = Math.max(1, Math.min(14, parseInt(arg, 10) || 3)), name = (args.slice(parseInt(arg, 10) ? 1 : 0).join(' ').trim() || 'Familienturnier').slice(0, 40);
    // nur Spielerinnen, die in den letzten drei Wochen da waren; drei verschiedene Rennen, die alle schon kennen
    const since = Date.now() - 21 * 864e5, maxLs = db.prepare('SELECT public, last_seen FROM players').all().filter(r => r.last_seen >= since).map(r => (jsonOf(r.public) || {}).maxL).filter(v => v >= 0);
    const top = Math.max(2, maxLs.length ? Math.min(...maxLs) : 2), lo = Math.max(0, top - 10), levels = [];
    while (levels.length < 3) { const L = lo + Math.floor(Math.random() * (top - lo + 1)); if (!levels.includes(L)) levels.push(L); }
    const start = Date.now(), t = { id: 't' + start.toString(36), name, start, end: start + days * 864e5, levels };
    meta(db, 'tourney', JSON.stringify(t));
    notifyAll('tourney', { tid: t.id, name, end: t.end, days });
    console.log(`„${name}“ läuft jetzt bis ${dayFmt(t.end)}. Rennen: ${levels.map(L => L + 1).join(', ')} (Nummer auf der Weltkarte, durchgezählt).\nAlle Spielerinnen haben eine Nachricht im Postfach.`);
    break;
  }
  case 'turnier-ende': {
    const t = jsonOf(meta(db, 'tourney')); if (!t) { console.log('Es läuft kein Turnier.'); break; }
    t.end = Math.min(t.end, Date.now()); meta(db, 'tourney', JSON.stringify(t)); console.log(`„${t.name}“ ist beendet. Die Pokale gibt es im Spiel unter Ziele → Turnier.`);
    break;
  }
  case 'turnier-stand': {
    const t = jsonOf(meta(db, 'tourney')); if (!t) { console.log('Es gab noch kein Turnier.'); break; }
    console.log(`${t.name} · ${dayFmt(t.start)} bis ${dayFmt(t.end)}${Date.now() >= t.end ? ' (beendet)' : ''}`);
    const names = Object.fromEntries(db.prepare('SELECT id, name FROM players').all().map(p => [p.id, p.name])), tot = {};
    db.prepare('SELECT player_id, score FROM tourney_scores WHERE tid = ?').all(t.id).forEach(r => tot[r.player_id] = (tot[r.player_id] || 0) + r.score);
    const rows = Object.entries(tot).sort((a, b) => b[1] - a[1]);
    if (!rows.length) console.log('Noch niemand ist ein Turnierrennen geritten.');
    rows.forEach(([id, v], i) => console.log(`  ${i + 1}. ${(names[id] || id).padEnd(14)} ${v} Punkte`));
    break;
  }
  case 'blitz': {
    // blitz            zeigt die Liste
    // blitz <id> [tage] startet ein bestimmtes Blitz-Event (Standard 3 Tage)
    // blitz aus        zurück zum normalen Zwei-Wochen-Wechsel
    if (!arg) {
      const cur = jsonOf(meta(db, 'blitz'));
      console.log('Blitz-Events:\n' + BLITZ.map(([id, n]) => `  ${id.padEnd(16)} ${n}`).join('\n'));
      console.log(cur && cur.until > Date.now() ? `\nVon Hand gestartet: ${cur.id} bis ${dayFmt(cur.until)}` : '\nZurzeit läuft der normale Wechsel alle zwei Wochen.');
      break;
    }
    if (arg === 'aus') { meta(db, 'blitz', ''); console.log('Zurück zum normalen Wechsel.'); break; }
    const b = BLITZ.find(x => x[0] === arg); if (!b) { console.log('Unbekanntes Blitz-Event. „blitz“ ohne Zusatz zeigt die Liste.'); process.exit(1); }
    const days = Math.max(1, Math.min(14, parseInt(args[1], 10) || 3)), until = Date.now() + days * 864e5;
    meta(db, 'blitz', JSON.stringify({ id: b[0], until }));
    notifyAll('blitz', { id: b[0], n: b[1], until });
    console.log(`${b[1]} läuft jetzt bis ${dayFmt(until)}. Alle Spielerinnen haben eine Nachricht im Postfach.`);
    break;
  }
  case 'eltern': {
    // eltern                    zeigt alle Vertrauenspersonen
    // eltern neu <Name>         legt eine an; die erste ist automatisch die Spielleitung
    // eltern link <Name|ID>     neuer Link, der alte gilt dann nicht mehr
    const rows = db.prepare('SELECT id, name, admin, last_seen FROM adults ORDER BY created').all(), kids = db.prepare('SELECT p.name FROM adult_kids k JOIN players p ON p.id = k.kid_id WHERE k.adult_id = ?'), base = (process.env.PUBLIC_URL || '').replace(/\/+$/, '') || 'https://deine-adresse';
    const show = (n, token) => console.log(`Link für ${n}, bitte nur dieser Person schicken:\n\n  ${base}/eltern#${token}\n`);
    if (args[0] === 'neu') {
      const name = args.slice(1).join(' ').trim().slice(0, 24); if (!name) { console.log('Bitte einen Namen angeben: eltern neu Martin'); process.exit(1); }
      const r = addAdult(db, name, !rows.some(x => x.admin)); console.log(rows.some(x => x.admin) ? `${name} ist angelegt. Kinder ordnest du im Elternbereich zu.` : `${name} ist angelegt und hat die Spielleitung.`); show(name, r.token); break;
    }
    if (args[0] === 'link') {
      const key = args.slice(1).join(' ').trim(), a = rows.filter(x => x.id === key || x.name.toLowerCase() === key.toLowerCase()); if (a.length !== 1) { console.log(a.length ? 'Den Namen gibt es mehrfach, bitte die ID nehmen.' : 'Diese Person gibt es nicht.'); process.exit(1); }
      const token = rid(24); db.prepare('UPDATE adults SET token_hash = ? WHERE id = ?').run(sha(token), a[0].id); show(a[0].name, token); break;
    }
    if (!rows.length) console.log('Noch niemand angelegt. Los geht es mit: eltern neu <dein Name>');
    rows.forEach(r => console.log(`${r.id}  ${r.name.padEnd(16)} ${r.admin ? 'Spielleitung' : 'Eltern      '}  Kinder: ${kids.all(r.id).map(k => k.name).join(', ') || '–'}  zuletzt: ${fmt(r.last_seen)}`));
    break;
  }
  case 'funktionen': {
    // funktionen                      alle Tickets mit Version, abschaltbare mit Schalter
    const no = features.getOff(db); let v = ''; for (const f of features.LIST) { if (f.v !== v) console.log(`\n${v = f.v}`); console.log(`  ${('GF-' + f.id).padEnd(6)} ${f.key ? (no.includes(f.key) ? '[aus]' : '[an] ') : '     '} ${f.n}${f.key ? `  (${f.key})` : ''}`); } break;
  }
  case 'funktion': {
    // funktion <GF-Nummer|Schlüssel> aus|an
    const f = features.find(args[0]), w = args[1]; if (!f || !['an', 'aus'].includes(w)) { console.log('So geht es: funktion GF-31 aus   (oder an). Alle Nummern zeigt: funktionen'); process.exit(1); }
    if (!f.key) { console.log(`GF-${f.id} ${f.n} lässt sich nicht einzeln ausschalten. Das geht nur mit einer neuen Version.`); process.exit(1); }
    features.setOff(db, f.key, w === 'an'); console.log(`GF-${f.id} ${f.n} ist jetzt ${w === 'an' ? 'eingeschaltet' : 'ausgeschaltet. ' + f.aus}\nDie Handys übernehmen das beim nächsten Öffnen.`); break;
  }
  case 'version': console.log(require('node:fs').readFileSync(path.join(__dirname, '..', 'VERSION'), 'utf8').trim()); break;
  default:
    console.log('Befehle:\n  funktionen         alle Funktionen mit Ticketnummer und Version\n  funktion <GF-Nr> aus|an  eine Funktion aus- oder einschalten\n  players            Spielerinnen anzeigen\n  restore <id>       neuen Wiederherstellungs-Code ausstellen\n  unlink <id> [<id>] alle Freundschaften lösen oder nur die eine\n  delete <id>        Spielerin samt Daten löschen\n  backup             Sicherung nach /data/backups schreiben\n  eltern [neu <Name>|link <Name>]  Eltern und Spielleitung anzeigen, anlegen oder neuen Link ausstellen\n  turnier [tage] [name]  Familienturnier starten (Standard: 3 Tage)\n  turnier-stand      Zwischenstand anzeigen\n  turnier-ende       Turnier sofort beenden\n  blitz [id [tage]]  Blitz-Events anzeigen oder eins von Hand starten (blitz aus = normaler Wechsel)\n  version            installierte Version anzeigen');
}
db.close();
