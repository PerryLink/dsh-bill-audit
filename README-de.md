<div align="center">

# dsh-bill-audit

**Lokales Multi-Plattform-Kontoauszugs- und Haushalts-Audit-Plugin für DSH 0.4.x**

DSH 0.4.x · v0.1.3 · Plugin Local-Only · Konfigurationsfrei

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · **Deutsch** · [Русский](README-ru.md)

</div>

`dsh-bill-audit` (Cordis ID: `perrylink-bill-audit`) prüft CSV-Exporte von WeChat Pay, Alipay und Banken zu 100 % lokal. Es erkennt UTF-8 BOM und GB18030 automatisch, verrechnet Kreditkartenrückzahlungen sowie Eigenüberweisungen, erkennt Abonnements und berechnet den echten Netto-Cashflow exakt in `BigInt`-Ganzzahl-Cent.

## Kernfunktionen

- **Automatische Kodierungserkennung & idempotenter Import**: Verarbeitet WeChat-Pay-, Alipay- und Bank-CSVs mit UTF-8-BOM-/GB18030-Erkennung und sicherer Deduplizierung.
- **Verrechnung interner Umbuchungen**: Erkennt und neutralisiert Kreditkartenrückzahlungen, Yu'e-Bao-/Lingqiantong-Buchungen und Eigenüberweisungen zwischen Konten.
- **Abo-Erkennung**: Findet monatliche und quartalsweise wiederkehrende Abbuchungen und schätzt die Jahreskosten.
- **Ganzzahl-Cent-Auswertung & Anomaliewarnung**: Erstellt Monats-, Kategorie- und Top-Händler-Übersichten in `BigInt`-Cent und markiert Ausreißer, doppelte Abbuchungen sowie Hochfrequenz-Anomalien.

## Werkzeuge

| Werkzeug | Risikostufe | Beschreibung |
| --- | --- | --- |
| `bill_ingest_exports` | R1 (Lokal schreibend) | Erkennt Kodierung sowie WeChat/Alipay/Bank-CSV-Vorlagen und importiert idempotent ins lokale Journal. |
| `bill_offset_transfers` | R1 (Lokal schreibend) | Erkennt und verrechnet Kreditkartenrückzahlungen, Yu'e Bao / Lingqiantong und interne Umbuchungen. |
| `bill_detect_subscriptions` | R0 (Lokal lesend) | Identifiziert monatliche/quartalsweise Abonnements und schätzt die jährlichen Kosten. |
| `bill_monthly_summary` | R0 (Lokal lesend) | Erstellt Monats-, Kategorie- und Top-Händler-Nettoübersichten in `BigInt`-Ganzzahl-Cent. |
| `bill_flag_anomalies` | R0 (Lokal lesend) | Markiert hohe Ausreißer, mögliche Doppelabbuchungen und Hochfrequenz-Anomalien. |

## Installation

Voraussetzungen: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1` (keine nativen Abhängigkeiten).

```bash
dsh plugin --profile <name> add dsh-bill-audit
```

## Konfiguration

Dieses Plugin ist konfigurationsfrei und sofort einsatzbereit—ohne Parameter oder API-Schlüssel im DSH-Plugin-Panel. Dateipfade und Filter werden direkt beim Werkzeugaufruf übergeben.

## Sicherheit und Datenschutz

- **Ausführungsisolation**: `Plugin Local-Only`. Läuft zu 100 % offline ohne Bank- oder Zahlungs-APIs, ohne Zugangsdaten oder Cookies und ohne Cloud-Synchronisierung.
- **Datengrenze**: `Egress: Unknown (Host-Managed)`. Ob an den Chat zurückgegebene Auswertungen Ihr Gerät verlassen, hängt vom konfigurierten Modell-Endpunkt im DSH-Host ab.
- **Hinweis**: Nur für die private und familiäre Finanzprüfung bestimmt; keine Steuer-, Buchhaltungs- oder Anlageberatung.

## Dokumentation und Lizenz

- Marktübersicht (Chinesisch): [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Marktübersicht (Englisch): [docs/MARKET-en.md](docs/MARKET-en.md)
- Screenshot-Storyboard: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Lizenz: siehe [LICENSE](LICENSE)
