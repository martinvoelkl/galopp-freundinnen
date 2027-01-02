# Versionen und Tickets

Jede Funktion hat eine feste Ticketnummer (GF-…). So lässt sich jederzeit sagen, welche Version was gebracht hat und worum es bei einer Rückmeldung geht. Ideen der Kinder haben im Spiel eigene Nummern („Idee Nr. 12“). Kommt eine davon ins Spiel, bekommt sie hier ein Ticket.

Diese Datei entsteht aus `server/features.json` (`node scripts/versionen.js`). Alle Einzelheiten stehen im [CHANGELOG](../CHANGELOG.md).

## Übersicht

| Version | Datum | Was kam dazu |
|---|---|---|
| 3.4.0-beta.3 | 02.01.2027 | Münzen-Statistik (GF-70) |
| 3.4.0-beta.2 | 02.01.2027 | Neu zum Testen (GF-69) |
| 3.4.0-beta.1 | 02.01.2027 | Fehler melden (GF-65), Feedback geben (GF-66), Frage an die Entwickler (GF-67), Bekannte Fehler (GF-68) |
| 3.3.3-beta.1 | 02.01.2027 | Werkstatt auch in der Beta (GF-64) |
| 3.3.2 | 27.12.2026 | Abstimmung zum Monatsende (GF-60), Einfälle zum Ticket und Extrastimmen (GF-61), Feste Fristen und Regeln (GF-62), Ticket als User Story (GF-63) |
| 3.3.1 | 27.12.2026 | Behoben: Bestzeiten und Geister fehlten (GF-59) |
| 3.3.0 | 26.12.2026 | Profi-Strecken (GF-57), Profi-Training (GF-58) |
| 3.2.0 | 26.12.2026 | Ideenwerkstatt (GF-47), Helfersterne und Riesenhaus (GF-48), Elternbereich (GF-49), Beta mit Testkoffer (GF-50), Sterne unabhängig von Freunden (GF-51), Ausgeruht (GF-52), Mitgezogen (GF-53), Tickets und Schalter (GF-54), Haus mit sechs Räumen (GF-55), Dressur auf zwei Beinen (GF-56) |
| 3.1.0 | 26.12.2026 | Vier große Rüstungen (GF-39), Schrank und Verkaufen (GF-40), Tagesangebote (GF-41), Neue Werteskala (GF-42), Volle Belohnung für zwölf Rennen am Tag (GF-43), Pferdeschule (GF-44), Reisebuch und Gaben (GF-45), Städtereise (GF-46) |
| 2.8.0 | 25.12.2026 | Bis zu zehn Freunde (GF-35), Bestzeiten-Rangliste (GF-36), Figuren-Editor (GF-37), Bremse für Zauber, Truhen und Stufen (GF-38) |
| 2.7.2 | 24.12.2026 | Gegnerinnen lernen mit (GF-33), Bestzeiten-Duell (GF-34) |
| 2.7.1 | 24.12.2026 | Starke Gegnerinnen (GF-32) |
| 2.7.0 | 24.12.2026 | Live zusammen reiten (GF-31) |
| 2.6.0 | 24.12.2026 | Echter Gesang und echte Instrumente (GF-30) |
| 2.5.0 | 23.12.2026 | Musik für jedes Land (GF-29) |
| 2.4.0 | 23.12.2026 | Echte Klänge (GF-28) |
| 2.3.1 | 23.12.2026 | Natürliche Bewegung (GF-27) |
| 2.3.0 | 22.12.2026 | Traumstück (GF-24), Freundschaftsstücke (GF-25), Wertvollere Münzen (GF-26) |
| 2.2.0 | 22.12.2026 | Neuer Look (GF-22), Gemalte Weltkarte (GF-23) |
| 2.1.0 | 21.12.2026 | Eigene Nachrichten (GF-16), Wochenkiste (GF-17), Blitz-Events (GF-18), Familienturniere (GF-19), Chronik und Pokalregal (GF-20), Fotobox (GF-21) |
| 2.0.2 | 21.12.2026 | Behoben: halbe Updates (GF-15) |
| 2.0.1 | 21.12.2026 | Behoben: Springen und Wischen (GF-14) |
| 2.0.0 | 21.12.2026 | Bosspferde und Heldenstufen (GF-7), Beute, Schmiede, Handwerk (GF-8), Sternenturm (GF-9), Gemeinsames Abenteuer (GF-10), Pferdestufen und Talente (GF-11), Monats-Saison (GF-12), Tauschen (GF-13) |
| 1.0.0 | 20.12.2026 | Grundspiel (GF-1), Zwei echte Spielerinnen (GF-2), Geisterrennen (GF-3), Fohlenzucht (GF-4), Monats-Events (GF-5), Server für die Synology (GF-6) |

Eine Version 3.0 gibt es nicht, der große Umbau kam als 3.1.0. 3.1.1 (27.12.2026) ist eine Korrektur für alle, die noch auf 3.1 sind, mit GF-51 und GF-59.

## Etwas bewährt sich nicht?

1. **Ausschalten:** Funktionen mit Schalter schaltet die Spielleitung im Elternbereich unter „Versionen“ aus, oder mit `npm run admin -- funktion GF-31 aus`. Im Spiel verschwindet die Funktion, sobald ein Handy die App neu öffnet. Spielstände und Daten bleiben gespeichert, nach dem Einschalten ist alles wieder da.
2. **Zurückbauen:** Alles ohne Schalter hängt so eng mit den Spielständen zusammen, dass es nur mit einer neuen Version geht. Dafür reicht die Ticketnummer.
3. **Ganze Version zurück:** nur mit der Sicherung von vor dem Update, siehe README.

## Alle Tickets

| Ticket | Version | Funktion | Worum es geht | Schalter |
|---|---|---|---|---|
| GF-70 | 3.4.0-beta.3 | Münzen-Statistik | In den Einstellungen steht, was in Rennen verdient und was ausgegeben wurde. Die Belohnung im Sternenturm zählt jetzt mit | – |
| GF-69 | 3.4.0-beta.2 | Neu zum Testen | Nur in der Beta: neue Funktionen bewerten, mit Daumen und einem Satz. Die Ergebnisse stehen im Elternbereich unter Post | – |
| GF-68 | 3.4.0-beta.1 | Bekannte Fehler | Bestätigte Fehler sehen alle und können „Habe ich auch“ antippen. Aus geht es zusammen mit GF-47 | – |
| GF-67 | 3.4.0-beta.1 | Frage an die Entwickler | Frage oder Nachricht mit Antwort per Post. Aus geht es zusammen mit GF-47 | – |
| GF-66 | 3.4.0-beta.1 | Feedback geben | Ich finde …, weil …, noch besser wäre … Aus geht es zusammen mit GF-47 | – |
| GF-65 | 3.4.0-beta.1 | Fehler melden | Ticket mit festem Satzbau: Als ich …, ist passiert …, eigentlich sollte … Aus geht es zusammen mit GF-47 | – |
| GF-64 | 3.3.3-beta.1 | Werkstatt auch in der Beta | Ideenwerkstatt und Helferaufgaben lassen sich vor einem Update in der Beta ausprobieren, mit eigenen Daten | – |
| GF-63 | 3.3.2 | Ticket als User Story | Neue Ideen: Als … möchte ich …, wenn ich …, damit … Aus geht es zusammen mit GF-47 | – |
| GF-62 | 3.3.2 | Feste Fristen und Regeln | Monatstakt mit Fahrplan in der App, jedes Ticket zeigt, bis wann es dran ist. Aus geht es zusammen mit GF-47 | – |
| GF-61 | 3.3.2 | Einfälle zum Ticket und Extrastimmen | Kinder schreiben Einfälle ins Ticket, die Spielleitung nimmt sie an. Stimmen: drei für alle, eine je angenommener neuer Idee, eine fürs Mitarbeiten. Aus geht es zusammen mit GF-47 | – |
| GF-60 | 3.3.2 | Abstimmung zum Monatsende | Jeden Monat neu: Fortschrittsbalken, Erinnerung in den letzten fünf Tagen, die Idee mit den meisten Punkten rückt von selbst nach Vorbereiten. Aus geht es zusammen mit GF-47 | – |
| GF-59 | 3.3.1 | Behoben: Bestzeiten und Geister fehlten | Die Zeiten von Weihnachten stehen wieder bei jeder Strecke, und ihr Geist reitet mit. Auch in 3.1.1 | – |
| GF-58 | 3.3.0 | Profi-Training | Zwanzig weitere Trainingsstufen nach Stufe 10. Aus geht es zusammen mit GF-57 | – |
| GF-57 | 3.3.0 | Profi-Strecken | Ab der Vulkaninsel, auf der Städtereise und im Riesenhaus hat jede Strecke eine feste Stärke, und nur Platz 1 öffnet das nächste Rennen | `profi` |
| GF-56 | 3.2.0 | Dressur auf zwei Beinen | Fünf Figuren zum Üben, Kür vor der Jury, Siegestanz und neue Fotoposen | – |
| GF-55 | 3.2.0 | Haus mit sechs Räumen | Jeder Raum hat fünf Rennen, die nur Eltern freigeben. Aus geht es zusammen mit GF-48 | – |
| GF-54 | 3.2.0 | Tickets und Schalter | Jede Funktion hat eine Nummer, viele lassen sich einzeln ausschalten | – |
| GF-53 | 3.2.0 | Mitgezogen | Wer weit hinter den Freunden liegt, dessen Pferd lernt schneller | `zug` |
| GF-52 | 3.2.0 | Ausgeruht | Nach einer Pause gibt es Rennen mit doppelter Belohnung und Power-ups | `ruhe` |
| GF-51 | 3.2.0 | Sterne unabhängig von Freunden | Für Platz und Sterne zählen nur die Gegnerinnen | – |
| GF-50 | 3.2.0 | Beta mit Testkoffer | Zweiter Container zum Ausprobieren | – |
| GF-49 | 3.2.0 | Elternbereich | Eigene Seite für Eltern und Spielleitung | – |
| GF-48 | 3.2.0 | Helfersterne und Riesenhaus | Aufgaben zu Hause öffnen zusätzliche Rennen | `helfen` |
| GF-47 | 3.2.0 | Ideenwerkstatt | Ideen, Stimmen, Board, Auftragswettbewerb und Tests | `werkstatt` |
| GF-46 | 3.1.0 | Städtereise | 18 Orte mit 90 Rennen, darunter Wurstwelt und Wurstfabrik | – |
| GF-45 | 3.1.0 | Reisebuch und Gaben | Jedes Pferd sammelt eigene Stempel und bekommt Eigenschaften | `gaben` |
| GF-44 | 3.1.0 | Pferdeschule | Fünf Lektionen für junge Pferde | `schule` |
| GF-43 | 3.1.0 | Volle Belohnung für zwölf Rennen am Tag | Danach die Hälfte, später ein Viertel | `tageslimit` |
| GF-42 | 3.1.0 | Neue Werteskala | 100 ist das Endziel, Ausdauer deutlich schwächer | – |
| GF-41 | 3.1.0 | Tagesangebote | Jeden Tag sechs andere Teile im Shop | – |
| GF-40 | 3.1.0 | Schrank und Verkaufen | Begrenzte Plätze, Ausrüstung ab Pferdestufe, Looks bleiben | – |
| GF-39 | 3.1.0 | Vier große Rüstungen | Falke, Luchs, Bär und Fuchs mit eigenen Sammelmünzen | – |
| GF-38 | 2.8.0 | Bremse für Zauber, Truhen und Stufen | Fortschritt deutlich langsamer | – |
| GF-37 | 2.8.0 | Figuren-Editor | Mädchen, Junge oder „einfach ich“, viele neue Details | – |
| GF-36 | 2.8.0 | Bestzeiten-Rangliste | Wer ist auf welcher Strecke vorne? | – |
| GF-35 | 2.8.0 | Bis zu zehn Freunde | Anfrage und Zusage, alles für jede Freundschaft einzeln | – |
| GF-34 | 2.7.2 | Bestzeiten-Duell | Eigene Zeit und Zeit der Freundin nebeneinander | – |
| GF-33 | 2.7.2 | Gegnerinnen lernen mit | Ihr Tempo richtet sich nach der eigenen Reitweise | – |
| GF-32 | 2.7.1 | Starke Gegnerinnen | Ein bis zwei starke Reiterinnen mit Tagesform, dritter Stern seltener | `stark` |
| GF-31 | 2.7.0 | Live zusammen reiten | Wettrennen, Bosspferd zu zweit, Teamlauf | `live` |
| GF-30 | 2.6.0 | Echter Gesang und echte Instrumente | Chöre und Instrumente neu eingespielt | – |
| GF-29 | 2.5.0 | Musik für jedes Land | 24 Stücke in der Tradition der Länder | – |
| GF-28 | 2.4.0 | Echte Klänge | Aufgenommene Hufschläge, Umgebung, Fanfaren | – |
| GF-27 | 2.3.1 | Natürliche Bewegung | Schritt, Trab, Galopp und Sprung nach echtem Bewegungsablauf | – |
| GF-26 | 2.3.0 | Wertvollere Münzen | Weniger Münzen in späten Ländern, Legendäres seltener | – |
| GF-25 | 2.3.0 | Freundschaftsstücke | 24 Teile, die man nur verschenken kann | – |
| GF-24 | 2.3.0 | Traumstück | Ein Lieblingsteil aussuchen und mit Splittern legendär machen | – |
| GF-23 | 2.2.0 | Gemalte Weltkarte | Ein Weg durch alle Länder statt einer Liste | – |
| GF-22 | 2.2.0 | Neuer Look | Alle Länder, Pferde, Park, Sticker und Tiere neu gemalt | – |
| GF-21 | 2.1.0 | Fotobox | Fotos vom eigenen Pferd | `foto` |
| GF-20 | 2.1.0 | Chronik und Pokalregal | Der Stall schreibt Tagebuch | – |
| GF-19 | 2.1.0 | Familienturniere | Drei Rennen mit Rangliste und Pokalen, startet die Spielleitung | – |
| GF-18 | 2.1.0 | Blitz-Events | Alle zwei Wochen eine Sonderregel für alle Rennen | `blitz` |
| GF-17 | 2.1.0 | Wochenkiste | Hufeisen sammeln, vier Kisten pro Woche | – |
| GF-16 | 2.1.0 | Eigene Nachrichten | Freitext-Chat zwischen Freunden | `chat` |
| GF-15 | 2.0.2 | Behoben: halbe Updates | Handys mischten alte und neue Dateien | – |
| GF-14 | 2.0.1 | Behoben: Springen und Wischen | Taps kamen in Safari nicht im Rennen an | – |
| GF-13 | 2.0.0 | Tauschen | Sachen und Material mit Freunden tauschen | – |
| GF-12 | 2.0.0 | Monats-Saison | 40 Belohnungsstufen und Ranglisten | – |
| GF-11 | 2.0.0 | Pferdestufen und Talente | Stufe 1 bis 50, drei Talentbäume, Sternenpferd | – |
| GF-10 | 2.0.0 | Gemeinsames Abenteuer | Jede Woche ein großer Boss mit gemeinsamer Lebensleiste | – |
| GF-9 | 2.0.0 | Sternenturm | Endlose Etagen mit wechselnden Regeln | – |
| GF-8 | 2.0.0 | Beute, Schmiede, Handwerk | Fünf Seltenheiten, Truhen, Verzaubern, drei Berufe | – |
| GF-7 | 2.0.0 | Bosspferde und Heldenstufen | 24 Bosspferde mit eigenen Angriffen, Heldenstufe 0 bis 10 | – |
| GF-6 | 1.0.0 | Server für die Synology | Docker-Container, Spielstände auf dem Server, tägliche Sicherung, App auf dem Home-Bildschirm | – |
| GF-5 | 1.0.0 | Monats-Events | Zwölf Events mit eigenen Rennen und Sachen, Adventskalender im Dezember | – |
| GF-4 | 1.0.0 | Fohlenzucht | Fohlenstall, Paddock und eigene Fohlen | – |
| GF-3 | 1.0.0 | Geisterrennen | Die Bestzeit einer Freundin reitet als Geist mit | `geist` |
| GF-2 | 1.0.0 | Zwei echte Spielerinnen | Eigenes Handy pro Kind, Postfach, Wunschzettel, Hofbesuch, Team-Ziele | – |
| GF-1 | 1.0.0 | Grundspiel | 24 Länder, Pferdepflege, Shop, Pferdepark, Missionen, Sammelalbum, Liga | – |

## Was passiert beim Ausschalten?

| Ticket | Funktion | Wenn sie aus ist |
|---|---|---|
| GF-3 | Geisterrennen | Es reitet kein Geist mehr mit. Bestzeiten und Rangliste bleiben. |
| GF-16 | Eigene Nachrichten | Der Chat verschwindet. Briefe aus Bausteinen gehen weiter, alte Nachrichten bleiben gespeichert. |
| GF-18 | Blitz-Events | Es startet kein Blitz-Event mehr, auch das laufende endet. |
| GF-21 | Fotobox | Der Foto-Knopf im Stall verschwindet. |
| GF-31 | Live zusammen reiten | Niemand kann mehr einladen. Siegezähler bleiben gespeichert. |
| GF-32 | Starke Gegnerinnen | Alle Gegnerinnen reiten gemütlich. Platz 1 und drei Sterne werden viel leichter. |
| GF-43 | Volle Belohnung für zwölf Rennen am Tag | Jedes Rennen bringt die volle Belohnung. Vielspieler kommen dann sehr viel schneller voran. |
| GF-44 | Pferdeschule | Neue Lektionen gibt es nicht mehr, gelernte bleiben. |
| GF-45 | Reisebuch und Gaben | Neue Gaben gibt es nicht mehr. Stempel und vorhandene Gaben bleiben. |
| GF-47 | Ideenwerkstatt | Der Bereich verschwindet bei den Kindern. Ideen, Stimmen und Bausteine bleiben gespeichert. |
| GF-48 | Helfersterne und Riesenhaus | Aufgaben und Riesenhaus verschwinden bei den Kindern. Sterne und Fortschritt bleiben gespeichert. |
| GF-52 | Ausgeruht | Keine Extra-Belohnung nach Pausen und kein Ausgleich im Familienturnier. Gesammelte Rennen bleiben gespeichert. |
| GF-53 | Mitgezogen | Alle Pferde lernen gleich schnell. |
| GF-57 | Profi-Strecken | Die Gegnerinnen richten sich überall nach dem eigenen Pferd, und jedes Ziel öffnet das nächste Rennen. |
