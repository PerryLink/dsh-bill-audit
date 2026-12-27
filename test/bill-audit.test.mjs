import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { BillAuditStore } from '../lib/core/engine.js'

test('BillAuditStore: ingest, 4-trap offset, subscription detection & monthly summary', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'dsh-bill-audit-test-'))
  const csvPath = path.join(dir, 'wechat.csv')

  const csv = [
    '微信支付账单明细',
    '起始时间：[2026-10-01] 终止时间：[2026-12-31]',
    '交易时间,交易类型,交易对方,商品,收/支,金额(元),支付方式,当前状态,交易单号',
    '2026-10-05 08:00:00,商户消费,Apple iCloud,50GB存储自动续费,支出,¥6.00,招商银行,支付成功,T001',
    '2026-11-05 08:00:00,商户消费,Apple iCloud,50GB存储自动续费,支出,¥6.00,招商银行,支付成功,T002',
    '2026-12-05 08:00:00,商户消费,Apple iCloud,50GB存储自动续费,支出,¥6.00,招商银行,支付成功,T003',
    '2026-12-10 12:00:00,商户消费,零钱通,转入零钱通,支出,¥5000.00,零钱,支付成功,T004',
    '2026-12-11 09:00:00,信用卡还款,招行信用卡,信用卡还款,支出,¥3200.00,零钱,支付成功,T005',
    '2026-12-12 18:00:00,商户消费,京东自营,蓝牙耳机,支出,¥299.00,零钱,支付成功,T006',
    '2026-12-14 10:00:00,退款,京东自营,蓝牙耳机退款,收入,¥299.00,零钱,已全额退款,T007',
    '2026-12-15 19:00:00,商户消费,星巴克咖啡,拿铁,支出,¥38.00,零钱,支付成功,T008',
  ].join('\n')
  writeFileSync(csvPath, csv, 'utf8')

  const store = new BillAuditStore(path.join(dir, 'store'))
  const first = await store.ingestExports([csvPath])
  assert.equal(first.added, 8)
  assert.equal(first.deduplicated, 0)

  // Idempotent re-ingest
  const second = await store.ingestExports([csvPath])
  assert.equal(second.added, 0)
  assert.equal(second.deduplicated, 8)

  const offset = await store.offsetTransfers()
  assert.equal(offset.internalTransfers, 1)
  assert.equal(offset.creditCardRepayments, 1)
  assert.equal(offset.refundPairs, 1)

  const subs = await store.detectSubscriptions()
  assert.equal(subs.length, 1)
  assert.equal(subs[0].merchant, 'Apple iCloud')
  assert.equal(subs[0].annualizedFormatted, '72.00')

  const dec = await store.monthlySummary('2026-12')
  assert.equal(dec.length, 1)
  // Only iCloud (6.00) + Starbucks (38.00) = 44.00 real expense!
  assert.equal(dec[0].expenseFormatted, '44.00')
})
