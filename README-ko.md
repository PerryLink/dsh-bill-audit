<div align="center">

# dsh-bill-audit

**DSH 0.4.x용 다중 플랫폼 개인·가계 명세서 로컬 감사 플러그인**

DSH 0.4.x · v0.1.2 · Plugin Local-Only · 설정 불필요

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · **한국어** · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-bill-audit`(Cordis ID: `perrylink-bill-audit`)는 위챗페이·알리페이·은행 CSV 내보내기 명세서를 100% 로컬에서 분석합니다. UTF-8 BOM / GB18030 인코딩을 자동 감지하고, 신용카드 상환 및 본인 계좌 간 내부 이체를 상계한 뒤 `BigInt` 정수 센트 정밀도로 순수지, 정기 구독, 이상 결제를 탐지합니다.

## 핵심 기능

- **자동 인코딩 감지 및 멱등 적재**: 위챗페이, 알리페이, 은행 CSV의 UTF-8 BOM / GB18030을 자동 판별하고 중복 없이 안전하게 적재합니다.
- **내부 이체 및 상환 자동 상계**: 신용카드 상환, 위어바오/링첸퉁 이동, 본인 지갑·은행 간 내부 이체를 상계하여 지출 과대 집계를 방지합니다.
- **정기 구독 탐지**: 월간·분기별 반복 결제를 식별하고 연간 구독 비용을 추정합니다.
- **정수 센트 정밀 집계 및 이상 징후 표시**: `BigInt` 정수 센트 단위로 월별·카테고리별·상위 가맹점 순수지를 집계하고, 고액 이상치·중복 결제·고빈도 이상 거래를 표시합니다.

## 도구 목록

| 도구 이름 | 위험 등급 | 설명 |
| --- | --- | --- |
| `bill_ingest_exports` | R1 (로컬 쓰기) | 인코딩과 위챗/알리페이/은행 CSV 템플릿을 자동 감지하여 로컬 원장에 멱등 적재합니다. |
| `bill_offset_transfers` | R1 (로컬 쓰기) | 신용카드 상환, 위어바오/링첸퉁 및 내부 지갑·은행 이체를 탐지하여 상계합니다. |
| `bill_detect_subscriptions` | R0 (로컬 읽기 전용) | 월간·분기 정기 구독을 식별하고 연간 비용을 추정합니다. |
| `bill_monthly_summary` | R0 (로컬 읽기 전용) | `BigInt` 정수 센트 정밀도로 월별·카테고리별·상위 가맹점 순수지를 요약합니다. |
| `bill_flag_anomalies` | R0 (로컬 읽기 전용) | 고액 이상 거래, 중복 출금 의심, 고빈도 이상 패턴을 표시합니다. |

## 설치

요구 사항: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1` (네이티브 의존성 없음).

```bash
dsh plugin --profile <name> add dsh-bill-audit
```

## 설정

이 플러그인은 별도 설정이 필요 없는 제로 컨피그 방식입니다. DSH 플러그인 설정 패널에 매개변수나 API 키를 입력할 필요 없이 도구 호출 시 파일 경로와 조건을 직접 전달하면 됩니다.

## 보안 및 개인정보

- **실행 격리**: `Plugin Local-Only`. 100% 오프라인으로 동작하며 은행·결제 API 호출, 자격 증명·쿠키 수집, 클라우드 동기화가 전혀 없습니다.
- **데이터 경계**: `Egress: Unknown (Host-Managed)`. 대화로 반환된 요약의 외부 전송 여부는 호스트에 구성된 모델 엔드포인트에 따라 달라집니다.
- **참고**: 개인·가계 점검 용도이며 세무, 회계 또는 투자 자문이 아닙니다.

## 문서 및 라이선스

- 중국어 마켓 안내: [docs/MARKET-zh.md](docs/MARKET-zh.md)
- 영문 마켓 안내: [docs/MARKET-en.md](docs/MARKET-en.md)
- 스크린샷 스토리보드: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- 라이선스: [LICENSE](LICENSE) 참조
