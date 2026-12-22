'use strict';
// ===================== 2.3: Traumstück und Freundschaftsstücke =====================
// Traumsplitter: damit erspielt man sich gezielt ein legendäres Lieblingsteil.
const DREAM_SRC = { missions: 1, boss: 1, week: 2, duo: 1, raid: 2, friend: 1 };
const DREAM_HOW = [
  ['goals', 'Alle drei Tagesmissionen', '+1 am Tag'],
  ['raid', 'Erstes besiegtes Bosspferd am Tag', '+1 am Tag'],
  ['gift', 'Splitter von deiner Freundin', '+1 am Tag'],
  ['horseshoe', '20 Hufeisen in der Wochenkiste', '+2 in der Woche'],
  ['heart', 'Doppel-Ziel mit deiner Freundin', '+1 in der Woche'],
  ['castle', 'Gemeinsames Abenteuer geschafft', '+2 in der Woche']
];
const LEG_DAYS = 10; // so viele Tage, bis legendäre Funde wieder voll wahrscheinlich sind
const TOP_PRICE = 30000; // ab hier ist ein Shop-Teil ein Spitzenstück: nicht in Truhen, nur kaufen, geschenkt bekommen oder als Traumstück
const DREAM_NEED = { klein: 15, gross: 22, einzel: 28 }, SHARD_PRICE = 300;

// Freundschaftsstücke: kann man nicht selbst kaufen, nur geschenkt bekommen. Jeden Monat zwei andere, jedes Jahr wieder.
// [Platz, id, Name, Werte, Farbe 1, Farbe 2, Muster, legendärer Effekt] – erstes Teil episch, zweites legendär
const BOND_PRICE = [2500, 9000];
const BOND_ITEMS = [
  [['wraps', 'qJan1', 'Zuckerwatte-Gamaschen', 'P4 S3', '#ffc4ea', '#bfe6ff', 'glitter'], ['mane', 'qJan2', 'Eiskristall-Mähne', 'G5 A3', '#e6f6ff', '#9ad0ff', 'frost', 'quelle']],
  [['trense', 'qFeb1', 'Herzklopfen-Trense', 'T4 G3', '#ff5fa2', '#ffffff', 'hearts'], ['helm', 'qFeb2', 'Herzköniginnen-Krone', 'P6 G3', '#ff8fbf', '#ffd23f', 'crown', 'herzschlag']],
  [['stiefel', 'qMar1', 'Regenpfützen-Stiefel', 'S4 G3', '#ffd23f', '#3d8bd9', 'glitter'], ['acc', 'qMar2', 'Schmetterlingsflügel für zwei', 'S5 G3', '#9fe6d2', '#ff9ec7', 'wings', 'wolkenlauf']],
  [['hose', 'qApr1', 'Häschen-Leggings', 'T4 S3', '#fff0f6', '#ff9ec7', 'dots'], ['pad', 'qApr2', 'Blumenwiesen-Schabracke', 'G6 A3', '#a8e08a', '#ff6b9a', 'tulips', 'regenbogen']],
  [['hand', 'qMai1', 'Gänseblümchen-Handschuhe', 'G4 A3', '#ffffff', '#ffd23f', 'glitter'], ['mane', 'qMai2', 'Kirschblüten-Mähne', 'G6 S3', '#ffc7da', '#ff8fbf', 'blossom', 'zeitfee']],
  [['helm', 'qJun1', 'Erdbeer-Helm', 'P4 G3', '#ff5a5f', '#ffffff', 'stars'], ['shoe', 'qJun2', 'Sonnwend-Hufeisen', 'T6 G3', '#ffd23f', '#ff9f43', 'sun', 'blitzstart']],
  [['hose', 'qJul1', 'Meerjungfrauen-Leggings', 'T4 A3', '#2bb5c9', '#c58cff', 'glitter'], ['pad', 'qJul2', 'Lagunen-Schabracke', 'G6 S3', '#1f8fd0', '#bfefff', 'wave', 'magnetherz']],
  [['trense', 'qAug1', 'Wassermelonen-Trense', 'T4 S3', '#3cc46b', '#ff5a5f', 'glitter'], ['sattel', 'qAug2', 'Himmelsflügel-Sattel', 'A6 S4', '#f4f6ff', '#bfe0ff', 'wings', 'wolkenlauf']],
  [['stiefel', 'qSep1', 'Kastanien-Stiefel', 'S4 A3', '#8a4a22', '#ffcf7a', 'glitter'], ['jacke', 'qSep2', 'Goldlaub-Jacke', 'A7 G3', '#d8761c', '#ffe08a', 'glitter', 'goldhuf']],
  [['wraps', 'qOkt1', 'Geisterchen-Gamaschen', 'P4 G3', '#f4f0ff', '#7b61ff', 'glitter'], ['acc', 'qOkt2', 'Mondschein-Umhang', 'S5 G4', '#2a2450', '#ffe066', 'starcape', 'phoenix']],
  [['hand', 'qNov1', 'Kuschelwolle-Handschuhe', 'G4 P3', '#e8a85a', '#fff0dc', 'stripes'], ['helm', 'qNov2', 'Lichterkranz-Helm', 'P6 A3', '#ffcf6a', '#ffffff', 'lantern', 'schutzengel']],
  [['hand', 'qDez1', 'Lebkuchen-Handschuhe', 'G4 A3', '#b56f35', '#ffffff', 'hearts'], ['jacke', 'qDez2', 'Sternenfunkel-Mantel', 'A7 P3', '#a3203a', '#ffe9a8', 'stars', 'freundschaft']]
];
BOND_ITEMS.forEach((pair, m) => pair.forEach((r, i) => defItems(r[0], [[r[1], r[2], -4, 0, r[3], r[4], r[5], r[6]]], { uniq: 1, src: 'bond', month: m, r0: i ? 4 : 3, bp: BOND_PRICE[i], leg: r[7] || '' })));
const BOND_IDS = BOND_ITEMS.map(p => p.map(r => r[1]));
[['winter', 'Winterfreundinnen-Set', [11, 0, 1], 'snow'], ['fruehling', 'Frühlingsfreundinnen-Set', [2, 3, 4], 'petal'], ['sommer', 'Sommerfreundinnen-Set', [5, 6, 7], 'bubble'], ['herbst', 'Herbstfreundinnen-Set', [8, 9, 10], 'leaf']]
  .forEach(([id, n, ms, fx]) => SETS.push({ id: 'bf_' + id, n, items: ms.flatMap(m => BOND_IDS[m]), b3: 'ALL3', bf: 'ALL7', coin: .12, bond: 1, fx }));

// Effekt für komplette Sets: Teilchen um das Pferd und eine Spur auf der Rennbahn
const SET_FX = {
  pastell: 'bubble', herz: 'heart', cowgirl: 'spark', glitzer: 'spark', sterne: 'star', maerchen: 'spark', regen: 'rainbow', galaxie: 'star', champion: 'gold', bff: 'heart',
  raid_frost: 'snow', raid_sturm: 'bolt', raid_lava: 'fire', raid_mond: 'star', raid_meer: 'bubble', raid_sonne: 'gold',
  ev_winter: 'snow', ev_herz: 'heart', ev_fruehling: 'petal', ev_ostern: 'spark', ev_bluete: 'petal', ev_mittsommer: 'petal', ev_meer: 'bubble', ev_sterne: 'star', ev_ernte: 'leaf', ev_grusel: 'star', ev_laterne: 'gold', ev_advent: 'snow'
};
const SETFX_N = { bubble: 'Seifenblasen', heart: 'Herzen', spark: 'Funkeln', star: 'Sterne', rainbow: 'Regenbogen-Perlen', gold: 'Goldstücke', snow: 'Schneeflocken', bolt: 'Blitze', fire: 'Feuerfunken', petal: 'Blütenblätter', leaf: 'bunte Blätter' };
SETS.forEach(s => { if (!s.fx) s.fx = SET_FX[s.id] || 'spark'; });
