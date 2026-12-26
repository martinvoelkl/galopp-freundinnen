'use strict';
// ===================== 2.0: Beute, Bosse, Abenteuer, Talente, Werkstatt, Saison =====================
// Seltenheit: S.owned[id] speichert die Stufe (1 = Gewöhnlich … 5 = Mythisch)
const RARITY = [null,
  { n: 'Gewöhnlich', col: '#9aa0aa', m: 1, aff: 0, leg: 0 },
  { n: 'Selten', col: '#2f8fe0', m: 1.3, aff: 1, leg: 0 },
  { n: 'Episch', col: '#a55cf0', m: 1.7, aff: 2, leg: 0 },
  { n: 'Legendär', col: '#ff9500', m: 2.2, aff: 3, leg: 1 },
  { n: 'Mythisch', col: '#ff3fa4', m: 2.8, aff: 4, leg: 1.6 }
];
const MATS = [
  { id: 'staub', n: 'Sternenstaub', col: '#ffc53d', d: 'Zum Aufwerten. Entsteht aus doppelter Beute und liegt nach jedem Rennen bereit.' },
  { id: 'perle', n: 'Glitzerperle', col: '#ff8fd1', d: 'Zum Verzaubern. Funkelt manchmal auf den Rennstrecken.' },
  { id: 'faden', n: 'Regenbogenfaden', col: '#6bd3ff', d: 'Zum Umschmieden und für die Werkstatt. Bekommst du von Bosspferden.' },
  { id: 'mond', n: 'Mondstein', col: '#9fb0ff', d: 'Zum Veredeln. Liegt im Sternenturm.' },
  { id: 'einhorn', n: 'Einhornhaar', col: '#e6d2ff', d: 'Für legendäre Sachen. Aus gemeinsamen Abenteuern.' },
  { id: 'phoenix', n: 'Phönixfeder', col: '#ff6a2a', d: 'Für mythische Sachen. Sehr selten – ab Heldenstufe 3.' }
];
const MAT = Object.fromEntries(MATS.map(m => [m.id, m]));
// Zusatzwerte: Werte nach Seltenheit (Index 0 = Gewöhnlich)
const AFFIX = [
  { k: 'coin', n: v => `+${v} % Münzen`, v: [2, 3, 5, 7, 9] },
  { k: 'loot', n: v => `+${v} % Beute-Glück`, v: [3, 5, 8, 11, 15] },
  { k: 'xp', n: v => `+${v} % Pferde-Erfahrung`, v: [4, 6, 9, 12, 16] },
  { k: 'boss', n: v => `+${v} % Boss-Schaden`, v: [4, 6, 9, 13, 18] },
  { k: 'regen', n: v => `+${v} % Erholung`, v: [4, 6, 10, 14, 18] },
  { k: 'pud', n: v => `+${v} s Power-Ups`, v: [.5, .5, 1, 1.5, 2] },
  { k: 'gem', n: v => `+${v} % Edelsteine`, v: [4, 6, 10, 14, 20] },
  { k: 'mat', n: v => `+${v} % Materialien`, v: [4, 6, 10, 14, 20] },
  { k: 'season', n: v => `+${v} % Saisonpunkte`, v: [2, 3, 5, 7, 9] },
  { k: 'st', n: (v, s) => `+${String(v).replace('.', ',')} ${STAT_N[s]}`, v: [.3, .5, .8, 1.1, 1.5] }
];
// Legendäre Effekte (m = 1 bei Legendär, 1,6 bei Mythisch)
const LEGFX = {
  sternschweif: { n: 'Sternenschweif', d: m => `Im Turbo +${Math.round(15 * m)} % Münzen und ein funkelnder Schweif` },
  phoenix: { n: 'Phönixfeder', d: m => m > 1 ? 'Zweimal pro Rennen fängt eine Feuerfeder einen Zusammenstoß ab' : 'Einmal pro Rennen fängt eine Feuerfeder einen Zusammenstoß ab' },
  wolkenlauf: { n: 'Wolkensprung', d: () => 'Ein zusätzlicher Sprung in der Luft' },
  magnetherz: { n: 'Magnetherz', d: m => `Münzen in der Nähe fliegen immer zu dir (${Math.round(70 * m)} Schritte)` },
  goldhuf: { n: 'Goldhuf', d: m => `Jede 10. Münze ist ${m > 1 ? 'fünf' : 'drei'}mal so viel wert` },
  zeitfee: { n: 'Zeitfee', d: m => `Power-Ups halten ${Math.round(50 * m)} % länger` },
  herzschlag: { n: 'Herzschlag', d: m => `+${m > 1 ? 2 : 1} Herz` },
  sturm: { n: 'Sturmlauf', d: m => `Turbo braucht ${Math.round(15 * m)} % weniger Ausdauer` },
  funkenregen: { n: 'Funkenregen', d: m => `+${Math.round(25 * m)} % Boss-Schaden` },
  schatzsucher: { n: 'Schatzsucherin', d: m => `+${Math.round(30 * m)} % Beute-Glück` },
  kristall: { n: 'Kristallherz', d: m => `Edelsteine ${m > 1 ? 'dreimal' : 'doppelt'} so oft` },
  blitzstart: { n: 'Blitzstart', d: m => `Start mit ${Math.round(5 * m)} Sekunden Turbo` },
  quelle: { n: 'Quellwasser', d: m => `Im Schritt und Trab ${m > 1 ? 'doppelte' : 'anderthalbfache'} Erholung` },
  schutzengel: { n: 'Schutzengel', d: () => 'Jedes Rennen startet mit Glitzer-Schild' },
  regenbogen: { n: 'Regenbogenbrücke', d: m => `Jedes übersprungene Hindernis bringt ${Math.round(3 * m)} Münzen` },
  freundschaft: { n: 'Freundschaftsband', d: m => `Freundschafts-Bonus ${m > 1 ? 'dreifach' : 'doppelt'}` }
};
const LEGKEYS = Object.keys(LEGFX);
function defLoot(slot, rows, extra) { rows.forEach(r => defItems(slot, [[r[0], r[1], -3, 0, r[2], r[3], r[4], r[5]]], Object.assign({ uniq: 1, leg: r[6] }, extra))); }

// ---------- Bosspferde (eins pro Land) ----------
// ab: stomp = wirft Hindernisse, dash = Sprint, shield = Schutzschild, fog = Staub/Nebel, herd = schickt Tiere los
const BOSSES = [
  { id: 'donner', wi: 0, n: 'Donnerhuf', t: 'Der wilde Rappe vom Hof', h: { coat: '#24232d', mane: '#43435a', pat: 'plain', size: 1.1, long: 1, glow: '#ffd23f' }, ab: ['stomp', 'dash'], st: 'T9 A9 S8 G8 P3', leg: 'sturm', drop: ['shoe', 'uDonner', 'Donnerhufeisen', 'T3 S2', '#ffd23f', '#5b5b68', 'thunder'], say: 'Na, traust du dich, mit mir um die Wette zu laufen?' },
  { id: 'saran', wi: 1, n: 'Windgeist Saran', t: 'Schneller als der Steppenwind', h: { coat: '#c9a26a', mane: '#2a1a10', pat: 'plain', size: 1.02, glow: '#bfe6ff' }, ab: ['dust', 'dash'], st: 'T11 A10 S7 G7', leg: 'blitzstart', drop: ['trense', 'uWind', 'Steppenwind-Trense', 'T4 A1', '#3d8bd9', '#ffffff', 'wind'], say: 'Der Wind ist mein Freund. Ist er auch deiner?' },
  { id: 'sahar', wi: 2, n: 'Sandsturm-Sultanin', t: 'Herrin der Dünen', h: { coat: '#f6ecd6', mane: '#e9c46a', pat: 'plain', size: 1.04, long: 1, glow: '#ffb34d' }, ab: ['dust', 'stomp'], st: 'T11 A8 S8 G10', leg: 'schatzsucher', drop: ['sattel', 'uSkarab', 'Skarabäus-Sattel', 'A3 G2', '#e0a800', '#3d8bd9', 'scarab'], say: 'Im Sandsturm findet mich niemand!' },
  { id: 'koralle', wi: 3, n: 'Koralle', t: 'Tanzt auf den Wellen', h: { coat: '#ffd8de', mane: '#2bb5c9', pat: 'dapple', size: 1, long: 1, glow: '#7fdcc4' }, ab: ['herd', 'dash'], st: 'T10 A10 S9 G10', leg: 'magnetherz', drop: ['pad', 'uPerl', 'Perlmutt-Schabracke', 'G4 A1', '#f4fbff', '#ffb3d9', 'pearl'], say: 'Die Krabben sind meine Freunde – pass auf!' },
  { id: 'morag', wi: 4, n: 'Kelpie Morag', t: 'Das Nebelross aus dem See', h: { coat: '#6f7c8a', mane: '#24323f', pat: 'dapple', size: 1.08, long: 1, feather: 1, glow: '#9ad0ff' }, ab: ['fog', 'stomp'], st: 'T10 A12 S9 G8 P4', leg: 'herzschlag', drop: ['helm', 'uDistel', 'Distelkronen-Helm', 'P4 A2', '#7b3fa0', '#c58cff', 'thistle'], say: 'Wenn der Nebel kommt, bin ich schon weg …' },
  { id: 'rosso', wi: 5, n: 'Capitano Rosso', t: 'Sieger von hundert Palios', h: { coat: '#b8442a', mane: '#3a1a10', pat: 'blaze', size: 1.06, glow: '#ff6b4a' }, ab: ['dash', 'shield'], st: 'T13 A9 S10 G8', leg: 'goldhuf', drop: ['jacke', 'uPalio', 'Palio-Siegerjacke', 'A4 G2', '#c0392b', '#ffd23f', 'palio'], say: 'Avanti! Niemand schlägt den Capitano!' },
  { id: 'frost', wi: 6, n: 'Frostmähne', t: 'Ihr Atem wird zu Eis', h: { coat: '#eef6ff', mane: '#a7e3ff', pat: 'plain', size: 1.08, long: 1, glow: '#bfefff' }, ab: ['herd', 'fog'], st: 'T11 A13 S9 G9 P5', leg: 'schutzengel', drop: ['shoe', 'uFrost', 'Eiskristall-Hufeisen', 'T4 P3', '#bfefff', '#ffffff', 'frost'], say: 'Brrr … hoffentlich frieren deine Hufe nicht fest!' },
  { id: 'tornado', wi: 7, n: 'Mustang Tornado', t: 'Wirbelt jeden Staub auf', h: { coat: '#8a5330', mane: '#f6f1ea', pat: 'pinto', size: 1.06, socks: 1, glow: '#e3b07c' }, ab: ['dash', 'herd', 'dust'], st: 'T14 A10 S12 G8', leg: 'quelle', drop: ['stiefel', 'uSheriff', 'Sheriff-Sternenstiefel', 'S4 T2', '#7a4a2b', '#ffd23f', 'stars'], say: 'Yeehaw! Fang mich doch!' },
  { id: 'hanami', wi: 8, n: 'Hanami', t: 'Der Geist der Kirschblüte', h: { coat: '#fff0f5', mane: '#ff9ec7', pat: 'plain', size: 1, long: 1, glow: '#ffc7da' }, ab: ['fog', 'shield'], st: 'T12 A11 S12 G11', leg: 'zeitfee', drop: ['mane', 'uSakura', 'Kirschblüten-Mähne', 'G5 S2', '#ffc7da', '#ffffff', 'blossom'], say: 'Siehst du die Blüten? Sie tanzen für mich.' },
  { id: 'zuri', wi: 9, n: 'Zuri', t: 'Das schnellste Zebra der Savanne', h: { coat: '#f6f3ee', mane: '#1d1c24', pat: 'zebra', pc: '#1d1c24', size: 1, glow: '#ffd86b' }, ab: ['herd', 'dash'], st: 'T14 A13 S11 G9', leg: 'regenbogen', drop: ['wraps', 'uZebra', 'Savannen-Gamaschen', 'P4 S4', '#f6f3ee', '#1d1c24', 'zebra'], say: 'Streifen machen schnell – wusstest du das nicht?' },
  { id: 'yara', wi: 10, n: 'Jaguarschatten Yara', t: 'Lautlos im Regenwald', h: { coat: '#2a2a30', mane: '#0b0b10', pat: 'dots', pc: '#55556a', size: 1.04, glow: '#3cc46b' }, ab: ['fog', 'stomp', 'dash'], st: 'T14 A12 S13 G11 P5', leg: 'kristall', drop: ['hand', 'uSmaragd', 'Smaragd-Handschuhe', 'G6 A2', '#2fbf6a', '#b8ffd8', 'glow'], say: 'Psst … hörst du mich kommen?' },
  { id: 'etoile', wi: 11, n: 'Madame Étoile', t: 'Der Star von Paris', h: { coat: '#ffffff', mane: '#efe4d0', pat: 'plain', size: 1.08, long: 1, glow: '#fff3b0' }, ab: ['shield', 'dash', 'stomp'], st: 'T15 A13 S13 G13 P5', leg: 'sternschweif', drop: ['helm', 'uKrone', 'Eiffel-Sternenkrone', 'P5 G3', '#ffd23f', '#fff3b0', 'starcrown'], say: 'Bonsoir! Heute Nacht glänzt nur eine – moi!' },
  { id: 'hekla', wi: 12, n: 'Vulkanross Hekla', t: 'Glüht wie Lava', h: { coat: '#3a3a40', mane: '#ff6a2a', pat: 'plain', size: 1.1, long: 1, glow: '#ff8a2a' }, ab: ['stomp', 'fog', 'dash'], st: 'T15 A14 S13 G11 P6', leg: 'funkenregen', drop: ['shoe', 'uLava', 'Lava-Hufeisen', 'T5 S3', '#ff6a2a', '#ffd23f', 'fire'], say: 'Heiß, heißer, Hekla!' },
  { id: 'paddy', wi: 13, n: 'Kobold-Pony Paddy', t: 'Klein, frech und voller Glück', h: { coat: '#7a4a2b', mane: '#3cc46b', pat: 'blaze', size: .86, glow: '#3cc46b' }, ab: ['shield', 'dash', 'herd'], st: 'T13 A14 S12 G16', leg: 'schatzsucher', drop: ['acc', 'uKlee', 'Glücksklee-Anstecker', 'G6 A2', '#3cc46b', '#ffd23f', 'clover'], say: 'Hihi! Am Ende vom Regenbogen wartet mein Gold!' },
  { id: 'tulpa', wi: 14, n: 'Prinzessin Tulpa', t: 'Blüht in allen Farben', h: { coat: '#ff9a4a', mane: '#fff3b0', pat: 'plain', size: 1, long: 1, glow: '#ffb34d' }, ab: ['stomp', 'dash'], st: 'T16 A14 S13 G13', leg: 'freundschaft', drop: ['pad', 'uTulpe', 'Tulpenmeer-Schabracke', 'G5 A3', '#ff6b9a', '#ffd23f', 'tulips'], say: 'Holz-Clogs fliegen gleich – hüpf schön!' },
  { id: 'gipfel', wi: 15, n: 'Gipfelstürmerin', t: 'Klettert höher als jede Ziege', h: { coat: '#8a5a3a', mane: '#f6f1ea', pat: 'socks', size: 1.02, socks: 1, glow: '#ffffff' }, ab: ['herd', 'fog', 'stomp'], st: 'T15 A17 S15 G12 P6', leg: 'herzschlag', drop: ['helm', 'uEdel', 'Edelweiß-Helm', 'P6 A3', '#ffffff', '#ffe066', 'edelweiss'], say: 'Hoch hinaus? Ich war schon oben!' },
  { id: 'pegasos', wi: 16, n: 'Pegasos', t: 'Das geflügelte Pferd vom Olymp', h: { coat: '#ffffff', mane: '#dcefff', pat: 'plain', size: 1.08, long: 1, wings: '#ffffff', glow: '#bfe6ff' }, ab: ['shield', 'dash', 'stomp'], st: 'T17 A15 S18 G13 P6', leg: 'wolkenlauf', drop: ['sattel', 'uFluegel', 'Pegasus-Flügelsattel', 'S5 A3', '#ffffff', '#bfe6ff', 'wings'], say: 'Wer fliegen kann, muss nicht springen …' },
  { id: 'herbst', wi: 17, n: 'Herbstfeuer', t: 'Mähne wie buntes Laub', h: { coat: '#c8743a', mane: '#d8592a', pat: 'blaze', size: 1.05, long: 1, glow: '#f0a030' }, ab: ['fog', 'stomp', 'herd'], st: 'T17 A16 S15 G14 P6', leg: 'kristall', drop: ['jacke', 'uAhorn', 'Ahornblatt-Jacke', 'A6 T3', '#d8592a', '#ffd23f', 'leaves'], say: 'Raschel, raschel – das ist mein Laubsturm!' },
  { id: 'viento', wi: 18, n: 'Viento', t: 'Der Geist der Gauchos', h: { coat: '#a39a92', mane: '#1f1712', pat: 'dapple', size: 1.04, glow: '#e9dcc0' }, ab: ['dash', 'dust', 'herd'], st: 'T19 A16 S15 G13 P6', leg: 'blitzstart', drop: ['hand', 'uGaucho', 'Gaucho-Handschuhe', 'G6 T3', '#8a5530', '#e9dcc0', 'stripes'], say: '¡Vamos! Die Pampa gehört mir!' },
  { id: 'red', wi: 19, n: 'Brumby Red', t: 'König des roten Sandes', h: { coat: '#b5563c', mane: '#3a1a10', pat: 'plain', size: 1.06, glow: '#ff9f43' }, ab: ['dash', 'stomp', 'herd'], st: 'T19 A18 S16 G13 P7', leg: 'sturm', drop: ['stiefel', 'uOutback', 'Outback-Abenteuerstiefel', 'S6 A3', '#b5563c', '#ffd86b', 'glitter'], say: 'Hier draußen bin ich der Schnellste, Mate!' },
  { id: 'rani', wi: 20, n: 'Maharani Rani', t: 'Mit Juwelen geschmückt', h: { coat: '#fff2e6', mane: '#c0392b', pat: 'plain', size: 1.04, long: 1, glow: '#ffd23f' }, ab: ['shield', 'dust', 'stomp'], st: 'T18 A17 S17 G17 P7', leg: 'kristall', drop: ['trense', 'uJuwel', 'Juwelen-Trense', 'T6 G3', '#c0392b', '#ffd23f', 'jewel'], say: 'Meine Juwelen funkeln heller als deine Münzen!' },
  { id: 'long', wi: 21, n: 'Drachenpferd Long', t: 'Halb Pferd, halb Drache', h: { coat: '#3aa67a', mane: '#ffd23f', pat: 'dapple', size: 1.1, long: 1, glow: '#7fdcc4' }, ab: ['fog', 'dash', 'shield'], st: 'T20 A18 S18 G15 P8', leg: 'funkenregen', drop: ['wraps', 'uSchuppe', 'Drachenschuppen-Gamaschen', 'P6 S5', '#3aa67a', '#ffd23f', 'scales'], say: 'Der Nebel ist mein Mantel!' },
  { id: 'lunaria', wi: 22, n: 'Einhornkönigin Lunaria', t: 'Herrscherin des Zauberwaldes', h: { coat: '#f6f0ff', mane: 'rainbow', pat: 'plain', size: 1.08, long: 1, horn: 1, glow: '#e0c3ff' }, ab: ['shield', 'fog', 'stomp', 'dash'], st: 'T20 A20 S20 G18 P8', leg: 'zeitfee', drop: ['trense', 'uHorn', 'Einhorn-Horn', 'ALL3 S2', '#ffffff', '#ffd23f', 'unicorn'], say: 'Nur wer ein reines Herz hat, kann mich einholen.' },
  { id: 'aurelion', wi: 23, n: 'Sternenhengst Aurelion', t: 'Er wohnt zwischen den Sternen', h: { coat: '#fff8dc', mane: '#ffd23f', pat: 'plain', size: 1.12, long: 1, horn: 1, wings: '#fff3b0', glow: '#fff3b0' }, ab: ['shield', 'fog', 'stomp', 'dash', 'herd'], st: 'T22 A22 S22 G20 P9', leg: 'sternschweif', drop: ['acc', 'uMantel', 'Sternenmantel', 'ALL4', '#1b1b4a', '#ffd23f', 'starcape'], say: 'Bis zu den Sternen und zurück – schaffst du das?' }
];
const BOSS = Object.fromEntries(BOSSES.map(b => [b.id, b]));
BOSSES.forEach(b => {
  defLoot(b.drop[0], [[b.drop[1], b.drop[2], b.drop[3], b.drop[4], b.drop[5], b.drop[6], b.leg]], { src: 'boss', boss: b.id });
  b.hid = 'b_' + b.id;
  const H = Object.assign({ id: b.hid, breed: b.n, n: b.n, price: -2, gems: 0, s: b.st, perk: 'leg', leg: b.leg, pd: `Bosspferd · ${LEGFX[b.leg].n}: ${LEGFX[b.leg].d(1)}`, boss: b.id }, b.h);
  H.st = st(b.st); HORSE[H.id] = H;
});

// ---------- Gemeinsame Abenteuer (Raids, wöchentlich wechselnd) ----------
const RAIDS = [
  { id: 'frost', n: 'Eiskönigin Nimbra', w: 'norway', col: '#7fb6e0', d: 'Ein riesiges Frostross hat den Fjord eingefroren. Nur zusammen könnt ihr es aufhalten!', h: { coat: '#e6f4ff', mane: '#9ad0ff', pat: 'plain', size: 1.15, long: 1, glow: '#bfefff', horn: 1 }, ab: ['fog', 'herd', 'stomp'],
    set: ['Frostköniginnen-Set', [['helm', 'xFrost1', 'Frostkrone', 'P5 A3', '#bfefff', '#ffffff', 'frostcrown', 'schutzengel'], ['jacke', 'xFrost2', 'Eispalast-Jacke', 'A6 P3', '#7fb6e0', '#ffffff', 'snow', 'quelle'], ['pad', 'xFrost3', 'Nordlicht-Schabracke', 'G5 A3', '#1b2b5a', '#7fffd4', 'aurora', 'zeitfee'], ['mane', 'xFrost4', 'Eiszapfen-Mähne', 'G4 P3', '#e6f4ff', '#9ad0ff', 'frost', 'herzschlag']]] },
  { id: 'sturm', n: 'Sturmross Zephyr', w: 'steppe', col: '#8a7ad0', d: 'Ein Sturm-Pferd jagt über die Steppe und bläst alle Jurten um. Holt es gemeinsam ein!', h: { coat: '#c9b8ff', mane: '#5b4aa0', pat: 'dapple', size: 1.15, long: 1, glow: '#c9b8ff', wings: '#e8e0ff' }, ab: ['dash', 'dust', 'stomp'],
    set: ['Sturmreiterinnen-Set', [['helm', 'xSturm1', 'Sturmfeder-Helm', 'P4 T3', '#5b4aa0', '#bfe6ff', 'plume', 'blitzstart'], ['stiefel', 'xSturm2', 'Wolkenläufer-Stiefel', 'S5 T3', '#e8e0ff', '#5b4aa0', 'glitter', 'wolkenlauf'], ['wraps', 'xSturm3', 'Blitz-Gamaschen', 'P5 S4', '#3d3a6a', '#ffe066', 'lightning', 'sturm'], ['sattel', 'xSturm4', 'Donnerwolken-Sattel', 'A6 T3', '#5a5f8a', '#ffe066', 'storm', 'sturm']]] },
  { id: 'lava', n: 'Feuerhengst Ignis', w: 'iceland', col: '#ff6a2a', d: 'Aus dem Vulkan ist ein glühender Hengst gestiegen. Mit vereinten Kräften kühlt ihr ihn ab!', h: { coat: '#4a2a22', mane: '#ff6a2a', pat: 'plain', size: 1.18, long: 1, glow: '#ff8a2a' }, ab: ['stomp', 'fog', 'dash'],
    set: ['Phönix-Set', [['mane', 'xLava1', 'Phönix-Mähne', 'G5 T3', '#ff6a2a', '#ffd23f', 'flame', 'phoenix'], ['helm', 'xLava2', 'Feuerfeder-Helm', 'P5 G3', '#ff8a2a', '#ffd23f', 'phoenix', 'phoenix'], ['pad', 'xLava3', 'Glut-Schabracke', 'G5 T3', '#7a1a10', '#ff9f43', 'flame', 'funkenregen'], ['hand', 'xLava4', 'Vulkan-Handschuhe', 'G6 T2', '#ff6a2a', '#ffe066', 'glow', 'funkenregen']]] },
  { id: 'mond', n: 'Mondschatten', w: 'forest', col: '#7b61ff', d: 'Ein Schattenpferd hat den Mond verschluckt. Bringt das Licht zusammen zurück!', h: { coat: '#2a2450', mane: '#b48cff', pat: 'dots', pc: '#5a4a9a', size: 1.15, long: 1, glow: '#b48cff', horn: 1 }, ab: ['fog', 'shield', 'herd'],
    set: ['Mondlicht-Set', [['acc', 'xMond1', 'Mondsichel-Tiara', 'G5 S3', '#fff3b0', '#c9b8ff', 'moon', 'kristall'], ['jacke', 'xMond2', 'Sternennacht-Jacke', 'A6 G3', '#1b1b4a', '#ffe066', 'stars', 'sternschweif'], ['wraps', 'xMond3', 'Galaxie-Gamaschen', 'P5 S4', '#2a1a5e', '#ff8fd1', 'glitter', 'zeitfee'], ['trense', 'xMond4', 'Mondlicht-Trense', 'T6 G3', '#c9b8ff', '#fff3b0', 'stars', 'magnetherz']]] },
  { id: 'meer', n: 'Wellenkelpie Marina', w: 'greece', col: '#2bb5c9', d: 'Ein Meerespferd lässt riesige Wellen über die Inseln rollen. Reitet gemeinsam dagegen an!', h: { coat: '#7fdcc4', mane: '#1f8fd0', pat: 'dapple', size: 1.16, long: 1, glow: '#7fe3ff' }, ab: ['herd', 'dash', 'fog'],
    set: ['Meeresprinzessinnen-Set', [['helm', 'xMeer1', 'Muschelkrone', 'P5 G3', '#ffb3c6', '#ffffff', 'shell', 'magnetherz'], ['pad', 'xMeer2', 'Wellen-Schabracke', 'G5 A3', '#1f8fd0', '#bfefff', 'wave', 'quelle'], ['mane', 'xMeer3', 'Perlenmeer-Mähne', 'G5 A3', '#ffffff', '#bfefff', 'pearls', 'schatzsucher'], ['stiefel', 'xMeer4', 'Korallen-Stiefel', 'S5 A3', '#ff7f7f', '#ffd1dc', 'glitter', 'regenbogen']]] },
  { id: 'sonne', n: 'Sonnenphönix Sahar', w: 'desert', col: '#ffb34d', d: 'Ein Sonnenross brennt so hell, dass die Oasen austrocknen. Zusammen bringt ihr den Schatten zurück!', h: { coat: '#ffe8a8', mane: '#ff9f1c', pat: 'plain', size: 1.16, long: 1, glow: '#ffd23f', wings: '#ffd86b' }, ab: ['dust', 'stomp', 'shield'],
    set: ['Sonnengold-Set', [['helm', 'xSonne1', 'Sonnenkrone', 'P5 G3', '#ffd23f', '#ff9f1c', 'suncrown', 'goldhuf'], ['jacke', 'xSonne2', 'Goldfeder-Jacke', 'A6 G3', '#ffcf3f', '#fff3b0', 'glitter', 'goldhuf'], ['shoe', 'xSonne3', 'Sonnen-Hufeisen', 'T5 G3', '#ffd23f', '#ffffff', 'sun', 'sternschweif'], ['sattel', 'xSonne4', 'Sonnenstrahl-Sattel', 'A6 G3', '#e0a800', '#fff3b0', 'glitter', 'schatzsucher']]] }
];
RAIDS.forEach(rd => {
  rd.set[1].forEach(r => defLoot(r[0], [[r[1], r[2], r[3], r[4], r[5], r[6], r[7]]], { src: 'raid', raid: rd.id }));
  rd.items = rd.set[1].map(r => r[1]);
  SETS.push({ id: 'raid_' + rd.id, n: rd.set[0], items: rd.items, b3: 'ALL3', bf: 'ALL6', coin: .12, raid: rd.id });
  rd.hid = 'r_' + rd.id; HORSE[rd.hid] = Object.assign({ id: rd.hid, breed: rd.n, n: rd.n, price: -2, st: st('ALL20') }, rd.h);
});
const RAID = Object.fromEntries(RAIDS.map(r => [r.id, r]));

// ---------- Sternenturm ----------
const TOWER_MODS = [
  { id: 'nebel', n: 'Nebel', d: 'Man sieht nicht so weit', bad: 1 },
  { id: 'nacht', n: 'Nacht', d: 'Nur deine Laterne leuchtet', bad: 1 },
  { id: 'gegenwind', n: 'Gegenwind', d: '−10 % Tempo', bad: 1 },
  { id: 'doppelt', n: 'Hindernis-Paare', d: 'Hindernisse kommen oft doppelt', bad: 1 },
  { id: 'muede', n: 'Müde Beine', d: 'Ausdauer sinkt schneller', bad: 1 },
  { id: 'herz', n: 'Ein Herz weniger', d: 'Du startest mit einem Herz weniger', bad: 1 },
  { id: 'flink', n: 'Flinke Tiere', d: 'Tiere laufen schneller auf dich zu', bad: 1 },
  { id: 'rueckenwind', n: 'Rückenwind', d: '+12 % Tempo' },
  { id: 'gold', n: 'Goldregen', d: 'Doppelte Münzen' },
  { id: 'karotten', n: 'Karottenfeld', d: 'Viele Karotten auf der Strecke' }
];
const TOWER_MOD = Object.fromEntries(TOWER_MODS.map(m => [m.id, m]));
defLoot('helm', [['tTurm1', 'Turmwächterinnen-Helm', 'P6 A3', '#7b61ff', '#fff3b0', 'starcrown', 'herzschlag']], { src: 'tower', floor: 25 });
defLoot('trense', [['tTurm2', 'Mondsichel-Trense', 'T6 S3', '#c9b8ff', '#fff3b0', 'stars', 'blitzstart']], { src: 'tower', floor: 50 });
defLoot('pad', [['tTurm3', 'Sternenturm-Schabracke', 'G6 A4', '#1b1b4a', '#ffe066', 'galaxy', 'sternschweif']], { src: 'tower', floor: 75 });
defLoot('shoe', [['tTurm4', 'Kometen-Hufeisen', 'T7 S3', '#bfe6ff', '#ffffff', 'stardust', 'sturm']], { src: 'tower', floor: 100 });
defLoot('jacke', [['tTurm5', 'Nordstern-Jacke', 'A8 G3', '#2e3b8c', '#ffe066', 'stars', 'schutzengel']], { src: 'tower', floor: 125 });
defLoot('stiefel', [['tTurm6', 'Himmelsleiter-Stiefel', 'S8 T3', '#c9b8ff', '#ffffff', 'glitter', 'wolkenlauf']], { src: 'tower', floor: 150 });
defLoot('mane', [['tTurm7', 'Galaxie-Mähne', 'G7 S3', '#2a1a5e', '#ff8fd1', 'starmane', 'kristall']], { src: 'tower', floor: 175 });
defLoot('acc', [['tTurm8', 'Heiligenschein der Unendlichkeit', 'ALL5', '#fff3b0', '#ffffff', 'halo', 'phoenix']], { src: 'tower', floor: 200, myth: 1 });
const TOWER_UNIQ = ITEM_LIST.filter(i => i.src === 'tower').map(i => i.id);

// ---------- Saison (jeden Monat neu) ----------
const SEASON_ITEMS = [
  ['pad', 'sJan', 'Schneekristall-Schabracke', 'G5 A3', '#e6f4ff', '#7fb6e0', 'snow', 'schutzengel'],
  ['trense', 'sFeb', 'Herzensbrecher-Trense', 'T5 G3', '#ff5fa2', '#ffffff', 'hearts', 'freundschaft'],
  ['mane', 'sMar', 'Frühlingswind-Mähne', 'G5 S3', '#9fe6d2', '#ff9ec7', 'blossom', 'zeitfee'],
  ['helm', 'sApr', 'Goldhasen-Helm', 'P5 S3', '#fff3b0', '#ffb3d9', 'bunny', 'regenbogen'],
  ['acc', 'sMai', 'Rosenkranz der Blütenkönigin', 'G5 A3', '#ff6b9a', '#7fdc8c', 'flowers', 'quelle'],
  ['jacke', 'sJun', 'Mittsommer-Sonnenjacke', 'A6 T3', '#ffe066', '#ff9f43', 'flowers2', 'blitzstart'],
  ['shoe', 'sJul', 'Muschelglanz-Hufeisen', 'T5 G3', '#ffb3c6', '#ffffff', 'stardust', 'magnetherz'],
  ['pad', 'sAug', 'Sternschnuppen-Schabracke', 'G6 S3', '#0d1440', '#ffe066', 'galaxy', 'sternschweif'],
  ['stiefel', 'sSep', 'Erntegold-Stiefel', 'S5 G3', '#e8902a', '#ffd23f', 'glitter', 'goldhuf'],
  ['acc', 'sOkt', 'Fledermaus-Zauberumhang', 'S5 G3', '#3b1f4a', '#ff9f43', 'cape', 'phoenix'],
  ['wraps', 'sNov', 'Laternenlicht-Gamaschen', 'P5 S3', '#7b61ff', '#ffe066', 'lightning', 'schutzengel'],
  ['sattel', 'sDez', 'Polarstern-Sattel', 'A6 T3', '#c0392b', '#ffffff', 'glitter', 'kristall']
];
SEASON_ITEMS.forEach(r => defLoot(r[0], [[r[1], r[2], r[3], r[4], r[5], r[6], r[7]]], { src: 'season' }));
const SEASON_XP = 250, SEASON_TIERS = 40;
function seasonReward(t) { // t = 1..40
  if (t === 40) return { k: 'item', n: 'Saison-Legendär' };
  if (t % 10 === 0) return { k: 'chest', v: t >= 30 ? 'gold' : 'saison', n: t >= 30 ? 'Goldtruhe' : 'Saisontruhe' };
  if (t % 5 === 0) return { k: 'gems', v: 2 + t / 5, n: `${2 + t / 5} Edelsteine` };
  if (t % 4 === 1) return { k: 'mat', v: { perle: 2 + Math.floor(t / 10) }, n: `${2 + Math.floor(t / 10)} Glitzerperlen` };
  if (t % 4 === 2) return { k: 'mat', v: { staub: 20 + t * 2 }, n: `${20 + t * 2} Sternenstaub` };
  if (t % 4 === 3 && t > 10) return { k: 'mat', v: { mond: 1 + Math.floor(t / 15) }, n: `${1 + Math.floor(t / 15)} Mondstein` };
  return { k: 'coins', v: 300 + t * 60, n: `${fmt(300 + t * 60)} Münzen` };
}

// ---------- Truhen ----------
// w = Gewichte für Gewöhnlich … Mythisch, g = so viele Teile sind sicher, p = Chance für jeden weiteren Platz
const CHESTS = {
  holz: { n: 'Holztruhe', col: '#b5793d', p: .5, w: [0, 64, 30, 6, 0, 0], items: [1, 1], mats: { staub: [6, 14] }, coins: [80, 220] },
  silber: { n: 'Silbertruhe', col: '#c0c8d4', p: .6, w: [0, 30, 48, 21.5, .5, 0], items: [1, 2], mats: { staub: [14, 28], perle: [1, 2] }, coins: [200, 500] },
  gold: { n: 'Goldtruhe', col: '#ffc53d', g: 1, p: .5, w: [0, 0, 57, 41, 1.8, .2], items: [2, 2], mats: { staub: [30, 60], perle: [2, 3], mond: [0, 1] }, coins: [500, 1100] },
  boss: { n: 'Bosstruhe', col: '#e8457a', p: .5, w: [0, 26, 49, 24.5, .5, 0], items: [1, 2], mats: { staub: [15, 30], faden: [1, 2] }, coins: [300, 700] },
  turm: { n: 'Turmtruhe', col: '#7b61ff', p: .5, w: [0, 22, 49, 28, 1, 0], items: [1, 2], mats: { staub: [20, 40], mond: [1, 2] }, coins: [300, 800] },
  raid: { n: 'Abenteuertruhe', col: '#22a596', g: 1, p: .75, w: [0, 0, 46, 51, 2.6, .4], items: [2, 3], mats: { staub: [40, 80], einhorn: [2, 4], perle: [2, 4] }, coins: [800, 1600] },
  saison: { n: 'Saisontruhe', col: '#ff5fa2', p: .6, w: [0, 14, 48, 36.3, 1.5, .2], items: [1, 2], mats: { staub: [25, 50], perle: [1, 3] }, coins: [400, 900] }
};

// ---------- Schmiede ----------
function upgradeCostOf(r, up) { return { staub: 9 * (up + 1) * r, coins: 200 * (up + 1) * r }; }
const REFINE = [null, null, { mond: 1, staub: 30 }, { mond: 2, staub: 60, perle: 2 }, { mond: 14, faden: 16, einhorn: 10 }, { mond: 20, einhorn: 16, phoenix: 3 }];
function rerollCostOf(r) { return { faden: r - 1, staub: 15 * r }; }
const ENCH = [
  { id: 'funkel', n: 'Funkelzauber', d: '+4 % Münzen', b: { coin: 4 }, lvl: 1, cost: { perle: 2 } },
  { id: 'flink', n: 'Flinkzauber', d: '+2 Tempo', b: { st: 'T2' }, lvl: 1, cost: { perle: 2 } },
  { id: 'feder', n: 'Federzauber', d: '+2 Sprungkraft', b: { st: 'S2' }, lvl: 2, cost: { perle: 2 } },
  { id: 'atem', n: 'Atemzauber', d: '+2 Ausdauer', b: { st: 'A2' }, lvl: 2, cost: { perle: 2 } },
  { id: 'schild', n: 'Schildzauber', d: '+2 Schutz', b: { st: 'P2' }, lvl: 3, cost: { perle: 3 } },
  { id: 'klee', n: 'Kleezauber', d: '+2 Glück', b: { st: 'G2' }, lvl: 3, cost: { perle: 3 } },
  { id: 'schatz', n: 'Schatzzauber', d: '+8 % Beute-Glück', b: { loot: 8 }, lvl: 4, cost: { perle: 4, faden: 1 } },
  { id: 'stern', n: 'Sternzauber', d: '+8 % Boss-Schaden', b: { boss: 8 }, lvl: 5, cost: { perle: 4, faden: 1 } },
  { id: 'weise', n: 'Weisheitszauber', d: '+10 % Pferde-Erfahrung', b: { xp: 10 }, lvl: 6, cost: { perle: 5, mond: 1 } },
  { id: 'sammel', n: 'Sammelzauber', d: '+10 % Materialien', b: { mat: 10 }, lvl: 7, cost: { perle: 5, mond: 1 } },
  { id: 'saison', n: 'Saisonzauber', d: '+6 % Saisonpunkte', b: { season: 6 }, lvl: 8, cost: { perle: 6, faden: 2 } },
  { id: 'regenb', n: 'Regenbogenzauber', d: '+1 auf alle Werte', b: { st: 'ALL1' }, lvl: 10, cost: { perle: 8, faden: 3, einhorn: 1 } }
];
const ENCHANT = Object.fromEntries(ENCH.map(e => [e.id, e]));
const ENCH_MUL = 12; // so viel mehr Perlen als früher kostet der erste Zauber jeder Art

// ---------- Berufe & Werkstatt ----------
const PROFS = [
  { id: 'sammel', n: 'Sammlerin', d: l => `+${l * 5} % Materialien aus Rennen`, ico: 'staub' },
  { id: 'schneid', n: 'Schneiderin', d: l => `Verzaubert Kleidung bis Stufe ${l} · Rezepte für Kleidung`, ico: 'jacke' },
  { id: 'sattl', n: 'Sattlerin', d: l => `Verzaubert Pferdezubehör bis Stufe ${l} · Rezepte für Zubehör`, ico: 'sattel' }
];
const PROF_XP = [0, 0, 40, 110, 220, 380, 600, 900, 1300, 1800, 2500];
// Herstellbare Sachen (kommen als „Episch“, Meisterstücke als „Legendär“)
defLoot('helm', [['cHelm', 'Wolkenwoll-Mütze', 'P4 A2', '#e8f4ff', '#ff8fbf', 'pompom', '']], { src: 'craft', r0: 3 });
defLoot('jacke', [['cJacke', 'Glitzerfaden-Jacke', 'A5 G2', '#ff8fd1', '#ffffff', 'glitter', '']], { src: 'craft', r0: 3 });
defLoot('hose', [['cHose', 'Sternenstaub-Leggings', 'T5 S3', '#2e3b8c', '#ffe066', 'stars', '']], { src: 'craft', r0: 3 });
defLoot('stiefel', [['cStiefel', 'Feenschritt-Stiefel', 'S6 G2', '#c9a7f0', '#fff3b0', 'glitter', '']], { src: 'craft', r0: 3 });
defLoot('hand', [['cHand', 'Mondlicht-Handschuhe', 'G6 A2', '#c9b8ff', '#ffffff', 'glow', '']], { src: 'craft', r0: 3 });
defLoot('acc', [['cMeister1', 'Meisterinnen-Umhang', 'ALL3 A2', '#e8457a', '#ffd23f', 'cape', 'regenbogen']], { src: 'craft', r0: 4 });
defLoot('pad', [['cPad', 'Kuschelfell-Schabracke', 'G4 A3', '#fff0dc', '#c9a06e', 'dots', '']], { src: 'craft', r0: 3 });
defLoot('trense', [['cTrense', 'Leuchtband-Trense', 'T5 G2', '#7fdcc4', '#ffffff', 'glitter', '']], { src: 'craft', r0: 3 });
defLoot('sattel', [['cSattel', 'Wolkenleder-Sattel', 'A6 T2', '#f4f6ff', '#a7e3ff', 'glitter', '']], { src: 'craft', r0: 3 });
defLoot('wraps', [['cWraps', 'Blitzgamaschen', 'P5 S4', '#ffe066', '#3d3a6a', 'lightning', '']], { src: 'craft', r0: 3 });
defLoot('shoe', [['cShoe', 'Regenbogen-Hufeisen', 'T6 G3', '#ff6b9a', '#6bd3ff', 'rainbow', '']], { src: 'craft', r0: 3 });
defLoot('sattel', [['cMeister2', 'Kronjuwelen-Sattel', 'ALL3 A3', '#7b61ff', '#ffd23f', 'jewel', 'kristall']], { src: 'craft', r0: 4 });
const RECIPES = [
  // Leckereien (wirken 3 Rennen lang)
  { id: 'eMuenz', kind: 'buff', n: 'Goldklee-Leckerli', d: '+25 % Münzen für 3 Rennen', b: { coin: 25 }, prof: 'sammel', lvl: 1, cost: { perle: 2, staub: 15 } },
  { id: 'eXp', kind: 'buff', n: 'Hafer-Power-Riegel', d: '+50 % Pferde-Erfahrung für 3 Rennen', b: { xp: 50 }, prof: 'sammel', lvl: 2, cost: { perle: 1, staub: 25 } },
  { id: 'eBeute', kind: 'buff', n: 'Schatzkarte', d: '+40 % Beute-Glück für 3 Rennen', b: { loot: 40 }, prof: 'sammel', lvl: 3, cost: { faden: 1, staub: 30 } },
  { id: 'eBoss', kind: 'buff', n: 'Funkelpulver', d: '+30 % Boss-Schaden für 3 Rennen', b: { boss: 30 }, prof: 'sammel', lvl: 4, cost: { perle: 2, mond: 1 } },
  // Truhen
  { id: 'kHolz', kind: 'chest', v: 'holz', n: 'Holztruhe bauen', d: 'Eine Truhe voller Überraschungen', prof: 'sammel', lvl: 1, cost: { staub: 60 } },
  { id: 'kSilber', kind: 'chest', v: 'silber', n: 'Silbertruhe bauen', d: 'Mehr Glück auf seltene Sachen', prof: 'sammel', lvl: 5, cost: { staub: 120, perle: 3, mond: 1 } },
  // Kleidung
  { id: 'rHelm', kind: 'item', v: 'cHelm', prof: 'schneid', lvl: 1, cost: { staub: 40, perle: 2 }, coins: 800 },
  { id: 'rJacke', kind: 'item', v: 'cJacke', prof: 'schneid', lvl: 2, cost: { staub: 60, perle: 3 }, coins: 1500 },
  { id: 'rHose', kind: 'item', v: 'cHose', prof: 'schneid', lvl: 4, cost: { staub: 80, perle: 3, faden: 1 }, coins: 3000 },
  { id: 'rStiefel', kind: 'item', v: 'cStiefel', prof: 'schneid', lvl: 6, cost: { staub: 100, perle: 4, faden: 2 }, coins: 6000 },
  { id: 'rHand', kind: 'item', v: 'cHand', prof: 'schneid', lvl: 8, cost: { staub: 140, perle: 5, mond: 2 }, coins: 10000 },
  { id: 'rMeister1', kind: 'item', v: 'cMeister1', prof: 'schneid', lvl: 10, cost: { staub: 250, faden: 5, einhorn: 3 }, coins: 25000 },
  // Pferdezubehör
  { id: 'rPad', kind: 'item', v: 'cPad', prof: 'sattl', lvl: 1, cost: { staub: 40, perle: 2 }, coins: 800 },
  { id: 'rTrense', kind: 'item', v: 'cTrense', prof: 'sattl', lvl: 2, cost: { staub: 60, perle: 3 }, coins: 1500 },
  { id: 'rSattel', kind: 'item', v: 'cSattel', prof: 'sattl', lvl: 4, cost: { staub: 80, perle: 3, faden: 1 }, coins: 3000 },
  { id: 'rWraps', kind: 'item', v: 'cWraps', prof: 'sattl', lvl: 6, cost: { staub: 100, perle: 4, faden: 2 }, coins: 6000 },
  { id: 'rShoe', kind: 'item', v: 'cShoe', prof: 'sattl', lvl: 8, cost: { staub: 140, perle: 5, mond: 2 }, coins: 10000 },
  { id: 'rMeister2', kind: 'item', v: 'cMeister2', prof: 'sattl', lvl: 10, cost: { staub: 250, faden: 5, einhorn: 3 }, coins: 25000 }
];

// ---------- Talente (jedes Pferd hat eigene Punkte) ----------
const TALENTS = [
  { id: 'wind', n: 'Wind', col: '#e8457a', d: 'Schneller laufen', nodes: [
    { id: 'w1', n: 'Leichtfuß', max: 5, tier: 0, d: r => `+${String(r / 2).replace('.', ',')} Tempo`, fx: { st: 'T.5' } },
    { id: 'w2', n: 'Langer Atem', max: 5, tier: 0, d: r => `+${String(r / 2).replace('.', ',')} Ausdauer`, fx: { st: 'A.5' } },
    { id: 'w3', n: 'Turbo-Lunge', max: 3, tier: 1, d: r => `Turbo braucht ${r * 6} % weniger Ausdauer`, fx: { turboSave: .06 } },
    { id: 'w4', n: 'Windschatten', max: 3, tier: 1, d: r => `+${r * 4} % Tempo, wenn jemand vor dir läuft`, fx: { draft: .04 } },
    { id: 'w5', n: 'Startsprint', max: 2, tier: 2, d: r => `Start mit ${r * 2} Sekunden Turbo`, fx: { startTurbo: 2 } },
    { id: 'w6', n: 'Zweiter Wind', max: 3, tier: 2, d: r => `Erholst dich ${r * 15} % schneller von Erschöpfung`, fx: { exhRec: .15 } },
    { id: 'w7', n: 'Sturmläuferin', max: 1, tier: 3, d: () => 'Im Turbo +8 % Tempo und ein Windschweif', fx: { turboSpd: .08 } }
  ] },
  { id: 'feder', n: 'Feder', col: '#7b61ff', d: 'Springen und Schutz', nodes: [
    { id: 'f1', n: 'Sprungfeder', max: 5, tier: 0, d: r => `+${String(r / 2).replace('.', ',')} Sprungkraft`, fx: { st: 'S.5' } },
    { id: 'f2', n: 'Dickes Fell', max: 5, tier: 0, d: r => `+${String(r / 2).replace('.', ',')} Schutz`, fx: { st: 'P.5' } },
    { id: 'f3', n: 'Sanfte Landung', max: 3, tier: 1, d: r => `Zusammenstöße bremsen ${r * 12} % weniger`, fx: { stumble: .12 } },
    { id: 'f4', n: 'Schwebesprung', max: 3, tier: 1, d: r => `Sprünge ${r * 5} % höher`, fx: { jumpH: .05 } },
    { id: 'f5', n: 'Extra-Herz', max: 1, tier: 2, d: () => '+1 Herz', fx: { heart: 1 } },
    { id: 'f6', n: 'Schildmeisterin', max: 3, tier: 2, d: r => `Glitzer-Schild hält ${r * 3} Sekunden länger`, fx: { shieldT: 3 } },
    { id: 'f7', n: 'Pegasus-Herz', max: 1, tier: 3, d: () => 'Ein zusätzlicher Sprung in der Luft', fx: { airJ: 1 } }
  ] },
  { id: 'glueck', n: 'Glück', col: '#e59a00', d: 'Münzen und Beute', nodes: [
    { id: 'g1', n: 'Glückspilz', max: 5, tier: 0, d: r => `+${String(r / 2).replace('.', ',')} Glück`, fx: { st: 'G.5' } },
    { id: 'g2', n: 'Münzspürnase', max: 5, tier: 0, d: r => `+${r * 3} % Münzen`, fx: { coin: 3 } },
    { id: 'g3', n: 'Schatzauge', max: 3, tier: 1, d: r => `+${r * 8} % Beute-Glück`, fx: { loot: 8 } },
    { id: 'g4', n: 'Edelstein-Nase', max: 3, tier: 1, d: r => `Edelsteine ${r * 20} % öfter`, fx: { gem: 20 } },
    { id: 'g5', n: 'Sammlerglück', max: 3, tier: 2, d: r => `+${r * 15} % Materialien`, fx: { mat: 15 } },
    { id: 'g6', n: 'Langer Zauber', max: 3, tier: 2, d: r => `Power-Ups halten ${r} Sekunde${r > 1 ? 'n' : ''} länger`, fx: { pud: 1 } },
    { id: 'g7', n: 'Goldener Huf', max: 1, tier: 3, d: () => 'Jede 10. Münze ist fünfmal so viel wert', fx: { leg: 'goldhuf' } }
  ] }
];
const TNODE = {}; TALENTS.forEach(t => t.nodes.forEach(n => { n.tree = t.id; TNODE[n.id] = n; }));
const HORSE_MAX_LVL = 50, MAX_ASC = 5;
// Talente, die Werte geben, gehen Schritt für Schritt: Stufe 1 sofort, jede weitere fünf Pferdestufen später
const talentLv = (n, r) => n.fx.st ? 1 + (r - 1) * 5 : 1;
function xpNeed(l) { return Math.round(150 * l + 2.5 * l * l); } // bei 15 Rennen am Tag: Stufe 10 nach etwa einer Woche, 20 nach gut einem Monat, 50 nach über einem halben Jahr

// ---------- Heldenstufe (Schwierigkeit) ----------
const HERO_MAX = 10;
const HERO_N = ['Normal', 'Heldin I', 'Heldin II', 'Heldin III', 'Heldin IV', 'Heldin V', 'Heldin VI', 'Heldin VII', 'Heldin VIII', 'Heldin IX', 'Heldin X'];
function heroRec(h) { return h ? 80 + h * 90 : 0; }

// ---------- Erweiterungen: Album, Abzeichen, Missionen ----------
ALBUM.push({ id: 'bosse', n: 'Bosspferde', reward: { gems: 30, coins: 20000 } });
BOSSES.forEach(b => { const s = { id: 'b_' + b.id, page: 'bosse', n: b.n, kind: 'breed', h: b.hid }; STICKERS.push(s); STICKER[s.id] = s; });
RAIDS.forEach(r => { const s = { id: 'x_' + r.id, page: 'bosse', n: r.n, kind: 'breed', h: r.hid }; STICKERS.push(s); STICKER[s.id] = s; });
badgeSet('bossw', 'Abenteuer', 'bossKinds', [1, 5, 12, 24], v => v === 1 ? 'Erstes Bosspferd besiegt' : `${v} verschiedene Bosspferde besiegt`, 'crown', i => ({ gems: 2 + i * 3 }));
badgeSet('tamed', 'Abenteuer', 'tamed', [1, 3, 10, 24], v => v === 1 ? 'Erstes Bosspferd gezähmt' : `${v} Bosspferde gezähmt`, 'heart', i => ({ gems: 3 + i * 4 }));
badgeSet('tower', 'Abenteuer', 'towerBest', [5, 10, 25, 50, 100, 200], v => `Sternenturm Etage ${v}`, 'tower', i => ({ gems: 1 + i * 2, coins: 500 * (i + 1) }));
badgeSet('raids', 'Abenteuer', 'raidKills', [1, 5, 10, 25], v => v === 1 ? 'Erstes gemeinsames Abenteuer' : `${v} gemeinsame Abenteuer`, 'raid', i => ({ gems: 3 + i * 3 }));
badgeSet('legend', 'Schatzkammer', 'legendItems', [1, 5, 10, 25, 50], v => v === 1 ? 'Erstes legendäres Teil' : `${v} legendäre Teile`, 'star', i => ({ gems: 2 + i * 2 }));
badgeSet('mythic', 'Schatzkammer', 'mythicItems', [1, 5, 12], v => v === 1 ? 'Erstes mythisches Teil' : `${v} mythische Teile`, 'star', i => ({ gems: 5 + i * 5 }));
badgeSet('chests', 'Schatzkammer', 'chests', [1, 10, 50, 200], v => v === 1 ? 'Erste Truhe geöffnet' : `${v} Truhen geöffnet`, 'chest');
badgeSet('upgr', 'Schatzkammer', 'upgrades', [1, 10, 50, 150], v => v === 1 ? 'Erstes Teil aufgewertet' : `${v}-mal aufgewertet`, 'anvil');
badgeSet('crafted', 'Werkstatt', 'crafts', [1, 10, 50], v => v === 1 ? 'Erstes Stück hergestellt' : `${v} Stücke hergestellt`, 'anvil');
badgeSet('hlvl', 'Pferde', 'horseLvl', [10, 25, 50], v => `Pferd auf Stufe ${v}`, 'horseshoe', i => ({ gems: 2 + i * 3 }));
badgeSet('asc', 'Pferde', 'ascTotal', [1, 3, 5, 10], v => v === 1 ? 'Erstes Sternenpferd' : `${v} Sterne für deine Pferde`, 'star', i => ({ gems: 5 + i * 3 }));
badgeSet('hero', 'Abenteuer', 'heroMax', [1, 3, 5, 10], v => `Heldenstufe ${v} freigeschaltet`, 'crown', i => ({ gems: 3 + i * 3 }));
badgeSet('season', 'Saison', 'seasonBest', [10, 25, 40], v => `Saisonstufe ${v} erreicht`, 'season', i => ({ gems: 2 + i * 3 }));
MISSIONS.push(
  { k: 'bosswin', n: [1], d: 'Besiege ein Bosspferd', need: () => typeof bossesOpen === 'function' && bossesOpen() > 0 },
  { k: 'towerup', n: [1, 2], d: 'Erklimme {n} Etage(n) im Sternenturm', need: () => S.maxL >= 3 },
  { k: 'raidhit', n: [1], d: 'Reite ein gemeinsames Abenteuer', need: () => !!NET.token && S.maxL >= 5 },
  { k: 'chests', n: [1], d: 'Öffne eine Truhe', need: () => S.maxL >= 2 },
  { k: 'upgrades', n: [1], d: 'Werte ein Teil in der Schmiede auf', need: () => S.maxL >= 3 },
  { k: 'crafts', n: [1], d: 'Stelle etwas in der Werkstatt her', need: () => S.maxL >= 3 }
);
