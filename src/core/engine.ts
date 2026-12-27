import { createHash, randomBytes } from 'node:crypto'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'

export type BillPlatform = 'wechat' | 'alipay' | 'bank' | 'generic'
export type TxDirection = 'expense' | 'income' | 'neutral'
export type OffsetReason = 'INTERNAL_TRANSFER' | 'CREDIT_CARD_REPAY' | 'REFUND_PAIR' | 'AA_REIMBURSEMENT'

export interface BillTransaction {
  txKey: string
  tradeNo: string
  platform: BillPlatform
  tradeTime: string
  tradeDate: string
  month: string
  counterparty: string
  item: string
  direction: TxDirection
  amountFen: string
  category: string
  status: string
  excludedReason?: OffsetReason
  pairedWith?: string
}

export interface BillLedgerFile {
  schemaVersion: 1
  transactions: Record<string, BillTransaction>
}

export interface IngestResult {
  filesProcessed: number
  added: number
  deduplicated: number
  warnings: string[]
}

export interface OffsetSummary {
  internalTransfers: number
  creditCardRepayments: number
  refundPairs: number
  aaReimbursements: number
  totalExcludedFen: string
  totalExcludedFormatted: string
}

export interface SubscriptionCandidate {
  merchant: string
  occurrences: number
  avgIntervalDays: number
  typicalAmountFormatted: string
  annualizedFormatted: string
  lastDate: string
}

export interface MonthlySummaryRow {
  month: string
  expenseFormatted: string
  incomeFormatted: string
  netFormatted: string
  txCount: number
  topCategories: Array<{ category: string; amountFormatted: string }>
}

export interface SpendingAnomaly {
  txKey: string
  tradeDate: string
  counterparty: string
  category: string
  amountFormatted: string
  reason: string
}

export function parseMoneyToFen(raw: string | number): bigint {
  const cleaned = String(raw).trim().replace(/[¥￥,\s元]/g, '')
  const m = /^([+-]?)(\d+)(?:\.(\d+))?$/.exec(cleaned)
  if (!m) throw new Error(`Invalid monetary value: ${JSON.stringify(raw)}`)
  const sign = m[1] === '-' ? -1n : 1n
  const whole = BigInt(m[2])
  const fracRaw = m[3] ?? ''
  let fen = whole * 100n + BigInt((fracRaw + '00').slice(0, 2))
  if (fracRaw.length > 2 && Number(fracRaw[2]) >= 5) fen += 1n
  return sign * fen
}

export function formatFen(fen: bigint): string {
  const neg = fen < 0n
  const abs = neg ? -fen : fen
  return `${neg ? '-' : ''}${(abs / 100n).toString()}.${(abs % 100n).toString().padStart(2, '0')}`
}

function decodeSmartText(buf: Buffer): string {
  if (buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
    return buf.subarray(3).toString('utf8')
  }
  const utf8 = buf.toString('utf8')
  if (!utf8.includes('\ufffd')) return utf8
  try {
    return new TextDecoder('gb18030').decode(buf)
  } catch {
    return utf8
  }
}

function splitCsvLine(line: string): string[] {
  const out: string[] = []
  let cur = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"'
        i += 1
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === ',' && !inQuotes) {
      out.push(cur.trim())
      cur = ''
    } else {
      cur += ch
    }
  }
  out.push(cur.trim())
  return out
}

function normalizeDate(raw: string): string {
  const m = /(\d{4})[-/年.](\d{1,2})[-/月.](\d{1,2})/.exec(raw)
  if (!m) return raw.trim().slice(0, 10)
  return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`
}

function categorize(merchant: string, item: string): string {
  const text = `${merchant} ${item}`
  if (/餐饮|外卖|美团|饿了么|咖啡|星巴克|瑞幸|麦当劳|肯德基|奶茶|霸王茶姬/.test(text)) return '餐饮外卖'
  if (/地铁|公交|滴滴|高德打车|12306|铁路|航空|机票|加油|充电|停车/.test(text)) return '交通出行'
  if (/iCloud|Apple|腾讯视频|爱奇艺|优酷|B站|哔哩哔哩|网易云|QQ音乐|WPS|会员|续费|ChatGPT|Claude|Spotify|Netflix/i.test(text)) return '会员订阅'
  if (/淘宝|天猫|京东|拼多多|抖音|山姆|盒马|超市|便利店|屈臣氏/.test(text)) return '购物日用'
  if (/水费|电费|燃气|宽带|话费|联通|移动|电信|房租|物业/.test(text)) return '居住账单'
  if (/医院|药房|体检|诊所|牙科/.test(text)) return '医疗健康'
  return '其他消费'
}

async function atomicWrite(targetPath: string, content: string): Promise<void> {
  await mkdir(path.dirname(targetPath), { recursive: true })
  const tmp = `${targetPath}.${process.pid}.${randomBytes(4).toString('hex')}.tmp`
  await writeFile(tmp, content, 'utf8')
  await rename(tmp, targetPath)
}

export class BillAuditStore {
  private readonly ledgerPath: string

  constructor(baseDir: string) {
    this.ledgerPath = path.join(path.resolve(baseDir), 'bill-ledger.json')
  }

  async load(): Promise<BillLedgerFile> {
    try {
      const raw = await readFile(this.ledgerPath, 'utf8')
      const parsed = JSON.parse(raw) as Partial<BillLedgerFile>
      if (parsed.schemaVersion === 1 && parsed.transactions) {
        return { schemaVersion: 1, transactions: parsed.transactions }
      }
    } catch {
      // Fresh ledger.
    }
    return { schemaVersion: 1, transactions: {} }
  }

  async save(ledger: BillLedgerFile): Promise<void> {
    await atomicWrite(this.ledgerPath, JSON.stringify(ledger, null, 2))
  }

  async ingestExports(filePaths: string[]): Promise<IngestResult> {
    const ledger = await this.load()
    let added = 0
    let deduplicated = 0
    const warnings: string[] = []

    for (const filePath of filePaths) {
      try {
        const buf = await readFile(path.resolve(filePath))
        const text = decodeSmartText(buf)
        const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0)
        const headerIdx = lines.findIndex((l) => /交易时间|付款时间|记账日期|交易日期|date/i.test(l) && /金额|amount/i.test(l))
        if (headerIdx < 0) {
          warnings.push(`${filePath}: no recognizable bill header row found.`)
          continue
        }

        const banner = lines.slice(0, headerIdx + 1).join('\n')
        const platform: BillPlatform = /微信支付/.test(banner)
          ? 'wechat'
          : /支付宝/.test(banner)
            ? 'alipay'
            : /银行|借记卡|信用卡/.test(banner)
              ? 'bank'
              : 'generic'

        const header = splitCsvLine(lines[headerIdx])
        const col = (re: RegExp) => header.findIndex((h) => re.test(h))
        const timeCol = col(/交易时间|付款时间|记账日期|交易日期|date/i)
        const partyCol = col(/交易对方|商户|对方户名|merchant/i)
        const itemCol = col(/商品|交易说明|摘要|item|description/i)
        const dirCol = col(/收\/支|收支|借贷标志|direction/i)
        const amtCol = col(/金额|交易金额|amount/i)
        const statusCol = col(/当前状态|交易状态|status/i)
        const tradeNoCol = col(/交易单号|交易订单号|流水号|trade_no/i)

        for (let i = headerIdx + 1; i < lines.length; i += 1) {
          const cols = splitCsvLine(lines[i])
          if (cols.length < 3) continue
          const rawAmt = cols[amtCol] ?? ''
          if (!rawAmt) continue
          let fen: bigint
          try {
            fen = parseMoneyToFen(rawAmt)
          } catch {
            continue
          }
          const absFen = fen < 0n ? -fen : fen
          const tradeTime = cols[timeCol] ?? ''
          const tradeDate = normalizeDate(tradeTime)
          const month = tradeDate.slice(0, 7)
          const counterparty = (cols[partyCol] ?? '').replace(/\t/g, '').trim()
          const item = (cols[itemCol] ?? '').replace(/\t/g, '').trim()
          const status = (cols[statusCol] ?? '').trim()
          const dirRaw = (cols[dirCol] ?? '').trim()

          let direction: TxDirection = 'expense'
          if (/不计收支|中性/.test(dirRaw)) direction = 'neutral'
          else if (/收入|贷|\+/.test(dirRaw) || (dirCol < 0 && fen > 0n)) direction = 'income'
          else if (/支出|借|-/.test(dirRaw) || fen < 0n) direction = 'expense'

          const tradeNoRaw = (cols[tradeNoCol] ?? '').replace(/\t/g, '').trim()
          const tradeNo =
            tradeNoRaw ||
            createHash('sha256')
              .update(`${platform}|${tradeTime}|${counterparty}|${absFen.toString()}|${i}`)
              .digest('hex')
              .slice(0, 16)
          const txKey = `${platform}:${tradeNo}`

          if (ledger.transactions[txKey]) {
            deduplicated += 1
            continue
          }

          ledger.transactions[txKey] = {
            txKey,
            tradeNo,
            platform,
            tradeTime,
            tradeDate,
            month,
            counterparty,
            item,
            direction,
            amountFen: absFen.toString(),
            category: categorize(counterparty, item),
            status,
          }
          added += 1
        }
      } catch (err) {
        warnings.push(`${filePath}: ${err instanceof Error ? err.message : String(err)}`)
      }
    }

    await this.save(ledger)
    return { filesProcessed: filePaths.length, added, deduplicated, warnings }
  }

  /**
   * Solves the 4 double-counting traps:
   * 1. Internal transfers (零钱通/余额宝/理财通/本人互转)
   * 2. Credit card repayments (信用卡还款)
   * 3. Original-route refunds (退款配对冲销)
   * 4. AA splits / reimbursements (AA收款 / 群收款 / 报销款)
   */
  async offsetTransfers(): Promise<OffsetSummary> {
    const ledger = await this.load()
    const txs = Object.values(ledger.transactions)

    // Reset previous flags for idempotent re-runs
    for (const tx of txs) {
      delete tx.excludedReason
      delete tx.pairedWith
    }

    let internalTransfers = 0
    let creditCardRepayments = 0
    let refundPairs = 0
    let aaReimbursements = 0
    let excludedFen = 0n

    for (const tx of txs) {
      const text = `${tx.counterparty} ${tx.item} ${tx.status}`
      if (/零钱通|余额宝|理财通|余利宝|提现|零钱充值|转入零钱|银行卡转入/.test(text) || tx.direction === 'neutral') {
        tx.excludedReason = 'INTERNAL_TRANSFER'
        internalTransfers += 1
        excludedFen += BigInt(tx.amountFen)
        continue
      }
      if (/信用卡还款|还信用卡|招行信用卡|工行信用卡|建行信用卡/.test(text)) {
        tx.excludedReason = 'CREDIT_CARD_REPAY'
        creditCardRepayments += 1
        excludedFen += BigInt(tx.amountFen)
        continue
      }
      if (tx.direction === 'income' && /AA收款|群收款|报销|拼单/.test(text)) {
        tx.excludedReason = 'AA_REIMBURSEMENT'
        aaReimbursements += 1
        excludedFen += BigInt(tx.amountFen)
      }
    }

    // Pair refunds (income with 退款) against matching expense within 14 days
    const expenses = txs.filter((t) => t.direction === 'expense' && !t.excludedReason)
    const refunds = txs.filter(
      (t) => !t.excludedReason && (t.direction === 'income' || /退款/.test(`${t.item} ${t.status}`)) && /退款/.test(`${t.counterparty} ${t.item} ${t.status}`),
    )

    for (const ref of refunds) {
      const refTime = Date.parse(`${ref.tradeDate}T00:00:00Z`)
      const match = expenses.find((exp) => {
        if (exp.excludedReason) return false
        if (exp.amountFen !== ref.amountFen) return false
        const expTime = Date.parse(`${exp.tradeDate}T00:00:00Z`)
        const diffDays = Number.isFinite(refTime) && Number.isFinite(expTime) ? Math.abs(refTime - expTime) / 86400000 : 0
        return diffDays <= 14
      })
      if (match) {
        ref.excludedReason = 'REFUND_PAIR'
        ref.pairedWith = match.txKey
        match.excludedReason = 'REFUND_PAIR'
        match.pairedWith = ref.txKey
        refundPairs += 1
        excludedFen += BigInt(match.amountFen)
      }
    }

    await this.save(ledger)
    return {
      internalTransfers,
      creditCardRepayments,
      refundPairs,
      aaReimbursements,
      totalExcludedFen: excludedFen.toString(),
      totalExcludedFormatted: formatFen(excludedFen),
    }
  }

  async detectSubscriptions(): Promise<SubscriptionCandidate[]> {
    const ledger = await this.load()
    const expenses = Object.values(ledger.transactions).filter((t) => t.direction === 'expense' && !t.excludedReason)

    const byMerchant = new Map<string, BillTransaction[]>()
    for (const tx of expenses) {
      const key = (tx.counterparty || tx.item).trim()
      if (!key) continue
      const list = byMerchant.get(key) ?? []
      list.push(tx)
      byMerchant.set(key, list)
    }

    const candidates: SubscriptionCandidate[] = []
    for (const [merchant, list] of byMerchant.entries()) {
      if (list.length < 2) continue
      const sorted = [...list].sort((a, b) => a.tradeDate.localeCompare(b.tradeDate))
      const intervals: number[] = []
      for (let i = 1; i < sorted.length; i += 1) {
        const d1 = Date.parse(`${sorted[i - 1].tradeDate}T00:00:00Z`)
        const d2 = Date.parse(`${sorted[i].tradeDate}T00:00:00Z`)
        if (Number.isFinite(d1) && Number.isFinite(d2)) {
          intervals.push(Math.round((d2 - d1) / 86400000))
        }
      }
      if (intervals.length === 0) continue
      const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length
      const amounts = sorted.map((t) => BigInt(t.amountFen))
      const minAmt = amounts.reduce((a, b) => (a < b ? a : b))
      const maxAmt = amounts.reduce((a, b) => (a > b ? a : b))
      const stableAmount = maxAmt === minAmt || (maxAmt - minAmt) * 10n <= maxAmt

      if (avgInterval >= 25 && avgInterval <= 35 && stableAmount) {
        const typicalFen = amounts[amounts.length - 1]
        candidates.push({
          merchant,
          occurrences: sorted.length,
          avgIntervalDays: Math.round(avgInterval),
          typicalAmountFormatted: formatFen(typicalFen),
          annualizedFormatted: formatFen(typicalFen * 12n),
          lastDate: sorted[sorted.length - 1].tradeDate,
        })
      }
    }

    return candidates.sort((a, b) => Number(b.annualizedFormatted) - Number(a.annualizedFormatted))
  }

  async monthlySummary(targetMonth?: string): Promise<MonthlySummaryRow[]> {
    const ledger = await this.load()
    const active = Object.values(ledger.transactions).filter(
      (t) => !t.excludedReason && (!targetMonth || t.month === targetMonth),
    )

    const byMonth = new Map<string, BillTransaction[]>()
    for (const tx of active) {
      const arr = byMonth.get(tx.month) ?? []
      arr.push(tx)
      byMonth.set(tx.month, arr)
    }

    const rows: MonthlySummaryRow[] = []
    for (const [month, list] of [...byMonth.entries()].sort(([a], [b]) => a.localeCompare(b))) {
      let expFen = 0n
      let incFen = 0n
      const catMap = new Map<string, bigint>()
      for (const tx of list) {
        const fen = BigInt(tx.amountFen)
        if (tx.direction === 'expense') {
          expFen += fen
          catMap.set(tx.category, (catMap.get(tx.category) ?? 0n) + fen)
        } else if (tx.direction === 'income') {
          incFen += fen
        }
      }
      const topCategories = [...catMap.entries()]
        .sort((a, b) => (b[1] > a[1] ? 1 : b[1] < a[1] ? -1 : 0))
        .slice(0, 5)
        .map(([category, fen]) => ({ category, amountFormatted: formatFen(fen) }))

      rows.push({
        month,
        expenseFormatted: formatFen(expFen),
        incomeFormatted: formatFen(incFen),
        netFormatted: formatFen(incFen - expFen),
        txCount: list.length,
        topCategories,
      })
    }
    return rows
  }

  async flagAnomalies(minMultiplier = 3): Promise<SpendingAnomaly[]> {
    const ledger = await this.load()
    const expenses = Object.values(ledger.transactions).filter((t) => t.direction === 'expense' && !t.excludedReason)
    if (expenses.length < 3) return []

    const sortedVals = expenses.map((e) => Number(e.amountFen)).sort((a, b) => a - b)
    const median = sortedVals[Math.floor(sortedVals.length / 2)]
    const threshold = Math.max(median * minMultiplier, 50000) // >= 500 CNY or N*median

    const anomalies: SpendingAnomaly[] = []
    for (const tx of expenses) {
      const fenNum = Number(tx.amountFen)
      if (fenNum >= threshold) {
        anomalies.push({
          txKey: tx.txKey,
          tradeDate: tx.tradeDate,
          counterparty: tx.counterparty,
          category: tx.category,
          amountFormatted: formatFen(BigInt(tx.amountFen)),
          reason: `Single expense (${formatFen(BigInt(tx.amountFen))} CNY) is >= ${minMultiplier}x median (${formatFen(BigInt(Math.round(median)))} CNY).`,
        })
      }
    }
    return anomalies.sort((a, b) => Number(b.amountFormatted) - Number(a.amountFormatted))
  }
}
