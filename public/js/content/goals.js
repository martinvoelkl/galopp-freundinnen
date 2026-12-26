'use strict';
// ===================== Sammelalbum, Missionen, Abzeichen, Liga, Advent =====================
const ALBUM = [
  { id: 'rassen', n: 'Pferderassen', reward: { gems: 10 } },
  { id: 'laender', n: 'Länder der Welt', reward: { gems: 15, coins: 5000 } },
  { id: 'staedte', n: 'Städtereise', reward: { gems: 25, coins: 8000 } },
  { id: 'haus', n: 'Riesenhaus', reward: { gems: 10, coins: 3000 } },
  { id: 'events', n: 'Jahreszeiten-Events', reward: { gems: 20 } },
  { id: 'glitzer', n: 'Glitzer-Sticker', reward: { gems: 25, coins: 10000 } }
].filter(p => p.id !== 'staedte' || !CITY_SOON); // solange die Städtereise zu ist, zeigen Album und Abzeichen nichts Unerreichbares
const STICKERS = [];
HORSES.forEach(h => STICKERS.push({ id: 'r_' + h.id, page: 'rassen', n: h.breed, kind: 'breed', h: h.id }));
WORLDS.forEach((w, i) => w.city && CITY_SOON || STICKERS.push({ id: 'l_' + w.id, page: w.haus ? 'haus' : w.city ? 'staedte' : 'laender', n: w.city || w.haus ? w.n : w.land, kind: 'land', wi: i }));
EVENTS.forEach(e => ['land', 'horse', 'motif', 'girl'].forEach((v, k) => STICKERS.push({ id: 'e_' + e.id + k, page: 'events', n: e.n, kind: 'ev_' + v, ev: e.id })));
['horseshoe', 'star', 'heart', 'clover', 'crown', 'unicorn', 'rainbow', 'moon', 'sun', 'butterfly', 'feather', 'gem', 'trophy', 'friends', 'shooting']
  .forEach(m => STICKERS.push({ id: 'g_' + m, page: 'glitzer', n: { horseshoe: 'Goldenes Hufeisen', star: 'Glitzerstern', heart: 'Funkelherz', clover: 'Glücksklee', crown: 'Krönchen', unicorn: 'Einhorn', rainbow: 'Regenbogen', moon: 'Mondsichel', sun: 'Sonnenschein', butterfly: 'Schmetterling', feather: 'Zauberfeder', gem: 'Kristall', trophy: 'Siegerpokal', friends: 'Beste Freundinnen', shooting: 'Sternschnuppe' }[m], kind: 'glitter', m }));
const STICKER = Object.fromEntries(STICKERS.map(s => [s.id, s]));

// Tägliche Missionen (3 pro Tag) – zählen Ereignisse im Spiel
const MISSIONS = [
  { k: 'races', n: [2, 3, 4], d: 'Reite {n} Rennen' }, { k: 'wins', n: [1, 2], d: 'Gewinne {n} Rennen' },
  { k: 'coins', n: [200, 500, 1000], d: 'Sammle {n} Münzen in Rennen', scale: 1 }, { k: 'jumps', n: [15, 30, 50], d: 'Springe {n}-mal' },
  { k: 'brush', n: [1], d: 'Striegle ein Pferd blitzsauber' }, { k: 'feed', n: [2, 3], d: 'Füttere {n}-mal' },
  { k: 'hoof', n: [1], d: 'Kratze alle Hufe aus' }, { k: 'pet', n: [10, 15], d: 'Streichle dein Pferd {n}-mal' },
  { k: 'turbo', n: [10, 20], d: 'Reite {n} Sekunden im Turbo' }, { k: 'perfect', n: [1], d: 'Schaffe ein Rennen ohne Zusammenstoß' },
  { k: 'gems', n: [1, 2], d: 'Finde {n} Edelsteine' }, { k: 'stars3', n: [1], d: 'Hol 3 Sterne in einem Rennen' },
  { k: 'powerups', n: [2, 3], d: 'Sammle {n} Power-Ups' }, { k: 'trick', n: [1, 2], d: 'Lass ein Pferd {n} Tricks zeigen' },
  { k: 'letters', n: [1], d: 'Schreib einen Brief', friend: 1 }, { k: 'gifts', n: [1], d: 'Mach jemandem ein Geschenk', friend: 1 },
  { k: 'visit', n: [1], d: 'Besuche einen anderen Hof', friend: 1 }, { k: 'ghost', n: [1], d: 'Reite gegen einen Geist', friend: 1 },
  { k: 'foalcare', n: [2], d: 'Kümmere dich {n}-mal um ein Fohlen', foal: 1 }
];
const WEEKLY = [
  { k: 'races', n: 20, d: 'Reite diese Woche {n} Rennen' }, { k: 'stars', n: 15, d: 'Hol diese Woche {n} Sterne' },
  { k: 'brush', n: 5, d: 'Striegle diese Woche {n}-mal blitzsauber' }, { k: 'jumps', n: 300, d: 'Springe diese Woche {n}-mal' },
  { k: 'wins', n: 6, d: 'Gewinne diese Woche {n} Rennen' }, { k: 'care', n: 40, d: 'Pflege diese Woche {n}-mal' }
];

// Turnierliga: jede Woche ein Pokal aus 3 Rennen
const LEAGUE = [
  { n: 'Bronze', col: '#c98a4a', need: 700 }, { n: 'Silber', col: '#b8c0cc', need: 1300 }, { n: 'Gold', col: '#ffc53d', need: 2600 },
  { n: 'Platin', col: '#7fe3d8', need: 4200 }, { n: 'Diamant', col: '#a78bff', need: 6000 }
];

// Abzeichen (über 140) – werden aus Vorlagen erzeugt
const BADGES = [];
function badgeSet(cat, n, key, steps, label, ico, reward) { steps.forEach((v, i) => BADGES.push({ id: `${cat}_${v}`, cat: n, key, v, n: label(v), ico, rw: reward ? reward(i) : { coins: 100 * (i + 1) * (i + 1) } })); }
badgeSet('races', 'Rennen', 'races', [1, 10, 25, 50, 100, 250, 500], v => v === 1 ? 'Erstes Rennen' : `${v} Rennen geritten`, 'flag');
badgeSet('wins', 'Siege', 'wins', [1, 10, 25, 50, 100, 250], v => v === 1 ? 'Erster Sieg' : `${v} Siege`, 'trophy');
badgeSet('earned', 'Münzen', 'earned', [1000, 10000, 50000, 100000, 500000, 1000000, 5000000], v => `${v.toLocaleString('de-DE')} Münzen verdient`, 'coin');
badgeSet('stars', 'Sterne', 'starsTotal', [10, 30, 60, 100, 150, 200, 300, 360, 450, 540, 630].filter(v => v <= (CITY_SOON ? NLEV : NALL) * 3), v => `${v} Sterne`, 'star');
WORLDS.forEach((w, i) => w.city && CITY_SOON || BADGES.push({ id: 'world_' + w.id, cat: w.haus ? 'Riesenhaus' : w.city ? 'Städte' : 'Länder', key: 'world', v: i, n: `${w.n} geschafft`, ico: 'flag', rw: { gems: w.haus ? 3 : 1 + Math.floor((w.city ? i - CITY0 + 6 : i) / 6) } }));
badgeSet('wurst', 'Wurstwelt', 'wurst', CITY_SOON ? [] : [22, 222, 1222, 2222], v => `${v.toLocaleString('de-DE')} fliegende Würstchen gefangen`, 'wurst');
badgeSet('horses', 'Pferde', 'horses', [2, 4, 6, 8, 10, 14], v => `${v} Pferde im Stall`, 'horseshoe');
badgeSet('foals', 'Zucht', 'foals', [1, 3, 5, 10, 20], v => v === 1 ? 'Erstes Fohlen' : `${v} Fohlen gezüchtet`, 'heart');
badgeSet('stickers', 'Album', 'stickers', [10, 25, 50, 75, 100, 120].filter(v => v <= STICKERS.length), v => `${v} Sticker gesammelt`, 'book');
badgeSet('gifts', 'Freundschaft', 'gifts', [1, 10, 25, 50, 100], v => v === 1 ? 'Erstes Geschenk' : `${v} Geschenke gemacht`, 'gift');
badgeSet('letters', 'Freundschaft', 'letters', [1, 10, 50], v => v === 1 ? 'Erster Brief' : `${v} Briefe geschrieben`, 'chat');
for (let i = 1; i <= 10; i++) BADGES.push({ id: 'friend_' + i, cat: 'Freundschaft', key: 'flevel', v: i, n: `Freundschaft Stufe ${i}`, ico: 'heart', rw: { coins: 150 * i } });
badgeSet('brush', 'Pflege', 'brush', [10, 50, 200], v => `${v}-mal blitzsauber gestriegelt`, 'brush');
badgeSet('feed', 'Pflege', 'feed', [10, 50, 200], v => `${v}-mal gefüttert`, 'hay');
badgeSet('ruest', 'Große Rüstungen', 'bigParts', [1, 6, 12, 24, 48], v => v === 1 ? 'Erstes Teil einer großen Rüstung' : `${v} Teile der großen Rüstungen`, 'shield', i => ({ gems: 2 + i * 2 }));
badgeSet('ruestv', 'Große Rüstungen', 'bigFull', [1, 2, 3, 4], v => v === 1 ? 'Eine ganze große Rüstung' : `${v} ganze große Rüstungen`, 'crown', i => ({ gems: 10 + i * 5 }));
badgeSet('items', 'Shop', 'items', [10, 25, 50, 100], v => `${v} Sachen gesammelt`, 'bag');
badgeSet('built', 'Park', 'built', [3, 7, 14], v => `${v} Gebäude gebaut`, 'park');
badgeSet('maxed', 'Park', 'maxed', [1, 5, 14], v => `${v} Gebäude voll ausgebaut`, 'park');
LEAGUE.slice(1).forEach((l, i) => BADGES.push({ id: 'league_' + i, cat: 'Liga', key: 'tier', v: i + 1, n: `Liga ${l.n} erreicht`, ico: 'trophy', rw: { gems: 2 + i * 2 } }));
badgeSet('cups', 'Liga', 'cups', [1, 5, 10, 25], v => v === 1 ? 'Erster Wochenpokal' : `${v} Wochenpokale`, 'trophy');
badgeSet('tricks', 'Bindung', 'tricksKnown', [1, 4, 8], v => `${v} Tricks gelernt`, 'star');
badgeSet('ghost', 'Freundschaft', 'ghostWins', [1, 10, 25], v => `${v}-mal einen Geist überholt`, 'flag');
badgeSet('team', 'Freundschaft', 'team', [1, 5, 10], v => `${v} Team-Ziele geschafft`, 'heart');
EVENTS.forEach(e => BADGES.push({ id: 'event_' + e.id, cat: 'Events', key: 'event', v: e.id, n: `${e.n} mitgeritten`, ico: 'star', rw: { gems: 2 } }));
badgeSet('sets', 'Shop', 'sets', [1, 3, 8], v => `${v} Sets komplett`, 'bag');
badgeSet('perfect', 'Rennen', 'perfect', [1, 10, 50], v => `${v} Rennen ohne Zusammenstoß`, 'shield');
badgeSet('turbo', 'Rennen', 'turbo', [60, 600, 3600], v => `${Math.round(v / 60)} Minuten im Turbo`, 'tempo');
badgeSet('kuer', 'Bindung', 'kuer', [1, 10], v => v === 1 ? 'Die erste Kür' : `${v} Küren gezeigt`, 'trophy');
badgeSet('hilfe', 'Riesenhaus', 'helpStars', [5, 20, 50], v => `${v} Helfersterne`, 'helfer', i => ({ gems: 2 + i * 2 }));
badgeSet('tests', 'Ideenwerkstatt', 'tests', [1, 5, 10], v => v === 1 ? 'Erste Rückmeldung als Testerin oder Tester' : `${v}-mal getestet und Rückmeldung gegeben`, 'lupe', i => ({ gems: 2 + i }));
badgeSet('streak', 'Treue', 'streakBest', [3, 7, 14, 30, 60, 100], v => `${v} Tage dabei`, 'heart');

// Adventskalender (1.–24. Dezember, verpasste Türchen darf man nachholen)
const ADVENT = Array.from({ length: 24 }, (_, i) => {
  const d = i + 1;
  if (d === 24) return { d, t: 'horse', v: 'schnee', n: 'Pferd „Schneeflocke“' };
  if (d % 6 === 0) return { d, t: 'gems', v: d / 2, n: `${d / 2} Edelsteine` };
  if (d === 10) return { d, t: 'item', v: 'eA1', n: 'Rentier-Helm' };
  if (d === 17) return { d, t: 'item', v: 'eA3', n: 'Glöckchen-Mähne' };
  if (d % 4 === 1) return { d, t: 'sticker', n: 'Advents-Sticker' };
  return { d, t: 'coins', v: 150 + d * 40, n: `${150 + d * 40} Münzen` };
});
