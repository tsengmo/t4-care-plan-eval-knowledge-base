# T4 照顧計畫草擬與評鑑指標知識庫

本專案是 115 智慧雨林人才培育計畫的技術痛點方案之一，對應痛點 8（照顧計畫擬定與成效呈現）、痛點 9（評鑑資料歸檔與重組）與痛點 10（定期評估到期管理）。它以一份評鑑指標知識庫為核心，提供三項功能：依文件標題與摘要自動比對評鑑指標並建議歸檔資料夾、依上次評估日期與評估週期計算到期日並提前 30 天預警，以及依 ADL 評估分數變化產出個別化照顧計畫草稿。所有產出皆標示為 DRAFT，僅供社工、護理師或業務負責人審閱參考，須經人工確認後方可入檔；評鑑判斷仍屬機構與委員的專業責任，文件使用前須先完成去識別化。

## 檔案說明

| 檔案 | 說明 |
| --- | --- |
| `src/evalAdvisor.js` | 核心模組：`loadIndicators()`、`classifyDocumentToIndicator()`、`checkAssessmentDeadlines()`、`draftCarePlan()` |
| `scripts/runDemo.js` | 示範腳本：以內建範例資料執行三項功能，並將結果寫入 `data/exports/` |
| `package.json` | 專案定義（`ltc-t4-eval-kb-reminder` v1.0.0，ES Module，無任何相依套件），提供 `npm run demo` |
| `data/eval_indicators.json` | 評鑑指標知識庫：5 項指標（B2、B5/B7、B8/B9、B17/B24、D1/D5），每項含類別、標題、關鍵字與應備文件 |
| `data/exports/2026-12-09_T4評鑑歸檔與到期提醒報告.json` | `runDemo.js` 的執行結果範例：3 筆文件歸檔建議、3 筆評估到期提醒、1 份照顧計畫草稿 |
| `docs/程式及步驟.md` | 方案說明文件：對應痛點、優先度、系統流程、倫理限制與執行步驟 |
| `index.html` | 瀏覽器版：不需安裝 Node.js，直接用瀏覽器開啟即可使用相同功能（核心邏輯與 `src/evalAdvisor.js` 一致，資料以 JS 物件內嵌） |

### 核心函式

- `loadIndicators()`：讀取 `data/eval_indicators.json`，回傳指標陣列。
- `classifyDocumentToIndicator(doc)`：以文件標題與摘要比對各指標關鍵字的命中數，命中數最高者為建議指標，並給出建議歸檔資料夾（`評鑑佐證資料/<類別>/<指標代碼>`）；無任何命中時回傳「未分類／待人工確認指標」。
- `checkAssessmentDeadlines(cases, refDateStr = '2026-12-09')`：到期日＝上次評估日＋評估週期（預設 90 天）；剩 30 天內為「即將到期」，已過到期日為「已逾期」。
- `draftCarePlan({ caseId, adlScorePrev, adlScoreNow, focusArea, familySupportNote })`：依 ADL 分數變化（進步／下降／維持穩定）產出 B2 指標的照顧目標與介入措施草稿。

### 評鑑指標知識庫（`data/eval_indicators.json`）

| 指標 | 類別 | 標題 |
| --- | --- | --- |
| B2 | B 專業照護品質 | 個案服務計畫與定期評估 |
| B5/B7 | B 專業照護品質 | 團體活動與生活自立促進 |
| B8/B9 | B 專業照護品質 | 生命徵象監測與感染管制 |
| B17/B24 | B 專業照護品質 | 體重監測、營養與輔具運用 |
| D1/D5 | D 個案權益保障 | 資料管理、隱私與肖像權同意 |

## 使用方式 / 安裝步驟

本專案為零相依套件的純 Node.js 程式，不需安裝任何套件。

### 需求

- Node.js 18 以上（使用 ES Module 與 `node:` 內建模組）

### 安裝步驟

```bash
# 1. 進入專案資料夾
cd t4-care-plan-eval-knowledge-base

# 2. 無需 npm install（零相依套件）
# 3. 執行示範
node scripts/runDemo.js
# 或
npm run demo
```

### 執行結果

執行後會在終端機印出三段結果，並將完整報告寫入 `data/exports/2026-12-09_T4評鑑歸檔與到期提醒報告.json`：

```
=== T4 評鑑文件自動歸檔建議 ===
- Case_A01 三個月身心社會複評與照顧計畫 → [B2] 評鑑佐證資料/B 專業照護品質/B2
- 12月團體活動紀錄與教案 → [B5/B7] 評鑑佐證資料/B 專業照護品質/B5_B7
- 長輩肖像權同意書簽署清冊 → [D1/D5] 評鑑佐證資料/D 個案權益保障/D1_D5

=== T4 評估到期提醒（提前30天）===
- Case_A01 (三個月定期複評): 到期日 2026-12-17｜即將到期（剩 8 天）
- Case_A02 (三個月定期複評): 到期日 2026-11-23｜已逾期 16 天
- Case_B05 (半年照顧計畫檢討): 到期日 2027-03-30｜正常
```

### 瀏覽器版使用方式

不需安裝 Node.js，直接以瀏覽器開啟專案根目錄的 `index.html` 即可使用：

1. **文件歸檔分類**：輸入文件編號、標題與摘要，按「分類並建議歸檔位置」。
2. **評估到期提醒**：輸入個案編號、評估類型、上次評估日與評估週期（天），按「加入清單」累積多筆，再按「檢查到期狀態」（可自訂基準日，預設 2026-12-09）。
3. **照顧計畫草稿**：輸入個案編號、前後兩次 ADL 分數、關注領域與家庭支持說明，按「產出照顧計畫草稿」。
4. **一鍵執行示範**：按「執行示範資料」會以與 `scripts/runDemo.js` 相同的範例資料執行三項功能，結果可按「下載 JSON 報告」存檔。

## 技術棧

- **語言**：JavaScript（ES Module）
- **執行環境**：Node.js 18+（僅使用 `node:fs`、`node:path`、`node:url` 內建模組）
- **相依套件**：無（zero-dependency）
- **資料格式**：JSON（評鑑指標知識庫與匯出報告）
- **瀏覽器版**：純 HTML + CSS + JavaScript，無框架、無外部資源，可離線開啟使用

## 注意事項

- 所有自動產出皆為草稿（DRAFT），歸檔建議須由業務負責人／社工確認，照顧計畫草稿須由社工／護理師審閱確認後方可入檔。
- 範例資料中的個案編號（如 Case_A01）皆為去識別化代號；實際使用時請勿輸入真實姓名或可識別個資。
- 到期提醒以基準日提前 30 天預警；基準日預設為 2026-12-09，可依實際執行日期調整。

## 展示與下載

- 線上展示（GitHub Pages）：https://tsengmo.github.io/t4-care-plan-eval-knowledge-base/
- 下載最新版（APK／EXE）：https://github.com/tsengmo/t4-care-plan-eval-knowledge-base/releases/latest
