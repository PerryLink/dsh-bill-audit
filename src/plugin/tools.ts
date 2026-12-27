import { defineTool } from '@deepseek-ai/dsh-tools'
import type { BillAuditStore } from '../core/engine.js'

function text(value: string): { type: 'text'; text: string }[] {
  return [{ type: 'text', text: value }]
}

function assertNotAborted(fiberSignal?: AbortSignal, execSignal?: AbortSignal): void {
  const signals = [fiberSignal, execSignal].filter((s): s is AbortSignal => Boolean(s))
  if (signals.length === 0) return
  const merged = signals.length === 1 ? signals[0] : AbortSignal.any(signals)
  if (merged.aborted) throw new Error('Operation cancelled')
}

export function createTools(store: BillAuditStore, fiberSignal?: AbortSignal) {
  const billIngestExports = defineTool({
    name: 'bill_ingest_exports',
    isConcurrencySafe: () => false,
    description:
      'Offline-only import of WeChat, Alipay (GB18030), or bank CSV bill exports into the local privacy ledger with automatic header sniffing and tradeNo deduplication.',
    parameters: {
      file_paths: { type: 'array', items: { type: 'string' }, required: true, description: 'Local CSV bill export paths' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          files_processed: { type: 'number', required: true },
          added: { type: 'number', required: true },
          deduplicated: { type: 'number', required: true },
          warnings: { type: 'array', items: { type: 'string' }, required: true },
        },
      },
      render: (_args, value) =>
        text(`Imported ${value.added} new transactions (${value.deduplicated} deduplicated) from ${value.files_processed} file(s).`),
    },
    async execute(args, exec) {
      assertNotAborted(fiberSignal, exec?.signal)
      const res = await store.ingestExports(args.file_paths)
      return {
        files_processed: res.filesProcessed,
        added: res.added,
        deduplicated: res.deduplicated,
        warnings: res.warnings.slice(0, 15),
      }
    },
  })

  const billOffsetTransfers = defineTool({
    name: 'bill_offset_transfers',
    isConcurrencySafe: () => false,
    description:
      'Idempotently detect and offset the 4 personal-bill double-counting traps: internal transfers (零钱通/余额宝), credit card repayments, original-route refunds, and AA reimbursements.',
    parameters: {},
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          internal_transfers: { type: 'number', required: true },
          credit_card_repayments: { type: 'number', required: true },
          refund_pairs: { type: 'number', required: true },
          aa_reimbursements: { type: 'number', required: true },
          total_excluded_cny: { type: 'string', required: true },
        },
      },
      render: (_args, value) =>
        text(
          `Offset complete: ${value.internal_transfers} internal transfers, ${value.credit_card_repayments} card repayments, ${value.refund_pairs} refund pairs, ${value.aa_reimbursements} AA credits (excluded CNY ${value.total_excluded_cny}).`,
        ),
    },
    async execute(_args, exec) {
      assertNotAborted(fiberSignal, exec?.signal)
      const res = await store.offsetTransfers()
      return {
        internal_transfers: res.internalTransfers,
        credit_card_repayments: res.creditCardRepayments,
        refund_pairs: res.refundPairs,
        aa_reimbursements: res.aaReimbursements,
        total_excluded_cny: res.totalExcludedFormatted,
      }
    },
  })

  const billDetectSubscriptions = defineTool({
    name: 'bill_detect_subscriptions',
    isConcurrencySafe: () => true,
    description:
      'Detect recurring monthly subscriptions (25–35 day interval with stable amount) to surface forgotten auto-renewals.',
    parameters: {},
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          count: { type: 'number', required: true },
          subscriptions: { type: 'array', items: { type: 'string' }, required: true },
        },
      },
      render: (_args, value) =>
        text(
          value.count === 0
            ? 'No recurring monthly subscriptions detected.'
            : `Detected ${value.count} recurring subscription(s):\n${value.subscriptions.join('\n')}`,
        ),
    },
    async execute(_args, exec) {
      assertNotAborted(fiberSignal, exec?.signal)
      const list = await store.detectSubscriptions()
      return {
        count: list.length,
        subscriptions: list
          .slice(0, 20)
          .map((s) => `${s.merchant}: CNY ${s.typicalAmountFormatted}/mo (~CNY ${s.annualizedFormatted}/yr, ${s.occurrences} charges, last ${s.lastDate})`),
      }
    },
  })

  const billMonthlySummary = defineTool({
    name: 'bill_monthly_summary',
    isConcurrencySafe: () => true,
    description:
      'Compute exact BigInt monthly real-spending summaries (excluding offset internal transfers/refunds) with top categories.',
    parameters: {
      month: { type: 'string', description: 'Optional YYYY-MM filter' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          month_count: { type: 'number', required: true },
          summaries: { type: 'array', items: { type: 'string' }, required: true },
        },
      },
      render: (_args, value) => text(value.summaries.join('\n') || 'No transactions found.'),
    },
    async execute(args, exec) {
      assertNotAborted(fiberSignal, exec?.signal)
      const rows = await store.monthlySummary(args.month)
      return {
        month_count: rows.length,
        summaries: rows.map(
          (r) =>
            `${r.month}: Expense CNY ${r.expenseFormatted} | Income CNY ${r.incomeFormatted} | Net CNY ${r.netFormatted} (${r.txCount} tx; top: ${r.topCategories.map((c) => `${c.category} ${c.amountFormatted}`).join(', ')})`,
        ),
      }
    },
  })

  const billFlagAnomalies = defineTool({
    name: 'bill_flag_anomalies',
    isConcurrencySafe: () => true,
    description:
      'Flag unusually large single expenses exceeding a multiplier of median spending.',
    parameters: {
      min_multiplier: { type: 'number', description: 'Multiplier over median transaction size (default 3)' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          anomaly_count: { type: 'number', required: true },
          anomalies: { type: 'array', items: { type: 'string' }, required: true },
        },
      },
      render: (_args, value) =>
        text(
          value.anomaly_count === 0
            ? 'No spending anomalies flagged.'
            : `Flagged ${value.anomaly_count} anomaly(ies):\n${value.anomalies.join('\n')}`,
        ),
    },
    async execute(args, exec) {
      assertNotAborted(fiberSignal, exec?.signal)
      const list = await store.flagAnomalies(args.min_multiplier ?? 3)
      return {
        anomaly_count: list.length,
        anomalies: list
          .slice(0, 20)
          .map((a) => `${a.tradeDate} ${a.counterparty} (${a.category}): CNY ${a.amountFormatted} — ${a.reason}`),
      }
    },
  })

  return [
    billIngestExports,
    billOffsetTransfers,
    billDetectSubscriptions,
    billMonthlySummary,
    billFlagAnomalies,
  ]
}
