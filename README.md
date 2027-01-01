# حاسبة فاتورة الكهرباء السعودية (SEC) · Saudi SEC Electricity Bill Calculator (`sa-electricity`)

حاسبة محلية مجانية تعمل 100% دون إنترنت لتقدير فاتورة الكهرباء السكنية في المملكة العربية السعودية وفق تعرفة شركة الكهرباء السعودية (SEC) وقرار هيئة تنظيم الكهرباء (SERA 5/71/2026) الساري من 1 يناير 2027 وضريبة القيمة المضافة 15% (ZATCA)، مع دعم كامل لتعرفة 2026 السابقة للمقارنة والفواتير العابرة للعام.

A 100% offline, local-only Saudi Arabia residential electricity bill estimator built on exact `BigInt` integer Halala arithmetic (`HALF_UP`), with Arabic-primary RTL (`dir="rtl"`) and English LTR (`dir="ltr"`) bilingual UI.

## Key Features
- **Active 2027 SEC Residential Tariff (Effective `2027-01-01`, SERA Board Decision No. `5/71/2026`)**:
  - Tier 1 (`≤ 6,000 kWh / 30d`, pro-rated `200 × D kWh` for standard/customer-initiated `25–35` day cycles): **21 Halalas/kWh** (`SAR 0.21/kWh`)
  - Tier 2 (`> 6,000 kWh / 30d`): **33 Halalas/kWh** (`SAR 0.33/kWh`, marginal only — never retroactive)
  - **Fixed Monthly Tariff** (replaces legacy meter fees, excl. 15% VAT, pro-rated `D / 30`): `20–<100A`: **SAR 70/mo** · `100–<200A`: **SAR 80/mo** · `200–<300A`: **SAR 90/mo** · `≥300A` (`300–<400A`, `400A`, `>400A`): **SAR 100/mo**.
- **Historical 2026 Tariff Toggle (Cross-Year & Comparison Support)**:
  - Switch seamlessly to `2026` (`18/30` halalas/kWh + legacy SERA Guide Appendix 5 Table 3 meter service fee `SAR 10/15/21/22/25/30`) to verify pre-`2027-01-01` bills or cross-year Dec 2026 / Jan 2027 split-period legs.
  - Dynamic **SERA Electricity Service Guide §36-2-2** notice whenever `billingDays < 30` (provider-caused short cycles retain the full `6,000 kWh` Tier 1 slab).
- **15% ZATCA VAT**: Applied to `(Energy Charge + Fixed/Meter Tariff)`.
- **Summer AC (+1,000 kWh) Counterfactual Impact**: Exact difference between full VAT-inclusive bills (`totalBill(kwh + 1,000) − totalBill(kwh)`).
- **Privacy-First & Offline-Ready**: Default-deny Share (`privacy.share: "none"`), UTF-8 BOM CSV export, single-page A4 print layout, and standalone `offline.html` download.

## Official Sources
- Official Gazette (*Umm Al-Qura*) — SERA Board Decision No. `5/71/2026`: https://www.uqn.gov.sa/decisions-and-regulations/rules-and-regulations/4002698
- SEC Residential Consumption & Fixed Tariff: https://www.se.com.sa/en/Ourservices/ColumnC/Bills-and-Consumption/ConsumptionTariffs/CT1
- SEC 2027 Tariff Adjustment Announcement: https://www.se.com.sa/ar-SA/News/CorporateNews/CorporateNews55/
- SERA Electricity Service Guide (§36-1, §36-2-2 & Appendix 5 Table 3): https://www.sera.gov.sa/-/media/4a51a8ff4b5a45609033cfb7fea9d644.ashx
- ZATCA 15% VAT: https://zatca.gov.sa/en/RulesRegulations/VAT/Pages/About-Vat.aspx

## Local Development & Verification
```bash
node tools/preview.mjs
node --test tools/verify.mjs
```
