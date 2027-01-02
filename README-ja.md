<div align="center">

# dsh-bill-audit

**DSH 0.4.x 向けマルチプラットフォーム家計・個人明細ローカル監査プラグイン**

DSH 0.4.x · v0.1.3 · Plugin Local-Only · 設定不要

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · **日本語** · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-bill-audit`（Cordis ID：`perrylink-bill-audit`）は、WeChat Pay・Alipay・銀行 CSV 明細を 100% ローカルで解析する監査プラグインです。UTF-8 BOM / GB18030 を自動判定し、クレジットカード返済や自己口座間振替を相殺した上で、`BigInt` 整数セント精度で実質純収支・定期サブスク・異常引き落としを検出します。

## 主な機能

- **自動文字コード判定と冪等取り込み**：WeChat Pay・Alipay・銀行 CSV の UTF-8 BOM / GB18030 を自動判別し、重複排除して安全に取り込みます。
- **内部振替・返済の自動相殺**：クレジットカード返済、余額宝/零銭通、本人ウォレット・銀行間の内部移動を相殺し、支出の水増しを防ぎます。
- **定期サブスクリプション検出**：月次・四半期ごとの継続課金を特定し、年換算コストを算出します。
- **整数セント精度集計と異常検知**：`BigInt` 整数セントで月別・カテゴリ別・上位加盟店の純収支を集計し、高額外れ値・重複引き落とし・高頻度異常を警告します。

## ツール一覧

| ツール名 | リスク区分 | 説明 |
| --- | --- | --- |
| `bill_ingest_exports` | R1（ローカル書込） | 文字コードと WeChat/Alipay/銀行 CSV テンプレートを自動判定し、冪等にローカル台帳へ取り込みます。 |
| `bill_offset_transfers` | R1（ローカル書込） | クレカ返済、余額宝/零銭通、内部口座間振替を検出して相殺します。 |
| `bill_detect_subscriptions` | R0（ローカル読取専用） | 月次・四半期の定期サブスクリプションを検出し、年換算コストを見積もります。 |
| `bill_monthly_summary` | R0（ローカル読取専用） | `BigInt` 整数セント精度で月別・カテゴリ別・上位加盟店の実質純収支を集計します。 |
| `bill_flag_anomalies` | R0（ローカル読取専用） | 高額な外れ値、重複引き落としの疑い、高頻度異常取引をフラグ付けします。 |

## インストール

動作要件：DSH `>=0.4.0-rc.1 <0.5.0-0`、Node.js `^24.22.3 || >=26.13.1`（ネイティブ依存なし）。

```bash
dsh plugin --profile <name> add dsh-bill-audit
```

## 設定

本プラグインは設定不要（ゼロコンフィグ）です。DSH プラグイン設定パネルでのパラメータやキー入力は不要で、明細パスや条件はツール実行時に指定します。

## セキュリティとプライバシー

- **実行分離**：`Plugin Local-Only`。100% オフラインで動作し、銀行・決済 API への接続、認証情報や Cookie の取得、クラウド同期は一切行いません。
- **データ境界**：`Egress: Unknown (Host-Managed)`。ツール出力が会話経由で外部送信されるかは、ホスト側のモデル設定に依存します。
- **免責事項**：個人・家計の振り返り用途であり、税務・会計・投資助言ではありません。

## ドキュメントとライセンス

- 中国語マーケット概要：[docs/MARKET-zh.md](docs/MARKET-zh.md)
- 英語マーケット概要：[docs/MARKET-en.md](docs/MARKET-en.md)
- スクリーンショット計画：[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- ライセンス：[LICENSE](LICENSE) を参照
