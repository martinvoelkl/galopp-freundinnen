'use strict';
// ===================== Kleidung & Pferdezubehör =====================
const SLOTS = {
  helm: { n: 'Reithelm', g: 'k' }, jacke: { n: 'Oberteil', g: 'k' }, hose: { n: 'Reithose', g: 'k' },
  stiefel: { n: 'Stiefel', g: 'k' }, hand: { n: 'Handschuhe', g: 'k' }, acc: { n: 'Accessoire', g: 'k' },
  sattel: { n: 'Sattel', g: 'p' }, trense: { n: 'Trense', g: 'p' }, pad: { n: 'Schabracke', g: 'p' },
  wraps: { n: 'Gamaschen', g: 'p' }, shoe: { n: 'Hufeisen', g: 'p' }, mane: { n: 'Mähnenschmuck', g: 'p' }
};
const ITEMS = {};
const ITEM_LIST = [];
// price: -1 = nur als Geschenk, ev = nur im Event-Monat kaufbar
function defItems(slot, rows, extra) {
  rows.forEach(r => {
    const [id, n, price, gems, s, c1, c2, fx] = r;
    const it = Object.assign({ id, slot, n, price, gems, st: st(s), c1, c2, fx: fx || '' }, extra || {});
    ITEMS[id] = it; ITEM_LIST.push(it);
  });
}
defItems('helm', [
  ['h1', 'Schwarzer Basic-Helm', 0, 0, 'P1', '#2b2b35', '#5b5b68'],
  ['h2', 'Minzgrüner Helm', 150, 0, 'P2', '#7fdcc4', '#ffffff'],
  ['h3', 'Rosa Glitzerhelm', 600, 0, 'P3 G1', '#ff8fbf', '#ffffff', 'glitter'],
  ['h4', 'Sternenhimmel-Helm', 1500, 0, 'P4 G2', '#2b3a8c', '#ffe066', 'stars'],
  ['h5', 'Einhorn-Helm', 4000, 0, 'P5 S2', '#ffffff', '#ffb3d9', 'horn'],
  ['h6', 'Regenbogen-Helm', 9000, 0, 'P6 G3', '#ff6b9a', '#6bd3ff', 'rainbow'],
  ['h7', 'Galaxie-Helm', 18000, 0, 'P7 T3', '#3a1e6e', '#c58cff', 'glitter'],
  ['h8', 'Diamant-Krönchen-Helm', 52500, 30, 'P9 ALL2', '#e8f7ff', '#7fe3ff', 'crown'],
  ['h9', 'Katzenohren-Helm', 2600, 0, 'P4 G2', '#c9a7f0', '#ffffff', 'catears'],
  ['hX', 'BFF-Glitzerhelm', -1, 0, 'P8 G4 ALL1', '#ff5fa2', '#ffd23f', 'glitter']
]);
defItems('jacke', [
  ['j1', 'Weißes Reitshirt', 0, 0, 'A1', '#ffffff', '#d9d9e3'],
  ['j2', 'Flieder-Kuschelhoodie', 120, 0, 'A2', '#c9a7f0', '#ffffff'],
  ['j3', 'Jeansjacke mit Patches', 500, 0, 'A3 G1', '#5b8ed6', '#ffd23f', 'dots'],
  ['j4', 'Pinkes Turnierjackett', 1300, 0, 'A4 T1', '#e8457a', '#ffffff'],
  ['j5', 'Pailletten-Jacke', 3500, 0, 'A5 G2', '#ffcf3f', '#fff3b0', 'glitter'],
  ['j6', 'Regenbogen-Bomberjacke', 8000, 0, 'A6 T2', '#ff6b9a', '#6bd3ff', 'rainbow'],
  ['j7', 'Polarlicht-Weste', 16000, 0, 'A8 P2', '#29c7a5', '#7b61ff', 'glitter'],
  ['j8', 'Champion-Glitzersakko', 48000, 24, 'A10 ALL2', '#1b1b3a', '#ffd23f', 'glitter']
]);
// Gibt es nur in der Wurstwelt: für 222 gefangene fliegende Würstchen (siehe game/wurst.js)
defItems('jacke', [['xWurst', 'Wurstwelt-Pulli', -3, 0, 'A7 G7 ALL2', '#f4b62a', '#c8321e', 'wurst']], { uniq: 1, src: 'wurst', r0: 5, leg: 'magnetherz' });
defItems('hose', [
  ['p1', 'Beige Reithose', 0, 0, 'T1', '#e9dcc3', '#c9b48f'],
  ['p2', 'Mint-Reitleggings', 130, 0, 'T2', '#9fe6d2', '#ffffff'],
  ['p3', 'Herzchen-Reithose', 550, 0, 'T3 G1', '#ffd1e3', '#e8457a', 'hearts'],
  ['p4', 'Sternchen-Leggings', 1400, 0, 'T4 S1', '#2e3b8c', '#ffe066', 'stars'],
  ['p5', 'Lila Samthose', 3600, 0, 'T5 A2', '#7b3fa0', '#c58cff'],
  ['p6', 'Holo-Glitzerleggings', 8500, 0, 'T6 G2', '#c7f0ff', '#ffb3e6', 'glitter'],
  ['p7', 'Galaxie-Reithose', 17000, 0, 'T8 S2', '#2a1a5e', '#ff8fd1', 'glitter'],
  ['p8', 'Weiße Turnierhose mit Gold', 49500, 24, 'T10 ALL2', '#ffffff', '#ffd23f']
]);
defItems('stiefel', [
  ['b1', 'Grüne Gummistiefel', 0, 0, 'S1', '#2f5d3a', '#1f3f27'],
  ['b2', 'Braune Stiefeletten', 140, 0, 'S2', '#7a4a2b', '#4a2a18'],
  ['b3', 'Rosa Lackstiefel', 580, 0, 'S3 G1', '#ff6fa8', '#ffd1e3'],
  ['b4', 'Cowgirl-Stiefel mit Sternen', 1450, 0, 'S4 T1', '#b5651d', '#ffd23f', 'stars'],
  ['b5', 'Glitzer-Stiefel', 3700, 0, 'S5 G2', '#c58cff', '#ffffff', 'glitter'],
  ['b6', 'Turnierstiefel Schwarz-Gold', 8800, 0, 'S6 P1', '#1c1c22', '#ffd23f'],
  ['b7', 'Regenbogen-Stiefel', 17500, 0, 'S8 T2', '#ff6b9a', '#6bd3ff', 'rainbow'],
  ['b8', 'Kristall-Stiefel', 51000, 24, 'S10 ALL2', '#bfefff', '#ffffff', 'glitter']
]);
defItems('hand', [
  ['g1', 'Schwarze Reithandschuhe', 0, 0, 'G1', '#2b2b35', '#5b5b68'],
  ['g2', 'Bunte Strickhandschuhe', 110, 0, 'G2', '#ff9f43', '#6bd3ff', 'stripes'],
  ['g3', 'Herzchen-Handschuhe', 520, 0, 'G3 A1', '#ff8fbf', '#ffffff', 'hearts'],
  ['g4', 'Glitzer-Handschuhe', 1350, 0, 'G4 T1', '#e0c3ff', '#ffffff', 'glitter'],
  ['g5', 'Leo-Handschuhe', 3400, 0, 'G5 S1', '#e8b25a', '#5a3a1a', 'dots'],
  ['g6', 'Goldene Handschuhe', 8200, 0, 'G6 P1', '#ffd23f', '#e09a00', 'glitter'],
  ['g7', 'Regenbogen-Handschuhe', 16500, 0, 'G8 A2', '#ff6b9a', '#6bd3ff', 'rainbow'],
  ['g8', 'Kleeblatt-Glückshandschuhe', 46500, 24, 'G12 ALL1', '#3cc46b', '#ffffff']
]);
defItems('acc', [
  ['a1', 'Ohne Accessoire', 0, 0, '', '#cccccc', '#999999', 'none'],
  ['a2', 'Rosa Haarschleife', 100, 0, 'G1', '#ff6fa8', '#ffffff', 'bow'],
  ['a3', 'Herz-Sonnenbrille', 450, 0, 'T1 G1', '#e8457a', '#2b2b35', 'glasses'],
  ['a4', 'Blumenkranz', 1100, 0, 'A2 G1', '#ff9ec7', '#7fdc8c', 'flowers'],
  ['a5', 'Glitzer-Haarspange', 2800, 0, 'G3 S1', '#ffd23f', '#ffffff', 'clip'],
  ['a6', 'Pastell-Kuschelschal', 6500, 0, 'A3 P1', '#a7e3ff', '#ffd1e3', 'scarf'],
  ['a7', 'Schmetterlingsflügel', 14000, 0, 'S4 G2', '#ff9ed2', '#a78bff', 'wings'],
  ['a8', 'Sternen-Tiara', 42000, 18, 'ALL2 G2', '#fff3b0', '#ffd23f', 'tiara'],
  ['aX', 'Freundschaftsarmband', -1, 0, 'G4 A2', '#ff5fa2', '#22a596', 'bracelet']
]);
defItems('sattel', [
  ['s1', 'Alter Ledersattel', 0, 0, 'A1', '#6b3f22', '#3e2412'],
  ['s2', 'Komfort-Sattel', 200, 0, 'A2 T1', '#8a5530', '#e9c46a'],
  ['s3', 'Springsattel', 800, 0, 'S3 A2', '#3e2a1e', '#c58f5a'],
  ['s4', 'Westernsattel mit Nieten', 2200, 0, 'A4 P2', '#a0602a', '#e0e0e0', 'dots'],
  ['s5', 'Rosa Dressursattel', 5500, 0, 'T3 A4', '#ff6fa8', '#ffffff'],
  ['s6', 'Gold-Turniersattel', 13000, 0, 'T4 A5 S2', '#1c1c22', '#ffd23f'],
  ['s7', 'Wolkensattel', 45000, 24, 'ALL3 A3', '#ffffff', '#a7e3ff', 'glitter']
]);
defItems('trense', [
  ['t1', 'Einfache Trense', 0, 0, 'T1', '#4a2a18', '#9a9aa5'],
  ['t2', 'Bunte Kordeltrense', 180, 0, 'T2', '#22a596', '#ff6fa8'],
  ['t3', 'Glitzer-Stirnband-Trense', 750, 0, 'T3 G1', '#e8457a', '#ffffff', 'glitter'],
  ['t4', 'Turnier-Lederzaum', 2000, 0, 'T4 P1', '#2b1a10', '#ffd23f'],
  ['t5', 'Strass-Trense', 5000, 0, 'T5 G2', '#8a6fd1', '#ffffff', 'glitter'],
  ['t6', 'Regenbogen-Trense', 12000, 0, 'T6 S2', '#ff6b9a', '#6bd3ff', 'rainbow'],
  ['t7', 'Sternen-Trense', 42000, 18, 'T8 ALL2', '#2e3b8c', '#ffe066', 'stars']
]);
defItems('pad', [
  ['d1', 'Graue Schabracke', 0, 0, 'G1', '#9aa0aa', '#ffffff'],
  ['d2', 'Pinke Schabracke', 160, 0, 'G2', '#ff6fa8', '#ffffff'],
  ['d3', 'Mint mit Punkten', 650, 0, 'G2 A1', '#7fdcc4', '#ffffff', 'dots'],
  ['d4', 'Herzchen-Schabracke', 1800, 0, 'G3 P1', '#ffd1e3', '#e8457a', 'hearts'],
  ['d5', 'Einhorn-Schabracke', 4500, 0, 'G4 S2', '#ffffff', '#c58cff', 'stars'],
  ['d6', 'Pegasus-Schabracke', 11000, 0, 'G4 S3', '#a7e3ff', '#ffffff', 'pegasus'],
  ['d7', 'Galaxie-Schabracke', 39000, 18, 'G6 ALL2', '#2a1a5e', '#ff8fd1', 'glitter'],
  ['dX', 'Freundinnen-Schabracke', -1, 0, 'G5 A3', '#ff5fa2', '#ffd23f', 'hearts']
]);
defItems('wraps', [
  ['w1', 'Ohne Gamaschen', 0, 0, '', '#cccccc', '#999999', 'none'],
  ['w2', 'Weiße Fleecebandagen', 170, 0, 'P1 S1', '#ffffff', '#e6e6ee'],
  ['w3', 'Pastell-Bandagen', 700, 0, 'P2 S1', '#c9a7f0', '#ffffff'],
  ['w4', 'Springgamaschen', 1900, 0, 'P2 S3', '#2b2b35', '#7fdcc4'],
  ['w5', 'Glitzergamaschen', 4800, 0, 'P3 S3', '#ff8fbf', '#ffffff', 'glitter'],
  ['w6', 'Profi-Gamaschen', 11500, 0, 'P5 S4', '#1c4fa0', '#ffffff'],
  ['w7', 'Kristall-Gamaschen', 40500, 18, 'P6 S5', '#bfefff', '#ffffff', 'glitter']
]);
defItems('shoe', [
  ['f1', 'Standard-Hufeisen', 0, 0, 'T1', '#8a8f99', '#5b5b68'],
  ['f2', 'Leichtmetall-Hufeisen', 220, 0, 'T2 S1', '#c0c6cf', '#ffffff'],
  ['f3', 'Grip-Hufeisen', 850, 0, 'T2 P2', '#5a5f69', '#ff9f43'],
  ['f4', 'Glücks-Hufeisen', 2300, 0, 'G4 T2', '#3cc46b', '#ffffff'],
  ['f5', 'Silber-Hufeisen', 5800, 0, 'T4 S2', '#dfe6ee', '#ffffff', 'glitter'],
  ['f6', 'Gold-Hufeisen', 14000, 0, 'T6 G2', '#ffd23f', '#ffffff', 'glitter'],
  ['f7', 'Sternenstaub-Hufeisen', 46500, 24, 'T8 ALL2', '#c58cff', '#fff3b0', 'glitter'],
  ['fX', 'Kleeblatt-Hufeisen', -1, 0, 'G6 T3', '#3cc46b', '#ffd23f']
]);
defItems('mane', [
  ['m1', 'Natur-Mähne', 0, 0, '', '#cccccc', '#999999', 'none'],
  ['m2', 'Zöpfe mit Bändern', 150, 0, 'G1 A1', '#ff6fa8', '#ffffff', 'ribbons'],
  ['m3', 'Blüten in der Mähne', 600, 0, 'G2 A1', '#ff9ec7', '#ffe066', 'flowers'],
  ['m4', 'Glitzerspray', 1600, 0, 'G3', '#ffffff', '#ffd23f', 'glitter'],
  ['m5', 'Perlenzöpfe', 4200, 0, 'G3 A2', '#ffffff', '#ffd1e3', 'pearls'],
  ['m6', 'Regenbogen-Strähnen', 10000, 0, 'G4 T2', '#ff6b9a', '#6bd3ff', 'rainbow'],
  ['m7', 'Feenstaub', 36000, 15, 'G6 S2', '#c58cff', '#fff3b0', 'fairy']
]);
// Event-Sachen (gibt es nur im jeweiligen Monat zu kaufen – jedes Jahr wieder)
const EVENT_ITEMS = {
  winter: [['helm', 'eW1', 'Pudelmützen-Helm', 1800, 'P4 A2', '#e8f4ff', '#ff6fa8', 'pompom'], ['jacke', 'eW2', 'Kuschel-Winterjacke', 2200, 'A5 P2', '#7fb6e0', '#ffffff', 'snow'], ['pad', 'eW3', 'Schneeflocken-Schabracke', 2400, 'G3 A3', '#2e5f9f', '#ffffff', 'snow']],
  herz: [['helm', 'eH1', 'Herzchen-Helm', 1800, 'P3 G3', '#ff8fbf', '#e8457a', 'hearts'], ['jacke', 'eH2', 'Freundinnen-Pulli', 2200, 'A4 G2', '#ffd1e3', '#e8457a', 'hearts'], ['trense', 'eH3', 'Herz-Trense', 2400, 'T4 G2', '#ff5fa2', '#ffffff', 'hearts']],
  fruehling: [['helm', 'eF1', 'Blüten-Helm', 1800, 'P3 S2', '#9fe6d2', '#ff9ec7', 'flowers'], ['acc', 'eF2', 'Schmetterlings-Spange', 2000, 'G3 S2', '#c58cff', '#ffffff', 'clip'], ['mane', 'eF3', 'Frühlingsblüten-Mähne', 2400, 'G3 A2', '#fff3b0', '#ff9ec7', 'flowers']],
  ostern: [['helm', 'eO1', 'Hasenohren-Helm', 1800, 'P3 S3', '#ffffff', '#ffb3d9', 'bunny'], ['jacke', 'eO2', 'Pastell-Osterjacke', 2200, 'A4 G2', '#fff3b0', '#9fe6d2', 'dots'], ['pad', 'eO3', 'Ostereier-Schabracke', 2400, 'G4 S1', '#c9a7f0', '#ffe066', 'dots']],
  bluete: [['acc', 'eB1', 'Blütenkrone', 1800, 'A3 G3', '#ff9ec7', '#7fdc8c', 'flowers'], ['hose', 'eB2', 'Blumenwiesen-Leggings', 2200, 'T4 S2', '#d9f7c9', '#ff6fa8', 'flowers2'], ['wraps', 'eB3', 'Blümchen-Bandagen', 2400, 'P3 S2', '#ffd1e3', '#ffffff']],
  mittsommer: [['helm', 'eM1', 'Sonnwend-Kranzhelm', 1800, 'P4 G2', '#ffe066', '#ff9f43', 'flowers'], ['jacke', 'eM2', 'Mittsommer-Tunika', 2200, 'A4 T2', '#fff6d8', '#e8457a', 'flowers2'], ['mane', 'eM3', 'Lichterketten-Mähne', 2400, 'G4 A2', '#ffe066', '#ff9ec7', 'lights']],
  meer: [['helm', 'eS1', 'Sonnenhut', 1800, 'P3 G3', '#f7e2a8', '#22a596', 'sunhat'], ['jacke', 'eS2', 'Hawaii-Hemd', 2200, 'A4 T2', '#2bb5c9', '#ffe066', 'flowers2'], ['trense', 'eS3', 'Muschel-Trense', 2400, 'T4 G2', '#ffb3c6', '#ffffff']],
  sterne: [['helm', 'eT1', 'Sternschnuppen-Helm', 1800, 'P4 T2', '#1b1b4a', '#ffe066', 'stars'], ['acc', 'eT2', 'Mondsichel-Spange', 2000, 'G4 S2', '#fff3b0', '#ffffff', 'clip'], ['pad', 'eT3', 'Nachthimmel-Schabracke', 2400, 'G4 A2', '#1b1b4a', '#ffe066', 'stars']],
  ernte: [['helm', 'eE1', 'Strohhut-Helm', 1800, 'P3 A3', '#e9c46a', '#c0392b', 'sunhat'], ['jacke', 'eE2', 'Karo-Erntehemd', 2200, 'A5 G1', '#c0392b', '#fff6d8', 'checks'], ['wraps', 'eE3', 'Herbstlaub-Bandagen', 2400, 'P3 S2', '#e8902a', '#c0392b']],
  grusel: [['helm', 'eG1', 'Hexenhut', 1800, 'P3 G3', '#5b3470', '#ff9f43', 'witch'], ['acc', 'eG2', 'Fledermaus-Umhang', 2000, 'S4 G2', '#3b1f4a', '#ff9f43', 'cape'], ['pad', 'eG3', 'Kürbis-Schabracke', 2400, 'G4 A2', '#ff8a2a', '#3b1f4a', 'stars']],
  laterne: [['helm', 'eL1', 'Laternen-Helm', 1800, 'P4 G2', '#7b61ff', '#ffe066', 'lantern'], ['jacke', 'eL2', 'Laternenumzugs-Mantel', 2200, 'A5 P1', '#3d5a9f', '#ffe066'], ['wraps', 'eL3', 'Leucht-Gamaschen', 2400, 'P3 S3', '#ffe066', '#ffffff', 'glitter']],
  advent: [['helm', 'eA1', 'Rentier-Helm', 1800, 'P4 G2', '#8a5a2b', '#e63946', 'antlers'], ['jacke', 'eA2', 'Weihnachtspulli', 2200, 'A5 G2', '#c0392b', '#ffffff', 'snow'], ['mane', 'eA3', 'Glöckchen-Mähne', 2400, 'G4 T2', '#ffd23f', '#e63946', 'bells']]
};
for (const ev in EVENT_ITEMS) EVENT_ITEMS[ev].forEach(([slot, id, n, p, s, c1, c2, fx]) => defItems(slot, [[id, n, p, 0, s, c1, c2, fx]], { ev }));
// selbst gestaltete Schabracke
defItems('pad', [['dC', 'Meine eigene Schabracke', -2, 0, 'G3 A2 S1', '#ff6fa8', '#ffffff', '']]);
const START_EQ = { helm: 'h1', jacke: 'j1', hose: 'p1', stiefel: 'b1', hand: 'g1', acc: 'a1', sattel: 's1', trense: 't1', pad: 'd1', wraps: 'w1', shoe: 'f1', mane: 'm1' };

// Sets: ab 3 Teilen ein Bonus, komplett ein großer Bonus
const SETS = [
  { id: 'pastell', n: 'Pastell-Set', items: ['h2', 'j2', 'p2', 'w3', 'd3'], b3: 'ALL1', bf: 'ALL2', coin: .04 },
  { id: 'herz', n: 'Herzchen-Set', items: ['p3', 'g3', 'd4'], b3: 'G3', bf: 'G4 A2', coin: .05 },
  { id: 'cowgirl', n: 'Cowgirl-Set', items: ['b4', 's4', 'j3'], b3: 'P2', bf: 'P3 T3', coin: .04 },
  { id: 'glitzer', n: 'Glitzer-Set', items: ['h3', 'j5', 'b5', 'g4', 'w5', 'm4'], b3: 'G3', bf: 'ALL3 G3', coin: .08 },
  { id: 'sterne', n: 'Sternen-Set', items: ['h4', 'p4', 'b4', 't7', 'f7'], b3: 'S3', bf: 'ALL3 S3', coin: .08 },
  { id: 'maerchen', n: 'Märchen-Set', items: ['h5', 'd5', 'm7', 'a8'], b3: 'S4', bf: 'ALL4', coin: .1 },
  { id: 'regen', n: 'Regenbogen-Set', items: ['h6', 'j6', 'b7', 'g7', 't6', 'm6'], b3: 'T3 G3', bf: 'ALL5', coin: .12 },
  { id: 'galaxie', n: 'Galaxie-Set', items: ['h7', 'p7', 'd7'], b3: 'T4 S4', bf: 'T4 S4', coin: .08 },
  { id: 'champion', n: 'Champion-Set', items: ['h8', 'j8', 'p8', 'b8', 'g8', 's7'], b3: 'ALL3', bf: 'ALL7', coin: .15 },
  { id: 'bff', n: 'Beste-Freundinnen-Set', items: ['hX', 'aX', 'dX', 'fX'], b3: 'G5', bf: 'ALL5 G5', coin: .12 }
];
for (const ev in EVENT_ITEMS) SETS.push({ id: 'ev_' + ev, n: '', items: EVENT_ITEMS[ev].map(r => r[1]), b3: 'ALL2', bf: 'ALL2', coin: .05, ev });
