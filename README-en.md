# dsh-bill-audit

[简体中文](README.md) | English

> Multi-platform personal bill reconciler for WeChat Pay, Alipay, and bank CSVs with transfer offsetting, subscription detection, and anomaly alerts (`perrylink-bill-audit`).

<!-- automd:compat -->
- **DSH Compatibility**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Data Flow**: 100% local CSV/statement parsing; zero financial data leaves your device
- **License**: Apache-2.0
<!-- /automd:compat -->

## Overview

`dsh-bill-audit` unifies messy exports from WeChat Pay, Alipay, and credit/debit card statements into one clean personal ledger. It automatically offsets internal self-transfers and refunds so your monthly spending totals reflect true net consumption instead of double-counted noise.

## Quick Start

Install the plugin in DeepSeek Harness:

```bash
dsh plugin add dsh-bill-audit
```

Or configure it in `cordis.patch.yml`:

```yaml
plugins:
  perrylink-bill-audit:
    dataDir: ~/.dsh/bill-audit
    currency: CNY
```

**First prompt to try**:

> Ingest my Alipay and WeChat Pay CSV exports from last quarter, offset internal credit-card repayments and refunds, and list all recurring subscriptions and unusual spikes.

## Core Capabilities

- **Unified Statement Ingestion**: Normalizes GBK/UTF-8 CSV exports from WeChat Pay, Alipay, and bank statements (`bill_ingest_exports`).
- **Transfer & Refund Offsetting**: Pairs self-transfers, credit card repayments, and partial/full refunds to prevent double counting (`bill_offset_transfers`).
- **Recurring Subscription Radar**: Identifies silent monthly/annual auto-renewals and estimates annualized burn (`bill_detect_subscriptions`).
- **Monthly Breakdown & Anomaly Detection**: Produces category summaries (`bill_monthly_summary`) and flags duplicate charges or statistical spending outliers (`bill_flag_anomalies`).

## How It Works

1. Import one or more CSV statements via `bill_ingest_exports`.
2. Run `bill_offset_transfers` to cancel out internal transfers and refund pairs.
3. Query `bill_detect_subscriptions`, `bill_monthly_summary`, and `bill_flag_anomalies` for actionable personal finance insights.

## Tools

| Tool | Purpose | Side Effects |
| --- | --- | --- |
| `bill_ingest_exports` | Parse and normalize WeChat Pay, Alipay, and bank CSV exports into a unified ledger | Writes local ledger cache |
| `bill_offset_transfers` | Identify and offset internal transfers, card repayments, and refund pairs | Read-only / updates offset flags |
| `bill_detect_subscriptions` | Detect recurring charges and estimate monthly/annual subscription cost | Read-only |
| `bill_monthly_summary` | Aggregate net income, net expense, and category breakdowns by month | Read-only |
| `bill_flag_anomalies` | Flag potential duplicate charges, late-night spikes, or outlier amounts | Read-only |

## Configuration

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `dataDir` | `string` | `~/.dsh/bill-audit` | Local directory for normalized ledger storage |
| `currency` | `string` | `CNY` | Default reporting currency |
| `anomalyZScore` | `number` | `2.5` | Z-score threshold for flagging unusual transactions |

## Security & Privacy Boundaries

- **Zero Telemetry / Zero Cloud Upload**: Bank statements and transaction logs are processed strictly offline.
- **Read-Only Source Files**: Raw exported CSVs are never altered.

## Compatibility

Tested against DeepSeek Harness `0.4.0-rc.1`, `@deepseek-ai/cordis` `4.2.x`, and Node.js `24.9+`.

## FAQ

**Does it handle Chinese GBK-encoded Alipay CSVs with preamble header rows?**
Yes. `bill_ingest_exports` automatically skips platform metadata headers and normalizes encodings and currency symbols.

## Ecosystem

Part of the **PerryLink DSH Plugin Ecosystem**. Complements `dsh-expense-pack` (reimbursements) and `dsh-realty-calc` (mortgage & property cashflow).

## Development & License

```bash
pnpm install
pnpm run check
```

Licensed under the **Apache-2.0** License.

<!-- automd:footer -->
