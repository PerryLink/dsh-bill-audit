<div align="center">

# dsh-bill-audit

**Plugin local de auditoría de extractos personales y domésticos para DSH 0.4.x**

DSH 0.4.x · v0.1.2 · Plugin Local-Only · Sin configuración

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · **Español** · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-bill-audit` (Cordis ID: `perrylink-bill-audit`) audita de forma 100% local extractos CSV de WeChat Pay, Alipay y bancos. Detecta automáticamente UTF-8 BOM y GB18030, compensa pagos de tarjeta y transferencias internas, detecta suscripciones recurrentes y calcula el flujo neto exacto en centavos enteros `BigInt`.

## Capacidades principales

- **Detección automática e ingesta idempotente**: Analiza exportaciones CSV de WeChat Pay, Alipay y bancos con detección UTF-8 BOM / GB18030 y deduplicación segura.
- **Compensación de transferencias internas y pagos**: Neutraliza pagos de tarjeta de crédito, movimientos de Yu'e Bao / Lingqiantong y transferencias entre cuentas propias.
- **Detección de suscripciones ocultas**: Identifica cargos mensuales o trimestrales recurrentes y estima su coste anualizado.
- **Resúmenes en centavos enteros y alertas**: Calcula totales mensuales, por categoría y comercios principales con `BigInt` exacto, señalando valores atípicos, cobros duplicados y picos de frecuencia.

## Herramientas

| Herramienta | Nivel de riesgo | Descripción |
| --- | --- | --- |
| `bill_ingest_exports` | R1 (Escritura local) | Detecta codificación y plantillas CSV de WeChat/Alipay/bancos e ingesta con deduplicación idempotente. |
| `bill_offset_transfers` | R1 (Escritura local) | Identifica y compensa pagos de tarjeta, Yu'e Bao / Lingqiantong y transferencias internas. |
| `bill_detect_subscriptions` | R0 (Solo lectura local) | Detecta suscripciones mensuales o trimestrales y estima su coste anual. |
| `bill_monthly_summary` | R0 (Solo lectura local) | Genera resúmenes netos mensuales, por categoría y comercios principales en centavos `BigInt`. |
| `bill_flag_anomalies` | R0 (Solo lectura local) | Marca cargos atípicos elevados, posibles cobros duplicados y anomalías de alta frecuencia. |

## Instalación

Requisitos: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1` (sin dependencias nativas).

```bash
dsh plugin --profile <name> add dsh-bill-audit
```

## Configuración

Este plugin no requiere configuración y funciona de inmediato sin parámetros ni claves API en el panel de DSH. Las rutas de archivo y filtros se pasan directamente al invocar cada herramienta.

## Seguridad y privacidad

- **Aislamiento de ejecución**: `Plugin Local-Only`. Funciona 100% sin conexión, sin APIs bancarias ni de pago, sin credenciales ni cookies y sin sincronización en la nube.
- **Frontera de datos**: `Egress: Unknown (Host-Managed)`. La salida de datos de los resúmenes devueltos al chat depende del modelo configurado en el host DSH.
- **Aviso**: Uso exclusivo para revisión personal y doméstica; no constituye asesoramiento fiscal, contable ni de inversión.

## Documentación y licencia

- Resumen de mercado (chino): [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Resumen de mercado (inglés): [docs/MARKET-en.md](docs/MARKET-en.md)
- Guion de capturas: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Licencia: ver [LICENSE](LICENSE)
