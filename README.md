<div align="center">

# dsh-bill-audit

**面向 DSH 0.4.x 的个人与家庭多平台账单本地审计插件**

DSH 0.4.x · v0.1.2 · Plugin Local-Only · 零配置

**简体中文** · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-bill-audit`（Cordis ID：`perrylink-bill-audit`）专为个人与家庭消费复盘打造，100% 在本地解析微信、支付宝与银行导出账单（自动嗅探 UTF-8 BOM / GB18030），自动识别并对冲信用卡还款、余额宝/零钱通及内部互转，按 `BigInt` 整数分精度统计真实净收支、识别隐形周期订阅并标记大额与重复扣款异常。

## 核心能力

- **多平台账单自动嗅探与幂等入库**：兼容微信、支付宝与主流银行导出 CSV，自动处理 UTF-8 BOM 与 GB18030 编码，基于交易特征幂等去重，重复导入不重复记账。
- **内部转账与还款智能对冲**：自动识别信用卡还款、余额宝/零钱通申赎与本人多账户互转，剔除“左手倒右手”造成的虚高支出。
- **隐形订阅与年化成本追踪**：按商户与金额周期识别按月/按季自动扣费订阅，汇总年化固定支出。
- **整数分精度汇总与异常预警**：全程采用 `BigInt` 整数分计算，杜绝浮点误差；输出月度/类目/Top 商户净收支，并标记大额离群、重复扣款与高频异常交易。

## 工具一览

| 工具名 | 风险等级 | 说明 |
| --- | --- | --- |
| `bill_ingest_exports` | R1（本地写） | 自动嗅探编码与微信/支付宝/银行 CSV 模板，幂等入库本地账单台账。 |
| `bill_offset_transfers` | R1（本地写） | 识别并对冲信用卡还款、余额宝/零钱通及本人钱包与银行卡间内部互转。 |
| `bill_detect_subscriptions` | R0（本地只读） | 识别按月/按季周期性扣费订阅，估算年化订阅成本。 |
| `bill_monthly_summary` | R0（本地只读） | 按整数分精度输出月度、消费类目与 Top 商户真实净收支汇总。 |
| `bill_flag_anomalies` | R0（本地只读） | 标记大额离群消费、疑似重复扣款与高频异常交易。 |

## 安装

环境要求：DSH `>=0.4.0-rc.1 <0.5.0-0`，Node.js `^24.22.3 || >=26.13.1`（零原生依赖）。

```bash
dsh plugin --profile <name> add dsh-bill-audit
```

## 配置说明

本插件采用零配置设计，开箱即用，无需在 DSH 插件配置面板中填写任何参数或密钥。所有账单文件路径、时间窗口与过滤条件均在调用对应工具时按需传入。

## 安全与隐私边界

- **执行隔离级别**：`Plugin Local-Only`。插件代码 100% 本地离线运行，不直连任何银行或支付机构 API，不索取或存储账号密码、Cookie 与令牌，无任何云端同步。
- **端到端数据边界**：`Egress: Unknown (Host-Managed)`。本地工具返回给对话上下文的账单摘要是否出站，取决于宿主所配置的模型服务路由。
- **用途声明**：分析结果仅供个人与家庭财务复盘参考，不构成税务申报、会计审计或投资建议。

## 文档与许可证

- 中文市场说明：[docs/MARKET-zh.md](docs/MARKET-zh.md)
- English Market Brief: [docs/MARKET-en.md](docs/MARKET-en.md)
- 截图分镜与采集规划：[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- 许可证：见 [LICENSE](LICENSE)
