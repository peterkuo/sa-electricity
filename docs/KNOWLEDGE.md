# sa-electricity 專案知識庫

## 🎯 願景、憲法與真人原話（神聖不可動）

- **定位**：沙烏地阿拉伯 SEC 住宅電費離線精算工具（M02 Energy Bill 第 28 款壓軸），預設阿拉伯語 RTL ＋ 英語 LTR 雙語切換，100% 本地 `BigInt` 整數哈拉拉運算（零浮點誤差、預設拒絕分享隱私）。
- **最高原則**：「真人比評審團更貴。減少真人的介入」；出廠前必先通過硬防線（`upgrade-fleet`、`verify.mjs`、`test-profile --require-confirmed`、`stability-lint --strict`、`stability-smoke 8/8`）與四端截圖目視檢查。

## 💡 給人看的技術真相與決策依據

- **30 天按日比例（Pro-Rata）公式**：SEC 住宅第一段上限 6,000 kWh/30 天等同精確整數 `200 kWh/天`（`tier1Cap = 200 × D`）；斷路器電表費（10/15/21/22/25/30 SAR/月）亦按 `round_half_up(fee × D / 30)` 按日計算，最後對 `(電費 + 電表費)` 計徵 15% ZATCA VAT。
- **+1,000 kWh 夏季冷氣分段衝擊**：採精確分段差額計算（若目前在 5,500 kWh、門檻 6,000 kWh，則 500 kWh 走 18 哈拉拉、500 kWh 走 30 哈拉拉，再乘 1.15），避免單純乘以邊際費率造成的誤估。
- **2027 跨年提醒**：`LAW_META.reviewDue` 設為 `2027-01-01`（`Asia/Riyadh`），跨入 2027 年時自動顯示檢核黃條提醒核對 SEC/SERA 新電價，不硬鎖工具。

## ⭐ 核心決策與踩坑解法

- **RTL / Bidi 數值隔離**：`<html lang="ar" dir="rtl" data-region="SA">`、輸入框加 `.ck-ltr-field` + `dir="ltr"`、步進器固定 `dir="ltr"`、阿拉伯文句子內嵌 `SAR` 金額與正負號使用 `isolateLtr` / `formatMoneyBidi`（`\u2066...\u2069`），防止 `+` 號在 RTL 跳至尾端。
- **R266 失效輸出全撤回**：`DERIVED_OUTPUT_IDS` 明確納入 `traceRuleVal` 與所有次指標、提示文字，任一輸入異常時立即撤回為 `—`。

## 📥 近期收件區

- 2026-12-30：建立 `sa-electricity` v001 Beta 初版骨架、描述檔、16 組獨立 Oracles 與 8 組 R230 探針。
