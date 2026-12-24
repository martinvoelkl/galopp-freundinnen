# Klang und Musik

Alle Klänge im Spiel stammen aus echten Aufnahmen. Die Musik ist für dieses Spiel geschrieben und wird aus einzeln aufgenommenen Tönen echter Instrumente gespielt.

## Eigene Musik oder Geräusche einsetzen

Einfach die MP3-Datei in `public/snd/` durch eine eigene mit demselben Namen ersetzen und den Container neu bauen. Die Handys merken am geänderten Inhalt, dass sie die Klänge neu laden müssen.

| Datei | Wann | Länge | Tempo, Tonart |
| --- | --- | --- | --- |
| `musik/stall.mp3` | Stall, Karte, alle Menüs | 32 Takte, 80,000 s | 96, G-Dur |
| `musik/schellen.mp3` | im Dezember über der Stallmusik | 8 Takte, 20,000 s | 96 |
| `musik/land/…mp3` | Rennen im jeweiligen Land, Grundspur und Tempo-Spur | siehe unten | siehe unten |
| `musik/rennen.mp3` | Sternenturm und Ersatz, wenn die Landesmusik fehlt: Grundspur | 32 Takte, 55,652 s | 138, D-Dur |
| `musik/rennen-tempo.mp3` | dazu die zweite Spur, wird mit dem Tempo lauter | wie Grundspur | 138, D-Dur |
| `musik/boss.mp3` | Bosspferde und das gemeinsame Wochen-Abenteuer | 24 Takte, 39,452 s | 146, h-Moll |
| `amb/*.mp3` | Umgebung: Wiese, Wald, Meer, Nacht … | 24,000 s | |
| `fx/*.mp3` | einzelne Geräusche | beliebig | Münze: d''' |

Schleifen brauchen vorn und hinten je 0,25 Sekunden Überhang: vorn die letzten 0,25 Sekunden der Schleife, dann die Schleife, dann ihre ersten 0,25 Sekunden. So ist die Naht trotz MP3-Verzögerung nicht zu hören. Wer die Länge ändert, passt sie in `public/js/core/audio.js` unter `MUSIC` an.

Hufschläge heißen `hg` (Wiese, Erde), `hs` (Sand), `hn` (Schnee) und `hp` (Pflaster), jeweils 1 bis 4.

## Landesmusik

Jedes Land hat ein eigenes, für das Spiel neu geschriebenes Stück im Stil seiner Tradition, keine bekannten Melodien. Zu jedem Stück gehören zwei gleich lange Dateien: `land/farm.mp3` läuft immer, `land/farm-tempo.mp3` wird mit jeder Tempo-Stufe lauter. Das letzte Rennen eines Landes spielt das Stück einen Halbton höher und dadurch etwas schneller. Die Münzen klingen in der Tonleiter des Stücks.

| Land | Datei | Stil | Takt | Tempo | Instrumente |
| --- | --- | --- | --- | --- | --- |
| Deutschland | `farm` | Zwiefacher | 3/4 und 2/4 im Wechsel | 184 | Akkordeon, Klarinette, Tuba, Gitarre, Hackbrett |
| Mongolei | `steppe` | Pferdekopfgeigen-Galopp | 4/4, Pentatonik | 132 | Pferdekopfgeige, Kehlkopfgesang, Wölbbrettzither, Rahmentrommel |
| Ägypten | `desert` | Maqam Hidschas | 4/4, Maqsum-Rhythmus | 112 | Ney, Qanun, Oud, Streicher, Darbuka, Riq |
| Karibik | `beach` | Calypso | 4/4, Tresillo | 114 | Steeldrums, Ukulele, Marimba, Congas, Claves, Güiro |
| Schottland | `scot` | Strathspey und Reel | 4/4 punktiert, dann schneller Reel | 125, dann 220 | Dudelsack mit Bordun, Fiddle, Trommeln |
| Italien | `tusc` | Saltarello und Tarantella | 6/8, wird schneller | 130 bis 160 | Mandoline, Akkordeon, Gitarre, Tamburin |
| Norwegen | `norway` | Springar | 3/4 mit ungleichen Schlägen (lang, mittel, kurz) | 135 | Hardangerfiedel mit Resonanzsaiten, Streichpsalter, Langeleik, Fußstampfen |
| USA | `west` | Bluegrass-Hoedown | 2/2 | 125 in Halben | Banjo, Fiddle, Mundharmonika, Westerngitarre, Löffel, Peitsche |
| Japan | `japan` | Jo-ha-kyū | 4/4, beginnt ruhig und wird immer schneller | 75 bis 165 | Koto, Shakuhachi, Shamisen, Taiko |
| Kenia | `kenya` | Polyrhythmus und Rufgesang | 12/8, drei gegen zwei | 117 | Mbira, Kalimba, Balafon, Chor, Gitarre, Congas |
| Brasilien | `jungle` | Samba | 2/4 | 118 | Cavaquinho, Gitarre, Flöte, Surdo, Tamborim, Agogô, Cuíca |
| Frankreich | `paris` | Valse musette | 3/4, wird schneller | 175 bis 205 | Musette-Akkordeon, Gitarre, Klarinette, Kontrabass, Geigen |
| Island | `iceland` | Tvísöngur und Rímur | 4/4 und 3/4 im Wechsel (7/4) | 126 | Männerchor in Quinten, Langspil, tiefe Streicher, Trommeln |
| Irland | `ireland` | Jig | 6/8 | 125 | Tin Whistle, Fiddle, Harfe, Uilleann Pipes, Bodhrán |
| Niederlande | `nl` | Drehorgel und Klompendans | 2/4 | 123 | Drehorgel, Holzschuhe, Akkordeon, Tuba, Glockenspiel vom Turm |
| Schweiz | `swiss` | Alphornruf und Ländler | 3/4, erst frei gerufen | 131, dann 165 | Alphorn (Naturtonreihe), Hackbrett, Schwyzerörgeli, Klarinette, Kuhglocken |
| Griechenland | `greece` | Sirtaki mit Accelerando | 4/4, von ganz langsam bis rasend schnell | 84 bis 220 | Bouzouki, Baglamas, Gitarre, Akkordeon, Händeklatschen |
| Kanada | `canada` | Québecer Reel mit Fußrhythmus | 2/2 mit überzähligem Schlag („reel croche“) | 118 in Halben | Fiddle, Knopfakkordeon, Klavier, Fußklopfen, Löffel |
| Argentinien | `pampa` | Chacarera und Malambo | 6/8 gegen 3/4 | 125 | Gitarren mit Rasgueado, Bombo legüero, Geige, Bandoneon, Zapateo |
| Australien | `outback` | Bush Dance mit Didgeridoo | 4/4, mixolydisch | 127 | Didgeridoo, Clapsticks, Concertina, Mundharmonika, Gitarre, Lagerphone |
| Indien | `india` | Raga Desh in Teental | Teental, 16 Schläge, wird schneller, endet mit Tihai | 148 bis 250 | Sitar, Bansuri, Tanpura, Tabla, Sarangi, Zimbeln |
| China | `guilin` | Erhu und Guzheng | 2/4 im Galopp, Pentatonik | 133 | Erhu, Guzheng, Dizi, Pipa, Hackbrett, Trommeln und Gongs |
| Zauberwald | `forest` | Ratschenitza, der 7/8-Tanz vom Balkan | 7/8 (2+2+3) | 214 in Achteln-Paaren | Kaval, Gadulka, Tambura, Frauenchor, Dudelsack, Tapan, Zauberglöckchen |
| Wolkenreich | `clouds` | Schwebender Himmelswalzer | 5/4 (3+3+2+2), lydisch | 168 | Spieluhr, Celesta, Harfe, Flöte, Chor, Handglocken, Streicher |

### Städtereise

| Ort | Datei | Stil | Takt | Tempo | Instrumente |
| --- | --- | --- | --- | --- | --- |
| München | `muenchen` | Wiesn-Polka | 2/4 | 126 | Trompete, Klarinette, Posaune, Tuba, Akkordeon, Hackbrett |
| Augsburg | `augsburg` | Stadtpfeifer-Galliarde | 6/4, dorisch | 123 | Schalmei, Flöte, Laute, Posaune, Geigen, Trommeln |
| Wurstwelt | `wurstwelt` | Bratwurst-Polka | 2/2 zum Schunkeln | 204 | Tuba, Posaune, Xylofon, Klarinette, Piccolo, Hackbrett, Holzlöffel |
| Berlin | `berlin` | Charleston mit Bassdrum | 4/4, geswingt | 103, doppelt gezählt | Klarinette, Trompete, Klavier, Banjo, Kontrabass, Klatschen |
| Wien | `wien` | Wiener Walzer | 3/4, mit vorgezogenem zweitem Schlag | 64 ganze Takte | Geigen, Celli, Querflöte, Hörner, Harfe, Celesta |
| Paris | `paris2` | Jazz Manouche | 4/4, geswingt | 206 | Violine, Gitarren, Klarinette, Musette-Akkordeon, Kontrabass |
| London | `london` | Marsch der Garde | 2/2, Marsch | 121 | Trompeten, Hörner, Piccolo, Posaune, Tuba, Rührtrommeln |
| Rom | `rom` | Wagenrennen | 6/8 im Galopp | 128 | Hörner, Blechbläser, Celli, Geigen, große Trommeln, Gong |
| Venedig | `venedig` | Concerto alla veneziana | 2/4 in Sechzehnteln, barock | 122 | Mandoline, Solovioline, Geigen, Bratschen, Celli, Laute |
| New York | `newyork` | Big-Band-Swing | 4/4, geswingt | 210 | Trompeten, Posaunen, Klarinette, Flügel, Kontrabass, Schlagzeug |
| San Francisco | `sanfran` | Flower-Power-Folkrock | 4/4, mixolydisch | 126 | Mundharmonika, Westerngitarren, Orgel, Geigen, Tamburin, Klatschen |
| Rio de Janeiro | `rio` | Choro | 2/4 in Sechzehnteln | 102 | Querflöte, Klarinette, Cavaquinho, Gitarre, Kontrabass, Pandeiro |
| Dubai | `dubai` | Chalidschi | 2/4, hinkender Khaleeji-Rhythmus | 110 | Oud, Qanun, Ney, Geigen, Rahmentrommeln, Klatschen |
| Tokio | `tokio` | Neon-Pop mit 8-Bit-Klängen | 4/4 | 145 | Spielkonsolen-Klang, Shamisen, Flügel, Kontrabass, Geigen, Taiko |
| Sydney | `sydney` | Hafen-Shanty | 6/8 | 122 | Akkordeon, Fiddle, Tin Whistle, Gitarre, Kontrabass, Stiefel und Löffel |
| Taumata | `taumata` | Insel-Strumming mit Chor | 4/4 | 118 | Chor ohne Worte, Gitarren, Ukulele, Querflöte, Fußstampfen, Stäbe |
| Wurstfabrik | `wurstfabrik` | Maschinen-Polka | 4/4, wird immer schneller | 134 bis 158 | Posaune, Tuba, Celli, Xylofon, Klarinette, Hammer, Ketten und Peitsche |
| Schloss Funkelstein | `zauber` | Mitternachts-Tarantella | 6/8 | 143 | Klarinette, Xylofon, Kirchenorgel, Geigen, gezupfte Streicher, Glocken |

Länge, Münztöne und Angaben stehen in `public/js/content/musik.js`. Wer ein Stück durch ein eigenes ersetzt, passt dort `n` an (Länge der Schleife in Abtastwerten bei 44,1 kHz, ohne den Überhang) und bei anderer Tonart die Münztöne `coin` (MIDI-Nummern).

## Gesang

In sieben Ländern wird gesungen. Drei Arten von Stimmen sind beteiligt:

- **Chor:** 20 echte Sängerinnen und Sänger, Ton für Ton aufgenommen (VocalSet, als Chor aufbereitet von epic-choir). `chor.py` bindet die Einzeltöne zu Linien, wechselt die Vokale mit dem Text und übernimmt den Atem der Textstimme.
- **Text und Jodler:** eine Computerstimme, die Singen gelernt hat (CHiAKi, DiffSinger). `sing.py` rechnet sie. Sie liegt über dem Chor, damit man Silben hört.
- **Kehlkopfgesang:** echte Aufnahmen von Kargyraa und Sygyt, auf den Grundton D gestimmt.

| Land | Text | Bedeutung |
| --- | --- | --- |
| Kenia | Twende, twende, haya, farasi. Farasi wangu, haya, anakimbia leo. | Suaheli: Los geht’s, auf, Pferd! Mein Pferd, auf, es läuft heute. |
| Brasilien | La la iá, oba! | Samba-Silben |
| Island | Hestur hleypur heim í dal, yfir fjöll og yfir sand, vindur syngur háan hljóm, fram um ís og land. Sólin rís há og hlý, nóttin fer fjöllum frá. Fljúg þú heim. | Isländisch: Das Pferd läuft heim ins Tal, über Berge und Sand, der Wind singt einen hohen Klang, hin über Eis und Land. Die Sonne steigt hoch und warm, die Nacht weicht von den Bergen. Flieg du heim. |
| Schweiz | Jodelsilben | |
| Zauberwald | Конче, бързо мое, лети през гори, през поля, към зора. | Bulgarisch: Pferdchen, mein schnelles, flieg durch Wälder, durch Felder, der Morgenröte entgegen. |
| Wolkenreich | nur Vokale | |
| Mongolei | Kehlkopfgesang ohne Text | |

Die Texte sind für das Spiel geschrieben. Isländisch gibt es in der Computerstimme nicht, dort singt sie mit finnischen Lauten.

## Herkunft der Aufnahmen

Diese Quellen verlangen eine Namensnennung. Sie steht auch im Spiel unter Einstellungen, „Wer singt und spielt hier?“.

| Quelle | Verwendet für | Bedingung |
| --- | --- | --- |
| [epic-choir](https://github.com/thepok/epic-choir) v1.0 von thepok | alle Chöre | Choir samples derived from VocalSet (Wilkins, Seetharaman, Wahl, Pardo 2018), CC BY 4.0, https://doi.org/10.5281/zenodo.1442513. Verändert: gestimmt, geschnitten, zu Linien verbunden |
| [CHiAKi](https://chiaki.ch) v1.8.3 | gesungene Texte, Jodler | Vocal: CHiAKi (DiffSinger). Fertige Lieder dürfen in Spielen verwendet werden. Die Stimmdaten selbst liegen nicht in diesem Repository und dürfen nicht für sich weitergegeben werden |
| [Music Box Samples](https://freesound.org/people/UbikPhonik/packs/11206/) von UbikPhonik | Spieluhr | CC BY 4.0, verändert: gestimmt |
| [Philharmonia Orchestra](https://philharmonia.co.uk/resources/sound-samples/) | Mandoline (auch für Bouzouki, Pipa, Cavaquinho), Banjo-Melodien | frei für Musik jeder Art, die Einzeltöne dürfen nicht als Sammlung weitergegeben werden |

Alle übrigen Aufnahmen haben ihre Urheber mit CC0 oder der Unlicense freigegeben (gemeinfrei, auch ohne Namensnennung). Danke trotzdem!

| Sammlung | Verwendet für |
| --- | --- |
| [Versilian Community Sample Library](https://github.com/sgossner/VCSL) | Harfe, Strumstick, Kalimba, Mbira, Balafon, Glockenspiel, Marimba, Xylophon, Vibraphon, Glocken, Psalter, Dan Tranh (auch für Koto, Qanun), Blockflöten (Tin Whistle, Kaval), Drehorgel (Renaissance-Orgel), Mundharmonika (auch für Bandoneon), Flügel, Didgeridoo, Schlagwerk, Pauken; Grundlage der Hufschläge |
| [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) | Solovioline (Fiddle, Hardangerfiedel, Gadulka), Geigen, Bratschen, Celli, Kontrabass, Horn (auch Alphorn), Trompete, Posaune, Tuba, Flöte (auch Ney, Shakuhachi, Bansuri), Piccolo (auch Dizi), Klarinette |
| [Karoryfer Samples](https://github.com/sfzinstruments): Cello (mit Bigcat Instruments), Sneakybass, Aliexpress Erhu, Hungarian Zither | Pferdekopfgeige, Kontrabass, Erhu, Hackbrett und Santur |
| [FreePats](https://github.com/freepats): Button Accordion HN, Bagpipe, Spanish Classical Guitar, Ukulele, Old Piano FB | Akkordeons, Dudelsäcke mit Bordun, Nylongitarre und Oud, Ukulele, Saloon-Klavier |
| [ganjo](https://github.com/sfzinstruments/ganjo) von itsclipping | Banjo-Begleitung, Shamisen |
| [Steel Drum](https://github.com/sfzinstruments/jlearman.SteelDrum) von Jeff Learman, Unlicense | Steeldrums |
| [Discord SFZ GM Bank](https://github.com/sfzinstruments/Discord-SFZ-GM-Bank): Sitar und Shehnai von Narayan Bhagawan Raikar, Martin-Gitarre | Sitar, Tanpura, Suona, Westerngitarre |
| [Sonic Pi](https://github.com/sonic-pi-net/sonic-pi/tree/dev/etc/samples), Tabla-Aufnahmen von Freesound | Tabla |
| [XSXB-Band-Samples](https://github.com/sparklecatta-lang/XSXB-Band-Samples), Guzheng von Pufermufin (freesound.org/s/396868) | Guzheng |
| [music-harness](https://github.com/enisn/music-harness): Overtone singing von nemaavla (freesound.org/s/240915, 240917), Kargyraa von Hjaarlmarch (732443), Erhu von tarane468 | Kehlkopfgesang, tiefe Töne der Erhu |
| [instrument-tones](https://github.com/Goodboycat/instrument-tones), Celesta von stamperadam (freesound.org, Paket 6166) | Celesta |
| [mod-sounds](https://github.com/AntumMT/mod-sounds), daraus nur Dateien mit CC0 | siehe nächste Tabelle |

| Geräusch | Urheber | Quelle |
| --- | --- | --- |
| Wiehern | foxen10 | freesound.org/s/149024 |
| Schnauben | madklown, 0_ciz | freesound.org/s/184503, 475480 |
| Vögel | Jc Guan | soundbible.com/340-Bird-Song.html |
| Grillen, Zikaden | GB01, sinewave1kHz | freesound.org/s/530477, 207374 |
| Eule, Frosch, Bienen | Anthousai, kayceemixer, tom_woysky | freesound.org/s/398734, 251495, 243011 |
| Regen | Zepp2010 | freesound.org/s/163264 |
| Laub und Heu | DSOADigital | freesound.org/s/362253 |
| Schritte in Sand und Schnee | worthahep88, Ryding | freesound.org/s/319224, 94337 |
| Kies (Hufe auskratzen) | lolamadeus | freesound.org/s/179341 |
| Kauen, Münze | sonicmariobrotha, greenvwbeetle | freesound.org/s/333825, 423332 |

Wind, Wellen, Wasser, der Luftzug beim Springen und die Cuíca im Samba sind gerechnet.

## Neu erzeugen

Die Skripte liegen in `tools/klang/` (Python mit numpy und scipy, dazu ffmpeg). `KLANG` zeigt auf einen Arbeitsordner mit den drei Sammlungen unter `lib/`. Danach: `retune.py` einmal, dann `music.py`, `sfx.py`, `amb.py` und `enc.sh`. Die Noten stehen lesbar in `music.py`.

Landesmusik: Zusätzlich `onnxruntime` und `mido` installieren und die Sammlungen oben herunterladen. `QUELLEN` zeigt auf den Ordner mit den GitHub-Sammlungen, `CHIAKI` auf die Stimmdaten (Ordner `Singers/Chiaki` des Downloads von chiaki.ch), der Chor liegt unter `KLANG/stimme/chor/samples`. `proof.py farm` rechnet ein Stück, `proof.py` alle, `encland.py` schreibt sie ins Spiel. Die Melodien stehen in ABC-Notation in `songs1.py` bis `songs4.py`, `umbau.py` legt fest, welche Aufnahme welche Stimme spielt, `echt.py` lädt, stimmt und spielt die Aufnahmen.
