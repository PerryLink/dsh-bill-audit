<div align="center">

# dsh-bill-audit

**面向 DSH 0.4.x 的個人與家庭多平台帳單本地稽核外掛**

DSH 0.4.x · v0.1.3 · Plugin Local-Only · 零配置

[简体中文](README.md) · [English](README-en.md) · **繁體中文** · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-bill-audit`（Cordis ID：`perrylink-bill-audit`）專為個人與家庭消費複盤打造，100% 在本地解析微信、支付寶與銀行匯出帳單（自動偵測 UTF-8 BOM / GB18030），自動辨識並對沖信用卡還款、餘額寶/零錢通及內部互轉，以 `BigInt` 整數分精度統計真實淨收支、揪出隱形週期訂閱並標記大額與重複扣款異常。

## 核心能力

- **多平台帳單自動偵測與冪等入庫**：相容微信、支付寶與主流銀行匯出 CSV，自動處理 UTF-8 BOM 與 GB18030 編碼並冪等去重，重複匯入不重複記帳。
- **內部轉帳與還款智慧對沖**：自動辨識信用卡還款、餘額寶/零錢通申贖及本人多帳戶互轉，剔除重複計算造成的虛高支出。
- **隱形訂閱與年化成本追蹤**：依商戶與金額週期辨識按月/按季自動扣款訂閱，估算年化固定支出。
- **整數分精度彙總與異常預警**：全程以 `BigInt` 整數分運算避免浮點誤差，輸出月度/類目/Top 商戶淨收支，並標記大額離群、重複扣款與高頻異常。

## 工具一覽

| 工具名 | 風險等級 | 說明 |
| --- | --- | --- |
| `bill_ingest_exports` | R1（本地寫） | 自動偵測編碼與微信/支付寶/銀行 CSV 範本，冪等匯入本地帳單台帳。 |
| `bill_offset_transfers` | R1（本地寫） | 辨識並對沖信用卡還款、餘額寶/零錢通及本人錢包與銀行卡間內部互轉。 |
| `bill_detect_subscriptions` | R0（本地唯讀） | 辨識按月/按季週期性扣款訂閱，估算年化訂閱成本。 |
| `bill_monthly_summary` | R0（本地唯讀） | 以整數分精度輸出月度、消費類目與 Top 商戶真實淨收支彙總。 |
| `bill_flag_anomalies` | R0（本地唯讀） | 標記大額離群消費、疑似重複扣款與高頻異常交易。 |

## 安裝

環境需求：DSH `>=0.4.0-rc.1 <0.5.0-0`，Node.js `^24.22.3 || >=26.13.1`（零原生依賴）。

```bash
dsh plugin --profile <name> add dsh-bill-audit
```

## 配置說明

本外掛採用零配置設計，安裝後即可使用，無需在 DSH 外掛設定面板填寫任何參數或金鑰。所有帳單檔案路徑與篩選條件均於呼叫工具時傳入。

## 安全與隱私邊界

- **執行隔離層級**：`Plugin Local-Only`。外掛程式碼 100% 本地離線執行，不連線任何銀行或支付機構 API，不索取或保存帳號密碼、Cookie 與權杖，亦無雲端同步。
- **端到端資料邊界**：`Egress: Unknown (Host-Managed)`。本地工具回傳至對話的摘要是否外送，取決於宿主設定的模型服務端點。
- **用途聲明**：分析結果僅供個人與家庭財務複盤參考，不構成稅務、會計或投資建議。

## 文件與授權

- 簡體中文市場說明：[docs/MARKET-zh.md](docs/MARKET-zh.md)
- English Market Brief: [docs/MARKET-en.md](docs/MARKET-en.md)
- 截圖分鏡與擷取規劃：[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- 授權條款：見 [LICENSE](LICENSE)
