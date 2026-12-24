# DeepSeek-Tarifanzeige

[Русский](README.md) · [English](README.en.md) · [简体中文](README.zh.md) · [日本語](README.ja.md) · [Español](README.es.md) · [Français](README.fr.md) · **Deutsch** · [Português](README.pt.md)

> **KI-generiert.** Dieses Plugin – Code, Tests, Dokumentation, Übersetzungen und Grafiken – wurde vollständig von künstlicher Intelligenz erstellt.

`@local/deepseek-tariff-indicator` ist ein DeepSeek-Harness-Plugin. Es zeigt den aktuellen Tarif der DeepSeek-API — **PEAK** oder **OFF-PEAK** — direkt im Modellselektor des Chat-Eingabefelds an und aktualisiert jede Sekunde den Countdown bis zum nächsten Tarifwechsel.

Repository: [mpu3275/deepseek-tariff-indicator](https://github.com/mpu3275/deepseek-tariff-indicator).

- Die Anzeige erscheint nur für offizielle DeepSeek-Routen (`deepseek-account` und `deepseek-official`); bei Drittanbieter-Modellen und Wiederverkäufern fehlt sie.
- Bei **PEAK** werden Badge, Punkt und Text rot. **OFF-PEAK** verwendet das Grün des Themas.
- Beim Darüberfahren mit der Maus werden genau der Zeitpunkt und der nächste Tarif in der lokalen Zeitzone angezeigt.
- Alle Berechnungen laufen im Browser anhand der Systemuhr. Das Plugin stellt keine Netzwerkanfragen, liest keine Unterhaltungen und sendet keine Daten.

## Screenshots

### OFF-PEAK

![Grünes OFF-PEAK-Badge mit Countdown neben dem ausgewählten Modell](docs/screenshots/off-peak.png)

### PEAK

![Rotes PEAK-Badge mit Countdown neben dem ausgewählten Modell](docs/screenshots/peak.png)

Die Screenshots wurden in einem laufenden DeepSeek Harness aufgenommen. Der
PEAK-Zustand im zweiten Screenshot wurde durch eine vorübergehende
Zeitverschiebung in DevTools nachgestellt; Badge und Gestaltung sind echt.

## Sprachen

Die Tarif-Tooltips und die im Plugin Manager angezeigte Plugin-Beschreibung sind
in die integrierten DeepSeek-Harness-Sprachen `ru`, `en`, `zh`, `ja`, `es`, `fr`,
`de` und `pt` übersetzt: Russisch, Englisch, vereinfachtes Chinesisch,
Japanisch, Spanisch, Französisch, Deutsch und Portugiesisch. Beschreibungen und
Titel liegen in `locale/*.json`, Oberflächentexte in `client.js`. Fehlt eine
Übersetzung, wird Englisch verwendet. Die README ist in alle acht Sprachen
übersetzt.

## Zeitplan

Das Plugin folgt der [offiziellen DeepSeek-Preisseite](https://api-docs.deepseek.com/quick_start/pricing/):

- **PEAK** — werktags von 01:00 bis 04:00 und von 06:00 bis 10:00 UTC, außer an chinesischen Feiertagen.
- **OFF-PEAK** — alle übrigen Zeiten, einschließlich Wochenenden und chinesischer Feiertage ganztägig.

Die Grenzen sind in UTC angegeben; das Ergebnis hängt daher nicht von der
Zeitzone des Benutzers ab. Der chinesische Feiertagskalender für 2026 und 2027
ist anhand offizieller Mitteilungen der chinesischen Regierung enthalten:

- [2026](https://www.gov.cn/zhengce/zhengceku/202511/content_7047091.htm);
- [2027](https://www.gov.cn/zhengce/content/202611/content_7085101.htm).

Als Ausgleichstage festgelegte Arbeitswochenenden machen das Wochenende nicht zu
PEAK: DeepSeek gibt ausdrücklich an, dass alle Wochenendstunden OFF-PEAK sind.
Für Jahre außerhalb von 2026–2027 gilt nur die Werktagsregel; der Kalender muss
ergänzt werden, sobald der nächste Zeitplan veröffentlicht wird. Solange der
Kalender das laufende Jahr oder das Jahr des nächsten Wechsels nicht abdeckt,
warnt der Tooltip ausdrücklich, dass keine Feiertagsausnahmen angewendet werden.

## Wo die Anzeige erscheint

Das Plugin nutzt den Standard-Slot `conversation.input.model.label` im
Modellselektor. In der Dropdown-Liste und in deren Zeilen wird es nicht
wiederholt: Dort bleibt der normale Modellname stehen. Reicht der Platz in der
Werkzeugleiste nicht, klappt DeepSeek Harness die Modellbeschriftung wie beim
Standardselektor auf ein Symbol zusammen.

Beispiele:

- `PEAK · 03:25:18` — rotes Badge;
- `OFF-PEAK · 11:56:03` — grünes Badge;
- an Wochenenden kann der Countdown einen Tag überschreiten, zum Beispiel `OFF-PEAK · 63:00:00`.

## Installation

Laden Sie das `.tgz`-Archiv von
[GitHub Releases](https://github.com/mpu3275/deepseek-tariff-indicator/releases/latest)
herunter und fügen Sie den direkten Link dazu in **Plugins → Add plugin** ein.
DSH installiert das Plugin mit seinem integrierten Paketmanager; Git und npm
werden nicht benötigt.

Für die lokale Entwicklung ist das Verzeichnis `deepseek-tariff-indicator` ein
lokales Bundle-Paket. Installieren Sie es über **Plugins → Add plugin**, indem
Sie dieses Verzeichnis auswählen, oder mit der Aktion `install_bundle` von
`plugin_manager` und dem absoluten Pfad dazu. Das Paket hat keine Abhängigkeiten.

Nach der Installation aktualisieren Sie das Fenster von DeepSeek Harness, falls
die Oberfläche nicht automatisch aktualisiert wurde. Das Plugin benötigt keine
Konfiguration. Beim Deaktivieren oder Entfernen verschwinden Badge, Stile, Timer
und Wörterbücher.

## Tests

Die Tests werden mit dem integrierten Node.js ausgeführt:

```text
node --test tests/*.test.mjs
```

Sie prüfen die Grenzen der PEAK-Zeitfenster, Wochenenden, die Feiertage
2026–2027, den Countdown, die Formatierung, die Anbietererkennung, Übersetzungen
in acht Sprachen, Metadaten, Screenshots und die Slot-Registrierung.
