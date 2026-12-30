# LAW-SPEC — `sa-electricity` (`Saudi Arabia` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。產品研發及法規驗收前須從共用庫以 `check-law-spec.mjs` 的 `--require-r0-verified` 模式檢查本案。舊案補證的一般格式檢查只供唯讀對帳。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `sa-electricity`
- **Primary Model / Region**: `M02` · `SA` (`timeZone`: `Asia/Riyadh`)
- **Active Law Window**: `2026-01-01` to `2026-12-31` (`reviewDue`: `2027-01-01`)
- **R0 Status**: `DRAFT`（獨立雙核通過後改為 `R0-VERIFIED` · Checked At: `2026-12-31`）
- **Rule pin**: SA.RESIDENTIAL.2026.v1 / entitlement (§3.1), payment (§3.2), exclusions (§3.3). Require matching LAW_META, service, dates and primary evidence before use. Offline parameter snapshot SHA-256 (UTF-8, no newline) `0a071e61e6e64f93a7411547cdb40d70644146d1d79ac5ec80c03a3507699934` over `SA.RESIDENTIAL.2026.v1|SAR|6000/30|18,30halala|providerShort:6000|A:20,100,200,300,400,>400|M:10,15,21,22,25,30|VAT:15%`.
- **Review**: One independent Saudi residential unit with one active meter and ordinary monthly consumption. Confirm billing dates, meter and reason for irregular reading. Stop at 31 December pending the new tariff.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | SERA Electricity Service Guide §36-1, §36-2, Appendix 2 Table 1 and Appendix 5 Table 3 | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.sera.gov.sa/-/media/4a51a8ff4b5a45609033cfb7fea9d644.ashx` |
| S2 | Saudi Electricity, current consumption tariff | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.se.com.sa/en/Ourservices/ColumnC/Bills-and-Consumption/ConsumptionTariffs/CT1` |
| S3 | Saudi Electricity, How to Read Your Bill, residential energy and VAT example | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.se.com.sa/-/media/sec/Our-Services/Invoice-Pdfs/invoice-pdf-en.ashx` |
| S4 | ZATCA, standard VAT and Royal Order A/638 | `2026-01-01` – `2026-12-31` | `in-force` | `https://zatca.gov.sa/en/RulesRegulations/VAT/Pages/About-Vat.aspx` |
| S5 | Saudi Electricity, notice of change from 1 January 2027, used only for cutoff | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.se.com.sa/ar-SA/News/CorporateNews/CorporateNews55/` |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds

S1–S2. Residential **marginal** rates in halala per kWh, 100 halala = SAR 1. For a normal 30-day bill first 6,000 kWh inclusive at 18, excess at 30. No retroactive repricing. Monthly service for reading, maintenance and bill preparation is per meter, in SAR before VAT.

| Breaker A | Monthly SAR |
|---|---:|
| 20 ≤ A < 100 | 10 |
| 100 ≤ A < 200 | 15 |
| 200 ≤ A < 300 | 21 |
| 300 ≤ A < 400 | 22 |
| A = 400 | 25 |
| A > 400 | 30 |

S1 §36-2-2. D = elapsed billing days. Normal threshold T = 6,000. If D > 30, T = 6,000 × D/30. If D < 30 and the reason is beyond provider control, use the same formula. If D < 30 for provider-caused reasons, preserve T = 6,000. S3–S4 VAT 15% on both energy and meter service.

### 3.2 Formula, Calculation Order & Statutory Rounding

- **Official rules**. Compute energy in SAR as 0.18 × min(Q,T) + 0.30 × max(0,Q−T). Add applicable meter charge M. VAT = 0.15 × (energy + M). Add VAT to the net balance before unrelated credits, debts or payments. A consumption change requires rerunning the slab calculation.
- **Product assumptions**. Round estimated line amounts half up to 0.01 SAR. No mandatory invoice precision convention inferred. S1 §36-2-2 expressly scales energy tiers. The source table states monthly fees, without establishing the short/long-cycle fee formula. Examples for unusual periods therefore isolate energy instead of assuming an official D/30 service amount.

### 3.3 Eligibility, Exceptions & Exclusions

Use actual meter dates. S1 §36-2-1 calls for normal monthly billing not exceeding 30 days. §36-2-2 addresses deviations. No general entitlement to arbitrary cycle lengths or to an extra 6,000 kWh per dwelling on a shared meter is assumed. Exclude breakers under 20 A, non-residential use, temporary supply, split tariffs, legacy balances and payment instalment programmes. Do not extrapolate unchanged tariffs across 1 January 2027.

---

## 4. Independent Ground-Truth Spot Checks（3–5 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text BEFORE coding:

1. **Case 1 (S3 bill reconstruction)**. 30 days, 2,920 kWh and SAR 21 service (200–<300 A). Energy 2920 × 0.18 = 525.60, net 546.60, VAT 81.99 → **SAR 628.59**.
2. **Case 2 (threshold and marginal increment)**. 30 days, 100 A, 6,000 kWh → (1080 + 15) × 1.15 = **SAR 1,259.25**. Another 1,000 kWh adds 300 × 1.15 = **SAR 345.00**.
3. **Case 3 (exact 400 A)**. 30 days, 6,001 kWh → 1080 + 0.30 + 25 = 1105.30. VAT 165.795 → 165.80. Estimated total **SAR 1,271.10**.
4. **Case 4 (25 days, 5,500 kWh)**. Outside provider control: T = 5000, energy = 900 + 150 = **SAR 1,050**. Provider-caused short cycle: T = 6000, energy = 5500 × 0.18 = **SAR 990** before service and VAT.
5. **Case 5 (35 days, 7,100 kWh)**. T = 7000, energy = 1260 + 30 = **SAR 1,290**. At 300 A monthly service reference is SAR 22. Do not infer a mandatory prorated service charge.

---

## 5. Uncertainties & Open Questions

- Need a 2026 primary rule or actual independent supplier bill for service fee treatment when D differs from 30. Do not substitute a later fixed tariff for this meter service.

- **MISMATCH — source attribution and pre-window fallback**. S1 §36-1 directs service charges to Appendix 5 Table 3, not Appendix 2 Table 3 as stated in the product explanation. Appendix 2 Table 1 covers energy. The six amounts themselves agree. With evaluationDate 2025-12-31, computeSecBill returns ok and actionsAllowed, silently evaluating the snapshot on 2026-01-01. This does not verify any 2025 price. Both 2026 endpoints evaluate normally. 2027-01-01 uses 2026-12-31 with staleRuleFallback and reviewDue set, and an app.js warning. Do not use that result for an actual 2027 bill.
- After initial DRAFT validation, calc.js and tools/calculator-kit/descriptor.json produced 62859, 125925 and 127110 halala for cases 1–3, including 34500 incremental halala in case 2. At zero kWh above 400 A, charge SAR 30 + 4.50 VAT. Cases 4–5 returned thresholds 5000 and 7000 and energy 105000 and 129000 halala in ordinary prorated mode. Provider-caused 25-day billing is explained separately, with no switch. The SAR 990 branch must not be inferred from the default result.
- Service D/30 is labelled a standard approximation. Actual 25/35-day meter outputs of 833 and 2567 halala cannot be certified from the monthly table alone. The 25–35 range and 360-day projection are product limits.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-31` | 2026 residential tariffs | `verified-enacted-in-force` | S1–S5 | Recorded official rates for independent review. |
| `2026-12-31` | Service tariff table cited as Appendix 2 Table 3 | `implementation-bug` | S1 §36-1 and Appendix 5 Table 3 | Correct attribution recorded. No price change. |
| `2026-12-31` | Pre-window date accepted as 2026 | `implementation-bug` | S1–S2 and §1 validity | Record unsupported date handling independently of rate history. |
| `2026-12-31` | Short or long cycle meter fee | `insufficient-evidence` | S1 §36-2-2, S3 | Only energy proration and standard bill VAT verified. |
| `2026-12-31` | New tariff from 1 January 2027 | `enacted-future-scheduled` | S5 | Require fresh verification before use. |
