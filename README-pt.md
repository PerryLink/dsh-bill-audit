<div align="center">

# dsh-bill-audit

**Plugin local de auditoria de extratos pessoais e domésticos para DSH 0.4.x**

DSH 0.4.x · v0.1.3 · Plugin Local-Only · Zero configuração

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · **Português** · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-bill-audit` (Cordis ID: `perrylink-bill-audit`) audita extratos CSV do WeChat Pay, Alipay e bancos 100% localmente. Detecta automaticamente UTF-8 BOM e GB18030, compensa pagamentos de cartão e transferências internas, identifica assinaturas recorrentes e calcula o fluxo líquido exato em centavos inteiros `BigInt`.

## Recursos principais

- **Detecção automática e ingestão idempotente**: Lê CSVs do WeChat Pay, Alipay e bancos com detecção UTF-8 BOM / GB18030 e deduplicação segura.
- **Compensação de transferências internas e faturas**: Neutraliza pagamentos de cartão de crédito, movimentações de Yu'e Bao / Lingqiantong e transferências entre contas próprias.
- **Detecção de assinaturas recorrentes**: Identifica cobranças mensais ou trimestrais e estima o custo anualizado.
- **Resumos em centavos inteiros e alertas**: Calcula gastos líquidos mensais, por categoria e principais estabelecimentos em `BigInt`, sinalizando valores atípicos, débitos duplicados e picos de frequência.

## Ferramentas

| Ferramenta | Nível de risco | Descrição |
| --- | --- | --- |
| `bill_ingest_exports` | R1 (Escrita local) | Detecta codificação e modelos CSV de WeChat/Alipay/bancos com deduplicação idempotente. |
| `bill_offset_transfers` | R1 (Escrita local) | Identifica e compensa pagamentos de cartão, Yu'e Bao / Lingqiantong e transferências internas. |
| `bill_detect_subscriptions` | R0 (Leitura local) | Identifica assinaturas mensais/trimestrais recorrentes e estima o custo anualizado. |
| `bill_monthly_summary` | R0 (Leitura local) | Gera resumos líquidos mensais, por categoria e principais estabelecimentos em centavos `BigInt`. |
| `bill_flag_anomalies` | R0 (Leitura local) | Sinaliza cobranças atípicas altas, possíveis débitos duplicados e anomalias de alta frequência. |

## Instalação

Requisitos: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1` (sem dependências nativas).

```bash
dsh plugin --profile <name> add dsh-bill-audit
```

## Configuração

Este plugin não exige configuração e funciona imediatamente sem parâmetros ou chaves de API no painel do DSH. Caminhos de arquivo e filtros são informados diretamente ao chamar cada ferramenta.

## Segurança e privacidade

- **Isolamento de execução**: `Plugin Local-Only`. Executa 100% offline, sem APIs bancárias ou de pagamento, sem credenciais ou cookies e sem sincronização na nuvem.
- **Fronteira de dados**: `Egress: Unknown (Host-Managed)`. O envio externo dos resumos retornados ao chat depende do endpoint de modelo configurado no host DSH.
- **Aviso**: Destinado apenas à revisão pessoal e doméstica; não constitui aconselhamento fiscal, contábil ou de investimento.

## Documentação e licença

- Resumo de mercado (chinês): [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Resumo de mercado (inglês): [docs/MARKET-en.md](docs/MARKET-en.md)
- Roteiro de capturas: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Licença: consulte [LICENSE](LICENSE)
