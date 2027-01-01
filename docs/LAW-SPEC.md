# LAW-SPEC — `sa-electricity` (`Saudi Arabia` `2027` · Historical `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。產品研發及法規驗收前須從共用庫以 `check-law-spec.mjs` 的 `--require-r0-verified` 模式檢查本案。舊案補證的一般格式檢查只供唯讀對帳。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `sa-electricity`
- **Primary Model / Region**: `M02` · `SA` (`timeZone`: `Asia/Riyadh`)
- **Active Law Window**: `2027-01-01` to `2027-12-31` (`reviewDue`: `2028-01-01`; `2027-12-31` is the product review window end, NOT a statutory tariff expiry date)
- **Historical Coverage**: `2026-01-01` to `2026-12-31` (retained as `sa-sec-res-2026` strictly for full single-year 2026 billing cycles and historical comparison)
- **R0 Status**: `DRAFT`（Author compilation complete `2027-01-01` for `SA.RESIDENTIAL.2026.v1` & `SA.RESIDENTIAL.2027.v1`; pending Codex T2 / Independent Verification Group 2 independent second-party review）
- **Rule pin**: `SA.RESIDENTIAL.2027.v1` (active from `2027-01-01`, SERA Board Decision No. `5/71/2026` published in *Umm Al-Qura* Gazette on `2026-12-25`) and `SA.RESIDENTIAL.2026.v1` (historical `2026-01-01`–`2026-12-31`).
- **Scope**: One independent Saudi residential unit with one active meter (`≥ 20 A`) and a **single-year full monthly billing cycle (`25–35` days wholly within `2026-01-01`–`2026-12-31` OR wholly within `2027-01-01`–`2027-12-31`)**. Cross-year transition bills spanning `2026-12-31` / `2027-01-01` are **out of scope (`不適用`)**. Evaluation dates outside `2026-01-01..2027-12-31` (both `< 2026-01-01` and `>= 2028-01-01`) return `notApplicable` (`ok: false`, `actionsAllowed: false`) per R274 rather than silently carrying over.

### 編製與獨立覆核紀錄（R0 Author Compilation & Two-Party Review Slot）
- **編製者（Author）**：Antigravity（`2027-01-01`）
  - **涵蓋範圍**：`SA.RESIDENTIAL.2026.v1`（`2026-01-01`–`2026-12-31`）與 `SA.RESIDENTIAL.2027.v1`（`2027-01-01`–`2027-12-31`）；限單一獨立住宅單表（`≥ 20A`）、完整單一年度 `25–35` 日帳期（跨年過渡帳單明列不適用）、`< 30` 日短帳期雙原因分流（`provider` 供電方原因 vs. `nonProvider` 非供電方／客戶原因）。
  - **核對一次法源**：S1（*Umm Al-Qura* `4002696` 第 2 項）、S2（*Umm Al-Qura* `4002698` 第 18–20、38–40 項）、S3（SEC 阿文 FAQ `CT2/FAQs`）、S4（SERA 電業服務指南 `§36-2-2 A–C` p. 46、附錄 2 表 1 與附錄 5 表 3 p. 79）、S5（ZATCA 15% VAT）。
  - **手算邊界重核**：詳見第 4 節 Case 1–9（涵蓋 2027 6,000/6,001 邊界、`≥300A` 統一 SAR 100、28 日 5,800 kWh 雙原因 SAR 24 未稅差額反例、0 kWh 空屋，及 2026 `400A = SAR 25` 與 `>400A = SAR 30` 邊界）。
  - **編製結論**：本版規格與程式碼、獨立 Oracle 已逐項對齊 S1–S5 並完成所有阻擋項修繕，送交第二方獨立覆核。
- **獨立覆核者（Independent Reviewer）**：**待 Codex 獨立覆核（未自簽）** — Pending Codex T2 / Independent Verification Group 2 independent second-party review of primary sources, boundary recalculations, and runtime behavior.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Official Gazette (*Umm Al-Qura*) — SERA Board Decision No. `5/71/2026` (item 2, published `2026-12-25`, effective `2027-01-01`) | `2027-01-01` – `2027-12-31` | `in-force` | `https://www.uqn.gov.sa/decisions-and-regulations/authorities/4002696` |
| S2 | Official Gazette (*Umm Al-Qura*) — Amended Text of the Electricity Service Guide (`4002698`, items 18–20, 38–40: Annex 1 Tables 1–2 residential `21/33` halalas & Fixed Monthly Tariff SAR `70/80/90/100`; item 19 amending `§36-2-2 B`; `§36-2-4` non-30d Fixed Tariff `D/30` proration; item 40 deleting Annex 4 Table 3 of the amended draft) | `2027-01-01` – `2027-12-31` | `in-force` | `https://www.uqn.gov.sa/decisions-and-regulations/rules-and-regulations/4002698` |
| S3 | Saudi Electricity Company (SEC) — Official Arabic Consumption Tariff FAQ (`CT2/FAQs`: cross-year split by consumption date not invoice date, transition bills listing both old meter fee & new fixed tariff, non-30-day billing, VAT-exclusive posted rates) | `2026-01-01` – `2027-12-31` | `in-force` | `https://www.se.com.sa/ar-SA/Ourservices/ColumnC/Bills-and-Consumption/ConsumptionTariffs/CT2/FAQs` |
| S4 | SERA Electricity Service Guide (pre-2027 edition) — `§36-2-2 A–C` (p. 46: short-cycle `<30d` provider-caused full `6,000 kWh` protection vs. beyond-provider-control `200 × D` proration), Appendix 2 Table 1 (2026 energy `18/30` halalas) & Appendix 5 Table 3 (p. 79: 2026 legacy meter fees SAR `10/15/21/22/25/30`, where `400A = SAR 25` and `>400A = SAR 30`; note Gazette item 40 deleted Annex 4 Table 3 of the amended draft — do not conflate edition page numbers) | `2026-01-01` – `2026-12-31` | `superseded-historical` | `https://www.sera.gov.sa/-/media/4a51a8ff4b5a45609033cfb7fea9d644.ashx#page=46` |
| S5 | ZATCA — Standard 15% Value Added Tax (VAT) applied to VAT-exclusive electricity charges | `2026-01-01` – `2027-12-31` | `in-force` | `https://zatca.gov.sa/en/RulesRegulations/VAT/Pages/About-Vat.aspx` |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds

#### Active 2027 Residential Tariff (`sa-sec-res-2027`, effective `2027-01-01`, review window through `2027-12-31`, S1–S3)
- **Residential Marginal Consumption Tariff** (halalas per kWh, 100 halalas = SAR 1, excl. 15% VAT; non-retroactive; Annex 1 Table 1 in S2):
  - **Tier 1** (`1 – 6,000 kWh / 30 days`, i.e. `200 kWh/day`): **21 halalas/kWh** (`SAR 0.21/kWh`)
  - **Tier 2** (`> 6,000 kWh / 30 days`): **33 halalas/kWh** (`SAR 0.33/kWh`)
- **Fixed Monthly Tariff (التعريفة الثابتة)** (replaces legacy meter reading/maintenance/bill-preparation fees, per meter before 15% VAT; Annex 1 Table 2 in S2; lower-bound inclusive at `20 / 100 / 200 / 300 A`; zero consumption still incurs the Fixed Monthly Tariff):

| Main Circuit Breaker Capacity (A) | 2027 Fixed Monthly Tariff (SAR, excl. VAT, S2 Annex 1 Table 2) | Legacy 2026 Meter Service Fee (SAR, excl. VAT, S4 Appendix 5 Table 3 p. 79) |
|---|---:|---:|
| `20 ≤ A < 100` (`lt100`) | **70** | 10 |
| `100 ≤ A < 200` (`a100`) | **80** | 15 |
| `200 ≤ A < 300` (`a200`) | **90** | 21 |
| `300 ≤ A < 400` (`a300`) | **100** | 22 |
| `A = 400` (`a400`) | **100** | 25 |
| `A > 400` (`gt400`) | **100** | 30 |

#### Historical 2026 Residential Tariff (`sa-sec-res-2026`, `2026-01-01` to `2026-12-31`, S4)
- **Tier 1** (`≤ 6,000 kWh / 30d`): **18 halalas/kWh** (`SAR 0.18/kWh`); **Tier 2** (`> 6,000 kWh / 30d`): **30 halalas/kWh** (`SAR 0.30/kWh`) per S4 Appendix 2 Table 1.
- **Legacy Meter Service Fee** (S4 Appendix 5 Table 3, p. 79): SAR `10 / 15 / 21 / 22 / 25 / 30` per month (`400A = SAR 25`; `> 400A = SAR 30`). Note: Gazette `4002698` item 40 deleted Annex 4 Table 3 of the amended draft; edition numbering differs from the pre-2027 published guide (Appendix 5 Table 3, p. 79).

#### Non-30-Day Cycle Rules & Short-Cycle (`< 30d`) Cause Branching (S2 item 19 & `§36-2-4`, S4 `§36-2-2 A–C` p. 46)
- Let `D` = elapsed billing days in a **single-year full billing cycle** (`25–35` days; standard cycle = `30` days).
- **Tier 1 Cap (`tier1CapKwh`)**:
  - When `D ≥ 30` (`30–35` days): `tier1CapKwh = 200 × D` kWh (per `§36-2-2 B`, amended by Gazette `4002698` item 19).
  - When `D < 30` (`25–29` days), the rule **branches explicitly by `shortCycleCause`**:
    1. **`provider` (Provider-caused short cycle, e.g., meter-reading schedule — SERA `§36-2-2 A`)**: Consumer retains **full `6,000 kWh`** Tier 1 protection (`tier1CapKwh = 6,000`), preventing premature entry into Tier 2.
    2. **`nonProvider` (Beyond provider control / customer-caused, e.g., move-in or move-out — SERA `§36-2-2 B/C`)**: Tier 1 prorates proportionally to **`200 × D` kWh** (e.g., `5,600 kWh` for 28 days).
- **Non-30-Day Fixed Tariff vs. Legacy Meter Fee Basis (explicitly separated)**:
  - **2027 Fixed Monthly Tariff (`sa-sec-res-2027`)**: Explicitly codified in **SERA `§36-2-4` (*Umm Al-Qura* `4002698`, S2)** — for any billing period `D ≠ 30` (both `provider` and `nonProvider` short cycles, and long cycles `> 30` days), the Fixed Monthly Tariff is prorated proportionally: `fixedCharge = round_half_up(monthlyFixed × D / 30)`.
  - **2026 Legacy Meter Service Fee (`sa-sec-res-2026`)**: Pre-2027 Appendix 5 Table 3 lists monthly meter fees (`SAR 10–30/mo`) without a separate statutory `§36-2-4` proration clause; this historical comparator models non-30-day 2026 meter fees via `D / 30` proportional estimation and does NOT conflate it with the 2027 `§36-2-4` statutory mandate.
- **Cross-Year Transition Bills (Out of Scope / 不適用, S3)**:
  - Per SEC Arabic FAQ (`CT2/FAQs`, S3), SEC splits consumption by **consumption date** (not invoice date): usage through `2026-12-31` uses 2026 rates and usage from `2027-01-01` uses 2027 rates, and a transition bill may list both legacy meter fees and the new fixed tariff.
  - Because this calculator restricts `billingDays` to `25–35` days, a 30–35 day cross-year bill (e.g., `2026-12-17` to `2027-01-15` = 15d + 15d) cannot have both segments within `25–35` days. **Cross-year split bills are explicitly out of scope**; users must NOT attempt to split cross-year bills by toggling years in this tool.
- **VAT (S3, S5)**: Posted tariffs are VAT-exclusive; `15%` ZATCA VAT applies to `(energyCharge + fixedOrMeterFee)`.

### 3.2 Formula, Calculation Order & Statutory Rounding

- All monetary computations execute in exact integer Saudi Halalas (`1 SAR = 100 halalas`, `BigInt`) with `HALF_UP` rounding.
- `tier1CapKwh = (D < 30 && shortCycleCause === 'provider') ? 6000 : 200 × D`
- `tier1Kwh = min(Q, tier1CapKwh)`; `tier2Kwh = max(0, Q − tier1CapKwh)`
- `energyHalalas = tier1Kwh × r1 + tier2Kwh × r2` (`r1=21, r2=33` in 2027; `r1=18, r2=30` in 2026)
- `fixedOrMeterHalalas = round_half_up(monthlyFixedOrMeterHalalas × D / 30)` (statutory `§36-2-4` for 2027 Fixed Monthly Tariff; proportional estimation for 2026 historical meter fee)
- `subtotalHalalas = energyHalalas + fixedOrMeterHalalas`
- `vatHalalas = round_half_up(subtotalHalalas × 15 / 100)`
- `totalBillHalalas = subtotalHalalas + vatHalalas`
- `+1,000 kWh` Summer AC impact = exact counterfactual difference `totalBill(Q + 1,000) − totalBill(Q)`.

### 3.3 Eligibility, Exceptions & Exclusions

- Covers Saudi Arabia **residential** sector meters (`≥ 20 A`) for **single-year full billing cycles (`25–35` days)** wholly within `2027` (`2027-01-01..2027-12-31`, active) or wholly within `2026` (`2026-01-01..2026-12-31`, historical).
- **Excludes**:
  - **Cross-year transition bills** spanning `2026-12-31` and `2027-01-01` (split-period consumption/fixed-fee transition bills).
  - Non-residential sectors: Commercial, Private Educational/Medical (reclassified to Commercial in 2027), Industrial, Governmental, Agricultural, and Charitable tariffs.
  - Citizen Account / Social Security direct support credits, breakers `< 20 A`, temporary supply, and legacy arrears/installments.
- **Window Boundary Enforcement (R274)**: `2027-12-31` is the product review window end (not a statutory expiry date). Any evaluation date outside `2026-01-01..2027-12-31` (including `< 2026-01-01` and `>= 2028-01-01`) returns `notApplicable` (`ok: false`, `actionsAllowed: false`) with zero silent carryover.

---

## 4. Independent Ground-Truth Spot Checks（獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text (S1–S5) covering **both** `SA.RESIDENTIAL.2027.v1` and `SA.RESIDENTIAL.2026.v1`:

1. **Case 1 (`SA.RESIDENTIAL.2027.v1` Default Family Spring: 4,200 kWh, 30d, 100–<200A = SAR 80)**: Tier 1 cap = `6,000 kWh`; Energy = `4,200 × 0.21 = SAR 882.00` (`88,200`h); Fixed = `SAR 80.00` (`8,000`h); Pre-VAT = `SAR 962.00`; 15% VAT = `962.00 × 0.15 = SAR 144.30` → **SAR 1,106.30** (`110,630` halalas). Next `+1,000 kWh` (all Tier 1) adds `1,000 × 0.21 × 1.15 = SAR 241.50` (`24,150`h).
2. **Case 2 (`SA.RESIDENTIAL.2027.v1` Threshold & Non-Retroactive Cliff: 6,000 & 6,001 kWh, 30d, 100A = SAR 80)**: At `6,000 kWh`: `(1,260.00 + 80.00) × 1.15 = 1,340.00 + 201.00` → **SAR 1,541.00** (`154,100`h); `+1,000 kWh` adds `330.00 × 1.15 = SAR 379.50`. At `6,001 kWh`: Energy = `1,260.33`, Pre-VAT = `1,340.33`, VAT = `round_half_up(201.0495) = 201.05` → **SAR 1,541.38** (`154,138`h).
3. **Case 3 (`SA.RESIDENTIAL.2027.v1` Summer AC: 6,500 kWh, 30d, 200–<300A = SAR 90)**: Energy = `6,000 × 0.21 + 500 × 0.33 = 1,260.00 + 165.00 = SAR 1,425.00`; Fixed = `SAR 90.00`; Pre-VAT = `SAR 1,515.00`; VAT = `SAR 227.25` → **SAR 1,742.25** (`174,225`h).
4. **Case 4 (`SA.RESIDENTIAL.2027.v1` Unified ≥300A Fixed Cap: 9,500 kWh, 30d, `a300` / `a400` / `gt400` = SAR 100)**: Energy = `6,000 × 0.21 + 3,500 × 0.33 = 1,260.00 + 1,155.00 = SAR 2,415.00`; Fixed = `SAR 100.00` (identical for `a300`, `a400`, `gt400`); Pre-VAT = `SAR 2,515.00`; VAT = `SAR 377.25` → **SAR 2,892.25** (`289,225`h).
5. **Case 5 (`SA.RESIDENTIAL.2027.v1` Short Cycle `nonProvider` — `§36-2-2 B/C` & `§36-2-4`: 28d, 5,800 kWh, 20–<100A = SAR 70)**: Beyond provider control / move-in·out → Tier 1 cap prorates to `200 × 28 = 5,600 kWh`; Energy = `5,600 × 0.21 + 200 × 0.33 = 1,176.00 + 66.00 = SAR 1,242.00` (`124,200`h); Prorated Fixed (`§36-2-4`) = `round_half_up(70.00 × 28 / 30) = SAR 65.33` (`6,533`h); Pre-VAT = `SAR 1,307.33`; VAT = `round_half_up(196.0995) = SAR 196.10` (`19,610`h) → **SAR 1,503.43** (`150,343`h).
6. **Case 6 (`SA.RESIDENTIAL.2027.v1` Short Cycle `provider` — `§36-2-2 A` & `§36-2-4`: 28d, 5,800 kWh, 20–<100A = SAR 70)**: Provider-caused short cycle → Tier 1 retains full `6,000 kWh` protection; Energy = `5,800 × 0.21 = SAR 1,218.00` (`121,800`h — exact **SAR 24.00 excl. VAT lower** than Case 5); Prorated Fixed (`§36-2-4`) = `round_half_up(70.00 × 28 / 30) = SAR 65.33` (`6,533`h); Pre-VAT = `SAR 1,283.33`; VAT = `round_half_up(192.4995) = SAR 192.50` (`19,250`h) → **SAR 1,475.83** (`147,583`h — exact **SAR 27.60 incl. VAT lower** than Case 5).
7. **Case 7 (`SA.RESIDENTIAL.2027.v1` Vacant Property: 0 kWh, 30d, 100A = SAR 80)**: Energy = `SAR 0.00`; Fixed = `SAR 80.00` (applies even at zero consumption per S2); VAT = `SAR 12.00` → **SAR 92.00** (`9,200`h).
8. **Case 8 (`SA.RESIDENTIAL.2026.v1` Historical Breaker `A = 400A` Boundary: 3,000 kWh, 30d, `a400` = SAR 25 per S4 Appendix 5 Table 3 p. 79)**: Tier 1 cap = `6,000 kWh`; Energy = `3,000 × 0.18 = SAR 540.00` (`54,000`h); Legacy Meter Fee (`400A` exact) = `SAR 25.00` (`2,500`h); Pre-VAT = `SAR 565.00`; 15% VAT = `565.00 × 0.15 = SAR 84.75` (`8,475`h) → **SAR 649.75** (`64,975`h).
9. **Case 9 (`SA.RESIDENTIAL.2026.v1` Historical Breaker `A > 400A` Boundary: 12,000 kWh, 30d, `gt400` = SAR 30 per S4 Appendix 5 Table 3 p. 79)**: Tier 1 = `6,000 × 0.18 = SAR 1,080.00`; Tier 2 = `6,000 × 0.30 = SAR 1,800.00`; Energy = `SAR 2,880.00` (`288,000`h); Legacy Meter Fee (`>400A`) = `SAR 30.00` (`3,000`h); Pre-VAT = `SAR 2,910.00`; 15% VAT = `2,910.00 × 0.15 = SAR 436.50` (`43,650`h) → **SAR 3,346.50** (`334,650`h).

---

## 5. Uncertainties & Open Questions

- **Pending Independent Two-Party R0 Review**: Pending independent second-party review by Codex T2 / Independent Verification Group 2 on this revised author draft (`SA.RESIDENTIAL.2026.v1` & `SA.RESIDENTIAL.2027.v1`, no self-signing).
- **2026 Legacy Meter Fee Non-30-Day Proration Note**: While 2027 Fixed Monthly Tariff `D / 30` proration is explicitly codified in `§36-2-4` (*Umm Al-Qura* `4002698`, S2), the pre-2027 legacy meter service fee (`sa-sec-res-2026`, S4 Appendix 5 Table 3) is modeled using `D / 30` proportional estimation for historical comparison of `25–35` day cycles rather than citing `§36-2-4`.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-31` | 2026 residential tariffs (`18/30` halalas, SAR 10–30 meter fee) | `verified-enacted-in-force` | S4, S5 | Recorded official 2026 rates and retained as `sa-sec-res-2026` historical ruleset. |
| `2026-12-31` | Legacy meter fee table cited as Appendix 2 Table 3 instead of Appendix 5 Table 3 | `implementation-bug` | S4 Appendix 5 Table 3 (p. 79) | Corrected source attribution in `LAW-SPEC.md`, `descriptor.json`, `README.md`, and `locales.js`. |
| `2026-12-31` | Pre-window date (`< 2026-01-01`) silently evaluated as 2026 | `implementation-bug` | S4 & §1 validity | Fixed `calc.js` to return `notApplicable` (`ok: false`, `actionsAllowed: false`) for dates before `2026-01-01`. |
| `2027-01-01` | 2027 residential tariff revision (`21/33` halalas/kWh; Fixed Monthly Tariff SAR `70/80/90/100` replacing legacy meter fees, prorated `D/30` per `§36-2-4`) | `verified-enacted-in-force` | S1 (`4002696`), S2 (`4002698`), S3 (`CT2/FAQs`), S5 | Added `sa-sec-res-2027` active ruleset (`2027-01-01`–`2027-12-31`, `reviewDue: 2028-01-01`), preserved `sa-sec-res-2026` historical toggle, added independent 2027 oracles, updated UI/copy/tests. |
| `2027-01-01` | MAINT-0101 #645 Return: cross-year split billing contradiction (`25–35d` vs toggling years), `<30d` short-cycle cause branching (`provider` vs `nonProvider`, 28d 5,800 kWh SAR 24 counterexample), broken S2/S3 URLs, `>= 2028-01-01` silent carryover, missing 2026 spot checks, and self-signed R0 status | `implementation-bug` | S1 (`4002696`), S2 (`4002698` items 18–20, 38–40), S3 (`CT2/FAQs`), S4 (`§36-2-2 A–C` p. 46 & App. 5 Table 3 p. 79), S5 | Scoped app strictly to single-year `25–35d` cycles & explicitly excluded cross-year transition bills; added `shortCycleCause` (`nonProvider` vs `provider`) branching + UI selector + 28d 5,800 kWh dual-cause oracles; replaced S2/S3 with verified primary URLs; enforced `notApplicable` for `>= 2028-01-01` per R274; added 2026 & 2027 spot checks (Cases 1–9); reset `R0 Status` to `DRAFT` pending Codex T2 independent second-party review. |
