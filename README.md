# حاسبة فاتورة الكهرباء السعودية (SEC) · Saudi SEC Electricity Bill Calculator (`sa-electricity`)

حاسبة محلية مجانية تعمل 100% دون إنترنت لتقدير فاتورة الكهرباء السكنية في المملكة العربية السعودية وفق تعرفة شركة الكهرباء السعودية (SEC) وهيئة تنظيم الكهرباء (SERA) لعام 2026 وضريبة القيمة المضافة 15% (ZATCA).

A 100% offline, local-only Saudi Arabia residential electricity bill estimator built on exact `BigInt` integer Halala arithmetic (`HALF_UP`), with Arabic-primary RTL (`dir="rtl"`) and English LTR (`dir="ltr"`) bilingual UI.

## Key Features
- **2026 SEC Residential Progressive Slabs (30-Day Pro-Rata)**:
  - Tier 1 (`≤ 6,000 kWh / 30d`, pro-rated `200 × D kWh` for standard/customer-initiated `25–35` day cycles): **18 Halalas/kWh** (`SAR 0.18/kWh`)
  - Tier 2 (`> 6,000 kWh / 30d`): **30 Halalas/kWh** (`SAR 0.30/kWh`, marginal only — never retroactive)
  - Dynamic **SERA Electricity Service Guide §36-2-2 (p. 44)** notice whenever `billingDays < 30` (provider-caused short cycles retain the full `6,000 kWh` Tier 1 slab).
- **Main Circuit Breaker Meter Fixed Fee (SERA Guide Appendix 2 Table 3, excl. 15% VAT, pro-rated `D / 30`)**:
  - `20–<100A`: SAR 10/mo · `100–<200A`: SAR 15/mo · `200–<300A`: SAR 21/mo · `300–<400A`: SAR 22/mo · `=400A`: SAR 25/mo · `>400A`: SAR 30/mo.
- **15% ZATCA VAT**: Applied to `(Energy Charge + Meter Service Fee)`.
- **Summer AC (+1,000 kWh) Counterfactual Impact**: Exact difference between full VAT-inclusive bills (`totalBill(kwh + 1,000) − totalBill(kwh)`).
- **Privacy-First & Offline-Ready**: Default-deny Share (`privacy.share: "none"`), UTF-8 BOM CSV export, single-page A4 print layout, and standalone `offline.html` download.

## Official Sources
- SEC Residential Tariff: https://www.se.com.sa/Ourservices/ColumnC/Bills-and-Consumption/ConsumptionTariffs/CT1
- SEC 2027 Tariff Announcement (tracked via `reviewDue: 2027-01-01`): https://www.se.com.sa/ar-SA/News/CorporateNews/CorporateNews55/
- SERA Electricity Service Guide (`§36-2-2` p. 44 & Appendix 2 Table 3 p. 79)
- ZATCA 15% VAT: https://zatca.gov.sa/en/RulesRegulations/VAT/Pages/About-Vat.aspx

## Local Development & Verification
```bash
node tools/preview.mjs
node --test tools/verify.mjs
```
