'use strict';
// ===================== Das Riesenhaus: zusätzliche Strecken in sechs Räumen, die sich mit Helfersternen öffnen =====================
// Ross und Reiterin sind hier winzig klein. Jede Hilfe zu Hause gehört zu einem Raum. Sobald ein Erwachsener sie bestätigt,
// zählen ihre Sterne für die fünf Rennen dort. Was einmal offen ist, bleibt offen.
const HAUS_AT = [1, 3, 5, 8, 12]; // so viele Sterne braucht ein Raum für Rennen 1 bis 5 (gleiche Werte in server/werk.js)
const HAUS = [
  { id: 'kissen', room: 'kinder', haus: 1, n: 'Kissenberge', land: 'Kinderzimmer', part: 'feather', mus: 'clouds', gr: { top: '#e79ac2', top2: '#d680ac', dirt: '#8a6a9a', track: '#f4dcb8' },
    obs: { low: ['klotzO', '#e23b45'], fence: ['stiftO', '#ffc53d'], high: ['buchO', '#8a3ac0'], wide: ['kissenO', '#7fb8f0'], gap: ['sauce', '#f29a2e', 'saft'], mover: ['roller', '#3aa0e8', 'murmel'] },
    rivals: ['Teddy Brumm', 'Lina Klötzchen'], lv: ['Unterm Bett', 'Bauklotz-Allee', 'Buntstift-Wald', 'Kuscheltier-Parade', 'Pokal der Kissenkönigin'],
    story: ['Psst, hier unten! Ich bin Teddy Brumm. Du bist geschrumpft, und das Kinderzimmer ist jetzt ein ganzes Land. Pass auf die Murmeln auf!', 'Du bist die neue Kissenkönigin! Heute Nacht darfst du ganz oben auf dem Berg schlafen.'] },
  { id: 'bad', room: 'bad', haus: 1, n: 'Wannensee', land: 'Bad', part: 'bubble', mus: 'rio', gr: { top: '#e8d05c', top2: '#d0b440', dirt: '#8a9aa8', track: '#e8f4f8' },
    obs: { low: ['seifeO', '#ffb4d2'], fence: ['zahnbO', '#3cbf7a'], high: ['shampO', '#a46be0'], wide: ['klorolO', '#fdf6ee'], gap: ['water', '#48b8dc'], mover: ['roller', '#fdf6ee', 'klorolle'] },
    rivals: ['Kapitän Quietsch', 'Frida Schrubb'], lv: ['Seifenrutsche', 'Zahnbürsten-Zaun', 'Unter der Dusche', 'Klorollen-Pyramide', 'Großer Wannen-Pokal'],
    story: ['Ahoi, Landratte! Kapitän Quietsch mein Name. Achtung, hier ist alles rutschig, und die Klorollen rollen, wohin sie wollen!', 'Potz Badeschaum! Du bist jetzt Admiralin der ganzen Wanne. Bitte einmal kräftig quietschen!'] },
  { id: 'wohn', room: 'wohn', haus: 1, n: 'Sofagebirge', land: 'Wohnzimmer', part: 'sparkle', mus: 'paris2', gr: { top: '#cc7a4c', top2: '#b46238', dirt: '#7a4a34', track: '#f2dcb4' },
    obs: { low: ['wuerfelO', '#e23b45'], fence: ['schachO', '#fbeed2'], high: ['dominoO', '#fff8ec'], wide: ['popcornO', '#e8457a'], gap: ['sauce', '#7a4226', 'kakao'], mover: ['quad', '#e8edf4', 'staubi'] },
    rivals: ['Dame Rochade', 'Onkel Ohrensessel'], lv: ['Teppich-Steppe', 'Spielbrett-Sprung', 'Kakao-Schlucht', 'Achtung, Saugroboter!', 'Pokal vom Sofagipfel'],
    story: ['Gestatten, Dame Rochade. Auf dem Teppich gilt nur eine Regel: Weich dem Saugroboter aus. Er meint es nicht böse, er sieht nur schlecht.', 'Schachmatt! So schnell war noch niemand auf dem Sofagipfel. Das Popcorn geht aufs Haus.'] },
  { id: 'schaum', room: 'kueche', haus: 1, n: 'Schaumküste', land: 'Küche', part: 'bubble', mus: 'beach', gr: { top: '#8fd8e4', top2: '#74c4d4', dirt: '#6a8aa8', track: '#f0e8dc' },
    obs: { low: ['schwammO', '#ffd23f'], fence: ['gabelO', '#c8d0dc'], high: ['tellerO', '#5a8ad8'], wide: ['topfO', '#d8485a'], gap: ['water', '#48b8dc'], mover: ['quad', '#ffd23f', 'ente'] },
    rivals: ['Blubb Blubberta', 'Löffel-Luis'], lv: ['Seifenblasen-Morgen', 'Tellerturm-Kurve', 'Unterm Wasserhahn', 'Gabelwald', 'Großer Schaumpokal'],
    story: ['Blubb! Ich bin Blubberta. Hier wird gespült, was das Zeug hält. Wer in den Schaum fällt, ist danach wenigstens sauber.', 'Alles glänzt, und du am meisten! Der Schaumpokal gehört dir.'] },
  { id: 'wasch', room: 'wasch', haus: 1, n: 'Sockenschlucht', land: 'Waschkeller', part: 'feather', mus: 'nl', gr: { top: '#8c98e0', top2: '#707cc8', dirt: '#6a6e88', track: '#e8e6ea' },
    obs: { low: ['sockO', '#e8457a'], fence: ['klammerO', '#ffcf3a'], high: ['waschpO', '#6a7fe0'], wide: ['korbO', '#d8a860'], gap: ['water', '#6ab4ec'], mover: ['roller', '#ff7ab0', 'knopf'] },
    rivals: ['Socke Sechsundzwanzig', 'Graf Schleudergang'], lv: ['Suche nach der zweiten Socke', 'Klammer-Galopp', 'Im Schleudergang', 'Rollende Knöpfe', 'Pokal der Waschbärin'],
    story: ['Hallo! Ich bin Socke Sechsundzwanzig. Meine Zwillingsschwester ist seit dem letzten Waschgang verschwunden. Hilfst du mir suchen?', 'Da ist sie ja! Sie hatte sich im Bettbezug versteckt. Du bist die beste Sockenfinderin der Welt!'] },
  { id: 'katzen', room: 'garten', haus: 1, n: 'Katzenwiese', land: 'Garten', part: 'butterfly', mus: 'scot', gr: { top: '#8cc65a', top2: '#76ae48', dirt: '#96744e', track: '#e6cfa0' },
    obs: { low: ['wolleO', '#e8457a'], fence: ['fence', '#ffffff'], high: ['dosenO', '#c8d0dc'], wide: ['napfO', '#3aa0c8'], gap: ['sauce', '#fbf4e4', 'milch'], mover: ['quad', '#f39a3c', 'katze'] },
    rivals: ['Minka Mauz', 'Kater Moritz'], lv: ['Wollknäuel-Runde', 'Milchsee-Sprung', 'Am Kratzbaum', 'Fang die Maus', 'Schnurr-Pokal'],
    story: ['Miau! Ich bin Minka. Keine Angst vor den Riesenkatzen, die haben gerade gegessen.', 'Hörst du das? So laut schnurren sie nur für Champions.'] }
];
