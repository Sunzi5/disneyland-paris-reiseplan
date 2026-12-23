# Disneyland Paris · Reiseplan

Ein interaktiver Reiseplan für Disneyland Paris und Paris vom 6. bis 10. Januar 2027. Die Website ist statisch und benötigt keine Build-Schritte. Für eine lokale Vorschau das Projektverzeichnis mit einem einfachen HTTP-Server bereitstellen.

- Tagesplan und Programm stehen in `itinerary.js`, Flugdaten in `flight-data.mjs` und Kartenmarkierungen in `map-data.js`.
- `app.js` steuert Tagesauswahl, Checkliste, Filter und Suche. Der Fortschritt wird im jeweiligen Browser gespeichert.
- `styles.css` enthält das responsive Layout.

## Bereitstellung auf Fedora

Der Timer `disneyland-deploy.timer` prüft alle fünf Minuten den Branch `main`. Bei einem neuen Commit prüft der Dienst die lokal ausgelieferten Dateien und stellt bei einem Fehler die letzte funktionierende Version wieder her.

Für die Ersteinrichtung auf dem Fedora-Host mit dem bestehenden Docker-Container dient `sudo bash deploy/install-fedora.sh`. Ein manueller Lauf ist mit `sudo systemctl start disneyland-deploy.service` möglich. Das Protokoll steht unter `journalctl -u disneyland-deploy.service`.

Das Titelbild mit dem Dornröschenschloss und dem Eiffelturm wurde für diese Seite generiert. Die Schrift [Waltograph](https://mickeyavenue.com/fonts/waltograph/) von Justin Callaghan wird für die Überschriften verwendet. Die zugehörigen Lizenz- und Begleittexte liegen in `assets/`.
