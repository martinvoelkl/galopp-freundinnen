'use strict';
// ===================== Landesmusik =====================
// Erzeugt von tools/klang/encland.py. s: Stil, t: Takt, i: Instrumente, n: Länge der Schleife (Abtastwerte bei 44,1 kHz), coin: Töne der Münzen (MIDI), passend zur Tonart
const LANDMUSIK = {
  farm: { s: 'Zwiefacher', t: '3/4 und 2/4 im Wechsel', i: 'Akkordeon, Klarinette, Tuba, Gitarre, Hackbrett', n: 2300870, coin: [81, 83, 86, 88, 90, 93, 95, 98] },
  steppe: { s: 'Pferdekopfgeigen-Galopp', t: '4/4, Pentatonik', i: 'Pferdekopfgeige, echter Kehlkopfgesang, Wölbbrettzither, Rahmentrommel', n: 2245091, coin: [81, 84, 86, 89, 91, 93, 96, 98] },
  desert: { s: 'Maqam Hidschas', t: '4/4, Maqsum-Rhythmus', i: 'Ney, Qanun, Oud, Streicher, Darbuka, Riq', n: 2268000, coin: [81, 82, 86, 87, 90, 91, 93, 98] },
  beach: { s: 'Calypso', t: '4/4, Tresillo', i: 'Steeldrums, Ukulele, Marimba, Congas, Claves, Güiro', n: 2228211, coin: [81, 83, 86, 88, 90, 93, 95, 98] },
  scot: { s: 'Strathspey und Reel', t: '4/4 punktiert, dann schneller Reel', i: 'Dudelsack mit Bordun, Fiddle, Trommeln', n: 2113491, coin: [81, 83, 85, 88, 90, 93, 95, 97] },
  tusc: { s: 'Saltarello und Tarantella', t: '6/8, wird schneller', i: 'Mandoline, Akkordeon, Gitarre, Tamburin', n: 2365393, coin: [81, 85, 86, 88, 89, 93, 94, 98] },
  norway: { s: 'Springar', t: '3/4 mit ungleichen Schlägen (lang, mittel, kurz)', i: 'Hardangerfiedel mit Resonanzsaiten, Streichpsalter, Langeleik, Fußstampfen', n: 2116800, coin: [81, 85, 86, 88, 90, 92, 93, 98] },
  west: { s: 'Bluegrass-Hoedown', t: '2/2', i: 'Banjo, Fiddle, Mundharmonika, Westerngitarre, Löffel, Peitsche', n: 2032128, coin: [83, 86, 88, 91, 93, 95, 98, 100] },
  japan: { s: 'Jo-ha-kyū', t: '4/4, beginnt ruhig und wird immer schneller', i: 'Koto, Shakuhachi, Shamisen, Taiko', n: 2576497, coin: [81, 82, 86, 87, 91, 93, 94, 98] },
  kenya: { s: 'Polyrhythmus und Rufgesang', t: '12/8, drei gegen zwei', i: 'Rufchor auf Suaheli, Mbira, Kalimba, Balafon, Gitarre, Congas', n: 2164909, coin: [81, 83, 86, 88, 90, 93, 95, 98] },
  jungle: { s: 'Samba', t: '2/4', i: 'Samba-Chor, Cavaquinho, Gitarre, Flöte, Surdo, Tamborim, Agogô, Cuíca', n: 2152678, coin: [81, 83, 86, 88, 90, 93, 95, 98] },
  paris: { s: 'Valse musette', t: '3/4, wird schneller', i: 'Musette-Akkordeon, Gitarre, Klarinette, Kontrabass, Geigen', n: 2037008, coin: [81, 85, 86, 88, 89, 93, 94, 98] },
  iceland: { s: 'Tvísöngur und Rímur', t: '4/4 und 3/4 im Wechsel (7/4)', i: 'Männerchor auf Isländisch in Quinten, Langspil, tiefe Streicher, Trommeln', n: 2352000, coin: [81, 83, 86, 88, 89, 93, 95, 98] },
  ireland: { s: 'Jig', t: '6/8', i: 'Tin Whistle, Fiddle, Harfe, Uilleann Pipes, Bodhrán', n: 2026723, coin: [81, 83, 86, 88, 90, 93, 95, 98] },
  nl: { s: 'Drehorgel und Klompendans', t: '2/4', i: 'Drehorgel, Holzschuhe, Akkordeon, Tuba, Glockenspiel vom Turm', n: 2065171, coin: [83, 86, 88, 91, 93, 95, 98, 100] },
  swiss: { s: 'Alphornruf und Ländler', t: '3/4, erst frei gerufen', i: 'Alphorn (Naturtonreihe), Jodel, Hackbrett, Schwyzerörgeli, Klarinette, Kuhglocken', n: 2404645, coin: [81, 83, 86, 88, 90, 93, 95, 98] },
  greece: { s: 'Sirtaki mit Accelerando', t: '4/4, von ganz langsam bis rasend schnell', i: 'Bouzouki, Baglamas, Gitarre, Akkordeon, Händeklatschen', n: 2459492, coin: [81, 85, 86, 88, 89, 93, 94, 98] },
  canada: { s: 'Québecer Reel mit Fußrhythmus', t: '2/2 mit überzähligem Schlag („reel croche“)', i: 'Fiddle, Knopfakkordeon, Klavier, Fußklopfen, Löffel', n: 2287220, coin: [81, 83, 86, 88, 90, 93, 95, 98] },
  pampa: { s: 'Chacarera und Malambo', t: '6/8 gegen 3/4', i: 'Gitarren mit Rasgueado, Bombo legüero, Geige, Bandoneon, Zapateo', n: 2026723, coin: [81, 85, 86, 88, 89, 93, 94, 98] },
  outback: { s: 'Bush Dance mit Didgeridoo', t: '4/4, mixolydisch', i: 'Didgeridoo, Clapsticks, Concertina, Mundharmonika, Gitarre, Lagerphone', n: 2166803, coin: [81, 83, 86, 88, 90, 93, 95, 98] },
  india: { s: 'Raga Desh in Teental', t: 'Teental, 16 Schläge, wird schneller, endet mit Tihai', i: 'Sitar, Bansuri, Tanpura, Tabla, Sarangi, Zimbeln', n: 2113377, coin: [81, 85, 86, 88, 91, 93, 97, 98] },
  guilin: { s: 'Erhu und Guzheng', t: '2/4 im Galopp, Pentatonik', i: 'Erhu, Guzheng, Dizi, Pipa, Hackbrett, Trommeln und Gongs', n: 2228211, coin: [81, 83, 86, 88, 90, 93, 95, 98] },
  forest: { s: 'Ratschenitza, der 7/8-Tanz vom Balkan', t: '7/8 (2+2+3)', i: 'Frauenchor auf Bulgarisch, Kaval, Gadulka, Tambura, Dudelsack, Tapan, Zauberglöckchen', n: 2250336, coin: [81, 83, 86, 88, 89, 92, 93, 98] },
  clouds: { s: 'Schwebender Himmelswalzer', t: '5/4 (3+3+2+2), lydisch', i: 'Spieluhr, Celesta, Harfe, Flöte, Chor, Handglocken, Streicher', n: 2205000, coin: [81, 85, 86, 88, 90, 92, 93, 98] }
};
