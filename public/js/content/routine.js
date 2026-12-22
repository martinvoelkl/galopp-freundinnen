'use strict';
// ===================== 2.1: Wochenkiste, Blitz-Events, Turnier, Chronik =====================
// Hufeisen: kommen aus Missionen, Login und Wochenzielen und füllen jede Woche die Wochenkiste.
const HUF_SRC = { login: 1, mission: 1, allThree: 1, weekly: 3, team: 3 };
const HUF_STAGES = [
  { n: 5, chest: 'holz' },
  { n: 12, chest: 'silber' },
  { n: 20, chest: 'gold', shard: 2 },
  { n: 30, chest: 'gold', gems: 3, sticker: 1 }
];
const HUF_DUO = 20; // haben beide Freundinnen 20 Hufeisen, bekommt jede eine Freundschaftstruhe

// Blitz-Events: wechseln am 1. und 16. jedes Monats (oder werden von den Eltern gestartet).
// Jedes hat eine Sonderregel für alle normalen Rennen und eine Punkteleiste mit Belohnungen.
const BLITZ = [
  { id: 'muenzregen', n: 'Münzregen', d: 'In allen Rennen zählen Münzen 50 % mehr.', col: '#e0a300', ico: 'coin' },
  { id: 'rueckenwind', n: 'Rückenwind', d: 'Alle Pferde galoppieren 10 % schneller.', col: '#3d8bd9', ico: 'tempo' },
  { id: 'sternennacht', n: 'Sternennacht', d: 'Alle Rennen finden nachts statt, und Edelsteine liegen doppelt so oft auf der Strecke.', col: '#3a3a7a', ico: 'moon' },
  { id: 'huepfburg', n: 'Hüpfburg-Tage', d: 'Deine Pferde springen viel höher, und jeder Sprung bringt Blitz-Punkte.', col: '#ff6fa8', ico: 'sprung' },
  { id: 'schatzsuche', n: 'Schatzsuche', d: 'Nach gewonnenen Rennen gibt es viel öfter Truhen.', col: '#b5793d', ico: 'chest' },
  { id: 'schneegestoeber', n: 'Schneegestöber', d: 'Überall schneit es. Wer ohne Zusammenstoß ins Ziel kommt, bekommt doppelte Blitz-Punkte.', col: '#6fa8d6', ico: 'sparkle' },
  { id: 'wellness', n: 'Wellness-Wochen', d: 'Pflege wirkt eineinhalbmal so stark und bringt Blitz-Punkte.', col: '#22a596', ico: 'brush' },
  { id: 'glitzer', n: 'Glitzer-Galopp', d: 'Nach jedem Rennen im Ziel gibt es einen zusätzlichen Sticker.', col: '#8a6cf0', ico: 'sparkle' }
];
const BLITZ_BY = Object.fromEntries(BLITZ.map(b => [b.id, b]));
const BLITZ_STAGES = [
  { n: 60, coins: 500, d: '500 Münzen' },
  { n: 150, chest: 'holz', d: 'Holztruhe' },
  { n: 260, gems: 3, d: '3 Edelsteine' },
  { n: 380, chest: 'silber', d: 'Silbertruhe' },
  { n: 520, chest: 'gold', d: 'Goldtruhe' },
  { n: 680, chest: 'gold', gems: 5, trophy: 1, d: 'Goldtruhe, 5 Edelsteine und ein Pokal' }
];
const BLITZ_PTS = { race: 12, place: [10, 5, 2, 0], star: 4, special: 15, mission: 10, login: 10, jump: .5, jumpMax: 20, care: 3, careDay: 45 };

// Familienturnier: Belohnung nach Platz (Platz 4+ bekommt die letzte Zeile)
const TOURNEY_RW = [
  { trophy: 'gold', chest: 'gold', gems: 10, n: 'Goldpokal' },
  { trophy: 'silber', chest: 'gold', gems: 5, n: 'Silberpokal' },
  { trophy: 'bronze', chest: 'silber', gems: 3, n: 'Bronzepokal' },
  { trophy: 'teil', chest: 'silber', gems: 2, n: 'Teilnehmer-Pokal' }
];
const TROPHY_COL = { gold: '#ffc53d', silber: '#c0c8d4', bronze: '#c98a4a', teil: '#ff9ec7', blitz: '#7b61ff', liga: '#22a596' };

// Rekorde, die das Spiel ab 2.1 mitschreibt (die übrigen werden aus vorhandenen Zahlen berechnet)
const RECORDS = [
  { k: 'coins', n: 'Meiste Münzen in einem Rennen', ico: 'coin' },
  { k: 'jumps', n: 'Meiste Sprünge in einem Rennen', ico: 'sprung' },
  { k: 'turbo', n: 'Längster Turbo in einem Rennen', ico: 'tempo', unit: ' s' },
  { k: 'blitz', n: 'Meiste Blitz-Punkte in einem Event', ico: 'sparkle' }
];

// Fotobox: Rahmen
const FRAMES = [
  { id: 'none', n: 'Ohne' }, { id: 'polaroid', n: 'Sofortbild' }, { id: 'hearts', n: 'Herzchen' },
  { id: 'stars', n: 'Sterne' }, { id: 'gold', n: 'Goldrahmen' }, { id: 'flowers', n: 'Blumen' }
];
