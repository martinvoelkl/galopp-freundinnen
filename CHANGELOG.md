# Changelog

Alle nennenswerten Änderungen an Galopp-Freundinnen. Die Versionsnummern folgen [Semantic Versioning](https://semver.org/lang/de/):

- **MAJOR** (2.0.0): Spielstände oder Server-Daten ändern sich so, dass ein Update vorher gut überlegt sein will.
- **MINOR** (1.1.0): neue Inhalte und Funktionen (neue Länder, Events, Pferde …), alte Spielstände laufen weiter.
- **PATCH** (1.0.1): Fehlerbehebungen und kleine Verbesserungen.

## [2.0.2] – 2026-12-21

### Behoben
- **Updates kamen auf dem Handy nur halb an:** Nach einem Update lieferte der Offline-Speicher noch Dateien der alten Version (alte Steuerung, altes Aussehen), obwohl die Version schon die neue anzeigte. Jetzt werden nur Dateien der aktuellen Version benutzt, und die App lädt sich nach einem Update von selbst neu (nie mitten im Rennen).

## [2.0.1] – 2026-12-21

### Behoben
- **Springen und Wischen funktionierten im Rennen nicht** (v. a. auf dem Handy/Safari): Die Pause-Ebene lag unsichtbar über dem Spielfeld und hat alle Taps abgefangen. Jetzt gehen Taps und Wischer durch, nur der Pause-Knopf bleibt tippbar.

## [2.0.0] – 2026-12-21

Das große Abenteuer-Update: Beute, Bosse und ganz viel Endgame. Spielstände aus 1.0 laufen weiter und werden beim ersten Öffnen automatisch umgestellt; wer von 1.0 kommt, bekommt eine Goldtruhe als Willkommensgeschenk.

### Neu
- **Neuer Tab „Abenteuer“** mit Heldenstufe 0–10: Wer auf einer Stufe drei verschiedene Bosspferde besiegt, schaltet die nächste frei – Gegner werden stärker, die Beute besser.
- **Beute in fünf Seltenheiten:** Gewöhnlich, Selten, Episch, Legendär, Mythisch. Jedes Teil kann zusätzliche Eigenschaften haben; legendäre und mythische Teile haben eins von **16 Spezialeffekten** (Sternenschweif, Phönix-Feder, Wolkenlauf, Glückshufe, Schutzengel …).
- **80 einzigartige Beute-Teile** mit eigenen Zeichnungen: Flügel, Einhorn-Horn, Feuer-, Polarlicht- und Sternenmähnen, Galaxie-Schabracken, Kronen, Sternenumhang, leuchtende Hufe.
- **24 Bosspferde** (eins pro Land) mit Spezialangriffen – sie werfen Hindernisse, preschen vor, machen Nebel oder holen ihre Herde. Mit Funkensternen schießt du zurück. Nach zehn Siegen lässt sich jedes Bosspferd zähmen und in den eigenen Stall holen.
- **Sternenturm:** endlos viele Etagen mit wechselnden Regeln (Nacht, Nebel, Gegenwind, Doppel-Hindernisse, Rückenwind, Goldregen …) und acht Turm-Schätzen bis Etage 200.
- **Gemeinsames Abenteuer für zwei:** Jede Woche ein großer Boss mit gemeinsamer Lebensleiste, drei Ritte pro Tag und Spielerin. Sechs Abenteuer mit eigenem 4-teiligem Set.
- **Truhen** (Holz bis Saison), **Schmiede** (Aufwerten bis +10, Veredeln zur nächsten Seltenheit, Eigenschaften neu würfeln, 12 Verzauberungen) und **Werkstatt** mit drei Berufen (Sammeln, Schneidern, Sattlern) und 18 Rezepten.
- **Sechs Materialien:** Sternenstaub, Glitzerperle, Zauberfaden, Mondstein, Einhornhaar, Phönixfeder.
- **Pferde-Stufen 1–50** mit drei Talentbäumen (Wind, Feder, Glück; 21 Talente) und **Sternenpferd-Aufstieg** in fünf Stufen.
- **Monats-Saison** mit 40 Belohnungsstufen, einem besonderen Saison-Teil und Rangliste (Saison, Turm, Ausrüstungswert, Bosse).
- **Tauschen** mit der Freundin: Sachen und Materialien gegeneinander anbieten, annehmen oder ablehnen. Neues Geschenk „Glückstruhe“.
- **51 neue Abzeichen** (jetzt 197), neue Missionen, Boss-Sticker im Album.

### Verbessert
- **Pferde mit Gesichtsausdruck:** größere Köpfe, glänzende Augen, die blinzeln, staunen, sich freuen, schläfrig oder entschlossen schauen; zuckende Ohren, bebende Nüstern, Fellstriche und wandernder Glanz.
- **Lebendige Welten:** Tiere am Wegesrand (Hasen, Füchse, Enten, Erdmännchen, Krabben …), Vogelschwärme, Sonnenstrahlen, Wimpelketten, Pfützen, Zuschauer am Ziel und Abendrot.
- **Park mit Tageszeiten und Jahreszeiten:** Schnee, Laub und Blüten, Teich mit Enten, grasende Pferde, Katze, Hund, Hase und Schmetterlinge, Laternen in der Nacht.
- **Stall mit Details:** Sonnenstrahl mit Staub, schwingende Laterne, Spinne, Schwalbe, schlafende Katze auf dem Heu.
- Seltene Ausrüstung glänzt im Shop, im Stall und im Rennen.

### Technik
- Spielstand-Version 3; ältere Spielstände werden ohne Verlust umgestellt.
- Datenbank-Migration 2 (Tabellen `raids` und `trades`) läuft beim Start automatisch.
- Neue Schnittstellen: `GET /api/raid`, `POST /api/raid/hit`, `GET /api/trades`, `POST /api/trade`, `POST /api/trade/answer`, `POST /api/trade/cancel`, `GET /api/board`.
- Verwaltungsbefehl `delete` entfernt auch Tauschangebote und gemeinsame Abenteuer.

## [1.0.0] – 2026-12-20

Erste Version als eigenständige Web-App mit Server – zwei echte Spielerinnen auf zwei Handys.

### Neu
- **Zwei echte Spielerinnen:** Leni und Lucie spielen jede auf ihrem eigenen Handy und verbinden sich über einen Freundschafts-Code (z. B. `PONY-4821`). Anmeldung neuer Spielerinnen nur mit Familien-Code.
- **Postfach:** Geschenke, Briefe, Sticker, Herzchen, Pflegehilfe und Zuchtgutscheine kommen asynchron an und werden beim nächsten Öffnen ausgepackt.
- **Briefe aus Bausteinen** (28 Sätze, Anreden, Grüße, Sticker) – kein freier Text, kein Kontakt zu Fremden.
- **Wunschzettel**, **Hofbesuch**, **Pflegehilfe** für die Pferde der Freundin, **Team-Wochenziel**, **Freundschaftsstufen 1–10** mit Belohnungen und Rennvorteilen.
- **Geisterrennen:** Die Bestzeit der Freundin reitet als Geist mit. Wer geschlagen wird, bekommt eine Revanche-Nachricht.
- **24 Länder:** 12 Welten sofort, 12 Expeditionen (Island, Irland, Niederlande, Schweiz, Griechenland, Kanada, Argentinien, Australien, Indien, China, Zauberwald, Wolkenreich) werden alle 14 Tage freigeschaltet – 120 Rennen plus Event-Rennen.
- **12 Monats-Events** mit eigenen Rennen, Stickern und 36 Event-Sachen im Shop; Adventskalender im Dezember mit Pferd „Schneeflocke“ an Tag 24.
- **Fohlenzucht:** Fohlenstall und Paddock bauen, zwei Pferde (oder einen Gutschein der Freundin) kreuzen; Fohlen erben Fell, Muster und Talente und wachsen in etwa einer Woche heran.
- **Sammelalbum** mit 101 Stickern, **146 Abzeichen**, **tägliche und wöchentliche Missionen**, **Wochen-Liga** (Bronze bis Diamant), **Bindung & Tricks** (8 Tricks), **22 Outfit-Sets** mit Bonus.
- **Schabracke selbst gestalten** (Farben, Muster, Buchstabe, Glitzer).
- **Fairness:** Treue-Serie mit 2 Schontagen pro Woche, Pferde werden durch Zeit nie schwächer als „mürrisch“, keine Käufe mit echtem Geld, optionale Ruhezeit und Pausen-Erinnerung.
- **PWA:** Installierbar auf dem Home-Bildschirm, spielt offline weiter und gleicht später ab.
- **Server:** Node.js 22 ohne Zusatzpakete, SQLite-Datenbank, tägliche automatische Sicherung, Verwaltungsbefehle (`players`, `restore`, `unlink`, `delete`, `backup`, `version`).

### Verbessert
- **Grafik komplett überarbeitet:** Pferde mit Muskulatur-Schattierung, Fellmustern, Mähnen-Strähnen, Wimpern, Hufen und Ausrüstung; neue Hindernisse, Tiere, Landschaften und Wahrzeichen.

### Behoben
- **Striegeln** funktioniert wieder: Der Pflegemodus wurde beim Neuzeichnen zurückgesetzt, außerdem wird der Finger jetzt beim Wischen festgehalten.
