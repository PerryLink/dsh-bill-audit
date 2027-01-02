<div align="center">

# dsh-bill-audit

**Local Multi-Platform Personal & Household Bill Audit Plugin for DSH 0.4.x**

DSH 0.4.x · v0.1.2 · Plugin Local-Only · Zero-Config

[简体中文](README.md) · **English** · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-bill-audit` (Cordis ID: `perrylink-bill-audit`) audits personal and household exports from WeChat Pay, Alipay, and bank CSV statements 100% locally. It auto-sniffs UTF-8 BOM and GB18030 encodings, offsets credit card repayments and internal self-transfers, tracks recurring subscriptions, and computes exact net cashflow using `BigInt` integer cents.

## Core Capabilities

- **Auto-Sniffing & Idempotent Ingestion**: Parses WeChat Pay, Alipay, and bank CSV exports with automatic UTF-8 BOM / GB18030 detection and idempotent deduplication.
- **Internal Transfer & Repayment Offsetting**: Detects and neutralizes credit card repayments, Yu'e Bao / Lingqiantong movements, and wallet-to-bank self-transfers to eliminate inflated spend.
- **Recurring Subscription Detection**: Identifies monthly and quarterly recurring charges and estimates annualized subscription costs.
- **Integer-Cent Summaries & Anomaly Flagging**: Computes monthly, category, and top-merchant net spend in exact `BigInt` cents while flagging large outliers, duplicate debits, and high-frequency spikes.

## Tools

| Tool | Risk Level | Description |
| --- | --- | --- |
| `bill_ingest_exports` | R1 (Local Write) | Auto-sniffs encoding and WeChat/Alipay/bank CSV templates with idempotent deduplication into the local ledger. |
| `bill_offset_transfers` | R1 (Local Write) | Detects and offsets credit card repayments, Yu'e Bao / Lingqiantong flows, and internal wallet/bank transfers. |
| `bill_detect_subscriptions` | R0 (Local Read-Only) | Identifies recurring monthly/quarterly subscriptions and estimates annualized cost. |
| `bill_monthly_summary` | R0 (Local Read-Only) | Generates monthly, category, and top-merchant true net income/expense summaries in `BigInt` integer cents. |
| `bill_flag_anomalies` | R0 (Local Read-Only) | Flags large outlier charges, suspected duplicate debits, and high-frequency anomalies. |

## Installation

Requirements: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1` (zero native dependencies).

```bash
dsh plugin --profile <name> add dsh-bill-audit
```

## Configuration

This plugin is zero-config and works out of the box with no required settings or API keys in the DSH plugin panel. Export file paths, date windows, and thresholds are passed directly when invoking each tool.

## Security & Privacy

- **Execution Isolation**: `Plugin Local-Only`. The plugin runs 100% offline with zero bank or payment API connections, zero credential or cookie collection, and zero cloud sync.
- **End-to-End Data Boundary**: `Egress: Unknown (Host-Managed)`. Whether tool outputs returned to the conversation leave your machine depends on the model endpoint configured in your DSH host.
- **Scope Notice**: Results are intended for personal and household review only and do not constitute tax, accounting, or investment advice.

## Documentation & License

- Chinese Market Brief: [docs/MARKET-zh.md](docs/MARKET-zh.md)
- English Market Brief: [docs/MARKET-en.md](docs/MARKET-en.md)
- Screenshot Storyboard: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- License: see [LICENSE](LICENSE)
