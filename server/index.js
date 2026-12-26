'use strict';
// Galopp-Freundinnen – kleiner Spieleserver ohne Zusatzpakete
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const crypto = require('node:crypto');
const { openDb } = require('./db');
const { createApi, HttpError } = require('./api');
const { createLive } = require('./live');

const ROOT = path.join(__dirname, '..');
const PUB = path.join(ROOT, 'public');
const VERSION = fs.readFileSync(path.join(ROOT, 'VERSION'), 'utf8').trim();
const env = (k, d) => (process.env[k] !== undefined && process.env[k] !== '' ? process.env[k] : d);
const url = v => { try { const u = new URL(String(v).trim()); return /^https?:$/.test(u.protocol) ? u.origin : ''; } catch (e) { return ''; } };
const cfg = {
  version: VERSION,
  port: +env('PORT', 8080),
  dataDir: env('DATA_DIR', path.join(ROOT, 'data')),
  pin: String(env('GAME_PIN', '')).trim(),
  maxPlayers: +env('MAX_PLAYERS', 12),
  maxFriends: +env('MAX_FRIENDS', 10),
  seasonStart: env('SEASON_START', ''),
  dropDays: +env('DROP_DAYS', 14),
  foalHours: +env('FOAL_HOURS', 168),
  reminderMin: +env('PLAY_REMINDER_MINUTES', 45),
  sleepHours: env('SLEEP_HOURS', ''),
  tz: env('TZ', 'Europe/Berlin'),
  backupDays: +env('BACKUP_DAYS', 14),
  // Zweiter Container zum Ausprobieren neuer Versionen: eigene Daten, Testkoffer im Spiel
  beta: /^(1|an|on|true|ja)$/i.test(String(env('BETA', '')).trim()),
  betaUrl: url(env('BETA_URL', '')),
  chat: !/^(0|aus|off|false|nein)$/i.test(String(env('CHAT', '1')).trim())
};

const db = openDb(cfg.dataDir);
const { routes, config, live: liveApi, hooks } = createApi(db, cfg);
const live = createLive(liveApi);
hooks.linked = live.linked; hooks.unlinked = live.unlinked; hooks.asked = live.nudge;

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.mp3': 'audio/mpeg' };
const SEC = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'SAMEORIGIN',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy': "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; font-src 'self'; script-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'none'; frame-ancestors 'self'"
};

// Liste aller Dateien für den Offline-Cache der Web-App
function listAssets(dir, base) {
  let out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name), u = base + '/' + e.name;
    if (e.isDirectory()) out = out.concat(listAssets(p, u)); else if (!e.name.startsWith('.') && e.name !== 'sw.template.js') out.push(u);
  }
  return out;
}
const FILES = listAssets(PUB, '').filter(u => !u.startsWith('/eltern/') && !u.startsWith('/icons/beta-')), isSound = u => u.startsWith('/snd/');
const ASSETS = ['/', ...FILES.filter(u => u !== '/index.html' && !isSound(u)), '/version.js'];
// Prüfsumme über alle Klänge: Nur wenn sich daran etwas ändert, laden die Handys sie neu
const soundSum = FILES.filter(isSound).sort().reduce((h, u) => h.update(u).update(fs.readFileSync(path.join(PUB, u))), crypto.createHash('sha1')).digest('hex').slice(0, 10);
const SW = fs.readFileSync(path.join(PUB, 'sw.template.js'), 'utf8').replace('__VERSION__', VERSION).replace('__ASSETS__', JSON.stringify(ASSETS)).replace('__SOUNDS__', soundSum);

const cache = new Map();
function fileEntry(fp) {
  const stt = fs.statSync(fp), key = fp + ':' + stt.mtimeMs + ':' + stt.size;
  let e = cache.get(fp);
  if (!e || e.key !== key) {
    const buf = fs.readFileSync(fp), ext = path.extname(fp), type = MIME[ext] || 'application/octet-stream';
    const gz = /text|javascript|json|svg|manifest/.test(type) && buf.length > 800 ? zlib.gzipSync(buf, { level: 9 }) : null;
    e = { key, buf, gz, type, etag: '"' + stt.size.toString(36) + '-' + Math.floor(stt.mtimeMs).toString(36) + '"' };
    cache.set(fp, e);
  }
  return e;
}
function send(res, req, status, body, type, extra) {
  const h = Object.assign({ 'Content-Type': type }, SEC, extra || {});
  let buf = Buffer.isBuffer(body) ? body : Buffer.from(body);
  if (buf.length > 800 && /gzip/.test(req.headers['accept-encoding'] || '') && /text|javascript|json/.test(type)) { buf = zlib.gzipSync(buf); h['Content-Encoding'] = 'gzip'; h['Vary'] = 'Accept-Encoding'; }
  h['Content-Length'] = buf.length;
  res.writeHead(status, h); res.end(req.method === 'HEAD' ? undefined : buf);
}
// Die Beta trägt überall ihren eigenen Namen, damit man sie auf dem Handy nicht mit dem echten Spiel verwechselt
const BETA_NAME = { '/manifest.webmanifest': [['"name": "Galopp-Freundinnen"', '"name": "Galopp Beta"'], ['"short_name": "Galopp"', '"short_name": "Galopp Beta"'], ['#3b1f4a', '#2a4a9a']], '/index.html': [['title" content="Galopp"', 'title" content="Galopp Beta"'], ['<title>Galopp-Freundinnen', '<title>Galopp Beta'], ['<h1>Galopp-Freundinnen</h1>', '<h1>Galopp Beta</h1>']] };
function betaEntry(e, p) { if (!e.beta) { let s = e.buf.toString('utf8'); for (const [a, b] of BETA_NAME[p]) s = s.split(a).join(b); s = s.replace(/\/icons\/(?!beta-)/g, '/icons/beta-'); const buf = Buffer.from(s); e.beta = Object.assign({}, e, { buf, gz: zlib.gzipSync(buf, { level: 9 }), etag: e.etag.replace(/"$/, '-b"') }); } return e.beta; }
function serveStatic(req, res, url) {
  let p = decodeURIComponent(url.pathname);
  if (p === '/') p = '/index.html'; else if (p === '/eltern' || p === '/eltern/') p = '/eltern/index.html';
  const fp = path.normalize(path.join(PUB, p));
  if (!fp.startsWith(PUB + path.sep) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory() || p.endsWith('sw.template.js')) return false;
  let e = fileEntry(fp); const html = e.type.startsWith('text/html');
  if (cfg.beta && BETA_NAME[p]) e = betaEntry(e, p);
  const h = Object.assign({ 'Content-Type': e.type, ETag: e.etag, 'Cache-Control': html ? 'no-cache' : 'public, max-age=3600' }, SEC);
  // Ältere iPhones zählen die Live-Verbindung nicht zu 'self' – deshalb steht die eigene Adresse ausdrücklich dabei
  const host = String(req.headers.host || ''); if (html && /^[\w.:[\]-]{1,200}$/.test(host)) h['Content-Security-Policy'] = SEC['Content-Security-Policy'].replace("connect-src 'self'", `connect-src 'self' ws://${host} wss://${host}`);
  if (req.headers['if-none-match'] === e.etag) { res.writeHead(304, h); res.end(); return true; }
  let buf = e.buf;
  if (e.gz && /gzip/.test(req.headers['accept-encoding'] || '')) { buf = e.gz; h['Content-Encoding'] = 'gzip'; h['Vary'] = 'Accept-Encoding'; }
  h['Content-Length'] = buf.length;
  res.writeHead(200, h); res.end(req.method === 'HEAD' ? undefined : buf);
  return true;
}

// einfache Bremse gegen zu viele Anfragen
const buckets = new Map();
function limited(key, max, perMs) {
  const t = Date.now(); let b = buckets.get(key);
  if (!b || t > b.reset) { b = { n: 0, reset: t + perMs }; buckets.set(key, b); }
  b.n++; if (buckets.size > 5000) buckets.clear();
  return b.n > max;
}
function full(key, max) { const b = buckets.get(key); return !!b && Date.now() <= b.reset && b.n >= max; }
function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []; let n = 0;
    req.on('data', c => { n += c.length; if (n > 1.2 * 1024 * 1024) { reject(new HttpError(413, 'Zu groß')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  try {
    if (url.pathname === '/healthz') return send(res, req, 200, 'ok', 'text/plain');
    if (url.pathname === '/version.js') return send(res, req, 200, 'window.APP_CONFIG = ' + JSON.stringify(config()) + ';', 'text/javascript; charset=utf-8', { 'Cache-Control': 'no-cache' });
    if (url.pathname === '/sw.js') return send(res, req, 200, SW, 'text/javascript; charset=utf-8', { 'Cache-Control': 'no-cache', 'Service-Worker-Allowed': '/' });
    if (url.pathname.startsWith('/api/')) {
      const key = req.method + ' ' + url.pathname, fn = routes[key];
      if (!fn) throw new HttpError(404, 'Unbekannt');
      if (limited('ip:' + ip, 600, 60000)) throw new HttpError(429, 'Zu viele Anfragen – kurz durchatmen!');
      // Nur falsche Codes zählen: Zehn Freundinnen dürfen sich am selben Nachmittag aus demselben WLAN anmelden
      const reg = key === 'POST /api/register' ? 'reg:' + ip : null; if (reg && full(reg, 8)) throw new HttpError(429, 'Zu viele Versuche. Bitte in einer Stunde noch einmal probieren.');
      let raw = '', body = {};
      if (req.method !== 'GET') { raw = await readBody(req); if (raw) { try { body = JSON.parse(raw); } catch (e) { throw new HttpError(400, 'Ungültige Daten'); } } }
      let out; try { out = await fn(req, body, raw, url); } catch (e) { if (reg) limited(reg, 8, 3600000); throw e; }
      return send(res, req, 200, JSON.stringify(out), 'application/json; charset=utf-8', { 'Cache-Control': 'no-store' });
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') throw new HttpError(405, 'Nicht erlaubt');
    if (serveStatic(req, res, url)) return;
    // unbekannte Pfade: Spiel ausliefern (Web-App)
    if (!path.extname(url.pathname)) { url.pathname = '/'; if (serveStatic(req, res, url)) return; }
    throw new HttpError(404, 'Nicht gefunden');
  } catch (e) {
    const status = e.status || 500;
    if (status >= 500) console.error(new Date().toISOString(), req.method, req.url, e);
    send(res, req, status, JSON.stringify({ error: e.message || 'Fehler' }), 'application/json; charset=utf-8', { 'Cache-Control': 'no-store' });
  }
});
server.on('upgrade', live.upgrade); // zusammen reiten (WebSocket unter /live)
server.listen(cfg.port, () => console.log(`Galopp-Freundinnen v${VERSION} läuft auf Port ${cfg.port} · Daten: ${cfg.dataDir} · Familien-Code ${cfg.pin ? 'aktiv' : 'AUS'}${cfg.beta ? ' · BETA' : ''}`));
// Tägliche Sicherung der Datenbank (data/backups), ältere werden aufgeräumt
function dailyBackup() {
  if (!(cfg.backupDays > 0)) return;
  try {
    const dir = path.join(cfg.dataDir, 'backups'); fs.mkdirSync(dir, { recursive: true });
    const day = new Date().toLocaleDateString('sv-SE', { timeZone: cfg.tz }), f = path.join(dir, `galopp-${day}.db`);
    if (!fs.existsSync(f)) { db.exec(`VACUUM INTO '${f.replace(/'/g, "''")}'`); console.log('Sicherung angelegt:', path.basename(f)); }
    fs.readdirSync(dir).filter(n => /^galopp-\d{4}-\d{2}-\d{2}\.db$/.test(n)).sort().reverse().slice(cfg.backupDays).forEach(n => fs.unlinkSync(path.join(dir, n)));
  } catch (e) { console.error('Sicherung fehlgeschlagen:', e.message); }
}
setTimeout(dailyBackup, 15000); setInterval(dailyBackup, 3600e3).unref();
const stop = () => { live.stop(); server.close(); try { db.close(); } catch (e) { } process.exit(0); };
process.on('SIGTERM', stop); process.on('SIGINT', stop);
