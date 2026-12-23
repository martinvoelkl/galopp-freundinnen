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

Länge, Münztöne und Angaben stehen in `public/js/content/musik.js`. Wer ein Stück durch ein eigenes ersetzt, passt dort `n` an (Länge der Schleife in Abtastwerten bei 44,1 kHz, ohne den Überhang) und bei anderer Tonart die Münztöne `coin` (MIDI-Nummern).

## Herkunft der Aufnahmen

Fast alle Aufnahmen haben ihre Urheber mit CC0 freigegeben (gemeinfrei, auch ohne Namensnennung). Danke trotzdem! Die Landesmusik nutzt zusätzlich ein Instrumentenpaket unter MIT-Lizenz.

| Sammlung | Verwendet für |
| --- | --- |
| [Versilian Community Sample Library](https://github.com/sgossner/VCSL), CC0 1.0 | Harfe, Strumstick, Kalimba, Glockenspiel, Marimba, Vibraphon, Handglocken, Schlagwerk, Pauken; Grundlage der Hufschläge |
| [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE), CC0 1.0 | Geigen, Bratschen, Celli, Kontrabass, Horn, Trompete, Flöte |
| MuseScore_General SoundFont (S. Christian Collins), auf Grundlage von FluidR3 (Frank Wen, Michael Cowgill), MIT-Lizenz, Text in `docs/LIZENZ-SoundFont.txt` | Landesmusik: Akkordeon, Dudelsack, Sitar, Koto, Shamisen, Shakuhachi, Mandoline, Banjo, Steeldrums, Fiddle und weitere |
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

Wind, Wellen, Wasser und der Luftzug beim Springen sind gerechnet.

## Neu erzeugen

Die Skripte liegen in `tools/klang/` (Python mit numpy und scipy, dazu ffmpeg). `KLANG` zeigt auf einen Arbeitsordner mit den drei Sammlungen unter `lib/`. Danach: `retune.py` einmal, dann `music.py`, `sfx.py`, `amb.py` und `enc.sh`. Die Noten stehen lesbar in `music.py`.

Landesmusik: Zusätzlich `fluidsynth`, das Python-Paket `mido` und das SoundFont-Paket `musescore-general-soundfont-lossless` installieren. `proof.py farm` rechnet ein Stück, `proof.py` alle, `encland.py` schreibt sie ins Spiel. Die Melodien stehen in ABC-Notation in `songs1.py` bis `songs3.py`.
