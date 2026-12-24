'use strict';
// ===================== Grundwerte =====================
const CFG = Object.assign({ version: '0.0.0', needPin: false, seasonStart: '', dropDays: 14, foalHours: 168, reminderMin: 45, sleeping: false }, window.APP_CONFIG || {});
const APP_VERSION = '2.7.2'; // Version der Spieldateien, die wirklich laufen (setzt scripts/bump.js). CFG.version ist die des Servers.
const updWaiting = () => CFG.version && CFG.version !== '0.0.0' && CFG.version !== APP_VERSION;
const STATS = ['tempo', 'ausdauer', 'sprung', 'glueck', 'schutz'];
const STAT_N = { tempo: 'Tempo', ausdauer: 'Ausdauer', sprung: 'Sprungkraft', glueck: 'Glück', schutz: 'Schutz' };
const STAT_C = { tempo: '#e8457a', ausdauer: '#22a596', sprung: '#7b61ff', glueck: '#e59a00', schutz: '#3d8bd9' };
const STAT_K = { T: 'tempo', A: 'ausdauer', S: 'sprung', G: 'glueck', P: 'schutz' };
function st(str) {
  const o = {};
  (str || '').split(/\s+/).filter(Boolean).forEach(p => {
    if (p.startsWith('ALL')) { const v = +p.slice(3); STATS.forEach(k => o[k] = (o[k] || 0) + v); }
    else { const k = STAT_K[p[0]]; o[k] = (o[k] || 0) + (+p.slice(1)); }
  });
  return o;
}
// Tempo-Stufen: v = Grundtempo, d = Ausdauerverbrauch/s (negativ = Erholung), m = Münz-Multiplikator
const COIN_V = .7; // Grundwert einer Münze auf der Strecke (2.3: Shop und Park sollen über Monate reichen)
const FULL_RACES = 10; // so viele Rennen am Tag bringen volle Münzen, danach die Hälfte
const TIERS = [
  { n: 'Schritt', v: 105, d: -12, m: 1 },
  { n: 'Trab', v: 158, d: -6, m: 1.2 },
  { n: 'Galopp', v: 212, d: 2.2, m: 1.4 },
  { n: 'Renngalopp', v: 268, d: 7.5, m: 1.7 },
  { n: 'Turbo', v: 334, d: 14, m: 2 }
];
const GIRLS = {
  leni: { n: 'Leni', hair: '#f2c95f', hair2: '#d9a93a', style: 'braid', eye: '#3d6bb3', top: '#ff6fa8', skin: '#f8d6c0' },
  lucie: { n: 'Lucie', hair: '#6b3b22', hair2: '#4a2614', style: 'pony', eye: '#4a7a3a', top: '#22a596', skin: '#f3cdb3' }
};
const AVATAR = {
  hair: [['#f2c95f', '#d9a93a', 'Blond'], ['#6b3b22', '#4a2614', 'Braun'], ['#2a1a12', '#120a06', 'Dunkel'], ['#c0532b', '#8e3a1c', 'Rot'], ['#e8dcc8', '#c9b89a', 'Hellblond'], ['#ff8fbf', '#e8457a', 'Rosa (Glitzer)']],
  style: [['braid', 'Zopf'], ['pony', 'Pferdeschwanz'], ['open', 'Offen'], ['bun', 'Dutt'], ['twin', 'Zwei Zöpfe'], ['short', 'Bob']],
  eye: [['#3d6bb3', 'Blau'], ['#4a7a3a', 'Grün'], ['#6b4a2b', 'Braun'], ['#7b61ff', 'Lila'], ['#3a8a8a', 'Türkis']],
  skin: [['#f8d6c0'], ['#f3cdb3'], ['#e0ac85'], ['#c08a5f'], ['#8d5a3b']]
};
// Datum & Kalenderwoche (lokal)
function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function weekKey(d) {
  d = d ? new Date(d) : new Date(); const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = (t.getUTCDay() + 6) % 7; t.setUTCDate(t.getUTCDate() - day + 3);
  const y = t.getUTCFullYear(), w1 = new Date(Date.UTC(y, 0, 4));
  const wk = 1 + Math.round(((t - w1) / 864e5 - 3 + ((w1.getUTCDay() + 6) % 7)) / 7);
  return y + '-W' + String(wk).padStart(2, '0');
}
function daysBetween(a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5); }
function seedOf(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
