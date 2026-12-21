'use strict';
// ===================== Freundschaft =====================
// Geschenke an die Freundin (die Freundin bekommt den Inhalt beim Auspacken)
const GIFTS = [
  { id: 'basket', n: 'Karotten-Korb', p: 40, ico: 'carrot', d: 'Futter +30 und Liebe +20 für ihr Pferd' },
  { id: 'treats', n: 'Leckerli-Tüte', p: 80, ico: 'treats', d: 'Liebe +40 und Bindung +10 für ihr Pferd' },
  { id: 'luck', n: 'Glücksbringer', p: 150, ico: 'clover', d: '+20 % Münzen in ihrem nächsten Rennen' },
  { id: 'power', n: 'Power-Paket', p: 250, ico: 'shield', d: 'Sie startet das nächste Rennen mit Magnet und Schild' },
  { id: 'deko', n: 'Park-Deko', p: 300, ico: 'flowers', d: 'Etwas Hübsches für ihren Pferdepark', choose: 'deko' },
  { id: 'egg', n: 'Überraschungsei', p: 500, ico: 'gift', d: 'Ein zufälliges Kleidungsstück, das sie noch nicht hat' },
  { id: 'chest', n: 'Glückstruhe', p: 600, ico: 'chest', d: 'Eine Holztruhe voller Beute für ihre Schatzkammer' },
  { id: 'coins', n: 'Münzbeutel', p: 0, ico: 'coin', d: 'Schenk ihr Münzen (100, 500 oder 1.000)', choose: 'coins' },
  { id: 'genes', n: 'Zuchtgutschein', p: 1000, ico: 'horseshoe', d: 'Sie darf eins deiner Pferde zur Fohlenzucht nutzen', choose: 'horse' }
];
const DEKO = [
  { id: 'plush', n: 'Kuschel-Pony' }, { id: 'flowerbed', n: 'Blumenbeet' }, { id: 'balloons', n: 'Herzballons' },
  { id: 'lantern', n: 'Laternen' }, { id: 'bench', n: 'Bank zum Ausruhen' }, { id: 'swing', n: 'Schaukel' },
  { id: 'fountain', n: 'Mini-Brunnen' }, { id: 'snowman', n: 'Schneemann' }
];
// Briefe werden aus Bausteinen zusammengesetzt – kein Freitext
const LETTER = {
  hello: ['Hallo {f}!', 'Hey {f}!', 'Liebe {f},', 'Huhu {f}!', 'Servus {f}!', 'Hallöchen {f}!'],
  lines: [
    'Ich hab heute ein Rennen gewonnen!', 'Ich habe deine Bestzeit geknackt – hol sie dir zurück!', 'Danke für das tolle Geschenk!',
    'Ich vermisse dich!', 'Wollen wir morgen zusammen spielen?', 'Schau mal auf meinem Hof vorbei!', 'Mein Fohlen ist sooo süß!',
    'Ich hab ein neues Outfit – es glitzert!', 'Du bist die beste Freundin der Welt!', 'Mein Pferd hat einen neuen Trick gelernt.',
    'Hast du einen Sticker doppelt? Mir fehlen noch welche.', 'Ich habe einen Sticker doppelt – willst du ihn?', 'Lass uns das Team-Ziel schaffen!',
    'Ich hab schon wieder ein neues Land freigeschaltet!', 'Das Event diesen Monat ist toll!', 'Ich hab mein Pferd heute ganz lang gestriegelt.',
    'Welches Pferd ist dein Liebling?', 'Ich spare gerade auf etwas Großes.', 'Hast du heute schon deine Missionen geschafft?', 'Viel Glück im nächsten Rennen!',
    'Mein Pferd war heute ein bisschen mürrisch.', 'Ich hab in der Liga gewonnen!', 'Guck mal auf meinen Wunschzettel!', 'Gute Nacht und träum was Schönes!',
    'Ich freu mich schon auf morgen!', 'Du reitest echt super!', 'Zusammen sind wir unschlagbar!', 'Hihi, ich musste gerade an dich denken.'
  ],
  bye: ['Bis bald!', 'Hab dich lieb!', 'Deine {me}', 'Tschüss!', 'Galoppige Grüße!', 'Ganz liebe Grüße!', 'Für immer Stallschwestern!'],
  stickers: ['heart', 'star', 'horseshoe', 'flowers', 'clover', 'crown', 'rainbow', 'muffin']
};
// Freundschaftsstufen (gemeinsame Punkte beider Spielerinnen)
const FXP = [0, 40, 120, 240, 400, 600, 850, 1150, 1500, 1900, 2400];
const FGIFT = [null,
  { t: 'coins', v: 250, d: '250 Münzen' },
  { t: 'coins', v: 400, d: '400 Münzen + Karotten-Hilfe im Rennen' },
  { t: 'item', v: 'aX', d: 'Freundschaftsarmband (exklusiv)' },
  { t: 'gems', v: 5, d: '5 Edelsteine' },
  { t: 'item', v: 'dX', d: 'Freundinnen-Schabracke (exklusiv) + Start-Schild' },
  { t: 'coins', v: 3000, d: '3.000 Münzen' },
  { t: 'item', v: 'fX', d: 'Kleeblatt-Hufeisen (exklusiv)' },
  { t: 'gems', v: 10, d: '10 Edelsteine + Start-Magnet' },
  { t: 'horse', v: 'herz', d: 'Pferd „Herzblatt“ (exklusiv)' },
  { t: 'item', v: 'hX', d: 'BFF-Glitzerhelm (exklusiv) + 20 Edelsteine', gems: 20 }
];
function friendLevel(xp) { let l = 0; while (l < 10 && xp >= FXP[l + 1]) l++; return l; }
// Team-Wochenziele (rotieren jede Woche)
const TEAM_GOALS = [
  { k: 'races', n: 30, d: 'Reitet zusammen {n} Rennen' }, { k: 'coins', n: 20000, d: 'Sammelt zusammen {n} Münzen' },
  { k: 'jumps', n: 500, d: 'Springt zusammen {n}-mal' }, { k: 'stars', n: 24, d: 'Holt zusammen {n} Sterne' },
  { k: 'care', n: 60, d: 'Pflegt eure Pferde zusammen {n}-mal' }, { k: 'gems', n: 10, d: 'Findet zusammen {n} Edelsteine' },
  { k: 'gifts', n: 8, d: 'Macht euch zusammen {n} Geschenke oder Briefe' }
];
