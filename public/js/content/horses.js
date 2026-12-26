'use strict';
// ===================== Pferde, Zucht, Park, Pflege =====================
const HORSES = [
  { id: 'hafi', breed: 'Haflinger', n: 'Honig', price: 0, gems: 0, coat: '#cf8d3e', mane: '#f6e7bd', pat: 'blaze', s: 'T5 A5 S5 G5', perk: 'care', pd: 'Allrounder: Pflege wirkt 20 % stärker', size: 1 },
  { id: 'shetty', breed: 'Shetlandpony', n: 'Krümel', price: 1500, gems: 0, coat: '#5a3b26', mane: '#2a1a10', pat: 'plain', s: 'T3 A7 S3 G10', perk: 'coin15', pd: 'Glückspilz: +15 % Münzen', size: .82 },
  { id: 'iceland', breed: 'Islandpferd', n: 'Frosti', price: 4000, gems: 0, coat: '#a39a92', mane: '#f2efe9', pat: 'dapple', s: 'T5 A10 S4 G5', perk: 'tolt', pd: 'Tölt: erholt sich doppelt so schnell, +10 % Tempo in Schnee und Island', size: .9, feather: 1 },
  { id: 'arab', breed: 'Araber', n: 'Sahira', price: 7000, gems: 0, coat: '#f1ede6', mane: '#d6cfc4', pat: 'plain', s: 'T11 A4 S6 G4', perk: 'desert', pd: 'Wüstenwind: +15 % Tempo in Wüste, Westen, Outback und Indien', size: .95 },
  { id: 'appa', breed: 'Appaloosa', n: 'Tupfi', price: 10000, gems: 0, coat: '#efe7dc', mane: '#5a3b26', pat: 'spots', pc: '#5a3b26', s: 'T6 A6 S6 G9', perk: 'gems', pd: 'Tupfenglück: Edelsteine erscheinen doppelt so oft', size: 1 },
  { id: 'mongol', breed: 'Mongolisches Pferd', n: 'Temu', price: 14000, gems: 0, coat: '#9a6a3a', mane: '#1f1712', pat: 'plain', s: 'T6 A12 S5 G5', perk: 'stamina', pd: 'Steppenläufer: 25 % weniger Ausdauerverbrauch', size: .92 },
  { id: 'andal', breed: 'Andalusier', n: 'Bella', price: 19000, gems: 0, coat: '#e4e0da', mane: '#ffffff', pat: 'dapple', s: 'T7 A6 S11 G5', perk: 'heart', pd: 'Elegante Sprünge: +1 Herz', size: 1.02, long: 1 },
  { id: 'friese', breed: 'Friese', n: 'Onyx', price: 25000, gems: 0, coat: '#1d1c24', mane: '#0b0b10', pat: 'plain', s: 'T7 A10 S7 G5 P4', perk: 'tank', pd: 'Kraftpaket: Zusammenstöße bremsen kaum', size: 1.06, long: 1, feather: 1 },
  { id: 'mustang', breed: 'Mustang', n: 'Wildfang', price: 33000, gems: 0, coat: '#8a5330', mane: '#2a1a10', pat: 'pinto', s: 'T11 A7 S10 G5', perk: 'double', pd: 'Doppelsprung: in der Luft noch einmal springen', size: 1, socks: 1 },
  { id: 'knab', breed: 'Knabstrupper', n: 'Pünktchen', price: 42000, gems: 0, coat: '#f6f3ee', mane: '#3a3a3a', pat: 'dots', pc: '#2f2f35', s: 'T9 A9 S9 G11', perk: 'coin20', pd: 'Punktlandung: +20 % Münzen', size: 1 },
  { id: 'trak', breed: 'Trakehner', n: 'Fürstin', price: 55000, gems: 15, coat: '#4a2a1a', mane: '#14100c', pat: 'blaze', s: 'T12 A10 S12 G6', perk: 'turbo', pd: 'Turbo-Start: 6 Sekunden Turbo ohne Ausdauerverlust', size: 1.05, socks: 1 },
  { id: 'rainbow', breed: 'Regenbogen-Schimmel', n: 'Sternenglanz', price: 80000, gems: 40, coat: '#ffffff', mane: 'rainbow', pat: 'plain', s: 'T13 A13 S13 G13', perk: 'magic', pd: 'Magisch: startet mit Schild und Magnet', size: 1.04, long: 1, glitter: 1 },
  { id: 'herz', breed: 'Palomino-Pony', n: 'Herzblatt', price: -1, gems: 0, coat: '#e6b45a', mane: '#ff9ec7', pat: 'blaze', s: 'T10 A10 S10 G12', perk: 'team', pd: 'Freundschaftspferd: Team-Bonus doppelt', size: .95 },
  { id: 'schnee', breed: 'Winterpony', n: 'Schneeflocke', price: -1, gems: 0, coat: '#f4f8ff', mane: '#bfe6ff', pat: 'plain', s: 'T10 A11 S10 G11', perk: 'tolt', pd: 'Adventszauber: erholt sich doppelt so schnell, liebt Schnee', size: .92, glitter: 1, feather: 1 }
];
const HORSE_MUL = 2; // 3.1: ein neues Pferd ist ein großer Sprung, dafür spart man länger
HORSES.forEach(h => { h.st = st(h.s); if (h.price > 0) h.price *= HORSE_MUL; });
const HORSE = Object.fromEntries(HORSES.map(h => [h.id, h]));
const PERKS = { care: 'Pflege wirkt 20 % stärker', coin15: '+15 % Münzen', tolt: 'erholt sich doppelt so schnell', desert: '+15 % Tempo in heißen Ländern', gems: 'Edelsteine doppelt so oft', stamina: '25 % weniger Ausdauerverbrauch', heart: '+1 Herz', tank: 'Zusammenstöße bremsen kaum', double: 'Doppelsprung', coin20: '+20 % Münzen', turbo: 'Turbo-Start', magic: 'startet mit Schild und Magnet', team: 'Team-Bonus doppelt' };
function defFromMarket(H) { return { breed: H.breed, coat: H.coat, mane: H.mane, pat: H.pat, pc: H.pc, size: H.size, long: H.long || 0, feather: H.feather || 0, socks: H.socks || 0, glitter: H.glitter || 0, st: Object.assign({}, H.st), perk: H.perk, pd: H.pd, market: H.id, gen: 0 }; }

// ---------- Zucht ----------
const COATS = [['Fuchs', '#c8743a'], ['Brauner', '#7a4a2b'], ['Rappe', '#1d1c24'], ['Palomino', '#e6b45a'], ['Schimmel', '#f1ede6'], ['Grauschimmel', '#a39a92'], ['Falbe', '#c9a26a'], ['Isabell', '#ecd9a8'], ['Dunkelfuchs', '#8a4a2a'], ['Goldfuchs', '#cf8d3e']];
const MANES = ['#f6e7bd', '#2a1a10', '#0b0b10', '#ffffff', '#5a3b26', '#d6cfc4'];
const PATS = [['plain', 'einfarbig'], ['blaze', 'Blesse'], ['socks', 'weiße Socken'], ['dapple', 'Apfelschimmel-Flecken'], ['spots', 'Tigerschecke'], ['dots', 'Punkte'], ['pinto', 'Schecke']];
const FOAL_STAGES = [[0, 'Neugeborenes'], [.25, 'Fohlen'], [.6, 'Jährling']];

// ---------- Pferdepark ----------
const BUILD = [
  { id: 'stall', n: 'Stall mit Boxen', max: 9, base: 2500, f: 1.7, roof: '#c0392b', d: l => `${l + 1} Pferdeboxen` },
  { id: 'weide', n: 'Weide', max: 5, base: 700, f: 2.05, roof: '#5bbf5a', d: l => `Hunger & Liebe sinken ${l * 12} % langsamer` },
  { id: 'futter', n: 'Futterkammer', max: 5, base: 800, f: 2.05, roof: '#e09a00', d: l => `Futter wirkt ${l * 15} % stärker` },
  { id: 'wasch', n: 'Waschplatz', max: 5, base: 850, f: 2.05, roof: '#3d8bd9', d: l => `Sauberkeit hält ${l * 12} % länger, Striegeln +${l * 10} %` },
  { id: 'sattelk', n: 'Sattelkammer', max: 5, base: 1200, f: 2.1, roof: '#8a5530', d: l => `Pferdezubehör-Boni +${l * 3} %` },
  { id: 'spring', n: 'Springplatz', max: 5, base: 12000, f: 1.9, roof: '#7b61ff', d: l => `+${l} Sprungkraft für alle Pferde` },
  { id: 'bahn', n: 'Trainingsbahn', max: 5, base: 12000, f: 1.9, roof: '#e8457a', d: l => `+${l} Tempo für alle Pferde` },
  { id: 'halle', n: 'Reithalle', max: 5, base: 12000, f: 1.9, roof: '#22a596', d: l => `+${l} Ausdauer für alle Pferde` },
  { id: 'schmied', n: 'Hufschmiede', max: 5, base: 12000, f: 1.9, roof: '#5b5b68', d: l => `+${l} Schutz, Hufe bleiben ${l * 12} % länger sauber` },
  { id: 'brunnen', n: 'Glücksbrunnen', max: 5, base: 12000, f: 1.9, roof: '#e59a00', d: l => `+${l} Glück für alle Pferde` },
  { id: 'picknick', n: 'Picknickplatz', max: 5, base: 1000, f: 2.1, roof: '#ff8fbf', d: l => `Freundschafts-Geschenke wirken ${l * 15} % stärker` },
  { id: 'deko', n: 'Blumen & Lichterketten', max: 5, base: 900, f: 2.1, roof: '#c58cff', d: l => `Pferde sind fröhlicher: Liebe sinkt ${l * 15} % langsamer` },
  { id: 'fohlen', n: 'Fohlenstall', max: 3, base: 2500, f: 2.6, roof: '#ff9f43', d: l => `${l} Fohlen gleichzeitig großziehen` },
  { id: 'paddock', n: 'Fohlen-Paddock', max: 5, base: 1800, f: 2.2, roof: '#7fdc8c', d: l => `Fohlen wachsen ${l * 8} % schneller` }
];
const BUILDING = Object.fromEntries(BUILD.map(b => [b.id, b]));
function buildCost(b, lvl) { return Math.round(b.base * Math.pow(b.f, lvl - (b.id === 'stall' ? 1 : 0)) / 10) * 10; }
const carrotFill = l => .2 + .04 * l;
const PUPS = [
  { id: 'magnet', n: 'Hufeisen-Magnet', d: l => `zieht Münzen ${6 + l * 2} Sekunden lang an` },
  { id: 'double', n: 'Doppel-Stern', d: l => `doppelte Münzen für ${7 + l * 2} Sekunden` },
  { id: 'shield', n: 'Glitzer-Schild', d: l => `fängt ${l >= 3 ? 2 : 1} Zusammenstoß ab, ${8 + l * 3} Sekunden` },
  { id: 'carrot', n: 'Power-Karotte', d: l => `füllt ${Math.round(carrotFill(l) * 100)} % Ausdauer auf` }
];
const PUP_COST = [300, 900, 2500, 6000, 14000];
// Stufe 1 bis 10 bringen je +1. Danach kommt das Profi-Training: kleinere Schritte (+0,5), dafür noch zwanzig Stück
const TRAIN_MAX = 30, trainVal = l => Math.min(l, 10) + Math.max(0, l - 10) * .5;
const trainTop = () => feat('profi') && (cityOpen() || S.maxL >= CITY_NEED) ? TRAIN_MAX : 10;
function trainCost(def, lvl) { const p = def.market && HORSE[def.market] ? Math.max(0, HORSE[def.market].price) / HORSE_MUL : 12000 + (def.gen || 1) * 6000; return Math.round((lvl < 10 ? 3000 * Math.pow(1.6, lvl) : 90000 * Math.pow(1.08, lvl - 10)) * (1 + p / 60000) / 10) * 10; }
// Hat ein anderes eigenes Pferd diese Stufe schon, lernt das neue schneller. So lohnt sich ein Wechsel auch später noch.
const HERD = { train: .3, xp: 2 };
function trainPrice(hs, k) { const l = hs.tr[k], c = trainCost(hs.def, l); return Object.values(S.horses).some(h => h !== hs && !h.foal && h.tr[k] > l) ? Math.round(c * HERD.train / 10) * 10 : c; }
const FOOD = [
  { id: 'heu', n: 'Heu', p: 0, f: 22, w: 0, l: 2, ico: 'hay' },
  { id: 'karotte', n: 'Karotte', p: 10, f: 14, w: 3, l: 14, ico: 'carrot' },
  { id: 'apfel', n: 'Apfel', p: 12, f: 14, w: 8, l: 10, ico: 'apple' },
  { id: 'hafer', n: 'Hafer', p: 25, f: 40, w: 0, l: 5, ico: 'oats' },
  { id: 'leckerli', n: 'Leckerli', p: 35, f: 8, w: 0, l: 30, ico: 'treats' },
  { id: 'mash', n: 'Warmer Mash', p: 60, f: 50, w: 20, l: 15, ico: 'bucket' }
];
const CARE = [{ k: 'futter', n: 'Futter', ico: 'hay' }, { k: 'wasser', n: 'Wasser', ico: 'drop' }, { k: 'sauber', n: 'Fell', ico: 'brush' }, { k: 'hufe', n: 'Hufe', ico: 'hoof' }, { k: 'liebe', n: 'Liebe', ico: 'heart' }];
const DECAY = { futter: 4, wasser: 5, sauber: 2.6, hufe: 1.6, liebe: 2.2 }; // pro Stunde
const CARE_FLOOR = 20; // Pferde werden nie krank – höchstens mürrisch
// Bindung & Tricks
const BOND = [0, 20, 50, 90, 140, 200, 270, 350, 440, 540, 650];
const TRICKS = [
  { id: 'nod', n: 'Kopfnicken', lvl: 1 }, { id: 'hoof', n: 'Huf geben', lvl: 2 }, { id: 'laugh', n: 'Lachen', lvl: 3 }, { id: 'bow', n: 'Verbeugen', lvl: 4 },
  { id: 'spanish', n: 'Spanischer Schritt', lvl: 5 }, { id: 'kneel', n: 'Kompliment', lvl: 6 }, { id: 'rear', n: 'Steigen', lvl: 7 }, { id: 'spin', n: 'Karussell', lvl: 8 }
];
