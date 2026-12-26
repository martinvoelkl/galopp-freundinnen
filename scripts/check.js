'use strict';
// Prüft vor jedem Build: Versionsnummern stimmen überein, Changelog ist gepflegt,
// alle Skripte sind syntaktisch korrekt und es gibt keine doppelten globalen Namen.
//   node scripts/check.js            (lokal / CI)
//   TAG=v1.2.3 node scripts/check.js (CI beim Release: Tag muss zur VERSION passen)
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const fail = [];

const version = read('VERSION').trim();
if (!/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(version)) fail.push(`VERSION "${version}" ist keine gültige SemVer-Nummer`);
const pkg = JSON.parse(read('package.json'));
if (pkg.version !== version) fail.push(`package.json hat ${pkg.version}, VERSION hat ${version}`);
if (!read('public/js/content/base.js').includes(`const APP_VERSION = '${version}'`)) fail.push(`APP_VERSION in public/js/content/base.js passt nicht zu VERSION ${version}`);
if (!new RegExp(`^## \\[${version.replace(/\./g, '\\.')}\\]`, 'm').test(read('CHANGELOG.md'))) fail.push(`CHANGELOG.md hat keinen Abschnitt „## [${version}]“`);
const tag = process.env.TAG || '';
if (tag && tag.replace(/^refs\/tags\//, '') !== 'v' + version) fail.push(`Git-Tag ${tag} passt nicht zu VERSION ${version} (erwartet v${version})`);

// Syntax aller Skripte
const files = [];
(function walk(d) { for (const e of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (!['node_modules', 'data', '.git'].includes(e.name)) walk(p); } else if (p.endsWith('.js')) files.push(p); } })('.');
for (const f of files) { try { execFileSync(process.execPath, ['--check', path.join(ROOT, f)], { stdio: 'pipe' }); } catch (e) { fail.push(`Syntaxfehler in ${f}: ${String(e.stderr).split('\n').slice(0, 4).join(' ')}`); } }

// Doppelte globale Namen in den Browser-Skripten (alle teilen sich einen Gültigkeitsbereich)
const html = read('public/index.html');
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(s => s !== '/version.js');
const seen = {};
for (const s of scripts) {
  const fp = path.join(ROOT, 'public', s);
  if (!fs.existsSync(fp)) { fail.push(`index.html lädt ${s}, die Datei fehlt`); continue; }
  for (const m of fs.readFileSync(fp, 'utf8').matchAll(/^(?:const|let|var|function|async function|class)\s+([A-Za-z_$][\w$]*)/gm)) {
    if (seen[m[1]]) fail.push(`„${m[1]}“ ist doppelt definiert (${seen[m[1]]} und ${s})`); else seen[m[1]] = s;
  }
}
for (const f of ['public/manifest.webmanifest', 'public/sw.template.js', 'public/icons/icon-192.png', 'public/icons/icon-512.png']) if (!fs.existsSync(path.join(ROOT, f))) fail.push(`${f} fehlt`);

// Blitz-Events: Liste im Server (Verwaltung) und im Spiel müssen übereinstimmen
{
  const srv = require(path.join(ROOT, 'server', 'blitz.js')).map(x => x[0]).join(',');
  const cli = [...read('public/js/content/routine.js').matchAll(/\{ id: '([a-z]+)', n: '[^']+', d: /g)].map(m => m[1]).join(',');
  if (srv !== cli) fail.push(`Blitz-Events in server/blitz.js (${srv}) und public/js/content/routine.js (${cli}) stimmen nicht überein`);
}
// Tickets: Nummern lückenlos, Version im CHANGELOG, jeder Schalter wird im Spiel oder auf dem Server beachtet, Übersicht aktuell
{
  const L = JSON.parse(read('server/features.json')), log = read('CHANGELOG.md'), src = scripts.map(s => read('public' + s)).join('\n') + read('server/api.js');
  L.forEach((f, i) => { if (f.id !== i + 1) fail.push(`features.json: GF-${f.id} steht nicht an seiner Stelle`); if (!log.includes(`## [${f.v}]`)) fail.push(`GF-${f.id}: Version ${f.v} fehlt im CHANGELOG`); if (f.key && (!f.aus || !(src.includes(`feat('${f.key}')`) || src.includes(`includes('${f.key}')`)))) fail.push(`GF-${f.id}: Schalter „${f.key}“ wird nirgends beachtet`); });
  for (const m of src.matchAll(/feat\('([a-z]+)'\)/g)) if (!L.some(f => f.key === m[1])) fail.push(`feat('${m[1]}') hat kein Ticket`);
  if (fs.existsSync(path.join(ROOT, 'docs')) && require('./versionen.js')() !== read('docs/VERSIONEN.md')) fail.push('docs/VERSIONEN.md ist nicht aktuell: node scripts/versionen.js');
}
// Riesenhaus: Räume und Sternzahlen stehen im Spiel, auf dem Server und auf der Elternseite. Sie müssen gleich sein.
{
  const at = s => (s.match(/(?:HAUS_AT|ROOM_AT) = (\[[\d, ]+\])/) || [])[1], ids = (s, r) => [...s.matchAll(r)].map(m => m[1]).sort().join(), H = read('public/js/content/haus.js'), W = read('server/werk.js'), P = read('public/eltern/eltern.js'), a = ids(H, /room: '([a-z]+)'/g);
  if (!at(H) || at(H) !== at(W)) fail.push('Riesenhaus: HAUS_AT und ROOM_AT sind verschieden'); if (a !== (W.match(/const ROOMS = \[([^\]]+)\]/)[1].match(/[a-z]+/g)).sort().join() || a !== ids(P, /^  \['([a-z]+)', '/gm)) fail.push('Riesenhaus: Die Räume passen nicht überall zusammen');
}
if (fail.length) { console.error('Prüfung fehlgeschlagen:\n - ' + fail.join('\n - ')); process.exit(1); }
console.log(`Alles in Ordnung: Version ${version}, ${files.length} Skripte geprüft, ${Object.keys(seen).length} globale Namen.`);
