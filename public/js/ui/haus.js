'use strict';
// ===================== Das Riesenhaus von innen: ein aufgeschnittenes Haus mit sechs Räumen =====================
let HROOM = -1; // offener Raum (Nummer der Welt) oder -1 für das ganze Haus
const RAUM_IN = { kinder: 'im Kinderzimmer', bad: 'im Bad', wohn: 'im Wohnzimmer', kueche: 'in der Küche', wasch: 'im Waschkeller', garten: 'im Garten' };
const RAUM_WI = Object.fromEntries(HAUS.map((w, k) => [w.room, HAUS0 + k])), raumOf = r => WORLDS[RAUM_WI[r]] || WORLDS[RAUM_WI.wohn];
const RW0 = 170, RH0 = 129, RT = 11, RF = 100; // Maße eines gemalten Raums. Gemalt wird ab y = -RT, bei RF trifft die Wand auf den Boden.
// Kleine Einbauten, die es nur im Haus gibt. (x,y) ist jeweils unten in der Mitte.
const EINBAU = {
  lampe(k, c, x, y, s, i, an) { k.l('#5a4a58', .9, 1.4, [[x, -RT], [x, 13]]); k.p(['#ffcf4a', '#ff8fb4', '#7ad0c0'][i % 3], .95, [[x - 12, 24], [x - 5, 13], [x + 5, 13], [x + 12, 24]]); k.e(x, 24, 12, 2.4, an ? '#fffbe0' : '#8a7a68', 1); if (an) { k.glow(x, 30, 62, .34, '255,236,170'); poly2(c, 'rgba(255,240,180,.13)', [[x - 12, 25], [x + 12, 25], [x + 52, RF], [x - 52, RF]]); } },
  fenster(k, c, x, y, s, i, an) { const w = 32 * s, h = 34 * s, g = c.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, an ? '#7ccaf4' : '#3a4a8a'); g.addColorStop(1, an ? '#e4f6ff' : '#7a86c0'); k.bx(x - w / 2 - 3, y + 3, w + 6, h + 6, '#fff8ec'); c.fillStyle = g; c.fillRect(x - w / 2, y - h, w, h); if (an) { k.e(x - w * .2, y - 2, w * .24, h * .17, '#8ac860', 1); k.e(x + w * .22, y - 1, w * .26, h * .2, '#6ab050', 1); } else { k.e(x + w * .2, y - h * .7, 4, 4, '#fff4c0', 1); } k.r(x - .9, y, 1.8, h, '#fff8ec'); k.r(x - w / 2, y - h * .5, w, 1.8, '#fff8ec'); k.bx(x - w / 2 - 5, y + 6, w + 10, 3.4, '#f0dcc0'); },
  vorhang(k, c, x, y, s, i) { const q = ['#ff9ec0', '#e0885a', '#8ad0b0'][i % 3]; k.l('#a8703e', 1, 2, [[x - 24, y - 40], [x + 24, y - 40]]); for (const d of [-1, 1]) { k.p(q, d > 0 ? 1 : .8, [[x + d * 8, y - 40], [x + d * 23, y - 40], [x + d * 23, y + 6], [x + d * 17, y + 6]]); k.l(shade2(q, -.2), .8, 1, [[x + d * 16, y - 40], [x + d * 20, y + 5]]); } },
  bild(k, c, x, y, s, i) { const w = 22 * s, h = 17 * s; k.bx(x - w / 2 - 2, y + 2, w + 4, h + 4, '#c88a4a'); k.r(x - w / 2, y, w, h, ['#a8dcf4', '#ffe0a8', '#ffd0e0'][i % 3], 1); if (i % 3 === 2) herz3(k, x, y - h * .6, 4 * s, '#e8457a'); else { k.e(x, y - 1, w * .42, h * .28, '#7ac05a', 1); k.e(x + w * .24, y - h * .72, 2.4 * s, 2.4 * s, '#ffcf3a', 1); if (i % 3 === 1) { k.e(x - 2 * s, y - h * .4, 4.6 * s, 2.6 * s, '#8a5630', 1); k.l('#8a5630', 1, 2 * s, [[x + 1.6 * s, y - h * .42], [x + 5 * s, y - h * .68]]); for (const d of [-4.6, .6]) k.l('#8a5630', 1, 1.2 * s, [[x + d * s, y - h * .36], [x + d * s, y - h * .1]]); } } },
  brett(k, c, x, y, s) { k.bx(x - 24 * s, y + 3, 48 * s, 3, '#c88a50'); for (const d of [-1, 1]) k.p('#8a5630', .9, [[x + d * 17 * s - 1, y + 3], [x + d * 17 * s + 1, y + 3], [x + d * 17 * s, y + 9]]); },
  girlande(k, c) { k.l('#fff6ee', 1, 1, [[2, 12], [30, 20], [60, 23], [85, 21]]); for (let a = 0; a < 8; a++) { const x = 6 + a * 10.4, y = 13 + Math.sin(a / 8 * 1.9) * 10; k.p(BUNT[a % 6], 1, [[x, y], [x + 8, y + 1], [x + 4, y + 10]]); } },
  becken(k, c, x, y) { k.bx(x - 15, y, 30, 30, '#c8a070'); k.l('#8a5e36', .8, 1, [[x, y], [x, y - 30]]); for (const d of [-3, 3]) k.ball(x + d, y - 17, 1.4, '#ffd98a'); k.e(x, y - 31, 20, 4.4, '#ffffff', .85); k.e(x, y - 32, 16, 2.8, '#cfe6f0', 1); k.l('#aab6c6', 1, 2.4, [[x + 9, y - 32], [x + 9, y - 42], [x + 2, y - 42], [x + 2, y - 38]]); },
  wandspiegel(k, c, x, y) { k.e(x, y - 15, 13, 17, '#ffcf7a', 1); k.e(x, y - 15, 10.4, 14.4, '#b8e4f4', 1); poly2(c, 'rgba(255,255,255,.7)', [[x - 7, y - 10], [x + 3, y - 27], [x + 6, y - 26], [x - 4, y - 7]]); for (let a = 0; a < 7; a++) k.ball(x - 12 + a * 4, y - 36, 1.7, '#fff2b8'); },
  zeile(k, c, x, y) { k.bx(x - 50, y, 100, 31, '#f4ede0'); for (let a = 0; a < 4; a++) { k.r(x - 48 + a * 25, y - 3, 22, 25, a % 2 ? '#8ad0c0' : '#a4dccc', .95); k.ball(x - 37 + a * 25, y - 24, 1.5, '#ffd98a'); } k.bx(x - 53, y - 31, 106, 4.6, '#c88a50'); k.r(x - 40, y - 34.4, 26, 2, '#8a96a8', .8); c.save(); c.translate(x - 30, y - 35); c.scale(.2, .2); k.l('#aab6c6', 1, 16, [[-26, 0], [-26, -84], [12, -84], [12, -60]]); c.restore(); },
  schrank(k, c, x, y) { for (let a = 0; a < 2; a++) { k.bx(x - 27 + a * 27, y, 26, 26, '#8ad0c0'); k.r(x - 24.5 + a * 27, y - 3, 21, 20, '#b4e4d8', 1); k.ball(x - (a ? -5 : 5), y - 7, 1.4, '#ffd98a'); } },
  kuchen(k, c, x, y) { k.e(x, y, 13, 2.6, '#ffffff', .95); k.bx(x - 10, y - 1, 20, 8, '#c8834a'); k.bx(x - 10, y - 9, 20, 3, '#fff6ee'); k.bx(x - 10, y - 12, 20, 6, '#ff9ec0'); for (let a = 0; a < 3; a++) { k.l('#3aa0e8', 1, 1.4, [[x - 6 + a * 6, y - 18], [x - 6 + a * 6, y - 23]]); k.e(x - 6 + a * 6, y - 25, 1.3, 2, '#ffcf3a', 1.1); } },
  teppich(k, c, x, y, s, i) { const q = ['#7b61d8', '#3f9ca6', '#ff9ec0'][i % 3]; k.e(x, y, 46 * s, 6.4 * s, q, .9); k.e(x, y, 37 * s, 4.7 * s, shade2(q, .4), 1); k.e(x, y, 26 * s, 3 * s, q, 1); },
  sonne(k, c, x, y) { k.glow(x, y, 46, .8, '255,240,170'); k.e(x, y, 9, 9, '#fff0a0', 1.1); },
  wolke(k, c, x, y, s) { for (const [a, b, r] of [[-9, 0, 6], [0, -3, 8], [9, 0, 6.4]]) k.e(x + a * s, y + b * s, r * s, r * .72 * s, '#ffffff', 1, .92); },
  beet(k, c, x, y, s, i) { for (let a = 0; a < 9; a++) { const u = x - 26 + a * 6.4, h = 7 + hash(a + i) * 8, q = BUNT[(a + i) % 6]; k.l('#3f8f38', .9, 1.2, [[u, y], [u, y - h]]); for (let b = 0; b < 5; b++) k.e(u + Math.cos(b * 1.257) * 2.2, y - h + Math.sin(b * 1.257) * 2.2, 1.7, 1.7, q, 1); k.e(u, y - h, 1.5, 1.5, '#ffe68a', 1); } },
  zaun(k, c) { for (let a = 0; a < 12; a++) { k.p('#ffffff', .95, [[4 + a * 14.5, 98], [4 + a * 14.5, 78], [8 + a * 14.5, 73], [12 + a * 14.5, 78], [12 + a * 14.5, 98]]); } for (const y of [82, 92]) k.r(0, y + 2.4, 170, 2.4, '#e8eef4', .95); }
};
// Wand, Boden und Möbel. m: [ab wie vielen offenen Rennen, Möbel, x, y, Größe, Spielart]. Mit jedem neuen Rennen kommt etwas dazu.
const RAUMBILD = {
  kinder: { wall: ['#ffe4ef', '#ffcade'], pat: 'herz', floor: ['#e4b080', '#c88a58'], m: [[0, 'fenster', 126, 58, 1, 0], [0, 'vorhang', 126, 58, 1, 0], [5, 'girlande'], [0, 'teppich', 104, 110, 1, 0], [0, 'bett3', 46, 106, .52, 0], [4, 'brett', 74, 46, .72, 0], [4, 'stiftbecher', 66, 46, .17, 1], [4, 'buch', 0, 0], [2, 'teddy', 108, 109, .35, 0], [3, 'klotzturm', 152, 108, .36, 0], [5, 'kissenberg', 86, 113, .27, 0], [1, 'lampe', 96, 0, 1, 0]] },
  bad: { wall: ['#d8f2f6', '#bfe6ee'], pat: 'kachel', floor: ['#f4f0e8', '#8ac0d0'], m: [[0, 'fenster', 34, 52, .9, 0], [2, 'wandspiegel', 118, 60], [0, 'becken', 118, 105], [4, 'zahnput3', 109, 73, .14, 0], [0, 'wanne3', 48, 108, .5, 0], [3, 'handtuch3', 152, 107, .36, 0], [5, 'ente3', 90, 113, .24, 0], [5, 'pflanze3', 153, 67, .2, 1], [3, 'brettk', 0, 0], [1, 'lampe', 80, 0, 1, 2]] },
  wohn: { wall: ['#ffecc8', '#fbd8a0'], pat: 'streif', floor: ['#c88a58', '#a86a3c'], m: [[3, 'regal3', 20, 103, .5, 0], [4, 'bild', 66, 46, 1, 1], [4, 'bild', 92, 42, .8, 2], [0, 'fenster', 134, 56, .92, 0], [0, 'vorhang', 134, 56, 1, 1], [0, 'teppich', 84, 111, 1.1, 1], [2, 'tv3', 139, 107, .4, 0], [0, 'sofa3', 62, 107, .52, 0], [5, 'pflanze3', 110, 110, .36, 1], [1, 'lampe', 100, 0, 1, 1]] },
  kueche: { wall: ['#e8f6e4', '#cdeccc'], pat: 'kachel', floor: ['#f4e6d0', '#e0a878'], m: [[0, 'schrank', 34, 50], [0, 'fenster', 86, 54, .94, 0], [0, 'zeile', 58, 106], [2, 'tellerturm', 52, 70, .23, 0], [4, 'tasse3', 74, 70, .2, 3], [5, 'kuchen', 94, 70], [3, 'spueler3', 142, 107, .42, 0], [1, 'lampe', 122, 0, 1, 0]] },
  wasch: { wall: ['#c4cbec', '#aab4e0'], pat: 'stein', floor: ['#a8acc0', '#8a90a8'], m: [[0, 'fenster', 40, 40, .7, 0], [5, 'kessel3', 134, 105, .44, 0], [3, 'leine3', 96, 104, .56, 0], [0, 'waschm3', 34, 108, .5, 0], [4, 'flasche3', 22, 52, .17, 0], [4, 'flasche3', 34, 52, .14, 1], [2, 'korb3', 90, 111, .4, 0], [1, 'lampe', 72, 0, 1, 1]] },
  garten: { sky: 1, m: [[1, 'sonne', 146, 26], [0, 'wolke', 60, 30, 1], [0, 'wolke', 112, 42, .7], [0, 'zaun'], [0, 'tree:lime', 22, 104, .5, 0], [1, 'beet', 66, 101, 1, 1], [3, 'kratzbaum', 142, 107, .46, 0], [2, 'karton3', 66, 111, .4, 0], [5, 'katzeR', 108, 111, .42, 0], [4, 'napf3', 40, 114, .34, 0], [4, 'knaeuel3', 88, 115, .24, 0], [5, 'beet', 154, 116, .8, 4]] }
};
function paintRaum(c, room, n) {
  const B = RAUMBILD[room], k = K2(c, NT2, 0), an = n > 0; c.save(); c.translate(0, RT); c.beginPath(); c.rect(0, -RT, RW0, RH0); c.clip();
  if (B.sky) { const g = c.createLinearGradient(0, 0, 0, RF); g.addColorStop(0, an ? '#6cc0f2' : '#4a5a9a'); g.addColorStop(1, an ? '#e4f6ff' : '#9aa4d4'); c.fillStyle = g; c.fillRect(0, -RT, RW0, RF + RT); k.e(40, 100, 70, 26, '#a4d888', 1); k.e(134, 102, 66, 24, '#8ccc70', 1); const f = c.createLinearGradient(0, 88, 0, RH0 - RT); f.addColorStop(0, '#8cc95c'); f.addColorStop(1, '#5fa840'); c.fillStyle = f; c.fillRect(0, 94, RW0, 30); for (let a = 0; a < 40; a++) k.l(a % 2 ? '#a8e070' : '#4a9238', 1, .9, [[hash(a) * 170, 99 + hash(a * 3) * 18], [hash(a) * 170 + 1.4, 95 + hash(a * 3) * 18]]); }
  else {
    const g = c.createLinearGradient(0, 0, RW0, RF); g.addColorStop(0, B.wall[1]); g.addColorStop(1, B.wall[0]); c.fillStyle = g; c.fillRect(0, -RT, RW0, RF + RT); const d = shade2(B.wall[1], -.1);
    if (B.pat === 'herz') for (let y = -1; y < 6; y++) for (let x = 0; x < 10; x++) { c.globalAlpha = .5; herz3(k, 8 + x * 18 + Math.abs(y % 2) * 9, 10 + y * 16, 1.7, d); c.globalAlpha = 1; }
    if (B.pat === 'streif') { c.fillStyle = css3(rgb3(d), .38); for (let x = 0; x < 9; x++) c.fillRect(x * 20 + 4, -RT, 9, RF + RT); }
    if (B.pat === 'kachel') { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1; for (let x = 0; x <= 14; x++) seg(c, x * 12.4, 34, x * 12.4, RF); for (let y = 0; y < 6; y++) seg(c, 0, 34 + y * 12.4, RW0, 34 + y * 12.4); c.fillStyle = css3(rgb3(shade2(B.wall[1], -.16)), .8); c.fillRect(0, 32, RW0, 2.6); }
    if (B.pat === 'stein') { c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1; for (let y = -1; y < 11; y++) { seg(c, 0, y * 9.4, RW0, y * 9.4); for (let x = 0; x < 9; x++) seg(c, x * 21 + Math.abs(y % 2) * 10, y * 9.4, x * 21 + Math.abs(y % 2) * 10, y * 9.4 + 9.4); } }
    const f = c.createLinearGradient(0, RF, 0, RH0 - RT); f.addColorStop(0, shade2(B.floor[0], -.12)); f.addColorStop(1, B.floor[0]); c.fillStyle = f; c.fillRect(0, RF, RW0, 20);
    if (B.pat === 'kachel') for (let r = 0; r < 3; r++) for (let x = 0; x < 13; x++) { if ((x + r) % 2) continue; const y = RF + r * 6.4, q = v => 85 + (v - 6.5) * (13.6 + (y - RF) * .22), p = v => 85 + (v - 6.5) * (13.6 + (y + 6.4 - RF) * .22); poly2(c, css3(rgb3(B.floor[1]), .8), [[q(x), y], [q(x + 1), y], [p(x + 1), y + 6.4], [p(x), y + 6.4]]); }
    else { c.strokeStyle = css3(rgb3(B.floor[1]), .8); c.lineWidth = .9; for (let x = -8; x < 9; x++) seg(c, 85 + x * 14, RF, 85 + x * 19, RH0 - RT); }
    c.fillStyle = '#fff8ee'; c.fillRect(0, RF - 4, RW0, 4); c.fillStyle = 'rgba(80,40,40,.16)'; c.fillRect(0, RF, RW0, 1.6);
  }
  for (const [at, id, x, y, s, i] of B.m) {
    if (n < at) continue; if (id === 'buch') { for (let a = 0; a < 5; a++) k.bx(74 + a * 3.6, 46, 3.2, 9 + hash(a) * 4, BUNT[(a + 2) % 6]); continue; } if (id === 'brettk') { EINBAU.brett(k, c, 153, 67, .5); continue; }
    if (EINBAU[id]) { EINBAU[id](k, c, x, y, s, i || 0, an); continue; } c.save(); c.translate(x, y); c.scale(s, s); prop2(c, NT2, 0, id, i || 0); c.restore();
  }
  if (!an) { c.fillStyle = 'rgba(38,30,82,.56)'; c.fillRect(0, -RT, RW0, RH0); } // Noch niemand zu Hause: Mondlicht statt Lampe
  c.restore();
}
// Lage der Räume: zwei Spalten, drei Stockwerke. Unten rechts liegt der Garten vor dem Haus.
function hausBox(W) { const X = 9, gap = 7, w = (W - X * 2 - gap) / 2, h = w * RH0 / RW0, roof = Math.min(90, W * .205), y0 = roof + 5; return { X, gap, w, h, roof, y0, H: Math.round(y0 + 3 * h + 2 * gap + 16), at: k => [X + (k % 2) * (w + gap), y0 + Math.floor(k / 2) * (h + gap)] }; }
function paintHaus(W, st, K) {
  const B = hausBox(W), v = mkCv(W * K, B.H * K), c = v.getContext('2d'), k = K2(c, NT2, 0), hell = st.some(n => n > 0), voll = st.every(n => n >= LPW), { X, gap, w, h, roof, y0 } = B, y2 = y0 + 2 * (h + gap), xr = W - X; c.scale(K, K);
  let g = c.createLinearGradient(0, 0, 0, B.H); g.addColorStop(0, '#8fd0f6'); g.addColorStop(.34, '#dff3fd'); g.addColorStop(.7, '#fff2dc'); c.fillStyle = g; c.fillRect(0, 0, W, B.H); for (const [x, y, s] of [[W * .1, 26, 1.1], [W * .9, 40, .9]]) EINBAU.wolke(k, c, x, y, s);
  // Hang: links liegt der Keller in der Erde, rechts geht es ebenerdig in den Garten
  g = c.createLinearGradient(0, y2 - 10, 0, B.H); g.addColorStop(0, '#86c65a'); g.addColorStop(.12, '#a8764a'); g.addColorStop(1, '#7a5034'); c.fillStyle = g; c.fillRect(0, y2 - gap, X + 3, B.H); c.fillStyle = '#6cb348'; c.fillRect(0, y2 + h - h * .18, W, B.H); c.fillStyle = '#8a5a3a'; c.fillRect(0, y2 + h + 6, X + w + gap, 40); c.fillStyle = '#5fa840'; c.fillRect(X + w + gap, y2 + h - 2, W, 40);
  // Mauern und Decken
  const wand = (x, y, a, b) => { const q = c.createLinearGradient(x, 0, x + a, 0); q.addColorStop(0, '#d8b890'); q.addColorStop(1, '#f8e6c8'); c.fillStyle = q; c.fillRect(x, y, a, b); }; wand(X - 6, y0 - 5, W - 2 * X + 12, 2 * h + gap * 2 + 5); wand(X - 6, y2 - gap, w + 6 + gap, h + gap + 7);
  // Dach mit Ziegeln
  const pk = [W / 2, 6], dl = [-2, y0 - 1], dr = [W + 2, y0 - 1]; k.bx(W * .72, y0 - roof * .3, 22, roof * .56, '#c8705a'); k.bx(W * .72 - 3, y0 - roof * .82, 28, 6, '#e8a08a'); if (hell) for (const [a, r] of [[0, 5], [1, 7], [2, 9]]) k.e(W * .72 + 14 + a * 9, y0 - roof * .98 - a * 5, r, r * .74, '#ffffff', 1, .8 - a * .2);
  c.save(); c.beginPath(); c.moveTo(...pk); c.lineTo(...dr); c.lineTo(...dl); c.closePath(); c.clip(); g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#a83c44'); g.addColorStop(.5, '#d85a50'); g.addColorStop(1, '#f07a62'); c.fillStyle = g; c.fillRect(0, 0, W, y0); for (let r = 0; r < 14; r++) for (let x = -1; x < W / 12; x++) { const a = x * 13 + (r % 2) * 6.5, y = 4 + r * 7.6; c.strokeStyle = 'rgba(110,20,40,.34)'; c.lineWidth = 1.2; c.beginPath(); c.arc(a, y, 6.5, 0, Math.PI); c.stroke(); c.strokeStyle = 'rgba(255,220,200,.3)'; c.beginPath(); c.arc(a, y - 1.4, 6.3, .3, 1.4); c.stroke(); } c.restore();
  k.l('#fff0dc', 1, 5, [dl, pk, dr]); k.l('#d8b890', .9, 1.6, [[dl[0], dl[1] + 2], [pk[0], pk[1] + 3]]);
  // Dachfenster mit Stern: leuchtet, wenn alle dreißig Rennen offen sind
  const yf = y0 - roof * .36, rf = roof * .2; c.fillStyle = '#fff4e0'; circ(c, W / 2, yf, rf + 4); c.fillStyle = voll ? '#ffe68a' : hell ? '#ffd98a' : '#4a5490'; circ(c, W / 2, yf, rf); if (voll) k.glow(W / 2, yf, rf * 3.4, .6, '255,240,170'); c.fillStyle = voll ? '#ff9a2a' : '#fff4e0'; starPath(c, W / 2, yf, rf * .62);
  st.forEach((n, i) => { const [x, y] = B.at(i); c.save(); c.translate(x, y); c.scale(w / RW0, w / RW0); paintRaum(c, HAUS[i].room, n); c.restore(); });
  // Terrasse: Efeu unter der Decke und ein Pfosten am Rand, dazu die Kellertür
  { const [x, y] = B.at(5); for (let a = 0; a < 26; a++) { const u = x + hash(a) * w, q = 2 + hash(a * 3) * 9; k.e(u, y + q * .5, 3.2, 2.6, a % 3 ? '#4f9a44' : '#7cc060', 1); } k.bx(xr - 4, y + h - 8, 5, h - 8, '#e8d0a8'); const dy = y + h * (RF + RT) / RH0 + 3; k.bx(x - 3, dy, 5, h * .52, '#8a5630'); k.ball(x + 1, dy - h * .24, 1.6, '#ffd98a'); }
  c.strokeStyle = 'rgba(90,50,60,.22)'; c.lineWidth = 1.4; st.forEach((n, i) => { if (i === 5) return; const [x, y] = B.at(i); c.strokeRect(x, y, w, h); });
  return v;
}
const hausSt = () => HAUS.map((w, k) => hausN(HAUS0 + k)), HPIC = { key: '', cv: null, img: '' };
function hausPic(W, st) { const K = Math.min(2.5, window.devicePixelRatio || 1), key = [W, K, st.join('')].join('|'); if (HPIC.key !== key) { HPIC.cv = paintHaus(W, st, K); HPIC.key = key; } return HPIC.cv; }
// Alles hell und eingerichtet, für das Neuigkeiten-Fenster
const hausImg = () => HPIC.img || (HPIC.img = paintHaus(340, HAUS.map(() => LPW), 2).toDataURL('image/jpeg', .86));
function raumCv(id, wi, n) { const v = $(id); if (!v) return; const K = Math.min(2.5, window.devicePixelRatio || 1), W = v.clientWidth, s = W / RW0, H = v.clientHeight; v.width = W * K; v.height = H * K; const c = v.getContext('2d'); c.scale(K * s, K * s); c.translate(0, H / s - RH0); paintRaum(c, WORLDS[wi].room, n); }

// ---------- Anzeige ----------
const raumPips = wi => `<span class="hpip" aria-hidden="true">${[0, 1, 2, 3, 4].map(i => { const L = wi * LPW + i, n = S.lv[L] || 0; return `<i class="${n === 3 ? 'gold' : n ? 'done' : i < hausN(wi) ? 'on' : ''}"></i>`; }).join('')}</span>`;
const raumNext = wi => { const n = hausN(wi); return n < LPW ? HAUS_AT[n] - roomStars(wi) : 0; }; // so viele Sterne fehlen bis zum nächsten Rennen
const liste = a => a.length < 2 ? a[0] || '' : a.slice(0, -1).join(', ') + ' und ' + a[a.length - 1];
const sterne = n => n === 1 ? 'ein Stern' : n + ' Sterne';
const raumTasks = r => WK.d && WK.d.help ? WK.d.help.tasks.filter(t => t.room === r) : [];
const raumNeu = wi => hausN(wi) > ((S.seen.hr || {})[wi] || 0);
function hausView() {
  const W = mapW(), B = hausBox(W), me = hausNext(horseState()), mw = me >= 0 ? Math.floor(me / LPW) : -1; let h = `<div class="hhaus" style="width:${W}px;height:${B.H}px"><canvas id="cv-haus"></canvas>`;
  HAUS.forEach((w, k) => { const wi = HAUS0 + k, [x, y] = B.at(k), n = hausN(wi), left = raumNext(wi), t = raumTasks(w.room).filter(q => !q.done && !q.wait).length;
    h += `<button class="hroom ${n ? '' : 'zu'}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${B.w.toFixed(1)}px;height:${B.h.toFixed(1)}px" data-a="room" data-v="${wi}" aria-label="${esc(w.land)}: ${n} von 5 Rennen offen${left ? `, noch ${sterne(left)} bis zum nächsten` : ''}"><span class="hn"><b>${esc(w.land)}</b>${raumPips(wi)}</span>${raumNeu(wi) ? '<em>Neu!</em>' : ''}${left ? `<small>${n ? '' : ico('lock')}noch ${left} ${ico('star', '#ffd23f')}</small>` : `<small class="ok" aria-hidden="true">${ico('star', '#ffd23f')}</small>`}</button>`; if (wi === mw) h += `<canvas id="cv-hme" width="240" height="220" style="left:${(x + B.w * .5).toFixed(1)}px;top:${(y + B.h).toFixed(1)}px"></canvas>`; });
  return h + '</div>';
}
function hausCard() {
  const d = WK.d && WK.d.help, st = hausSt(), n = st.reduce((a, b) => a + b, 0), who = wAdults(), wait = d ? d.open.length : 0;
  return `<div class="card hausc"><b class="f">${n ? `${n} von ${HAUS.length * LPW} Rennen sind offen` : 'Hier ist noch alles dunkel'}</b><p style="margin:4px 0 10px">${n === HAUS.length * LPW ? `Das ganze Haus leuchtet! Weiter helfen lohnt sich: Für je ${HELP_BOX} Helfersterne gibt es eine Kiste.` : `Hilf zu Hause mit, zum Beispiel in der Küche. ${who ? `Sobald ${esc(who)} es bestätigt, öffnen sich die Rennen in diesem Raum.` : 'Sobald deine Eltern es bestätigen, öffnen sich die Rennen in diesem Raum.'}`}${wait ? ` <b>${wait === 1 ? 'Eine Sache wartet' : `${wait} Sachen warten`} gerade auf die Bestätigung.</b>` : ''}</p><button class="btn wide mint" data-a="gohelp">Alle Helferaufgaben</button></div>`;
}
function raumBar(wi) { const s = roomStars(wi), mx = HAUS_AT[LPW - 1]; return `<div class="doors"><div class="bar"><i style="width:${Math.min(100, s / mx * 100)}%;background:#ffc53d"></i></div>${HAUS_AT.map((v, i) => `<span class="${s >= v ? 'on' : ''}" style="left:${v / mx * 100}%">${s >= v ? `<b>${i + 1}</b>` : ico('lock')}<small>${v}</small></span>`).join('')}</div>`; }
const taskRow = (t, who) => `<div class="mis whl"><span class="ic">${ico(t.done ? 'star' : 'helfer', '#ffd23f')}</span><div class="grow"><b>${esc(t.title)}</b><br><span class="muted small">${'★'.repeat(t.stars)} · ${{ tag: 'einmal am Tag', woche: 'einmal pro Woche', immer: 'so oft du magst' }[t.every]}</span></div>${t.wait ? `<button class="btn sm ghost" data-a="helpback" data-v="${t.id}">Wartet auf ${esc(who)}</button>` : t.done ? '<b class="muted">Geschafft!</b>' : `<button class="btn sm mint" data-a="helpdone" data-v="${t.id}">Erledigt!</button>`}</div>`;
function raumView(wi) {
  const w = WORLDS[wi], n = hausN(wi), left = raumNext(wi), d = WK.d && WK.d.help, T = raumTasks(w.room), who = wAdults(), nx = roomNext(horseState(), wi), R = RAUM_IN[w.room]; if (n && raumNeu(wi)) { (S.seen.hr = S.seen.hr || {})[wi] = n; save(); }
  let h = `<button class="btn ghost sm hback" data-a="hausback">Zurück ins Haus</button><div class="hbig"><canvas id="cv-raum"></canvas><span class="hn"><b>${esc(w.land)}</b>${raumPips(wi)}</span></div><div class="card hstar"><b class="f">${roomStars(wi)} ${roomStars(wi) === 1 ? 'Helferstern' : 'Helfersterne'} ${R}</b>${raumBar(wi)}<p style="margin:0">${left ? `Noch ${sterne(left)}, dann ist Rennen ${n + 1} frei.` : 'Alle fünf Rennen sind offen. Stark!'}</p></div>`;
  h += `<h3 class="sub">Hier kannst du helfen</h3>${T.length ? T.map(t => taskRow(t, who)).join('') : `<div class="card"><p style="margin:0">${!d ? 'Die Aufgaben brauchen eine Verbindung zum Server.' : !d.adults.length ? 'Dafür braucht ein Erwachsener einen Eltern-Link. Den gibt es bei der Spielleitung.' : `Für diesen Raum gibt es gerade keine Aufgabe. Hast du eine Idee? Sag ${esc(who)} Bescheid!`}</p></div>`}`;
  h += `<h3 class="sub">${esc(w.n)}</h3>`; if (nx >= 0) h += tripStrip() + `<div class="gorow"><button class="btn go" data-a="lvl" data-v="${nx}">${ico('play')}<span><small>${S.lv[nx] ? 'Noch einmal reiten' : 'Nächstes Rennen'}</small>${esc(w.lv[nx % LPW])}</span></button></div>`;
  return h + mapHTML();
}
function hausAfter() {
  const v = $('cv-haus'); if (v) { const W = mapW(), p = hausPic(W, hausSt()); v.width = p.width; v.height = p.height; v.getContext('2d').drawImage(p, 0, 0); }
  const m = $('cv-hme'); if (m) { const c = m.getContext('2d'); c.scale(2, 2); c.fillStyle = 'rgba(40,24,20,.3)'; ell(c, 58, 103, 34, 5); drawHorse(c, { x: 58, y: 103, s: .66, mode: 'stand', hq: 1, noShadow: 1, gait: 0, h: horseDef(), eq: gearEq(), saddled: true, rider: { girl: meLook(), eq: clothEq(), face: 'happy' }, t: 1 }); }
  if ($('cv-raum')) raumCv('cv-raum', HROOM, hausN(HROOM));
}
// Neue Rennen sind frei: L ist die Liste ihrer Nummern
function doorModal(L, first) {
  const W = [...new Set(L.map(x => Math.floor(x / LPW)))], wi = W[0], w = WORLDS[wi], a = L.filter(x => Math.floor(x / LPW) === wi); SFX.fanfare && SFX.fanfare();
  modal(`<div class="center"><div class="doorpic raum"><canvas id="cv-door"></canvas></div><h2>${first.includes(wi) ? `Licht an ${RAUM_IN[w.room]}!` : `Neues ${RAUM_IN[w.room]}!`}</h2><p>${liste(a.map(x => `Rennen ${x % LPW + 1} „${esc(w.lv[x % LPW])}“`))} ${a.length > 1 ? 'sind' : 'ist'} frei.${W.length > 1 ? ` Auch ${liste(W.slice(1).map(x => RAUM_IN[WORLDS[x].room]))} gibt es Neues.` : ''} Das hast du dir mit deiner Hilfe verdient.</p></div><div class="acts two"><button class="btn" data-m="go">Hinein!</button><button class="btn ghost" data-m="ok">Später</button></div>`, { open: () => raumCv('cv-door', wi, hausN(wi)), on: k => { if (k === 'go') ACT.room(wi); } });
}
const hausGo = wi => { S.seen.map = 'h'; S.seen.haus = 1; HROOM = wi; mapLast = -1; VIEWS.race.jump = false; save(); setTab('race'); $('main').scrollTop = 0; refreshWerk().then(werkShow); };
Object.assign(ACT_EXTRA, { room: v => { SFX.pop(); hausGo(+v); }, hausback: () => { SFX.pop(); hausGo(-1); }, gohaus: () => hausGo(-1) });
