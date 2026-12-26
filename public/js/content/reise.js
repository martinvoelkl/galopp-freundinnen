'use strict';
// ===================== Jedes Pferd hat seine eigene Reise: Pferdeschule, Reisebuch, Gaben =====================
// Pferdeschule: fünf kurze Lektionen nur für junge Pferde. need: so viel braucht man zum Bestehen, xp: Erfahrung fürs Pferd.
const SCHOOL_MAX = 8; // bis zu dieser Pferdestufe kann die Schule begonnen werden
const LESSONS = [
  { id: 'apfel', n: 'Apfelwiese', ico: 'apple', need: 8, xp: 80, len: 5200, tod: 0, d: 'Sammle 8 von 12 Äpfeln. Manche hängen so hoch, dass ihr springen müsst.', say: 'Wer springt, bekommt die süßesten!', un: 'Äpfel' },
  { id: 'wasser', n: 'Pfützenmut', ico: 'drop', need: 6, xp: 110, len: 5600, tod: 1, d: 'Neun Pfützen, und junge Pferde mögen kein Wasser. Springt über mindestens 6 davon.', say: 'Nicht zögern, einfach drüber!', un: 'Pfützen' },
  { id: 'takt', n: 'Im Takt', ico: 'sprung', need: 6, xp: 150, len: 6200, tod: 2, d: 'Springt 6 Stangen hintereinander sauber. Wer anstößt, fängt wieder bei null an.', say: 'Hopp … zwei, drei … hopp!', un: 'in Folge' },
  { id: 'fangen', n: 'Fangen spielen', ico: 'foal', need: 3, xp: 200, len: 8200, tod: 3, d: 'Fohlen Fridolin will spielen. Holt es dreimal ein, bevor es im Ziel ist!', say: 'Fang mich doch!', un: 'mal gefangen' },
  { id: 'ausritt', n: 'Der erste Ausritt', ico: 'flag', need: 1, xp: 280, len: 7600, tod: 4, d: 'Zeigt, was ihr gelernt habt: Kommt vor Flecki ins Ziel, dem frechsten Pony der Schule.', say: 'Mich holt keiner ein!', un: 'Sieg' }
];
const LESSON = Object.fromEntries(LESSONS.map(l => [l.id, l]));
const SCHOOL_ALL = (1 << LESSONS.length) - 1;
const PONY_FLECKI = { coat: '#8a5330', mane: '#f6e7bd', pat: 'pinto', size: .9 }, FOAL_FRIDOLIN = { coat: '#d9a45e', mane: '#fff3dc', pat: 'blaze', size: .92 };

// Reisebuch: Der erste Sieg in einem Land bringt den Stempel, Siege in allen fünf Rennen einen goldenen
const TRIP_XP = { win: 20, stamp: 60, gold: 120 };
const GABE_AT = [4, 8, 12]; // so viele Stempel braucht es für die erste, zweite und dritte Gabe
// Gaben: kleine Eigenschaften, die ein Pferd auf seiner Reise lernt und behält
const nearSea = w => w.part === 'gull' || !!(w.far && w.far.st === 'sea') || w.id === 'ireland', inHills = w => !!w.snow || !!(w.far && ['peaks', 'fuji', 'kili', 'karst'].includes(w.far.st));
const GABEN = [
  { id: 'nacht', n: 'Nachteule', ico: 'moon', d: '+4 % Tempo in der Nacht', p: (p, w, X) => { if (w.night || (X && X.mods && X.mods.includes('nacht'))) p.spd *= 1.04; } },
  { id: 'berg', n: 'Bergziege', ico: 'berg', d: '+4 % Tempo in Bergen und Schnee', p: (p, w) => { if (inHills(w)) p.spd *= 1.04; } },
  { id: 'sonne', n: 'Sonnenkind', ico: 'sonne', d: '+4 % Tempo in heißen Ländern', p: (p, w) => { if (w.hot) p.spd *= 1.04; } },
  { id: 'meer', n: 'Strandläufer', ico: 'welle', d: '+4 % Tempo am Meer', p: (p, w) => { if (nearSea(w)) p.spd *= 1.04; } },
  { id: 'stadt', n: 'Stadtpferd', ico: 'house', d: '+4 % Tempo in Städten', p: (p, w) => { if (w.city || w.id === 'paris') p.spd *= 1.04; } },
  { id: 'pfuetze', n: 'Wasserratte', ico: 'bucket', d: 'Der erste Platscher im Rennen macht nichts', p: p => { p.gapSafe = 1; } },
  { id: 'feder', n: 'Leichtfuß', ico: 'sprung', d: 'Springt 5 % höher', p: p => { p.jumpH *= 1.05; } },
  { id: 'nase', n: 'Karottennase', ico: 'carrot', d: 'Karotten geben 40 % mehr Ausdauer', p: p => { p.carMul = 1.4; } },
  { id: 'elster', n: 'Elster', ico: 'coin', d: '+4 % Münzen', p: p => { p.coin *= 1.04; } },
  { id: 'klug', n: 'Schlaukopf', ico: 'book', d: '+10 % Erfahrung', p: p => { p.xpB += .1; } },
  { id: 'kuschel', n: 'Schmusepferd', ico: 'heart', d: 'Eure Bindung wächst 25 % schneller' },
  { id: 'start', n: 'Frühaufsteher', ico: 'play', d: 'Startet mit 2 Sekunden Turbo', p: p => { p.startTurbo += 2; } },
  { id: 'ziel', n: 'Zielrakete', ico: 'flag', d: '+4 % Tempo auf dem letzten Stück', p: p => { p.endSpd = .04; } },
  { id: 'steh', n: 'Stehaufpferd', ico: 'horseshoe', d: 'Erholt sich ein Drittel schneller vom Stolpern', p: p => { p.stumble *= .67; } },
  { id: 'atem', n: 'Tiefer Atem', ico: 'ausdauer', d: 'Ausdauer kommt 8 % schneller zurück', p: p => { p.regen *= 1.08; } },
  { id: 'stern', n: 'Sternengucker', ico: 'staub', d: '+10 % Sternenstaub und Perlen', p: p => { p.matB += .1; } },
  { id: 'froh', n: 'Frohnatur', ico: 'froh', d: 'Ist nie richtig schlecht gelaunt' }
];
const GABE = Object.fromEntries(GABEN.map(g => [g.id, g]));
// Titel, die man im Stall neben dem Namen sieht
const TRIP_TITLES = [[42, 'Globetrotter'], [24, 'Weltenbummler'], [12, 'Entdecker'], [4, 'Reiselustig']];
badgeSet('dabei', 'Pferdereisen', 'firstDays', [1], () => 'Von Anfang an dabei', 'heart');
badgeSet('schule', 'Pferdereisen', 'schoolDone', [1, 3, 6], v => v === 1 ? 'Erstes Pferd mit Schulabschluss' : `${v} Pferde mit Schulabschluss`, 'book');
badgeSet('reise', 'Pferdereisen', 'tripBest', [4, 12, 24, 42], v => `Ein Pferd mit ${v} Stempeln`, 'pin', i => ({ gems: 1 + i * 2 }));
badgeSet('reise2', 'Pferdereisen', 'tripTwo', [12, 24], v => `Zwei Pferde mit je ${v} Stempeln`, 'pin', i => ({ gems: 4 + i * 4 }));
badgeSet('reisegold', 'Pferdereisen', 'tripGold', [1, 10, 24], v => v === 1 ? 'Erster goldener Stempel' : `${v} goldene Stempel mit einem Pferd`, 'star', i => ({ gems: 1 + i * 3 }));
