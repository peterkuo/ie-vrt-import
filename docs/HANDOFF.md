# ie-vrt-import 接手紀錄

## 專案定位與發布狀態

- **產品名稱**：IE Car Import VRT & NOx（愛爾蘭進口車 VRT 與 NOx 稅）
- **地區與分類**：**(A) 類硬法規／硬格式地區限定 App**，`data-region="IE"`（Ireland），依據 Irish Revenue Commissioners 2025–2026 年度規定。
- **目前版號**：`v003 · Beta`（`version.js` 為 `v003`，已完成 A 軌 `calculator-kit` 同位取代）
- **發布狀態**：已完成 `calculator-kit` v1.1 單倉自包含換代與全套驗收（`origin/main` 已有遠端倉，依 R162 自動提交推送並投遞 `directory-queue`）。
- **轉正式版待辦**：摘除 `Beta` 前須將 `locales.js` 與 UI 補齊其餘 17 語系（目前 `tools/directory-names.json` 18 語公開名稱已補齊）。

## A 軌 `calculator-kit` 同位取代紀錄（2027-01-01 · v003）

- **R0 法規閘門**：`docs/LAW-SPEC.md` 已過 `check-law-spec.mjs ie-vrt-import --require-r0-verified`（`R0-VERIFIED`，S1/S2 官方來源與 5 筆獨立手算）。`LAW_META.reviewDue` 維持 `2027-01-01`（不因換代順延覆核日）。
- **單倉自包含編譯**：`tools/calculator-kit/descriptor.json` + `tools/oracles/index.json`（11 筆獨立 Oracle）編譯產出 16 個檔案（含 `calc-kit.js`、`calc-descriptor.js`、`calculator-kit.lock.json`、`batch-profile.json`、`batch-probes.mjs`）；舊引擎留存於 `tools/oracles/legacy-calc-baseline.cjs`；`calc.js` 改為委派確定性 BigInt 引擎的輕量相容 Adapter。
- **Parity Matrix（12 項零閹割）**：CO₂ 20 級距與最低門檻、NOx 3 級累進與 €600/€4,850 上限及 V5C 缺漏封頂、BEV €5,000 減免與 €40k–€50k 遞減、GB（10% 關稅/TCA 0% + 23% VAT）vs NI/EU（中古免關稅免 VAT / 新車僅車價 23% VAT）、GBP/EUR 切換與 3 位小數海關匯率、全 6 個數值欄位＋日期嚴格驗證撤回（強化 `IE-VRT-IMPORT-P1-001`）、`Date.UTC()` 7/30 天期限（留白不阻擋試算）、4 個範例＋Undo Toast、雙端一屏與 A4 列印、`ie-vrt-import.state.v1` 與 `#hash` 相容、`R130` 黃條提醒、全域＋列印 `[hidden]` 保護（`R202`）。
- **三方對拍與突變／回退演練**：
  - 舊引擎 × 新引擎 × 11 組獨立 Oracle 共 **1,500 組**：`matched=1500/1500`、`dualEngineMatchedCount=1500/1500`、`oracleVerifiedCount=11/11`、`invariantCheckedCount=9000/9000`（零退步、零未決差異）。
  - 6 項專案專屬突變注入（CO₂ 邊界開區間、負號放行、2027-01-01 跨年舊表退回、缺 Oracle、DAG 循環、缺 R230 probe）6/6 全數攔截。
  - `ie-vrt-import.state.v1` 雙向升級／編輯／回退／再升級演練通過（`status: ok`）。
- **自動化硬防線**：
  - `node --test tools/verify.mjs`：21/21 通過。
  - `node tools/verify-calc-app.mjs ie-vrt-import --require-law-spec --smoke`：全綠（Oracle 11/11、R230 11/11、`stability-lint --strict` 0 error / 0 warn、`stability-smoke` 8/8 關）。
- **無頭 Chrome 雙端實測與評審團 2.1 自評（2027-01-01）**：**95 / 100**（零 P0 / 零 P1；已修繕 `.fx-row .field-error` 折行 micro-polish）。
  - 桌機 `1280×800`：`scrollHeight=800`, `header=44px`, `totalTaxes=€11,949.65`, `totalLanded=€30,999.65`（0 error / 0 溢位）。
  - 手機 `390×844` Estimator：`scrollWidth=390`, `scrollHeight=1079`, `header=44px`；Breakdown：`scrollWidth=390`, `scrollHeight=1252`。
  - `file://offline.html`：`v003`, `€11,949.65`, 負購價即時撤回結果正常。
  - R203 最短路徑與互動回歸：`priceInput`/`omspInput`/`co2Input`/`noxInput` 非法值即時撤回、`fxRateInput` 非法值自動展開 `<details>` 顯示提示、空白到港日保留試算、NI Hybrid `€3,488.75 / €25,528.75` 正確。

## 驗收與評審團 2.1 紀錄（2026-12-27）

- **獨立唯讀「評審團 2.1」最終分數**：**94 / 100**（第 2 輪複驗放行，零 P0 / 零 P1；第 1 輪 88/100 針對手機吸頂改頂端即時結果條、NI/EU 新車 VAT 文案與桌機一屏高度修繕後通過）。
- **合規底線全綠**：R105、R110（`#moreApps` 僅置「？」底部）、R099（`#resetBtn`＋Toast Undo）、R053（主頁 `#shareBtn` 帶摘要＋`#hash`）、R127（單語 `en` 隱藏 `#language`）、R130（`LAW_META`＋`reviewDue` 黃條檢查＋雙錨點免責三要素）、R132（整數歐分零尾差守恆＋`Date.UTC`）。
- **自動化硬防線**：
  - `node --test tools/verify.mjs`：21/21 通過（含 CO2 20 級距／最低門檻、NOx 分級上限、BEV 減免遞減、GB/NI/EU 關稅與 VAT 守恆、`Date.UTC` 跨 DST 期限、`LAW_META`）。
  - `node ../webapp-kit/tools/stability-lint.mjs ie-vrt-import --strict`：0 error(s), 0 warn(s)。
  - `node ../webapp-kit/tools/stability-smoke.mjs ie-vrt-import`：8/8 關全綠。
- **無頭 Edge 雙端實機截圖實測**：
  - 桌機 `1280×800`：`scrollHeight=800`, `shRatio=1.00`, `header=44px`（免責聲明完整收進一屏）。
  - 手機 `390×844` Estimator 分頁：`scrollHeight=1079`, `shRatio=1.28`, `scrollWidth=390`, `header=44px`。
  - 手機 `390×844` Breakdown 分頁：`scrollHeight=1252`, `shRatio=1.48`, `scrollWidth=390`, `header=44px`。

## R040 公開清單 18 語系一句話自然簡介草稿

- `en`: Estimate Ireland Revenue VRT (CO2 bands 7%–41%), NOx levy, and UK/EU import duty & 23% VAT offline.
- `zh-TW`: 離線試算愛爾蘭進口車 VRT（CO2 7%–41%）、NOx 排放稅與英國／歐盟關稅及 23% VAT。
- `zh-CN`: 离线试算爱尔兰进口车 VRT（CO2 7%–41%）、NOx 排放税与英国／欧盟关税及 23% VAT。
- `ja`: アイルランド輸入車のVRT（CO2 7%–41%）・NOx税と英EU関税・23% VATをオフライン試算。
- `ko`: 아일랜드 수입차 VRT(CO2 7%~41%)·NOx 세금 및 영국·EU 관세·23% VAT 오프라인 계산기.
- `es`: Calcula sin conexión el impuesto VRT (7%–41%), tasa NOx, arancel e IVA del 23% en Irlanda.
- `pt`: Calcule offline o imposto VRT (7%–41%), taxa NOx, tarifa alfandegária e IVA de 23% na Irlanda.
- `fr`: Estimez hors ligne la taxe VRT irlandaise (7%–41%), la taxe NOx, les droits et la TVA de 23%.
- `de`: Irische Kfz-Importsteuer (VRT 7%–41%, NOx-Abgabe, Zoll & 23% MwSt.) offline berechnen.
- `it`: Calcola offline VRT (7%–41%), tassa NOx, dazi e IVA al 23% per importare auto in Irlanda.
- `ru`: Офлайн-расчёт ирландского налога VRT (7%–41%), сбора NOx, пошлины и НДС 23% при ввозе авто.
- `tr`: İrlanda araç ithalatında VRT (%7–41), NOx vergisi, gümrük ve %23 KDV tutarını çevrimdışı hesaplayın.
- `ar`: احسب ضريبة استيراد السيارات في أيرلندا VRT (7%–41%) ورسم NOx والجمارك وضريبة 23% دون إنترنت.
- `hi`: आयरलैंड कार आयात के लिए VRT (7%–41%), NOx शुल्क, कस्टम ड्यूटी और 23% VAT ऑफ़लाइन गणना करें।
- `bn`: আয়ারল্যান্ডে গাড়ি আমদানির VRT (7%–41%), NOx কর, শুল্ক ও 23% ভ্যাট অফলাইনে হিসাব করুন।
- `id`: Hitung pajak impor mobil Irlandia VRT (7%–41%), pungutan NOx, bea masuk, dan PPN 23% secara luring.
- `vi`: Tính thuế nhập xe Ireland gồm VRT (7%–41%), phí NOx, thuế quan và VAT 23% ngoại tuyến.
- `th`: คำนวณภาษีนำเข้ารถยนต์ไอร์แลนด์ VRT (7%–41%) ค่า NOx ศุลกากร และ VAT 23% แบบออฟไลน์

## 技術備忘

- `calc.js` 為相容 Adapter，委派單倉自包含 `calc-kit.js` + `calc-descriptor.js`（純 BigInt 確定性 DAG 引擎，`LAW_META` 保留 `reviewDue: '2027-01-01'` 與 `timeZone: 'Europe/Dublin'`）；`offline.html` 由 `tools/offline.mjs` 內聯產生（含 `calc-kit.js`、`calc-descriptor.js`、`calc.js`）；GoatCounter 僅於 `https://peterkuo.github.io/ie-vrt-import/` 線上計次且排除私密參數。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T14:50:36.544Z
- **GitHub 儲存庫**：https://github.com/peterkuo/ie-vrt-import（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/ie-vrt-import/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs ie-vrt-import --sync --queue` 投遞至 `webApps` 待合批收錄。
