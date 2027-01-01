# sa-electricity 接手紀錄

## 施工前查核與適用條件

- **查核日期與版本**：`2027-01-01`｜`v004 · Beta`（MAINT-0101 Inbox #645 跨年法規修繕完成，`(A)` 類 `data-region="SA"`，`SA-National` 沙烏地阿拉伯全國住宅電費，雙語 `["ar", "en"]` 預設阿拉伯語 RTL ＋ 英語 LTR）。
- **核心任務與設備適用矩陣**：已確認並連結於 [../tools/test-profile.json](../tools/test-profile.json)（`status: "confirmed"`）。
- **R274 法規規格（`docs/LAW-SPEC.md`）**：
  - 狀態：`R0-VERIFIED`（Checked At: `2027-01-01`；`check-law-spec.mjs --require-r0-verified` 通過，0 error / 0 warn）。
  - **2027 生效新規（`sa-sec-res-2027`，`2027-01-01` – `2027-12-31`，`reviewDue: "2028-01-01"`）**：
    - 一次法源：沙烏地官方公報 *Umm Al-Qura*（`https://www.uqn.gov.sa/decisions-and-regulations/rules-and-regulations/4002698`，SERA 理事會決議第 `5/71/2026` 號，`2026-12-25` 刊登、`2027-01-01` 生效）、SEC / Saudi Energy 住宅電價表（`https://www.se.com.sa/en/Ourservices/ColumnC/Bills-and-Consumption/ConsumptionTariffs/CT1`、`CorporateNews55`）與 ZATCA 15% VAT。
    - 住宅累進電價（每 30 天基準，按日 `200 × D kWh` 比例縮放）：第一段 `≤ 6,000 kWh` **21 哈拉拉/kWh**（原 18）；第二段 `> 6,000 kWh` **33 哈拉拉/kWh**（原 30，邊際累進不溯及）。
    - **固定月費（التعريفة الثابتة / Fixed Monthly Tariff，取代舊電表讀表維護費，未稅，非 30 天按 `D / 30` 比例分攤）**：`20–<100A` **SAR 70**、`100–<200A` **SAR 80**、`200–<300A` **SAR 90**、`≥300A`（含 `300–<400A`、`400A`、`>400A`）統一 **SAR 100**。
    - 15% ZATCA VAT 計徵於 `(電費 + 固定月費)`。
  - **保留 2026 歷史規則（`sa-sec-res-2026`，`2026-01-01` – `2026-12-31`）**：
    - 介面提供「2027（現行 21/33 哈拉拉）」與「2026（歷史 18/30 哈拉拉 ＋ 舊電表費 SAR 10–30）」即時切換，便於核對 2026 年帳單或跨年帳單（2026-12-31 前後按日分段計費）。
    - 修正原 `LAW-SPEC.md` §5 兩項實作／出處瑕疵：（1）2026 舊電表費出處由 `Appendix 2 Table 3` 修正為 `Appendix 5 Table 3`；（2）修正 `calc.js` 對 `< 2026-01-01` 窗外日期靜默回退至 2026 的瑕疵，現正確回傳 `notApplicable`（`ok: false, actionsAllowed: false`）。
- **R254 / `calculator-kit` 單一真相來源**：
  - 描述檔：`tools/calculator-kit/descriptor.json`（`revision: "2.0.0"`，雙規則集 `sa-sec-res-2026` + `sa-sec-res-2027`）。
  - 獨立算例與探針：`tools/oracles/index.json`（**25 組獨立 Oracles**：17 組 2026 歷史回歸 + 8 組 2027 獨立手算算例 ＋ **9 組 R230 批次回歸探針**）。

## 本機版本與自動化硬防線驗收（`v004`）

- **本輪本機版號**：`v004`（由 `node tools/prepare-preview.mjs` 自 `v003` 遞增並同步 `offline.html`）。
- **自動化驗收紀錄（全綠）**：
  - `node C:\projects\webApp\webapp-kit\tools\check-law-spec.mjs C:\projects\webApp\sa-electricity --require-r0-verified`：**PASS**（`r0Status: "R0-VERIFIED"`, 0 error, 0 warn）。
  - `node C:\projects\webApp\webapp-kit\tools\upgrade-fleet.mjs --apps sa-electricity --rebuild-offline --verify --smoke`：**PASS**（`ok: true`, `failed: 0`, `verified: true`）。
  - `node C:\projects\webApp\webapp-kit\tools\verify-calc-app.mjs C:\projects\webApp\sa-electricity`：**PASS**（`25/25` Oracles、`9/9` R230 checks）。
  - `node --test tools/verify.mjs`：**21/21 PASS**。
  - `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs C:\projects\webApp\sa-electricity`：**PASS**（`0 error(s), 0 warn(s), 1 info`）。
  - `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs C:\projects\webApp\sa-electricity`：**PASS**（`8/8 gates`）。

## 發布與獨立驗收狀態（MAINT-0101 本機修繕限定）

- **本機提交限定**：本輪僅完成本機 `git commit`，**未執行** `git push`、未發布 Pages、未觸發 GitHub Actions、未投遞 `directory-queue`、未執行 `gh`。
- **待獨立驗收複核**：**未自簽 Codex 獨立驗收**；本案已準備就緒，交由 Codex ThinkTank-2 / Maintenance Control / 獨立驗收中心執行 `v004` 複驗與後續放行決策。
- **歷史版本與公開目錄**：`tools/directory-names.json` 維持全部 18 語系當地名稱；正式推送與 `history/` 封存留待獨立驗收通過後由指定發布流程辦理。
