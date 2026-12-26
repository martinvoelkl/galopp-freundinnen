'use strict';
// ===================== 3.1: Werteskala, große Sets, Schrank, Verkauf, Tagesangebot =====================
// Alle Werte laufen auf 100 zu. Jede Quelle hat ihren festen Anteil, damit nichts davon allein genügt:
// Pferd bis 15, Training 10, Stufe 8, Talente 2,5, Park 5, Bindung 2, Zauber 3, der Rest kommt aus Ausrüstung und großen Sets.
const SCALE = { horse: .7, train: 1, level: .16, park: 1, bond: .2, set: .5, asc: .04 };
const GOAL = 100;
// Werte der normalen Ausrüstung: Zwölf mythische Spitzenteile kommen zusammen auf etwa 30, die großen Sets auf 45 und mehr
const packStat = v => .255 * Math.pow(v, .8);
const RAR_M = [1, 1, 1.15, 1.3, 1.5, 1.7], UP_STEP = .03;

// ---------- Rennen am Tag ----------
// Die ersten Rennen bringen alles, danach die Hälfte, später ein Viertel. Sterne, Sticker und Bestzeiten zählen immer.
const FRESH = [12, 24];
const freshMul = n => !feat('tageslimit') || n <= FRESH[0] ? 1 : n <= FRESH[1] ? .5 : .25;

// ---------- Pferdestufe für Ausrüstung ----------
const LV_PRICE = [[250, 1], [900, 3], [2500, 6], [4500, 10], [9500, 15], [15000, 20], [20000, 25], [1e9, 35]];
const LV_SRC = { raid: 20, season: 15, craft: 12, bond: 1, wurst: 22 };
const START_IDS = new Set(Object.values(START_EQ));
function itemLv(id) {
  const it = ITEMS[id]; if (!it || START_IDS.has(id) || id === 'dC' || it.price === -1) return 1;
  if (it.big) return it.lv;
  if (it.src === 'boss') return 8 + Math.round(BOSS[it.boss].wi * 1.1);
  if (it.src === 'tower') return Math.min(45, 12 + Math.round(it.floor * .2));
  if (it.src) return LV_SRC[it.src] || 10;
  if (it.ev) return 5;
  return LV_PRICE.find(x => it.price <= x[0])[1];
}

// ---------- Preise ----------
// it.price bleibt der alte Grundpreis (danach sind Stufen und Truhen eingeteilt), bezahlt wird priceOf
const SHOP_MUL = 2, SELL = .15;
const priceOf = it => it.price > 0 ? it.price * SHOP_MUL : it.price;
const SELL_UNIQ = [0, 300, 600, 1200, 3000, 6000];
function sellPrice(id, r) { const it = ITEMS[id]; r = r || 1; if (!it) return 0; const v = it.price > 0 ? priceOf(it) * SELL * (1 + (r - 1) * .25) : SELL_UNIQ[r]; return Math.max(20, Math.round(v / 10) * 10); }

// ---------- Schrank ----------
const CLOSET = { base: 6, step: 2, max: 6, cost: [4000, 9000, 20000, 40000, 75000, 130000] }; // 6 Plätze, bis 18 ausbaubar
const WAIT_MAX = 5; // so viele Fundstücke warten, wenn der Schrank voll ist

// ---------- Die vier großen Sets ----------
// Reihenfolge = Reihenfolge in der Vitrine. c = Münzen, lv = Pferdestufe, w = Anteil an den Werten
const BIG_PARTS = [['hand', 4, 8], ['shoe', 5, 10], ['acc', 6, 12], ['stiefel', 7, 14], ['wraps', 8, 16], ['trense', 9, 18], ['hose', 10, 20], ['mane', 10, 22], ['helm', 12, 25], ['pad', 12, 28], ['jacke', 13, 31], ['sattel', 14, 35]];
const BIG_SETS = [
  { id: 'falke', kn: 'Falke', n: 'Falken-Rüstung', coin: 'Falkenmünze', coins: 'Falkenmünzen', k: 'tempo', c1: '#2f66a8', c2: '#f2c14e', c3: '#f7f3ea', st: 'T26 A9 S6', d: 'Schnell wie der Wind',
    names: { hand: 'Falknerhandschuhe', shoe: 'Windeisen', acc: 'Federumhang', stiefel: 'Falkenstiefel', wraps: 'Falken-Gamaschen', trense: 'Falkenzaum', hose: 'Falkenhose', mane: 'Falkenfedern', helm: 'Falkenhelm', pad: 'Himmelsdecke', jacke: 'Falkenwams', sattel: 'Falkensattel' },
    leg: ['blitzstart', 'sturm'], how: 'Drei Sterne auf den fünf Falken-Strecken der Woche', where: 'Städtereise' },
  { id: 'luchs', kn: 'Luchs', n: 'Luchs-Rüstung', coin: 'Luchsmünze', coins: 'Luchsmünzen', k: 'sprung', c1: '#c08a45', c2: '#3a2a22', c3: '#f6e7cc', st: 'S26 T8 G7', d: 'Lautlos und mit gewaltigen Sprüngen',
    names: { hand: 'Pfotenhandschuhe', shoe: 'Sprungeisen', acc: 'Luchspelz', stiefel: 'Schleichstiefel', wraps: 'Luchs-Gamaschen', trense: 'Pinselohr-Zaum', hose: 'Luchshose', mane: 'Luchszöpfe', helm: 'Luchshelm', pad: 'Felsendecke', jacke: 'Luchswams', sattel: 'Luchssattel' },
    leg: ['schutzengel', 'wolkenlauf'], how: 'Etagen im Sternenturm', where: 'Sternenturm' },
  { id: 'baer', kn: 'Bär', n: 'Bären-Rüstung', coin: 'Bärenmünze', coins: 'Bärenmünzen', k: 'ausdauer', k2: 'schutz', c1: '#54372a', c2: '#4fa37c', c3: '#d9b48a', st: 'A20 P18 T3', d: 'Stark, ausdauernd und nicht umzuwerfen',
    names: { hand: 'Tatzenhandschuhe', shoe: 'Bärentritt', acc: 'Bärenfell', stiefel: 'Bärenstiefel', wraps: 'Bären-Gamaschen', trense: 'Bärenzaum', hose: 'Bärenhose', mane: 'Bärenflechten', helm: 'Bärenhelm', pad: 'Walddecke', jacke: 'Bärenwams', sattel: 'Bärensattel' },
    leg: ['herzschlag', 'phoenix'], how: 'Bosspferde und gemeinsame Abenteuer', where: 'Abenteuer' },
  { id: 'fuchs', kn: 'Fuchs', n: 'Fuchs-Rüstung', coin: 'Fuchsmünze', coins: 'Fuchsmünzen', k: 'glueck', c1: '#d9622b', c2: '#fff3e2', c3: '#4a2a22', st: 'G26 T8 S7', d: 'Schlau und immer vom Glück verfolgt',
    names: { hand: 'Fuchspfoten', shoe: 'Glückseisen', acc: 'Fuchsschwanz', stiefel: 'Fuchsstiefel', wraps: 'Fuchs-Gamaschen', trense: 'Fuchszaum', hose: 'Fuchshose', mane: 'Fuchslocken', helm: 'Fuchshelm', pad: 'Herbstdecke', jacke: 'Fuchswams', sattel: 'Fuchssattel' },
    leg: ['goldhuf', 'kristall'], how: 'Wochenziele, Wochenkiste und Ziele mit Freunden', where: 'Ziele' }
];
const BIG = Object.fromEntries(BIG_SETS.map(s => [s.id, s]));
const BIG_TOTAL = BIG_PARTS.reduce((a, p) => a + p[1], 0);
BIG_SETS.forEach(s => {
  const tot = st(s.st); s.items = [];
  BIG_PARTS.forEach(([slot, cost, lv]) => {
    const id = 'B' + s.id.slice(0, 2) + '_' + slot, o = {}; for (const k in tot) o[k] = Math.round(tot[k] * cost / BIG_TOTAL * 10) / 10;
    defItems(slot, [[id, s.names[slot], -5, 0, '', s.c1, s.c2, 'b_' + s.id]], { big: s.id, uniq: 1, src: 'big', r0: 4, cost, lv, c3: s.c3 });
    ITEMS[id].st = o; s.items.push(id);
  });
});
// Bonus nach getragenen Teilen (zählt zusammen): Hauptwert, alle Werte, dazu bei 6 und 12 ein besonderer Effekt
const BIG_BONUS = [{ n: 3, main: 2, all: 1 }, { n: 6, main: 3, all: 1, leg: 0 }, { n: 9, main: 4, all: 1 }, { n: 12, main: 6, all: 1, leg: 1 }];
const MASTER = { max: 3, step: .1, cost: [3, 6, 9] }; // Meisterstufen: +10 % je Stufe
// Münzen: höchstens fünf pro Woche und Set. n = Münzen je Quelle, max = höchstens so oft pro Woche
const COIN_WEEK = 5;
const COIN_SRC = { falke: { star: 1 }, luchs: { floor: 1 }, baer: { boss: 1, bossMax: 3, raid: 2 }, fuchs: { weekly: 2, chest: 1, team: 1, duo: 1 } };

// ---------- Tagesangebot ----------
const DAY_SHOP = { k: 3, p: 3, ahead: 6 }; // je drei Teile, höchstens sechs Stufen über dem Pferd

const DREAM_MUL = 2; // Traumstücke brauchen doppelt so viele Splitter, vorhandene zählen beim Umstieg doppelt
