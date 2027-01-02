# dsh-bill-audit Market Listing (English)

## What Problem It Solves

Personal and household bills scattered across WeChat Pay, Alipay, and bank CSV exports suffer from GB18030 encoding issues, double-counted internal transfers (credit card repayments, Yu'e Bao / Lingqiantong top-ups), and forgotten recurring subscriptions. `dsh-bill-audit` parses multi-source exports 100% offline using `BigInt` integer-cent arithmetic, offsets internal transfers to reveal true net cash flow, and flags recurring subscriptions and anomalous spend.

## Core Tools

| Tool | Risk Level | Description |
| --- | --- | --- |
| `bill_ingest_exports` | R1 Local Write | Auto-sniffs UTF-8 BOM/GB18030 and WeChat/Alipay/bank formats with idempotent deduplication |
| `bill_offset_transfers` | R1 Local Write | Detects and offsets credit card repayments and internal wallet/bank transfers |
| `bill_detect_subscriptions` | R0 Local Read-Only | Identifies recurring monthly/quarterly subscriptions and estimates annualized cost |
| `bill_monthly_summary` | R0 Local Read-Only | Produces monthly, category, and top-merchant net income/expense summaries |
| `bill_flag_anomalies` | R0 Local Read-Only | Flags large outlier charges, duplicate debits, and high-frequency anomalies |

## First Prompt to Try

> Import my December WeChat and Alipay bills from `./bills/`, offset internal transfers and credit card repayments, calculate my true net spending, and list all recurring subscriptions and unusual large charges.

## Security & Privacy Boundaries

- **Execution Isolation**: `Plugin Local-Only` — 100% offline with zero bank/payment API connections, zero cloud sync, and zero credential requests.
- **End-to-End Data Boundary**: `Egress: Unknown (Host-Managed)` — monthly summaries, subscription lists, and anomaly excerpts enter the host LLM context according to the host's model endpoint.
- **Usage Notice**: Designed for personal/household review only; does not constitute tax or investment advice.

## Compatibility & Install

- DSH `>=0.4.0-rc.1 <0.5.0-0` · Node.js `^24.22.3 || >=26.13.1` · Zero native deps · Zero-Config
- Install: `dsh plugin --profile <name> add dsh-bill-audit`
