'use strict';
// Neue Versionsnummer setzen:  node scripts/bump.js patch|minor|major|1.4.0
// Ändert VERSION, package.json und das Image in docker-compose.yml und legt im CHANGELOG einen neuen Abschnitt an.
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.join(__dirname, '..');
const cur = fs.readFileSync(path.join(ROOT, 'VERSION'), 'utf8').trim();
const arg = process.argv[2];
let [ma, mi, pa] = cur.split(/[.-]/).map(Number), next;
if (arg === 'major') next = `${ma + 1}.0.0`;
else if (arg === 'minor') next = `${ma}.${mi + 1}.0`;
else if (arg === 'patch') next = `${ma}.${mi}.${pa + 1}`;
else if (/^\d+\.\d+\.\d+$/.test(arg || '')) next = arg;
else { console.log('Aufruf: node scripts/bump.js patch|minor|major|<x.y.z>   (aktuell ' + cur + ')'); process.exit(1); }
fs.writeFileSync(path.join(ROOT, 'VERSION'), next + '\n');
const pkgPath = path.join(ROOT, 'package.json'), pkg = fs.readFileSync(pkgPath, 'utf8');
fs.writeFileSync(pkgPath, pkg.replace(/"version":\s*"[^"]+"/, `"version": "${next}"`));
const clPath = path.join(ROOT, 'CHANGELOG.md'), cl = fs.readFileSync(clPath, 'utf8');
const day = new Date().toISOString().slice(0, 10);
fs.writeFileSync(clPath, cl.replace(/^## \[/m, `## [${next}] – ${day}\n\n- …\n\n## [`));
const bPath = path.join(ROOT, 'public/js/content/base.js');
fs.writeFileSync(bPath, fs.readFileSync(bPath, 'utf8').replace(/(const APP_VERSION = ')[^']+'/, `$1${next}'`));
const dcPath = path.join(ROOT, 'docker-compose.yml'), dc = fs.readFileSync(dcPath, 'utf8');
fs.writeFileSync(dcPath, dc.replace(/(galopp-freundinnen:)\d+\.\d+\.\d+/, `$1${next}`));
console.log(`Version ${cur} → ${next}. Jetzt CHANGELOG ausfüllen, committen und taggen:\n  git commit -am "Version ${next}" && git push`);
