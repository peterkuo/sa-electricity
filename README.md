# حاسبة فاتورة الكهرباء السعودية (SEC) · Saudi SEC Electricity Bill Calculator (`sa-electricity`)

حاسبة محلية مجانية تعمل 100% دون إنترنت لتقدير فاتورة الكهرباء السكنية في المملكة العربية السعودية لدورة فاتورة كاملة داخل سنة واحدة (25–35 يومًا ضمن 2027 أو 2026) وفق تعرفة شركة الكهرباء السعودية (SEC) وقرار هيئة تنظيم الكهرباء (SERA 5/71/2026) الساري من 1 يناير 2027 وضريبة القيمة المضافة 15% (ZATCA). الفواتير الانتقالية العابرة للعام (بين 31 ديسمبر 2026 و1 يناير 2027) خارج نطاق هذه الأداة.

A 100% offline, local-only Saudi Arabia residential electricity bill estimator built on exact `BigInt` integer Halala arithmetic (`HALF_UP`), with Arabic-primary RTL (`dir="rtl"`) and English LTR (`dir="ltr"`) bilingual UI.

## Key Features
- **Single-Year Full Cycle Scope (`25–35` days)**:
  - Covers full single-year residential billing cycles wholly within `2027` (`2027-01-01`–`2027-12-31`, active) or wholly within `2026` (`2026-01-01`–`2026-12-31`, historical comparison).
  - **Cross-Year Transition Bills Out of Scope**: Per SEC Arabic FAQ (`CT2/FAQs`), cross-year bills spanning `2026-12-31` and `2027-01-01` are split by consumption date and may list both legacy meter fees and the new fixed tariff; they cannot be verified by toggling years in this `25–35` day calculator.
  - Evaluation dates outside `2026-01-01..2027-12-31` (both `< 2026-01-01` and `>= 2028-01-01`) return `notApplicable` per R274.
- **Active 2027 SEC Residential Tariff (Effective `2027-01-01`, SERA Board Decision No. `5/71/2026`)**:
  - Tier 1 (`≤ 6,000 kWh / 30d`): **21 Halalas/kWh** (`SAR 0.21/kWh`)
  - Tier 2 (`> 6,000 kWh / 30d`): **33 Halalas/kWh** (`SAR 0.33/kWh`, marginal only — never retroactive)
  - **Fixed Monthly Tariff** (`§36-2-4`, excl. 15% VAT, pro-rated `D / 30`): `20–<100A`: **SAR 70/mo** · `100–<200A`: **SAR 80/mo** · `200–<300A`: **SAR 90/mo** · `≥300A` (`300–<400A`, `400A`, `>400A`): **SAR 100/mo**.
- **Explicit Short-Cycle (`< 30` days) Cause Branching (`SERA §36-2-2 A–C`)**:
  - **Beyond provider control / customer-caused (`nonProvider`)**: Tier 1 cap prorates to `200 × D kWh` (`§36-2-2 B/C`).
  - **Provider-caused (`provider`)**: Tier 1 retains full `6,000 kWh` protection (`§36-2-2 A`), while the 2027 Fixed Monthly Tariff still prorates `D / 30` (`§36-2-4`).
- **Historical 2026 Tariff Toggle**:
  - Switch to `2026` (`18/30` halalas/kWh + legacy SERA Guide Appendix 5 Table 3 meter service fee `SAR 10/15/21/22/25/30`, where `400A = SAR 25` and `>400A = SAR 30`) for full single-year 2026 bills.
- **15% ZATCA VAT & Summer AC (`+1,000 kWh`) Counterfactual Impact**: Exact difference between full VAT-inclusive bills (`totalBill(kwh + 1,000) − totalBill(kwh)`).
- **Privacy-First & Offline-Ready**: Default-deny Share (`privacy.share: "none"`), UTF-8 BOM CSV export, single-page A4 print layout, and standalone `offline.html` download.

## Official Sources
- Official Gazette (*Umm Al-Qura*) — SERA Board Decision No. `5/71/2026` (item 2): https://www.uqn.gov.sa/decisions-and-regulations/authorities/4002696
- Official Gazette (*Umm Al-Qura*) — Amended Electricity Service Guide (`4002698`, items 18–20, 38–40): https://www.uqn.gov.sa/decisions-and-regulations/rules-and-regulations/4002698
- SEC Official Arabic Consumption Tariff FAQ (`CT2/FAQs`): https://www.se.com.sa/ar-SA/Ourservices/ColumnC/Bills-and-Consumption/ConsumptionTariffs/CT2/FAQs
- SERA Electricity Service Guide (`§36-2-2 A–C` p. 46 & Appendix 5 Table 3 p. 79): https://www.sera.gov.sa/-/media/4a51a8ff4b5a45609033cfb7fea9d644.ashx#page=46
- ZATCA 15% VAT: https://zatca.gov.sa/en/RulesRegulations/VAT/Pages/About-Vat.aspx

## Local Development & Verification
```bash
node tools/preview.mjs
node --test tools/verify.mjs
```
