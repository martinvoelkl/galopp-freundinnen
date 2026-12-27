'use strict';
// Baut docs/VERSIONEN.md aus server/features.json und den Daten im CHANGELOG:  node scripts/versionen.js
const fs = require('node:fs'), path = require('node:path'), ROOT = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
function build() {
  const L = JSON.parse(read('server/features.json')), D = Object.fromEntries([...read('CHANGELOG.md').matchAll(/^## \[([^\]]+)\] – (\d{4})-(\d\d)-(\d\d)/gm)].map(m => [m[1], `${m[4]}.${m[3]}.${m[2]}`]));
  const V = [...new Set(L.map(f => f.v))].reverse(), of = v => L.filter(f => f.v === v);
  return `# Versionen und Tickets

Jede Funktion hat eine feste Ticketnummer (GF-…). So lässt sich jederzeit sagen, welche Version was gebracht hat und worum es bei einer Rückmeldung geht. Ideen der Kinder haben im Spiel eigene Nummern („Idee Nr. 12“). Kommt eine davon ins Spiel, bekommt sie hier ein Ticket.

Diese Datei entsteht aus \`server/features.json\` (\`node scripts/versionen.js\`). Alle Einzelheiten stehen im [CHANGELOG](../CHANGELOG.md).

## Übersicht

| Version | Datum | Was kam dazu |
|---|---|---|
${V.map(v => `| ${v} | ${D[v] || ''} | ${of(v).map(f => `${f.n} (GF-${f.id})`).join(', ')} |`).join('\n')}

Eine Version 3.0 gibt es nicht, der große Umbau kam als 3.1.0. 3.1.1 (27.12.2026) ist eine Korrektur für alle, die noch auf 3.1 sind, mit GF-51 und GF-59.

## Etwas bewährt sich nicht?

1. **Ausschalten:** Funktionen mit Schalter schaltet die Spielleitung im Elternbereich unter „Versionen“ aus, oder mit \`npm run admin -- funktion GF-31 aus\`. Im Spiel verschwindet die Funktion, sobald ein Handy die App neu öffnet. Spielstände und Daten bleiben gespeichert, nach dem Einschalten ist alles wieder da.
2. **Zurückbauen:** Alles ohne Schalter hängt so eng mit den Spielständen zusammen, dass es nur mit einer neuen Version geht. Dafür reicht die Ticketnummer.
3. **Ganze Version zurück:** nur mit der Sicherung von vor dem Update, siehe README.

## Alle Tickets

| Ticket | Version | Funktion | Worum es geht | Schalter |
|---|---|---|---|---|
${L.slice().reverse().map(f => `| GF-${f.id} | ${f.v} | ${f.n} | ${f.d} | ${f.key ? `\`${f.key}\`` : '–'} |`).join('\n')}

## Was passiert beim Ausschalten?

| Ticket | Funktion | Wenn sie aus ist |
|---|---|---|
${L.filter(f => f.key).map(f => `| GF-${f.id} | ${f.n} | ${f.aus} |`).join('\n')}
`;
}
module.exports = build;
if (require.main === module) { fs.writeFileSync(path.join(ROOT, 'docs/VERSIONEN.md'), build()); console.log('docs/VERSIONEN.md geschrieben.'); }
