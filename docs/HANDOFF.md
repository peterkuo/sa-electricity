# sa-electricity 接手紀錄

## 施工前查核與適用條件

- **查核日期與版本**：`2027-01-01`｜`v004 · Beta`（MAINT-0101 Inbox #645 退回補證修繕完成，`(A)` 類 `data-region="SA"`，`SA-National` 沙烏地阿拉伯全國住宅電費，雙語 `["ar", "en"]` 預設阿拉伯語 RTL ＋ 英語 LTR）。
- **核心任務與設備適用矩陣**：已確認並連結於 [../tools/test-profile.json](../tools/test-profile.json)（`status: "confirmed"`）。
- **R274 法規規格（[LAW-SPEC.md](LAW-SPEC.md)）**：
  - **R0 狀態**：`DRAFT`（編製者 Antigravity 已於 `2027-01-01` 完成 `SA.RESIDENTIAL.2026.v1` 與 `SA.RESIDENTIAL.2027.v1` 規格編製與邊界手算重核；**待 Codex T2 / 獨立驗收二組進行第二方獨立覆核，未自簽 `R0-VERIFIED`**）。
  - **適用範圍與跨年排除**：限單一獨立住宅單表（`≥ 20A`）之**完整單一年度帳期（`25–35` 日完全落於 `2027-01-01..2027-12-31` 或完全落於 `2026-01-01..2026-12-31`）**。橫跨 `2026-12-31`／`2027-01-01` 之跨年過渡帳單明列**不適用（Out of Scope）**，已全面撤除「切換年度即可分段驗算跨年帳單」之誤導敘述（依 SEC 阿文 FAQ `CT2/FAQs`，SEC 依用電日切分且過渡單可能同列舊表費與新固定費）。
  - **窗外日期嚴格拒算（R274）**：`2027-12-31` 為產品查核窗截止日（非法規失效日）；凡評估日落於 `2026-01-01..2027-12-31` 之外（含 `< 2026-01-01` 及 `>= 2028-01-01`）一律回傳 `notApplicable`（`ok: false`, `actionsAllowed: false`），絕不靜默沿用。
  - **一次官方法源（S1–S5，已替換失效／僅標題連結）**：
    - S1：*Umm Al-Qura* 公報決議 `4002696` 第 2 項（SERA 決議 `5/71/2026`，`2026-12-25` 刊登、`2027-01-01` 生效）
    - S2：*Umm Al-Qura* 修正全文 `4002698` 第 18–20、38–40 項（附錄 1 表 1/2：`21/33` 哈拉拉、固定月費 SAR `70/80/90/100`；第 19 項修訂 `§36-2-2 B`；`§36-2-4` 非 30 日新固定費按 `D/30` 分攤；第 40 項刪除修訂底本附錄 4 表 3）
    - S3：SEC 阿文 FAQ（`CT2/FAQs`：跨年依用電日切分、過渡單、非 30 日、未稅標價）
    - S4：舊版 SERA 電業服務指南 `§36-2-2 A–C`（p. 46）、附錄 2 表 1（2026 `18/30` 哈拉拉）與附錄 5 表 3（p. 79：2026 舊表費 SAR `10/15/21/22/25/30`，`400A = 25`、`>400A = 30`）
    - S5：ZATCA 標準 15% VAT
  - **短帳期（`< 30` 日）雙原因分流（`shortCycleCause`）**：
    - 依 SERA `§36-2-2 A–C`，新增顯性輸入 `shortCycleCause`（`< 30` 日時顯示選擇器）：
      - `provider`（供電方原因）：保留完整 `6,000 kWh` 第一段上限（`28d 5,800 kWh` `<100A` → 電量費 `SAR 1,218.00`、固定費 `SAR 65.33`、VAT `SAR 192.50`、總計 `SAR 1,475.83`）。
      - `nonProvider`（非供電方／客戶原因，如遷入遷出）：第一段按 `200 × D` 縮放為 `5,600 kWh`（`28d 5,800 kWh` `<100A` → 電量費 `SAR 1,242.00`、固定費 `SAR 65.33`、VAT `SAR 196.10`、總計 `SAR 1,503.43`；電量費未稅差 `SAR 24.00`、含稅差 `SAR 27.60`）。
    - 兩種原因下 2027 新固定月費皆依 `§36-2-4` 按 `D / 30` 分攤；2026 舊電表費則明確標示為歷史比例估算，不與 2027 `§36-2-4` 混同。
  - **雙年度手算算例（`LAW-SPEC.md` §4）**：涵蓋 `SA.RESIDENTIAL.2027.v1`（Case 1–7，含 28d 雙原因對照）與 `SA.RESIDENTIAL.2026.v1`（Case 8–9，含 `400A = SAR 25` 與 `>400A = SAR 30` 邊界）。
- **R254 / `calculator-kit` 單一真相來源**：
  - 描述檔：`tools/calculator-kit/descriptor.json`（`revision: "2.0.0"`，雙規則集 `sa-sec-res-2026` + `sa-sec-res-2027`，已納入 `shortCycleCause` 與 `providerCapProtected`）。
  - 獨立算例與探針：`tools/oracles/index.json`（**26 組獨立 Oracles**：17 組 2026 ＋ 9 組 2027 含 `SA-SEC-2027-09-SHORT-28D-5800KWH-PROVIDER-CAP` ＋ **9 組 R230 批次回歸探針**）。

## 本機版本與自動化硬防線驗收（`v004`）

- **本輪本機版號**：`v004`（對應 `origin/main` 之 `v003` + 1，已由 `upgrade-fleet.mjs --apps sa-electricity --rebuild-offline` 同步重建 `calc-descriptor.js`、`calculator-kit.lock.json` 與 `offline.html`）。
- **自動化驗收紀錄**：
  - `node C:\projects\webApp\webapp-kit\tools\check-law-spec.mjs C:\projects\webApp\sa-electricity`：**PASS**（`ok: true`, `r0Status: "DRAFT"`, `sourceUrlCount: 5`, `spotCheckCount: 9`, `validLogRows: 5`, `0 error`, `1 expected warning: DRAFT`）。
  - `node C:\projects\webApp\webapp-kit\tools\verify-calc-app.mjs sa-electricity`：如預期止於 line 40（因未自簽 R0、`LAW-SPEC.md` 維持 `DRAFT`）；已另跑同源引擎校驗確認 **compiled byte parity = true、26/26 Oracles PASS、9/9 R230 probes PASS**。
  - `node --test tools/verify.mjs`：**21/21 PASS**（含 `< 2026-01-01` 與 `>= 2028-01-01` 雙向 `notApplicable`、28d 5,800 kWh 雙原因 SAR 24.00 / SAR 27.60 差額驗證）。
  - `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs C:\projects\webApp\sa-electricity --strict`：**PASS**（`0 error(s), 0 warn(s), 1 info`）。
  - `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs C:\projects\webApp\sa-electricity`：**PASS**（`8/8 gates`）。

## 發布與獨立驗收狀態（MAINT-0101 #645 退回補證限定）

- **本機提交限定**：本輪僅完成本機 `git commit`，**未執行** `git push`、未發布 Pages、未觸發 GitHub Actions、未投遞 `directory-queue`、未執行 `gh`。
- **待 Codex 獨立覆核（未自簽）**：本案 `LAW-SPEC.md` 維持 `R0 Status: DRAFT`，交由 Codex ThinkTank-2 / 獨立驗收二組獨立覆核一次法源、雙年度邊界重算、跨年排除、短帳期雙原因分流與窗外拒算行為後，再行簽署 `R0-VERIFIED` 與後續放行決策。
