# dsh-bill-audit

[![npm version](https://img.shields.io/npm/v/dsh-bill-audit?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-bill-audit)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![dshfind downloads](https://dshfind.com/api/badge/PerryLink/dsh-bill-audit?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-bill-audit?ref=badge)

简体中文 | [English](README-en.md)

**面向 DeepSeek Harness 的离线个人/家庭跨平台账单审计插件：自动嗅探微信、支付宝与银行导出账单（兼容 GB18030/BOM），冲销内部互转防重复记账，揪出隐形连续包月订阅与异常大额支出。**

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero native deps
<!-- /automd:compat -->

> **双轴隐私边界**：轴1 执行隔离：`Plugin Local-Only`（全部账单解析、冲销与审计均在本地完成，零外联、零云同步）；轴2 端到端数据边界：`Egress: Unknown (Host-Managed)`（月度汇总、订阅清单与异常摘要会进入宿主 LLM 上下文，取决于宿主机模型端点）。

## 简介

`dsh-bill-audit`（Cordis 行 ID `perrylink-bill-audit`）解决国内个人与家庭理财中最头疼的“多账户重复记账”与“隐形自动续费”痛点。插件无需绑定任何第三方记账 App 账号，直接读取微信支付、支付宝和主流银行导出的 CSV 账单，自动跳过冗长说明头行、识别编码，精准冲销“银行卡 → 零钱通/余额宝 / 信用卡还款”等内部流转，还原真实净收支，并识别周期性扣费订阅与偏离均值的异常消费。

## 快速上手

1. 在 DSH 工作区安装插件：

```bash
dsh plugin --profile <name> add dsh-bill-audit
```

2. 确认 profile 中已挂载 `perrylink-bill-audit`：

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-bill-audit'
```

### 装完后第一句试试

> 导入我 `./bills/` 里的微信和支付宝 12 月账单，冲销掉内部互转和信用卡还款，帮我算一下真实净支出，顺便揪出所有连续包月订阅和异常大额消费。

卸载请执行 `dsh plugin --profile <name> remove dsh-bill-audit`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **零配置自动嗅探**：自动识别 UTF-8 BOM / GB18030 编码，自动识别微信/支付宝/银行模板并跳过表头说明行与汇总尾行。
- **内部互转智能冲销**：识别信用卡还款、零钱提现/充值、余额宝转入转出及同金额配对转账，彻底消除虚高收支。
- **隐形订阅雷达**：跨月聚类相同商户与近似固定金额的周期扣费（如视频会员、云盘、扣费 App），估算年度总开销。
- **精确分账与异常检测**：全程 `BigInt` 整数分运算零尾差；基于分类均值与标准差/倍数阈值标记突发大额或深夜高频异常支出。

## 工作原理

`bill_ingest_exports` 将多源 CSV 归一化为统一交易流水并按交易单号/指纹去重落盘；`bill_offset_transfers` 对内部流转打标冲销；`bill_detect_subscriptions` 与 `bill_flag_anomalies` 在净流水上执行确定性统计；`bill_monthly_summary` 输出按月、按分类与按商户 Top-N 的结构化收支报表。

## 命令、工具与界面

插件注册 5 个核心工具，无独立 Web UI：

| 工具名 | 权限/风险 | 用途 |
| --- | --- | --- |
| `bill_ingest_exports` | R1（本地写入） | 自动嗅探编码与模板，导入微信/支付宝/银行账单并幂等去重 |
| `bill_offset_transfers` | R1（本地写入） | 识别并冲销信用卡还款、余额宝/零钱互转等内部资金流转 |
| `bill_detect_subscriptions` | R0（只读） | 检出周期性连续包月/包季订阅并汇总年化支出 |
| `bill_monthly_summary` | R0（只读） | 生成按月、按消费分类与 Top 商户的真实净收支汇总 |
| `bill_flag_anomalies` | R0（只读） | 标记大额离群消费、重复扣款与高频异常交易 |

## 配置

```yaml
- insert:
    - id: perrylink-bill-audit
      name: 'dsh-bill-audit'
```

## 安全边界、权限与已知限制

- **100% 本地离线**：不连接任何银行或支付机构 API，不索取支付密码或 Cookie。
- **重复导入安全**：基于交易单号与内容指纹幂等去重，同一份月度账单拖入两遍不会翻倍记账。
- **非税务/投资建议**：统计结果用于个人与家庭财务自查，不构成正式税务申报或投资建议。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **Peer Dependencies**：`@deepseek-ai/dsh-tools >=0.4.0-rc.1 <0.5.0-0`、`@deepseek-ai/cordis >=4.0.5 <5.0.0`

## FAQ

- **支付宝导出的 CSV 打开乱码怎么办？**
  插件内置 `TextDecoder('gb18030')` 与 UTF-8 BOM 自动探测，无需先用 Excel 手动转码。
- **同一笔钱从招行转到余额宝会被算成一笔支出和一笔收入吗？**
  运行 `bill_offset_transfers` 后会自动识别并标记为内部互转，不计入真实净收支。
- **支持多个家庭成员合并看月报吗？**
  支持将不同成员导出的账单导入同一本地账本或分账本分别审计。

## 生态与互操作

可与 `dsh-mask`（出站敏感卡号/姓名脱敏）及 `dsh-bi-canvas`（一键生成本地交互式家庭财务 HTML 看板）协同使用。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 Apache-2.0 许可证发布。

<!-- automd:footer -->
© PerryLink · Apache-2.0 · `dsh-bill-audit`
<!-- /automd:footer -->
