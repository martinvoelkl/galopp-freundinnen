'use strict';
// ===================== Profi-Strecken: Expeditionen ab der Vulkaninsel, Städtereise und Riesenhaus =====================
// Bis Paris bei Nacht richten sich die Gegnerinnen nach dem eigenen Pferd. Ab hier hat jede Strecke eine feste Stärke. Wer zu
// schwach ist, verliert, verdient Münzen, trainiert, rüstet auf und kommt wieder. Nur Platz 1 zählt und öffnet das nächste Rennen.
// Renn-Stärke: der Wert (0 bis 100), den Tempo und Ausdauer zusammen haben müssten, um eine Strecke genauso schnell zu reiten.
const PROFI = {
  welt: [26, 3.3, 2.2], // Vulkaninsel bis Wolkenreich: Start, dazu je Land, dazu je Rennen im Land
  stadt: [26, 2.5, 1.6], // München bis Schloss Funkelstein
  haus: [0, 24, 31, 39, 48], raum: { kinder: 0, garten: 1, kueche: 2, wohn: 4, bad: 6, wasch: 9 }, // Rennen 1 jedes Raums bleibt leicht
  base: 1, form: .045, pack: [1.03, 1.08], pull: .012, // Zielzeit, Tagesform der Starken, Zeiten der übrigen, Dranbleiben
  skill: .85, ref: 1.08, // so stark zählt die eigene Reitweise mit (0 = gar nicht, 1 = ganz), übliche Reitweise
  know: [10, .0025, .1], // Streckenkenntnis: Ab dem zehnten Versuch werden die Gegnerinnen je Versuch 0,25 % langsamer, höchstens 10 %
  done: 5, // auf schon gewonnenen Strecken treten schwächere an, damit dritte Sterne und Falkenmünzen erreichbar bleiben
  floor: 1.07 // auch auf längst geschafften Strecken reitet niemand mehr als 7 % langsamer als man selbst
};
const PROFI0 = BASE_WORLDS * LPW;
const profiL = L => L >= PROFI0 && L < NALL && !(isHaus(L) && L % LPW === 0), isProfi = L => feat('profi') && profiL(L);
// Streckenzuschlag in Promille (1080 = 8 % langsamer als gerechnet): Kurven, Gräben und enge Sprünge bremsen auf jeder Strecke anders. Nachgemessen mit vielen Testritten
// eines Pferdes, das genau die nötige Stärke hat. So ist jede Strecke für ihre Stärke gleich schwer.
const PROFI_Z = [
  1074, 1088, 1062, 1080, 1083, 1069, 1076, 1084, 1058, 1078, 1171, 1068, 1055, 1126, 1092, 1068, 1054, 1100, 1102, 1100, 1110, 1138, 1116, 1069, 1072, 1098, 1078, 1070, 1070, 1104,
  1076, 1108, 1126, 1091, 1085, 1098, 1098, 1182, 1084, 1164, 1068, 1083, 1114, 1082, 1134, 1082, 1180, 1193, 1236, 1200, 1126, 1244, 1118, 1063, 1133, 1066, 1101, 1094, 1314, 1203,
  1021, 1048, 1066, 1177, 1102, 1052, 1050, 1080, 1082, 1108, 1066, 1056, 1090, 1082, 1098, 1078, 1114, 1065, 1074, 1088, 1052, 1092, 1095, 1116, 1054, 1076, 1080, 1108, 1133, 1199,
  1117, 1100, 1085, 1166, 1092, 1186, 1126, 1072, 1076, 1083, 1071, 1102, 1120, 1068, 1081, 1080, 1216, 1152, 1120, 1118, 1091, 1062, 1124, 1118, 1144, 1126, 1140, 1088, 1090, 1094,
  1228, 1108, 1184, 1256, 1084, 1121, 1186, 1168, 1126, 1132, 1171, 1090, 1152, 1108, 1112, 1153, 1232, 1214, 1134, 1106, 1070, 1152, 1170, 1116, 1154, 1250, 1216, 1140, 1170, 1122,
  0, 1086, 1124, 1152, 1107, 0, 1162, 1100, 1088, 1162, 0, 1110, 1104, 1088, 1095, 0, 1083, 1090, 1122, 1280, 0, 1245, 1116, 1215, 1104, 0, 1074, 1102, 1097, 1094
];
const profiZ = L => (PROFI_Z[L - PROFI0] || 1080) / 1000;
function needX(L) { const i = L % LPW, w = Math.floor(L / LPW); return isHaus(L) ? PROFI.haus[i] + PROFI.raum[WORLDS[w].room] : isCity(L) ? PROFI.stadt[0] + PROFI.stadt[1] * (w - CITY0) + PROFI.stadt[2] * i : PROFI.welt[0] + PROFI.welt[1] * (w - BASE_WORLDS) + PROFI.welt[2] * i; }
const needNow = L => Math.max(4, needX(L) - (S.lv[L] ? PROFI.done : 0));
// Reitweise: das bessere Viertel der letzten zwölf Ritte. Ein paar absichtlich langsame Ritte ändern daran nichts.
function skillAdd(q) { const a = S.sk || (S.sk = []); a.push(Math.round(q * 1000) / 1000); if (a.length > 12) a.shift(); }
function skillQ() { const a = (S.sk || []).slice().sort((x, y) => x - y); return a.length < 4 ? S.pace || 1.03 : a[Math.floor(a.length * .25)]; }
const knowT = L => S.wall && S.wall.n[L] ? Math.min(PROFI.know[2], Math.max(0, S.wall.n[L] - PROFI.know[0] + 1) * PROFI.know[1]) : 0;
// Zeit, die eine Gegnerin dieser Stärke braucht
const profiTime = (x, len, car) => len / paceOf(paceStats(x, x), len, car) + .4;
function profiRivals(npc, I, car, mul) {
  const T = profiTime(needNow(I.L), I.len, car) * profiZ(I.L) * Math.pow(clamp(skillQ(), .9, 1.32) / PROFI.ref, PROFI.skill) * (PROFI.base + knowT(I.L)) * mul, lim = R.par * skillQ() / PROFI.ref * profiZ(I.L) * PROFI.floor, n = I.li === LPW - 1 ? 2 : I.li > 1 && Math.random() < .5 ? 2 : 1;
  npc.forEach((r, i) => { r.strong = i < n; const f = Math.random(); r.form = r.strong ? (f > .75 ? 2 : f > .35 ? 1 : 0) : -1; r.T0 = Math.min(lim * (r.strong ? 1 : 1.03), T * (r.strong ? 1 - PROFI.form * f : PROFI.pack[0] + Math.random() * (PROFI.pack[1] - PROFI.pack[0]))); });
}
// Renn-Stärke des eigenen Pferdes auf dieser Strecke
function strengthOf(P, len, car) { const v = paceOf(P, len, car); let a = 0, b = 140; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (paceOf(paceStats(m, m), len, car) < v) a = m; else b = m; } return (a + b) / 2; }
function profiInfo(L) { const I = levelInfo(L), P = raceParams(S.active, I.w), car = genLevel(L, 1, I).items.filter(i => i.t === 'carrot').length; if (!isProfi(L)) return null; if (blitzId() === 'rueckenwind') P.spd /= 1.1; return { me: strengthOf(P, I.len, car), need: needNow(L) * (1 + .04 * (S.hero.sel || 0)) }; }
// Versuche und kleinster Rückstand auf Strecken, die noch nicht geschafft sind
function profiTry(L, won, gap) { const o = S.wall || (S.wall = { n: {}, g: {} }), first = !S.lv[L], n = first ? o.n[L] = (o.n[L] || 0) + 1 : 0, g0 = o.g[L]; if (won) { delete o.n[L]; delete o.g[L]; } else if (first && gap > 0 && (g0 == null || gap < g0)) o.g[L] = Math.round(gap * 10) / 10; return { n, best: first && !won && g0 != null && gap < g0 - .05, g0, first }; }
const profiPrize = L => Math.round(needX(L) * 1.5) * 100; // Münzen für den ersten Sieg
