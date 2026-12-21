'use strict';
// Verwaltung für Eltern:  docker exec -it galopp node server/admin.js <befehl>
const path = require('node:path');
const { openDb } = require('./db');
const { sha, rid } = require('./api');

const DATA = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
// Wird der Befehl als root ausgeführt (docker exec), die Rechte des Datenordner-Besitzers übernehmen,
// damit keine Datenbank-Dateien entstehen, die der Server später nicht mehr schreiben darf.
try { if (process.getuid && process.getuid() === 0) { const st = require('node:fs').statSync(DATA); if (st.uid !== 0) { process.setgid(st.gid); process.setuid(st.uid); } } } catch (e) { }
const db = openDb(DATA);
const [cmd, arg] = process.argv.slice(2);
const fmt = t => (t ? new Date(t).toLocaleString('de-DE') : '–');

switch (cmd) {
  case 'players': {
    const rows = db.prepare('SELECT id, name, girl, code, friend_id, last_seen, save_rev FROM players ORDER BY created').all();
    if (!rows.length) console.log('Noch keine Spielerinnen.');
    rows.forEach(r => console.log(`${r.id}  ${r.name.padEnd(12)} (${r.girl})  Code ${r.code}  Freundin: ${r.friend_id || '–'}  zuletzt: ${fmt(r.last_seen)}  Speicherstand #${r.save_rev}`));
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
    const p = db.prepare('SELECT id, friend_id FROM players WHERE id = ?').get(arg || '');
    if (!p) { console.log('Unbekannte ID.'); process.exit(1); }
    db.prepare('UPDATE players SET friend_id = NULL WHERE id = ? OR id = ?').run(p.id, p.friend_id || '');
    console.log('Verbindung gelöst.');
    break;
  }
  case 'delete': {
    const p = db.prepare('SELECT id, name FROM players WHERE id = ?').get(arg || '');
    if (!p) { console.log('Unbekannte ID.'); process.exit(1); }
    db.prepare('UPDATE players SET friend_id = NULL WHERE friend_id = ?').run(p.id);
    ['DELETE FROM inbox WHERE to_id = ? OR from_id = ?', 'DELETE FROM ghosts WHERE player_id = ? OR player_id = ?', 'DELETE FROM weekly WHERE player_id = ? OR player_id = ?', 'DELETE FROM friendship WHERE a = ? OR b = ?', 'DELETE FROM trades WHERE from_id = ? OR to_id = ?', 'DELETE FROM players WHERE id = ? OR id = ?'].forEach(q => db.prepare(q).run(p.id, p.id));
    db.prepare("DELETE FROM raids WHERE pair = ? OR pair LIKE ? OR pair LIKE ?").run(p.id, p.id + ':%', '%:' + p.id);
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
  case 'version': console.log(require('node:fs').readFileSync(path.join(__dirname, '..', 'VERSION'), 'utf8').trim()); break;
  default:
    console.log('Befehle:\n  players            Spielerinnen anzeigen\n  restore <id>       neuen Wiederherstellungs-Code ausstellen\n  unlink <id>        Freundschaftsverbindung lösen\n  delete <id>        Spielerin samt Daten löschen\n  backup             Sicherung nach /data/backups schreiben\n  version            installierte Version anzeigen');
}
db.close();
