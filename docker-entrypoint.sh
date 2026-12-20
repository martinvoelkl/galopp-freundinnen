#!/bin/sh
# Startet den Server als unprivilegierter Benutzer "node".
# Auf der Synology gehört der eingebundene Datenordner oft einem anderen Benutzer –
# deshalb werden die Rechte beim Start angepasst. Klappt das nicht (z. B. wegen ACLs),
# läuft der Server ausnahmsweise als root weiter, damit nichts verloren geht.
set -e
DATA_DIR="${DATA_DIR:-/data}"
if [ "$(id -u)" = "0" ]; then
  mkdir -p "$DATA_DIR"
  chown -R node:node "$DATA_DIR" 2>/dev/null || true
  if su-exec node sh -c "touch '$DATA_DIR/.schreibtest' && rm -f '$DATA_DIR/.schreibtest'" 2>/dev/null; then
    exec su-exec node "$@"
  fi
  echo "Hinweis: $DATA_DIR ist für den Benutzer 'node' nicht beschreibbar – der Server läuft als root."
fi
exec "$@"
