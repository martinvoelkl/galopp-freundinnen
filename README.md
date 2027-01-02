# Galopp-Freundinnen 🐴

Ein Pferderennspiel fürs Handy für beste Freundinnen: reiten, springen, Münzen sammeln, Pferde pflegen und züchten, den eigenen Pferdepark ausbauen – und sich gegenseitig Geschenke, Briefe und Sticker schicken. Leni und Lucie spielen jede auf ihrem eigenen Handy; alles Gemeinsame läuft über einen kleinen eigenen Server, der als Docker-Container auf der Synology läuft.

**Aktuelle Version:** siehe [`VERSION`](VERSION) · Änderungen: [`CHANGELOG.md`](CHANGELOG.md)

---

## Inhalt auf einen Blick

| | |
|---|---|
| Länder | 24 (12 sofort, 12 Expeditionen – alle 14 Tage kommt eins dazu) |
| Städtereise | 18 weitere Orte für das Endgame, von München bis Schloss Funkelstein. Offen, sobald „Paris bei Nacht“ geschafft ist |
| Riesenhaus | 6 Räume als zusätzliche Welten, deren Rennen sich mit Helfersternen öffnen |
| Rennen | 120 auf der Weltreise + 3 Event-Rennen pro Monat, dazu 90 auf der Städtereise und 30 im Riesenhaus |
| Figuren | Mädchen, Junge oder weder noch, 23 Frisuren und 22 weitere Merkmale zum Einstellen |
| Events | 12 (eins pro Monat, kommen jedes Jahr wieder) + Adventskalender |
| Große Rüstungen | Falke, Luchs, Bär und Fuchs mit je 12 Teilen, eigenen seltenen Münzen und Meisterstufen |
| Kleidung & Pferdezubehör | 237 weitere Teile in 12 Kategorien, 32 Sets mit eigenen Effekten, 5 Seltenheiten (bis Legendär und Mythisch), Traumstück mit Splittern, Schrank mit 6 bis 18 Plätzen, täglich wechselnder Shop |
| Pferde | 14 Rassen, 24 zähmbare Bosspferde, 6 Abenteuer-Pferde + unbegrenzt viele selbst gezüchtete Fohlen; Stufe 1–50, 21 Talente, 5 Sternenpferd-Stufen |
| Upgrades | über 250 (Kleidung, 14 Gebäude mit 72 Ausbaustufen, Training, Power-Ups) |
| Abenteuer | 24 Bosse, Heldenstufen 0–10, endloser Sternenturm, wöchentliches gemeinsames Abenteuer, Monats-Saison mit 40 Stufen |
| Handwerk | Truhen, Schmiede (+10, Veredeln, 12 Verzauberungen), 3 Berufe, 18 Rezepte, 6 Materialien, Tauschen |
| Klang | 42 Musikstücke für Länder und Städte im Stil der jeweiligen Tradition mit echten Instrumenten und Chorgesang, dazu Musik für Stall, Turm und Bosspferde, Hufschläge im Takt der Beine, 10 Umgebungen |
| Sammeln | Sticker-Album, 259 Abzeichen, 8 Tricks, 5 Dressurfiguren, 5 Liga-Stufen |
| Mitentwickeln | Ideenwerkstatt mit User Storys, monatlicher Abstimmung, festen Fristen, Auftragswettbewerb und Tests; Helferaufgaben mit Elternfreigabe |
| Live zusammen | Wettrennen, Bosspferd zu zweit und Teamlauf in Echtzeit, alle am eigenen Handy |
| Freundschaft | 10 Stufen, 8 Geschenkarten, 24 Freundschaftsstücke (jeden Monat 2, nur zum Verschenken), Traumsplitter, Briefe aus 28 Bausteinen, Geisterrennen, Team-Ziele |

## Auf der Synology einrichten

Getestet für eine DS1621+ mit DSM 7.2 und **Container Manager**. Das Image gibt es für `amd64` und `arm64`.

### 1. Zugriff auf das Image

Das Image liegt in der GitHub Container Registry: `ghcr.io/martinvoelkl/galopp-freundinnen`.
Weil das Repository privat ist, ist auch das Image zunächst privat. Zwei Möglichkeiten:

- **Einfach:** Auf GitHub unter *Packages → galopp-freundinnen → Package settings → Change visibility* das Paket auf **Public** stellen. Der Quellcode bleibt privat, nur das fertige Image ist abrufbar.
- **Privat lassen:** Auf GitHub einen *Personal access token (classic)* mit dem Recht `read:packages` anlegen. Dann per SSH auf der NAS einmalig:
  ```sh
  sudo docker login ghcr.io -u martinvoelkl    # als Passwort den Token eingeben
  ```

### 2. Projekt anlegen

1. In der **File Station** den Ordner `docker/galopp-freundinnen` anlegen.
2. **Container Manager → Projekt → Erstellen**
   - Projektname: `galopp-freundinnen`
   - Pfad: `/docker/galopp-freundinnen`
   - Quelle: *docker-compose.yml erstellen* und den Inhalt von [`docker-compose.yml`](docker-compose.yml) einfügen.
3. **Unbedingt** `GAME_PIN` auf einen eigenen Familien-Code ändern – ohne ihn kann sich niemand neu anmelden.
4. Projekt starten. Im Protokoll erscheint `Galopp-Freundinnen v3.3.2 läuft auf Port 8080` (mit der Nummer deiner Version).

Im Heimnetz ist das Spiel jetzt unter `http://<NAS-IP>:8095` erreichbar.

**Alternative per SSH, ohne Container-Manager-Oberfläche und ohne Token:** Quellcode mit dem GitHub-SSH-Schlüssel holen und das Image direkt auf der NAS bauen.
```sh
cd /volume1/docker
git clone git@github.com:martinvoelkl/galopp-freundinnen.git && cd galopp-freundinnen
cat > docker-compose.override.yml <<'EOF'
services:
  galopp:
    build: .
    environment:
      GAME_PIN: "euer-familien-code"
EOF
sudo docker compose up -d --build
```
Die `docker-compose.override.yml` wird automatisch mitgelesen und von Git ignoriert. Update später: `git pull && sudo docker compose up -d --build`.

### 3. Von außen erreichbar machen (HTTPS)

Lucie spielt bei sich zu Hause – der Server muss also aus dem Internet erreichbar sein, und zwar über **HTTPS**. Nur dann lässt sich das Spiel als App auf den Home-Bildschirm legen und offline spielen.

**Variante A – Reverse Proxy der Synology**
1. *Systemsteuerung → Anmeldeportal → Erweitert → Reverse Proxy → Erstellen*
   - Quelle: `HTTPS`, Hostname `galopp.deine-domain.de`, Port `443`
   - Ziel: `HTTP`, `localhost`, Port `8095`
2. *Systemsteuerung → Sicherheit → Zertifikat*: Let's-Encrypt-Zertifikat für `galopp.deine-domain.de` anlegen und dem Reverse-Proxy-Eintrag zuweisen.
3. Im Router Port 443 auf die NAS weiterleiten (falls noch nicht geschehen).

**Variante B – vorhandener Caddy auf einem Server (z. B. über WireGuard zur NAS)**
```caddy
galopp.deine-domain.de {
    encode gzip
    reverse_proxy 10.0.0.2:8095    # WireGuard-Adresse der NAS
}
```

### 4. Auf den Handys

1. Die Adresse im Browser öffnen (iPhone: Safari, Android: Chrome).
2. *Teilen → Zum Home-Bildschirm* (iPhone) bzw. *⋮ → App installieren* (Android).
3. Spiel öffnen, Leni oder Lucie wählen, Aussehen und Pferdenamen aussuchen, Familien-Code eingeben.
4. Eine der beiden öffnet den Tab **Freundin** und tippt den Code der anderen ein (steht im Begrüßungsfenster und unter *Einstellungen*). Fertig – ab jetzt kann geschenkt, geschrieben und um die Wette geritten werden.
5. Weitere Freundinnen kommen im selben Tab über **Neue** dazu (bis zu zehn). Ab der zweiten Freundschaft muss die andere zustimmen. Jede braucht dafür einen eigenen Platz auf dem Server (`MAX_PLAYERS`) und den Familien-Code.

## Einstellungen

Alle Einstellungen sind Umgebungsvariablen im `docker-compose.yml`:

| Variable | Standard | Bedeutung |
|---|---|---|
| `GAME_PIN` | *(leer)* | Familien-Code für neue Anmeldungen. **Bitte immer setzen**, wenn der Server aus dem Internet erreichbar ist. |
| `MAX_PLAYERS` | `12` | Höchstzahl an Spielerinnen und Spielern auf diesem Server |
| `MAX_FRIENDS` | `10` | So viele Freunde kann man haben (`1` = nur eine beste Freundin) |
| `TZ` | `Europe/Berlin` | Zeitzone (Tageswechsel, Missionen, Ruhezeit) |
| `SLEEP_HOURS` | *(aus)* | Ruhezeit, z. B. `21-7` – dann schlafen die Pferde und es kann nicht gespielt werden |
| `PLAY_REMINDER_MINUTES` | `45` | Sanfte Pausen-Erinnerung nach so vielen Minuten (`0` = aus) |
| `DROP_DAYS` | `14` | Abstand in Tagen, in dem neue Expeditions-Länder freigeschaltet werden |
| `SEASON_START` | *(erster Start)* | Startdatum der Freischaltungen (`JJJJ-MM-TT`) |
| `FOAL_HOURS` | `168` | So viele Stunden braucht ein Fohlen ohne Paddock bis zum erwachsenen Pferd |
| `CHAT` | `1` | Eigene Nachrichten zwischen den verbundenen Freundinnen (`0` = aus, dann nur Briefe aus Bausteinen) |
| `PUBLIC_URL` | *(leer)* | Öffentliche Adresse, z. B. `https://galopp.deine-domain.de`. Damit stehen in den Eltern-Links gleich die richtigen Adressen |
| `BETA_URL` | *(leer)* | Adresse der Beta. Wer einen Testausweis hat, bekommt im Spiel einen Knopf dorthin |
| `BETA` | `0` | `1` = dieser Container ist die Beta mit Testkoffer (nie beim echten Spiel setzen) |
| `BACKUP_DAYS` | `14` | Anzahl der täglichen Datenbank-Sicherungen in `data/backups` (`0` = aus) |
| `PORT` | `8080` | Port im Container |
| `DATA_DIR` | `/data` | Datenordner im Container |

## Für Eltern: Aufgaben, Werkstatt und Team

Ab 3.2 gibt es unter `/eltern` eine eigene Seite fürs Handy. Der Zugang läuft über einen persönlichen Link, ein Passwort gibt es nicht.

```sh
sudo docker exec -it galopp-freundinnen npm run admin -- eltern neu Martin   # erste Person = Spielleitung, zeigt den Link einmal an
sudo docker exec -it galopp-freundinnen npm run admin -- eltern              # wer ist angelegt, für welche Kinder?
sudo docker exec -it galopp-freundinnen npm run admin -- eltern link Martin  # neuer Link, der alte gilt dann nicht mehr
```

- Weitere Erwachsene legt die Spielleitung direkt auf der Seite unter **Team** an und ordnet ihnen Kinder zu. Jede Person sieht und bestätigt nur ihre Kinder.
- Jede Aufgabe gehört zu einem Raum. Bestätigte Aufgaben bringen Helfersterne. Sie öffnen die fünf Rennen dieses Raums im Riesenhaus (mit 1, 3, 5, 8 und 12 Sternen) und füllen als Bausteine die Töpfe der Werkstatt. Ohne Erwachsene läuft das Spiel genauso weiter, nur das Riesenhaus bleibt zu.
- Unter **Werkstatt** gibt die Spielleitung Ideen frei, schätzt den Aufwand, wählt den besten Auftrag und kopiert ihn fertig formuliert für die KI.

**Fester Takt der Werkstatt** (steht auch in der App unter „So geht das: Regeln“):

| Wann | Was passiert |
|---|---|
| innerhalb von 7 Tagen | Die Spielleitung gibt eine neue Idee frei oder antwortet mit einem Grund |
| Monatsende | Abstimmung endet, die Idee mit den meisten Punkten rückt von selbst nach „Vorbereiten“ |
| 1. bis 14. | Vorbereiten: Einfälle (nimmt die Spielleitung an), Aufträge, Topf |
| bis 21. | Bauen |
| bis Monatsende | Testen |
| 1. des nächsten Monats | Update einspielen |

Die Schritte „In Arbeit“, „Test“ und „Fertig“ stellt die Spielleitung von Hand weiter; überfällige Tickets sind gekennzeichnet. Stimmen: drei für jedes Kind, eine je angenommener neuer Idee und eine pro Monat für angenommene Mitarbeit, jeweils in der folgenden Runde.

### Versionen, Tickets und Schalter

Jede Funktion hat eine Ticketnummer. Welche Version was gebracht hat, steht in [`docs/VERSIONEN.md`](docs/VERSIONEN.md) und im Elternbereich unter **Versionen**. Dort lassen sich viele Funktionen einzeln aus- und wieder einschalten, Spielstände bleiben erhalten. Auf der Kommandozeile geht es so:

```sh
sudo docker exec -it galopp-freundinnen npm run admin -- funktionen            # alle Tickets mit Version und Schalter
sudo docker exec -it galopp-freundinnen npm run admin -- funktion GF-18 aus    # z. B. Blitz-Events aus, mit „an“ wieder ein
```

### Beta zum Testen

Die Beta ist ein zweiter Container mit eigenen Daten. Dort dürfen Kinder mit Testausweis alles ausprobieren, auch das späte Spiel, die Ideenwerkstatt und die Helferaufgaben. Eltern legt die Beta selbst an (`eltern neu <Name>` im Beta-Container).

1. Ordner `docker/galopp-beta` anlegen und mit [`docs/docker-compose.beta.yml`](docs/docker-compose.beta.yml) ein zweites Projekt erstellen (Port `8096`).
2. Wie beim Spiel eine eigene Adresse mit HTTPS einrichten, z. B. `galopp-beta.deine-domain.de`.
3. Im echten Spiel `BETA_URL: "https://galopp-beta.deine-domain.de"` setzen und neu starten.

### Tickets der Kinder

Ab 3.4 gibt es unter „Neues Ticket“ vier Arten: Idee (User Story, mit Abstimmung), Fehler, Feedback und Frage an die Entwickler. Die letzten drei landen im Elternbereich unter **Post**. Ein bestätigter Fehler ist für alle Kinder als „bekannt“ sichtbar.

## Für Eltern: Verwaltung

Befehle laufen im Container (Container Manager → Container → *galopp-freundinnen* → *Terminal* → *Erstellen* → `sh`, oder per SSH):

```sh
sudo docker exec -it galopp-freundinnen npm run admin -- players        # alle Spielerinnen mit ID
sudo docker exec -it galopp-freundinnen npm run admin -- restore <id>   # neuer Wiederherstellungs-Code (z. B. neues Handy)
sudo docker exec -it galopp-freundinnen npm run admin -- unlink <id>    # alle Freundschaften lösen, mit einer zweiten ID nur diese eine
sudo docker exec -it galopp-freundinnen npm run admin -- delete <id>    # Spielerin samt Daten löschen
sudo docker exec -it galopp-freundinnen npm run admin -- backup         # Sicherung sofort anlegen
sudo docker exec -it galopp-freundinnen npm run admin -- version        # installierte Version
```

**Familienturnier und Blitz-Events** (ab 2.1):

```sh
sudo docker exec -it galopp-freundinnen npm run admin -- turnier 3 Weihnachtsturnier   # 3 Tage, drei Rennen, die alle schon kennen
sudo docker exec -it galopp-freundinnen npm run admin -- turnier-stand                 # Zwischenstand
sudo docker exec -it galopp-freundinnen npm run admin -- turnier-ende                  # sofort beenden, Pokale abholen
sudo docker exec -it galopp-freundinnen npm run admin -- blitz                         # Liste der Blitz-Events
sudo docker exec -it galopp-freundinnen npm run admin -- blitz sternennacht 2          # ein Blitz-Event für 2 Tage von Hand starten
sudo docker exec -it galopp-freundinnen npm run admin -- blitz aus                     # zurück zum normalen Wechsel (1. und 16. des Monats)
```

**Alle Spielerinnen auf einmal löschen** (vorher `backup` ausführen; hier ohne `-it`):

```sh
for id in $(sudo docker exec galopp-freundinnen npm run -s admin -- players | awk '{print $1}'); do sudo docker exec galopp-freundinnen npm run -s admin -- delete "$id"; done
```

Beim Start eines Turniers bekommen alle Spielerinnen Post von der „Spielleitung“. Pokale gibt es nach dem Ende unter *Ziele → Turnier*.

**Nachrichten:** Verbundene Freundinnen können sich eigene Nachrichten schreiben. Jede Freundschaft hat ihren eigenen Chat, den nur die beiden sehen; gespeichert wird er in der Datenbank auf eurem Server (die letzten 3.000 Nachrichten). Eine Mitlese-Funktion gibt es bewusst nicht. Zur Ruhezeit (`SLEEP_HOURS`) kann nicht geschrieben werden, mit `CHAT=0` ist der Chat ganz aus.

**Handy-Wechsel:** In den Spiel-Einstellungen gibt es unter *Gerät wechseln* einen Wiederherstellungs-Code. Auf dem neuen Handy beim Start *Ich habe schon einen Spielstand* wählen und den Code eingeben.

**Sicherung:** Alle Daten liegen in `docker/galopp-freundinnen/data` (Datenbank `galopp.db` plus tägliche Kopien in `backups/`). Den Ordner am besten in Hyper Backup aufnehmen. Zum Zurückspielen: Container stoppen, gewünschte Sicherung als `galopp.db` in den `data`-Ordner kopieren (vorher `galopp.db-wal` und `galopp.db-shm` löschen), Container starten.

**Datenschutz:** Gespeichert werden nur Vornamen, Spielstände, die Post und die Nachrichten zwischen den verbundenen Freundinnen. Keine E-Mail-Adressen, keine Werbung, keine Käufe, kein Kontakt zu Fremden. Die Geräte melden sich mit einem zufälligen Schlüssel an, der auf dem Server nur als Hash liegt.

## Live zusammen reiten

Im Tab *Freundin* → **Zusammen reiten** treffen sich zwei Freundinnen und reiten gleichzeitig: Wettrennen, Bosspferd zu zweit oder Teamlauf. Sind beide im Spiel, zeigt der Knopf einen grünen Punkt. Einladen geht auch vorher, die andere sieht die Einladung beim Öffnen (15 Minuten gültig). Alle bisherigen Rennen laufen unverändert weiter.

- **Fair:** Beide bekommen dieselbe Strecke und gleich starke Pferde. Ausrüstung und Training sieht man, sie bringen live keinen Vorteil.
- **Belohnung:** Münzen (die ersten 4 Runden am Tag voll, danach ein Viertel), Freundschaftspunkte für die ersten 4 Runden und einmal am Tag eine Holztruhe für einen gemeinsamen Erfolg. Sterne, Bestzeiten, Liga und Missionen bleiben den normalen Rennen vorbehalten.
- **Verbindung weg?** Das Rennen läuft weiter. Bis zu 30 Sekunden kann eine zurückkommen, danach reitet die andere allein zu Ende.
- Beide Handys brauchen dieselbe Spielversion. Zur Ruhezeit (`SLEEP_HOURS`) geht es nicht.

**Reverse-Proxy:** Live läuft über eine WebSocket-Verbindung (`/live`) auf demselben Port.

| Zugang | Zu tun |
|---|---|
| Heimnetz direkt (`http://<NAS-IP>:8095`) | nichts |
| Caddy | nichts |
| Reverse-Proxy der Synology | *Anmeldeportal → Erweitert → Reverse Proxy → Eintrag bearbeiten → Benutzerdefinierter Header → Erstellen → WebSocket*, dann speichern |
| nginx | `proxy_http_version 1.1; proxy_set_header Upgrade $http_upgrade; proxy_set_header Connection "upgrade";` |

Fehlt die Einstellung, steht im Spiel „Live geht gerade nicht“. Alles andere funktioniert trotzdem.

## Versionen und Updates

- Die Versionsnummer steht an genau einer Stelle: in der Datei [`VERSION`](VERSION) (`package.json` wird von der Prüfung abgeglichen).
- Sie wird im Spiel auf dem Startbildschirm und in den Einstellungen angezeigt, vom Server beim Start ins Protokoll geschrieben und ist als Label `org.opencontainers.image.version` im Image hinterlegt.
- Schema: **MAJOR.MINOR.PATCH** – neue Inhalte erhöhen MINOR, Fehlerbehebungen PATCH (Details im [`CHANGELOG.md`](CHANGELOG.md)).

**Image-Tags** (`ghcr.io/martinvoelkl/galopp-freundinnen:<tag>`):

| Tag | Inhalt |
|---|---|
| `3.3.2` | genau diese Version – **für die Synology empfohlen** |
| `3.3` / `3` | jeweils neueste Version innerhalb von 3.3.x bzw. 3.x |
| `3.4.0-beta.1` / `beta` | Vorab-Version zum Testen / folgt immer der neuesten davon. Nur für die Beta |
| `1.0.0` | die erste Version ohne Abenteuer-Tab |
| `latest` | neueste veröffentlichte Version |
| `edge` | aktueller Stand von `main` (zum Testen) |
| `sha-abc1234` | ein bestimmter Commit |

**Update auf der Synology:** In `docker-compose.yml` die Versionsnummer beim `image:` ändern, dann *Container Manager → Projekt → galopp-freundinnen → Aktion → Erstellen* (zieht das neue Image und startet neu). Spielstände bleiben im `data`-Ordner erhalten. Die Handys laden die neue Version beim nächsten Öffnen.

**Von 2.8, 3.1 oder 3.2 auf 3.3:** erst `npm run admin -- backup`, dann auf `3.3.2` umstellen. Die Versionen dazwischen darf man überspringen, dann gelten auch die Hinweise zu 3.1 und 3.2 hier darunter. Nichts, was schon offen oder geschafft ist, geht wieder zu. Ist es zu Hause zu schwer, lässt sich „Profi-Strecken“ (GF-57) im Elternbereich ausschalten.

**Von 3.1 auf 3.2:** erst `npm run admin -- backup`, dann auf `3.2.0` umstellen. Die Datenbank bekommt neue Tabellen, an den Spielständen ändert sich nichts. Zurück geht es am besten mit der Sicherung (siehe oben), weil 3.1.0 die Stempel aus dem Riesenhaus nicht kennt. Danach mit `eltern neu <Name>` den eigenen Eltern-Link holen.

**Von 2.7.2 oder 2.8.0 auf 3.1:** erst `npm run admin -- backup`, dann wie gewohnt auf `3.1.0` umstellen. 2.8.0 darf man überspringen. Die Datenbank bekommt eine neue Tabelle für die Bestzeiten, die Spielstände rechnet jedes Handy beim ersten Öffnen einmal um, nichts geht verloren. Zurück geht es am besten mit der Sicherung (siehe oben). Alle Handys einmal ganz schließen und neu öffnen.

**Von 2.2 auf 2.3:** wie gewohnt `git pull` und neu bauen (bzw. Image auf `2.3.0`). An der Datenbank ändert sich nichts. Münzen und Ausrüstung bleiben erhalten; wer mit dem neuen Tempo von vorn beginnen will, löscht den Spielstand mit `npm run admin -- delete`. Beide Handys sollten auf 2.3 sein, damit Traumsplitter und Freundschaftsstücke ankommen.

**Von 2.1 auf 2.2:** wie gewohnt `git pull` und neu bauen (bzw. Image auf `2.2.0`). An der Datenbank ändert sich nichts. Auf dem iPhone die App einmal ganz schließen und neu öffnen, notfalls zweimal.

**Von 2.0 auf 2.1:** wie gewohnt `git pull` und neu bauen (bzw. Image auf `2.1.0`). Die Datenbank bekommt beim Start drei neue Tabellen (Nachrichten, Turnier), nichts geht verloren. Beide Handys einmal schließen und neu öffnen.

**Von 1.0 auf 2.0:** Vorher sicherheitshalber `npm run admin -- backup` ausführen (siehe oben), dann wie beschrieben auf `2.0.0` umstellen. Die Datenbank bekommt beim Start zwei neue Tabellen, die Spielstände werden beim ersten Öffnen auf dem Handy umgestellt – nichts geht verloren. Beide Handys sollten auf 2.0 sein, damit Tauschen und das gemeinsame Abenteuer funktionieren (einmal schließen und neu öffnen genügt).

**Neue Version veröffentlichen:**
```sh
node scripts/bump.js minor          # oder patch / major / beta / 1.2.3 – ändert VERSION, package.json, CHANGELOG
# CHANGELOG ausfüllen, dann:
git commit -am "Version 1.1.0" && git push
```
Sobald auf `main` eine Versionsnummer ankommt, für die es noch keinen Tag gibt, veröffentlicht GitHub Actions automatisch: Versionen, Changelog und Syntax prüfen, Server testen, Image für amd64 und arm64 bauen, einmal zur Probe starten, nach `ghcr.io` hochladen, Tag `v1.1.0` setzen und ein GitHub-Release mit den Notizen aus dem Changelog anlegen. Pushes ohne neue Versionsnummer landen nur im Tag `edge`. Vorab-Versionen (`node scripts/bump.js beta`) kommen auf den Branch `beta`, damit `main` immer die fertige Version bleibt. Ein von Hand gepushter Tag `v1.1.0` funktioniert genauso.

## Entwicklung

Benötigt nur **Node.js 22.13 oder neuer** – keine weiteren Pakete.

```sh
GAME_PIN=1234 npm start            # http://localhost:8080
npm run check                      # Versionen, Changelog, Syntax, doppelte Namen
node scripts/smoke.js              # Server-Funktionstest mit zwei Spielerinnen
docker build --build-arg VERSION=$(cat VERSION) -t galopp-freundinnen:dev .
```

```
server/          Spieleserver (HTTP, API, SQLite, Verwaltung)
public/          Web-App (wird so ausgeliefert, kein Build-Schritt)
  js/content/    Spielinhalte: Länder, Events, Kleidung, Pferde, Sticker, Abzeichen …
  js/art/        Zeichnungen (Pferde, Reiterinnen, Landschaften, Hindernisse)
  js/content/loot.js  Seltenheiten, Bosse, Abenteuer, Turm, Truhen, Rezepte, Talente
  js/art/gait.js      Gangarten: Beine, Rumpf und Hals in Bewegung
  js/content/gear3.js Werteskala, Schrank, große Rüstungen, Tagesangebot, Preise (alles zum Spieltempo ab 3.1)
  js/content/bond.js  Traumstück (Splitter-Preise), Freundschaftsstücke, Set-Effekte
  js/content/haus.js  Riesenhaus: zusätzliche Welten mit Helfersternen
  js/core/wind.js     Ausgeruht und mitgezogen: Hilfe für alle, die selten spielen
  js/ui/haus.js       Riesenhaus: das aufgeschnittene Haus und die Räume
  js/ui/werk.js       Ideenwerkstatt und Helferaufgaben; ui/koffer.js ist der Testkoffer der Beta
  eltern/             Elternbereich (eigene Seite)
  js/core/rpg.js      Beute, Schmiede, Talente, Saison (Spiellogik ab 2.0)
  js/game/       Rennen, Bosse und Spezialrennen
  js/ui/         Stall, Shop, Park, Freundin, Ziele, Abenteuer
  snd/           Musik, Geräusche, Umgebung (Herkunft und Austauschen: docs/KLANG.md)
scripts/         Prüfung, Funktionstest, Versionswechsel
```

Neue Inhalte lassen sich meist ohne Programmierung ergänzen: Ein neues Land ist ein weiterer Eintrag in `public/js/content/worlds.js`, neue Kleidung ein Eintrag in `items.js`.

Schriften: Baloo 2 und Nunito, SIL Open Font License (siehe `public/fonts/`). Aufnahmen: CC0, CC BY 4.0 und weitere freie Bedingungen, alle Quellen in `docs/KLANG.md`. Vocal: CHiAKi (DiffSinger).
