# ie-vrt-import 接手紀錄

## 專案定位與發布狀態

- **產品名稱**：IE Car Import VRT & NOx（愛爾蘭進口車 VRT 與 NOx 稅）
- **地區與分類**：**(A) 類硬法規／硬格式地區限定 App**，`data-region="IE"`（Ireland），依據 Irish Revenue Commissioners 2025–2026 年度規定。
- **目前版號**：`v001 · Beta`（`version.js` 為 `v001`）
- **發布狀態**：已完成乾淨本機提交，**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**。
- **轉正式版待辦**：摘除 `Beta` 前須將 `locales.js` 與 UI 補齊其餘 17 語系（目前 `tools/directory-names.json` 18 語公開名稱已補齊）。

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

- `calc.js` 採純整數分（cents / bps）計算並導出 `LAW_META`；`offline.html` 由 `tools/offline.mjs` 內聯產生；GoatCounter 僅於 `https://peterkuo.github.io/ie-vrt-import/` 線上計次且排除私密參數。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T14:50:36.544Z
- **GitHub 儲存庫**：https://github.com/peterkuo/ie-vrt-import（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/ie-vrt-import/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs ie-vrt-import --sync --queue` 投遞至 `webApps` 待合批收錄。
