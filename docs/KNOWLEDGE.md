# ie-vrt-import 專案知識庫

> 最後壓縮日期：2027-01-01
> 本檔為 `ie-vrt-import` 專案專屬知識（壓縮後維持 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓計劃從英國（Great Britain）、北愛爾蘭（Northern Ireland）或歐盟進口汽車至愛爾蘭的買家，在無廣告、零上傳的離線工具內一眼算清 VRT（CO2 20 級距）、NOx 排放稅與脱歐後 GB vs NI 關稅／23% VAT 巨額差異。

### 🏛️ 不可動憲法原則
- 屬 `(A)` 類硬法規地區限定（`data-region="IE"`），嚴守 `R130` `LAW_META` 跨年提醒但維持開放試算、`R132` 整數分零尾差守恆與 `Date.UTC()`、雙錨點免責三要素與零上傳隱私底線。
- `v001 · Beta` 採單語 `en` 並依 `R127` 隱藏 `#language`；轉正式版前必補齊全 18 語系 UI。

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- 2026-12-27｜**GB 關稅預設採 10% WTO 稅率**｜脫歐後僅符合 EU-UK TCA 原產地規則並備妥證明者方享 0% 關稅，多數中古日規／非英國產或無證明車仍須繳 10% 關稅，故將「TCA 原產地證明 0%」收進可選減免區預設關閉，避免低估稅負。
- 2026-12-27｜**NI Windsor Framework 資格提醒**｜北愛爾蘭庫存僅限 2021-01-01 前在 NI 領牌使用或依歐盟單一市場規則清關者免 10% 關稅與 23% VAT（V5C 須佐證），計算區透過顯著提示條標明條件，並同步列出相較 GB 的節省額。
- 2026-12-27｜**OMSP 由愛爾蘭 Revenue 核定**｜CO2 VRT 係依 Revenue 核定之愛爾蘭本地市場售價（OMSP）而非英國購入價計算，介面特意分開「Irish OMSP (€)」與「Purchase Price (£/€)」兩欄並於說明彈窗強調。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- 2027-01-01｜A 軌同位取代改以 `calc.js` 輕量相容 Adapter 委派 `calc-kit.js` + `calc-descriptor.js`（BigInt DAG 核心）｜零改動公開呼叫合約與 `verify.mjs` 介面，同時以單倉自包含 16 檔（R236）承接 1,500 組三方對拍零差異、11 筆獨立 Oracle、11 項 R230 探針與 `calc-kit` 嚴格解析；`LAW_META.reviewDue` 維持 `2027-01-01`（不因換代順延覆核日，且 `ruleSets` 鎖定 `[2025-01-01, 2027-01-01)` 阻擋跨年靜默套舊表）。
- 2027-01-01｜`IE-VRT-IMPORT-P1-001` 防護擴展至全部 6 個數值欄位與到港日｜`app.js` 統一呼叫 `calc.evaluateImportForm(state)`，任一欄位填負數、亂碼或超界即撤回結果與衍生按鈕、`fxRateInput` 異常時自動展開 `#reliefsDetails`，無效值不覆寫 `localStorage`；空白到港日仍保留試算不阻擋。
- 2026-12-27｜手機即時戰報條採頂端靜態流而非底部 `position: sticky`｜評審團 2.1 第 1 輪要求手機首屏可見即時結果；底部 `sticky` 會在展開 `<details>` 時遮擋 `#fxRateInput` 被 `stability-smoke` 攔截，改置 `#panelInputs` 最頂端既首屏可見又徹底零遮擋（0 `SCROLL_UNDER_DOCK`）。
- 2026-12-27｜NI/EU 新車 VAT 基數與選項連動禁用｜NI/EU 新車（≤ 6 個月或 ≤ 6,000 km）23% VAT 僅計車價不含運費，明細文案改區分 `Customs Value`（GB）與 `Vehicle + Shipping`（NI/EU），並自動 `disabled` 非 GB 時的 TCA 選項與非 BEV 時的電動車減免選項。

### 踩坑與解法（防重踩）
- 2027-01-01｜`descriptor.json` 的 `logic.if` 直接回傳 `$p.*` JSON 字串會導致 R230 嚴格數值比對型別不合｜`bevCapIfPositive` 的 `$p.bevMaxReliefCents`（字串 `"500000"`）與 `math.mulDivRound`（BigInt）混用時須改 `{ "int": "500000" }` 統一回傳 BigInt。
- 2027-01-01｜`noxMissing === true` 時舊版將 `nox.tier1/2/3` 歸零並將 `uncappedCents` 設為封頂值｜三方對拍立即抓出該輔助欄位差異，補齊 `noxTier1/2/3` 與 `noxTieredUncapped` 之 `logic.if($n.noxMissingActive, ...)` 後達 1,500/1,500 完全零差異。
- 2027-01-01｜`css-print-hidden-guard`（R202）與 `.fx-row .field-error` 折行｜`[hidden] { display: none !important; }` 須置於全域且於 `@media print` 保留，不可僅限 `@media screen`；`.fx-row` 須加 `flex-wrap: wrap` 並設 `.field-error { flex: 1 0 100%; }` 避免擠壓標籤。
- 2026-12-27｜`--top-gap` 手機雙重相加警告｜`style.css` 須於 `@media (max-width: 600px)` 將 `--top-gap` 收斂至 `10px`，方能同時通過 `verify.mjs` 安全區正則與 `stability-lint --strict` 的 `css-top-gap-double-safe-area` 檢查。
- 2026-12-27｜事件委派按鈕與 `verify.mjs` 孤兒控件檢查｜分段按鈕若有 `id="originGb"` 等屬性，須在 `app.js` 的對應表顯式引用，否則 `verify.mjs` 會報孤兒控件錯誤。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無未壓縮項目）
