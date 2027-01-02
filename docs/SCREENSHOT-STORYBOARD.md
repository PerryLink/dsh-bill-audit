# dsh-bill-audit 截图分镜与采集计划

本插件暂未内嵌截图；在完成真实 `1440×900` 脱敏实拍前，11 语 README 严禁插入占位图标签。

## 采集目标与输出目录

- 目标分辨率：`1440×900` PNG（高分屏缩放 100%）
- 暂存采集目录：`C:\dshcap\dsh-bill-audit\`
- 脱敏要求：严禁使用真实个人银行卡号、交易单号、真实姓名或私人消费明细，统一使用合成演练账单 CSV。

## 3 张推荐实拍分镜

1. **`01-ingest-and-offset.png`（多源账单导入与内部互转冲销）**
   - 展示 `bill_ingest_exports` 自动识别 GB18030/UTF-8 BOM 后，`bill_offset_transfers` 冲销信用卡还款与余额宝互转的净收支对比。
2. **`02-subscriptions-radar.png`（隐形连续包月订阅雷达）**
   - 展示 `bill_detect_subscriptions` 聚类跨月固定扣费商户并汇总年化开销。
3. **`03-summary-and-anomalies.png`（月度净收支报表与异常大额预警）**
   - 展示 `bill_monthly_summary` 分类 Top 商户汇总与 `bill_flag_anomalies` 标记的离群大额/重复扣款项。
