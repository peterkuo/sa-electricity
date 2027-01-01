# LAW-SPEC — `sa-electricity` (`Saudi Arabia` `2027` · Historical `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。產品研發及法規驗收前須從共用庫以 `check-law-spec.mjs` 的 `--require-r0-verified` 模式檢查本案。舊案補證的一般格式檢查只供唯讀對帳。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `sa-electricity`
- **Primary Model / Region**: `M02` · `SA` (`timeZone`: `Asia/Riyadh`)
- **Active Law Window**: `2027-01-01` to `2027-12-31` (`reviewDue`: `2028-01-01`)
- **Historical Coverage**: `2026-01-01` to `2026-12-31` (retained as `sa-sec-res-2026` for historical comparison and cross-year bill verification)
- **R0 Status**: `R0-VERIFIED`（Checked At: `2027-01-01` · 待 Codex 獨立驗收複核）
- **Rule pin**: `SA.RESIDENTIAL.2027.v1` (active from `2027-01-01`, SERA Board Decision No. `5/71/2026` published in *Umm Al-Qura* Gazette on `2026-12-25`) and `SA.RESIDENTIAL.2026.v1` (historical `2026-01-01`–`2026-12-31`).
- **Scope**: One independent Saudi residential unit with one active meter and ordinary monthly consumption (`25–35` billing days). Pre-`2026-01-01` evaluation dates return `notApplicable`.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Official Gazette (*Umm Al-Qura*) — SERA Board Decision No. 5/71/2026 (published `2026-12-25`, 42 amendments to Electricity Service Guide introducing Fixed Tariff & 2027 billing rules) | `2027-01-01` – `2027-12-31` | `in-force` | `https://www.uqn.gov.sa/decisions-and-regulations/rules-and-regulations/4002698` |
| S2 | Saudi Electricity Company (Saudi Energy / SEC) — Official Residential Consumption & Fixed Tariff (`21/33` halalas/kWh; `SAR 70/80/90/100` Fixed Monthly Tariff from `2027-01-01`) | `2027-01-01` – `2027-12-31` | `in-force` | `https://www.se.com.sa/en/Ourservices/ColumnC/Bills-and-Consumption/ConsumptionTariffs/CT1` |
| S3 | Saudi Electricity Company (SEC) — Official Corporate Announcement of `2027-01-01` Tariff Adjustment (`CorporateNews55`, announced `2026-10-25`) | `2027-01-01` – `2027-12-31` | `in-force` | `https://www.se.com.sa/ar-SA/News/CorporateNews/CorporateNews55/` |
| S4 | SERA Electricity Service Guide §36-1, §36-2-2 (30-day pro-rata formula & provider-caused `<30d` full `6,000 kWh` protection), Appendix 2 Table 1 (energy) & Appendix 5 Table 3 (legacy 2026 meter fees) | `2026-01-01` – `2026-12-31` | `superseded-historical` | `https://www.sera.gov.sa/-/media/4a51a8ff4b5a45609033cfb7fea9d644.ashx` |
| S5 | ZATCA — Standard 15% Value Added Tax (VAT) under Royal Order A/638 | `2026-01-01` – `2027-12-31` | `in-force` | `https://zatca.gov.sa/en/RulesRegulations/VAT/Pages/About-Vat.aspx` |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds

#### Active 2027 Residential Tariff (`sa-sec-res-2027`, effective `2027-01-01` to `2027-12-31`, S1–S3)
- **Residential Marginal Consumption Tariff** (halalas per kWh, 100 halalas = SAR 1, excl. 15% VAT; non-retroactive):
  - **Tier 1** (`1 – 6,000 kWh / 30 days`, i.e. `200 kWh/day`): **21 halalas/kWh** (`SAR 0.21/kWh`)
  - **Tier 2** (`> 6,000 kWh / 30 days`): **33 halalas/kWh** (`SAR 0.33/kWh`)
- **Fixed Monthly Tariff (التعريفة الثابتة)** (replaces legacy meter reading/maintenance/bill-preparation fees, per meter before 15% VAT, prorated proportionally by billing days `D / 30` when `D ≠ 30`):

| Main Circuit Breaker Capacity (A) | 2027 Fixed Monthly Tariff (SAR, excl. VAT) | Legacy 2026 Meter Service Fee (SAR, excl. VAT) |
|---|---:|---:|
| `20 ≤ A < 100` (`lt100`) | **70** | 10 |
| `100 ≤ A < 200` (`a100`) | **80** | 15 |
| `200 ≤ A < 300` (`a200`) | **90** | 21 |
| `300 ≤ A < 400` (`a300`) | **100** | 22 |
| `A = 400` (`a400`) | **100** | 25 |
| `A > 400` (`gt400`) | **100** | 30 |

#### Historical 2026 Residential Tariff (`sa-sec-res-2026`, `2026-01-01` to `2026-12-31`, S4)
- **Tier 1** (`≤ 6,000 kWh / 30d`): **18 halalas/kWh** (`SAR 0.18/kWh`); **Tier 2** (`> 6,000 kWh / 30d`): **30 halalas/kWh** (`SAR 0.30/kWh`).
- **Legacy Meter Service Fee** (SERA Guide §36-1 & Appendix 5 Table 3): SAR 10 / 15 / 21 / 22 / 25 / 30 per month as listed above.

#### Non-30-Day Pro-Rata & Cross-Year Billing Rules (S1, S4 §36-2-2)
- Let `D` = elapsed billing days (standard monthly cycle = `30` days; product range `25–35` days).
- Standard / customer-initiated Tier 1 cap: `T = 6,000 × D / 30 = 200 × D` kWh (exact integer).
- Provider-caused short cycle (`D < 30`): under SERA Electricity Service Guide §36-2-2, consumer retains full `T = 6,000 kWh` Tier 1 cap (displayed as a dynamic bilingual notice whenever `D < 30`).
- Under 2027 Decision No. `5/71/2026`, the Fixed Monthly Tariff is prorated proportionally when `D ≠ 30`: `fixedCharge = round_half_up(monthlyFixed × D / 30)`.
- **Cross-year billing cycles (spanning `2026-12-31` and `2027-01-01`)**: SEC splits consumption by date so usage through `2026-12-31` is billed at `2026` rates (`18/30` halalas + legacy meter fee) and usage from `2027-01-01` onward is billed at `2027` rates (`21/33` halalas + new Fixed Tariff), preventing retroactive overcharging. Users can switch between `2027` and `2026` rule sets in the calculator to verify each leg.
- **VAT (S5)**: `15%` ZATCA VAT applies to `(energyCharge + fixedOrMeterFee)`.

### 3.2 Formula, Calculation Order & Statutory Rounding

- All monetary computations execute in exact integer Saudi Halalas (`1 SAR = 100 halalas`, `BigInt`) with `HALF_UP` rounding.
- `tier1CapKwh = 200 × D`
- `tier1Kwh = min(Q, tier1CapKwh)`; `tier2Kwh = max(0, Q − tier1CapKwh)`
- `energyHalalas = tier1Kwh × r1 + tier2Kwh × r2` (`r1=21, r2=33` in 2027; `r1=18, r2=30` in 2026)
- `fixedHalalas = round_half_up(monthlyFixedHalalas × D / 30)`
- `subtotalHalalas = energyHalalas + fixedHalalas`
- `vatHalalas = round_half_up(subtotalHalalas × 15 / 100)`
- `totalBillHalalas = subtotalHalalas + vatHalalas`
- `+1,000 kWh` Summer AC impact = exact counterfactual difference `totalBill(Q + 1,000) − totalBill(Q)`.

### 3.3 Eligibility, Exceptions & Exclusions

- Covers Saudi Arabia **residential** sector meters (`≥ 20 A`) for `2027` (active) and `2026` (historical).
- Excludes Commercial (`25/35h`, SAR 350–900 fixed), Private Educational/Medical (reclassified to Commercial in 2027), Industrial (`23h`, SAR 350–900), Governmental (`35h`, SAR 350–900), Agricultural (`19/23h`, SAR 140–200), Charitable (`17/21h`), Citizen Account / Social Security direct support credits, breakers `< 20 A`, temporary supply, and legacy arrears/installments.
- Pre-`2026-01-01` evaluation dates return `notApplicable` (no silent fallback to 2026).

---

## 4. Independent Ground-Truth Spot Checks（獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text (2027-01-01 SERA Decision No. 5/71/2026 & SEC Tariff + 15% ZATCA VAT) BEFORE coding:

1. **Case 1 (2027 Default Family Spring: 4,200 kWh, 30d, 100–<200A = SAR 80)**: Tier 1 cap = `6,000 kWh`; Energy = `4,200 × 0.21 = SAR 882.00` (`88,200` halalas); Fixed = `SAR 80.00` (`8,000` halalas); Pre-VAT = `SAR 962.00`; 15% VAT = `962.00 × 0.15 = SAR 144.30` → **SAR 1,106.30** (`110,630` halalas). Next `+1,000 kWh` (all Tier 1) adds `1,000 × 0.21 × 1.15 = SAR 241.50` (`24,150` halalas).
2. **Case 2 (2027 Threshold & Non-Retroactive Cliff: 6,000 & 6,001 kWh, 30d, 100A = SAR 80)**: At `6,000 kWh`: `(1,260.00 + 80.00) × 1.15 = 1,340.00 + 201.00` → **SAR 1,541.00** (`154,100` halalas); `+1,000 kWh` adds `330.00 × 1.15 = SAR 379.50`. At `6,001 kWh`: Energy = `1,260.33`, Pre-VAT = `1,340.33`, VAT = `round_half_up(201.0495) = 201.05` → **SAR 1,541.38** (`154,138` halalas).
3. **Case 3 (2027 Summer AC: 6,500 kWh, 30d, 200–<300A = SAR 90)**: Energy = `6,000 × 0.21 + 500 × 0.33 = 1,260.00 + 165.00 = SAR 1,425.00`; Fixed = `SAR 90.00`; Pre-VAT = `SAR 1,515.00`; VAT = `SAR 227.25` → **SAR 1,742.25** (`174,225` halalas).
4. **Case 4 (2027 Unified ≥300A Fixed Cap: 9,500 kWh, 30d, 300A / 400A / >400A = SAR 100)**: Energy = `6,000 × 0.21 + 3,500 × 0.33 = 1,260.00 + 1,155.00 = SAR 2,415.00`; Fixed = `SAR 100.00` (identical for `a300`, `a400`, `gt400`); Pre-VAT = `SAR 2,515.00`; VAT = `SAR 377.25` → **SAR 2,892.25** (`289,225` halalas).
5. **Case 5 (2027 Pro-Rata Short Cycle: 28d, 5,800 kWh, 20–<100A = SAR 70)**: Tier 1 cap = `200 × 28 = 5,600 kWh`; Energy = `5,600 × 0.21 + 200 × 0.33 = 1,176.00 + 66.00 = SAR 1,242.00`; Prorated Fixed = `round_half_up(70.00 × 28 / 30) = SAR 65.33` (`6,533` halalas); Pre-VAT = `SAR 1,307.33`; VAT = `round_half_up(196.0995) = SAR 196.10` → **SAR 1,503.43** (`150,343` halalas).
6. **Case 6 (2027 Vacant Property: 0 kWh, 30d, 100A = SAR 80)**: Energy = `SAR 0.00`; Fixed = `SAR 80.00`; VAT = `SAR 12.00` → **SAR 92.00** (`9,200` halalas).

---

## 5. Uncertainties & Open Questions

- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-31` | 2026 residential tariffs (`18/30` halalas, SAR 10–30 meter fee) | `verified-enacted-in-force` | S4, S5 | Recorded official 2026 rates and retained as `sa-sec-res-2026` historical ruleset. |
| `2026-12-31` | Legacy meter fee table cited as Appendix 2 Table 3 instead of Appendix 5 Table 3 | `implementation-bug` | S4 §36-1 & Appendix 5 Table 3 | Corrected source attribution in `LAW-SPEC.md`, `descriptor.json`, `README.md`, and `locales.js`. |
| `2026-12-31` | Pre-window date (`< 2026-01-01`) silently evaluated as 2026 | `implementation-bug` | S4 & §1 validity | Fixed `calc.js` to return `notApplicable` (`ok: false`, `actionsAllowed: false`) for dates before `2026-01-01`. |
| `2027-01-01` | 2027 residential tariff revision (`21/33` halalas/kWh; Fixed Monthly Tariff SAR `70/80/90/100` replacing legacy meter fees, prorated for non-30d cycles) | `verified-enacted-in-force` | S1 (*Umm Al-Qura* Decision `5/71/2026`), S2, S3, S5 | Added `sa-sec-res-2027` active ruleset (`2027-01-01`–`2027-12-31`, `reviewDue: 2028-01-01`), preserved `sa-sec-res-2026` historical toggle, added 8 independent 2027 oracles, updated UI/copy/tests. |
