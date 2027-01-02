<div align="center">

# dsh-bill-audit

**Plugin local d'audit de relevés personnels et familiaux multi-plateformes pour DSH 0.4.x**

DSH 0.4.x · v0.1.2 · Plugin Local-Only · Zéro configuration

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · **Français** · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-bill-audit` (Cordis ID : `perrylink-bill-audit`) audite 100 % en local vos exports CSV WeChat Pay, Alipay et bancaires. Il détecte automatiquement UTF-8 BOM et GB18030, compense les remboursements de carte et virements internes, repère les abonnements récurrents et calcule le solde net exact en centimes entiers `BigInt`.

## Fonctionnalités clés

- **Détection automatique et import idempotent** : Analyse les CSV WeChat Pay, Alipay et bancaires avec détection UTF-8 BOM / GB18030 et déduplication fiable.
- **Compensation des virements internes et remboursements** : Neutralise les remboursements de carte bancaire, mouvements Yu'e Bao / Lingqiantong et transferts entre comptes personnels.
- **Détection d'abonnements récurrents** : Repère les prélèvements mensuels et trimestriels et estime leur coût annualisé.
- **Synthèses en centimes entiers et anomalies** : Calcule les dépenses nettes par mois, catégorie et commerçant principal en `BigInt`, tout en signalant montants atypiques, doubles débits et pics de fréquence.

## Outils

| Outil | Niveau de risque | Description |
| --- | --- | --- |
| `bill_ingest_exports` | R1 (Écriture locale) | Détecte l'encodage et les modèles CSV WeChat/Alipay/banques avec déduplication idempotente. |
| `bill_offset_transfers` | R1 (Écriture locale) | Identifie et compense les remboursements de carte, Yu'e Bao / Lingqiantong et virements internes. |
| `bill_detect_subscriptions` | R0 (Lecture seule locale) | Repère les abonnements mensuels ou trimestriels et estime leur coût annuel. |
| `bill_monthly_summary` | R0 (Lecture seule locale) | Produit les synthèses nettes mensuelles, par catégorie et par commerçant en centimes `BigInt`. |
| `bill_flag_anomalies` | R0 (Lecture seule locale) | Signale les montants atypiques, doubles débits suspects et anomalies haute fréquence. |

## Installation

Prérequis : DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1` (aucune dépendance native).

```bash
dsh plugin --profile <name> add dsh-bill-audit
```

## Configuration

Ce plugin ne nécessite aucune configuration et fonctionne immédiatement sans paramètre ni clé API dans le panneau DSH. Les chemins de fichiers et filtres sont transmis directement lors de l'appel des outils.

## Sécurité et confidentialité

- **Isolation d'exécution** : `Plugin Local-Only`. Fonctionne 100 % hors ligne, sans API bancaire ni de paiement, sans identifiants ni cookies et sans synchronisation cloud.
- **Frontière des données** : `Egress: Unknown (Host-Managed)`. L'envoi externe éventuel des synthèses renvoyées dans la conversation dépend du fournisseur de modèle configuré dans l'hôte DSH.
- **Avertissement** : Réservé au suivi personnel et familial ; ne constitue pas un conseil fiscal, comptable ou financier.

## Documentation et licence

- Présentation marché (chinois) : [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Présentation marché (anglais) : [docs/MARKET-en.md](docs/MARKET-en.md)
- Scénario de captures : [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Licence : voir [LICENSE](LICENSE)
