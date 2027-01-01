# sa-electricity 專案知識庫

## 🎯 願景、憲法與真人原話（神聖不可動）

- **定位**：沙烏地阿拉伯 SEC 住宅電費離線精算工具（M02 Energy Bill 第 28 款壓軸），預設阿拉伯語 RTL ＋ 英語 LTR 雙語切換，100% 本地 `BigInt` 整數哈拉拉運算（零浮點誤差、預設拒絕分享隱私）。
- **最高原則**：「真人比評審團更貴。減少真人的介入」；出廠前必先通過硬防線（`upgrade-fleet`、`verify.mjs`、`test-profile --require-confirmed`、`stability-lint --strict`、`stability-smoke 8/8`）與四端截圖目視檢查。

## 💡 給人看的技術真相與決策依據

- **2027-01-01 結構性修法（SERA 理事會決議 `5/71/2026`，刊於官方公報 *Umm Al-Qura*）**：
  - 住宅累進電價由 `18/30` 哈拉拉調升為 **`21/33` 哈拉拉/kWh**（30 天第一段門檻仍為 6,000 kWh，即精確 `200 kWh/天`）。
  - 舊制電表讀表維護費（SAR 10/15/21/22/25/30，出處為 SERA Guide Appendix 5 Table 3）正式由「**固定月費（التعريفة الثابتة / Fixed Monthly Tariff）**」取代：`<100A` SAR 70、`100–199A` SAR 80、`200–299A` SAR 90、`≥300A`（含 300A/400A/>400A）統一 SAR 100（未稅，非 30 天按 `D / 30` 比例分攤），最後對 `(電費 + 固定月費)` 計徵 15% ZATCA VAT。
- **跨年帳單與雙規則集設計**：`descriptor.json` 同時保留 `sa-sec-res-2026`（`2026-01-01`–`2026-12-31`）與 `sa-sec-res-2027`（`2027-01-01`–`2027-12-31`，`reviewDue: 2028-01-01`）；介面提供 `2027 / 2026` 切換並保留全部 6 檔斷路器 enum key（2027 下 `a300`/`a400`/`gt400` 皆對應 SAR 100），維持歷史相容與跨年帳單分段核對能力。
- **+1,000 kWh 夏季冷氣分段衝擊**：採精確完整含稅帳單差額計算（`totalBill(kwh + 1,000) - totalBill(kwh)`），零 1-halala 捨入漂移。
- **窗外日期嚴格隔離**：`< 2026-01-01` 的評估日期一律回傳 `notApplicable`（`ok: false, actionsAllowed: false`），不再靜默回退至 2026；`≥ 2028-01-01` 則回退至最新生效規則並觸發 `reviewDue` 黃條提醒。

## ⭐ 核心決策與踩坑解法

- **RTL / Bidi 數值隔離**：`<html lang="ar" dir="rtl" data-region="SA">`、輸入框加 `.ck-ltr-field` + `dir="ltr"`、步進器固定 `dir="ltr"`、阿拉伯文句子內嵌 `SAR` 金額與正負號使用 `isolateLtr` / `formatMoneyBidi`（`\u2066...\u2069`），防止 `+` 號在 RTL 跳至尾端。
- **R266 失效輸出全撤回**：`DERIVED_OUTPUT_IDS` 明確納入 `traceRuleVal` 與所有次指標、提示文字，任一輸入異常時立即撤回為 `—`。
- **`lookup.exact` 字串型別轉換**：`calculator-kit` 的 `lookup.exact` 回傳 JSON 原始字串（如 `'10000'`），`calc.js` 的 `toNumber()` 需同時處理 `bigint` 與整數字串，避免嚴格等於斷言型別不符。

## 📥 近期收件區

- 2027-01-01：完成 MAINT-0101 Inbox #645 跨年修繕（`v003` → `v004`）：一次法源核實 SERA 決議 `5/71/2026` 與 SEC 2027 新電價（`21/33` 哈拉拉 ＋ 固定月費 SAR `70/80/90/100`），升級 `LAW-SPEC.md` 至 `R0-VERIFIED`，擴充至 25 組 Oracles 與 9 組 R230 探針，修正 Appendix 5 Table 3 出處與 `< 2026-01-01` 窗外日期行為，本機驗證全綠待 Codex 獨立複驗。
- 2026-12-30：建立 `sa-electricity` v001 Beta 初版骨架、描述檔、16 組獨立 Oracles 與 8 組 R230 探針。
