# Changelog

Alle nennenswerten Änderungen an Galopp-Freundinnen. Die Versionsnummern folgen [Semantic Versioning](https://semver.org/lang/de/):

- **MAJOR** (2.0.0): Spielstände oder Server-Daten ändern sich so, dass ein Update vorher gut überlegt sein will.
- **MINOR** (1.1.0): neue Inhalte und Funktionen (neue Länder, Events, Pferde …), alte Spielstände laufen weiter.
- **PATCH** (1.0.1): Fehlerbehebungen und kleine Verbesserungen.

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
