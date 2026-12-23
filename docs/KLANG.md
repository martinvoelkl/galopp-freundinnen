# Klang und Musik

Alle Klänge im Spiel stammen aus echten Aufnahmen. Die Musik ist für dieses Spiel geschrieben und wird aus einzeln aufgenommenen Tönen echter Instrumente gespielt.

## Eigene Musik oder Geräusche einsetzen

Einfach die MP3-Datei in `public/snd/` durch eine eigene mit demselben Namen ersetzen und den Container neu bauen. Die Handys merken am geänderten Inhalt, dass sie die Klänge neu laden müssen.

| Datei | Wann | Länge | Tempo, Tonart |
| --- | --- | --- | --- |
| `musik/stall.mp3` | Stall, Karte, alle Menüs | 32 Takte, 80,000 s | 96, G-Dur |
| `musik/schellen.mp3` | im Dezember über der Stallmusik | 8 Takte, 20,000 s | 96 |
| `musik/rennen.mp3` | Rennen, Grundspur, läuft immer | 32 Takte, 55,652 s | 138, D-Dur |
| `musik/rennen-tempo.mp3` | Rennen, zweite Spur, wird mit dem Tempo lauter | wie Grundspur | 138, D-Dur |
| `musik/boss.mp3` | Bosspferde und das gemeinsame Wochen-Abenteuer | 24 Takte, 39,452 s | 146, h-Moll |
| `amb/*.mp3` | Umgebung: Wiese, Wald, Meer, Nacht … | 24,000 s | |
| `fx/*.mp3` | einzelne Geräusche | beliebig | Münze: d''' |

Schleifen brauchen vorn und hinten je 0,25 Sekunden Überhang: vorn die letzten 0,25 Sekunden der Schleife, dann die Schleife, dann ihre ersten 0,25 Sekunden. So ist die Naht trotz MP3-Verzögerung nicht zu hören. Wer die Länge ändert, passt sie in `public/js/core/audio.js` unter `MUSIC` an.

Hufschläge heißen `hg` (Wiese, Erde), `hs` (Sand), `hn` (Schnee) und `hp` (Pflaster), jeweils 1 bis 4.

## Herkunft der Aufnahmen

Verwendet sind nur Aufnahmen, die ihre Urheber mit CC0 freigegeben haben (gemeinfrei, auch ohne Namensnennung). Danke trotzdem!

| Sammlung | Verwendet für |
| --- | --- |
| [Versilian Community Sample Library](https://github.com/sgossner/VCSL), CC0 1.0 | Harfe, Strumstick, Kalimba, Glockenspiel, Marimba, Vibraphon, Handglocken, Schlagwerk, Pauken; Grundlage der Hufschläge |
| [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE), CC0 1.0 | Geigen, Bratschen, Celli, Kontrabass, Horn, Trompete, Flöte |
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
