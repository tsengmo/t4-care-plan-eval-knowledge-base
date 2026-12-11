/**
 * T4 評鑑指標知識庫、自動歸檔與評估到期提醒模組
 * 對應痛點：痛點 8（照顧計畫）、痛點 9（評鑑歸檔重組）、痛點 10（定期評估到期）
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const KB_PATH = path.resolve(__dirname, '../data/eval_indicators.json');

export function loadIndicators() {
  return JSON.parse(fs.readFileSync(KB_PATH, 'utf8'));
}

/**
 * 依文件標題與摘要自動比對評鑑指標與建議歸檔資料夾
 */
export function classifyDocumentToIndicator(doc) {
  const indicators = loadIndicators();
  const hay = `${doc.title} ${doc.summary || ''}`;
  const matches = [];

  for (const ind of indicators) {
    const hitCount = ind.keywords.filter((k) => hay.includes(k)).length;
    if (hitCount > 0) {
      matches.push({ code: ind.code, title: ind.title, category: ind.category, hitCount });
    }
  }
  matches.sort((a, b) => b.hitCount - a.hitCount);
  const best = matches[0] || { code: '未分類', title: '待人工確認指標', category: '待確認' };

  return {
    docId: doc.docId,
    title: doc.title,
    suggestedIndicator: best.code,
    indicatorTitle: best.title,
    suggestedFolder: `評鑑佐證資料/${best.category}/${best.code.replace('/', '_')}`,
    reviewStatus: 'DRAFT（AI 歸檔建議，須由業務負責人/社工確認）'
  };
}

/**
 * 計算個案評估到期清單（提前 30 天預警）
 */
export function checkAssessmentDeadlines(cases, refDateStr = '2026-12-09') {
  const refTime = new Date(refDateStr).getTime();
  const DAY_MS = 24 * 60 * 60 * 1000;

  return cases.map((c) => {
    const nextDue = new Date(c.lastAssessedAt);
    nextDue.setDate(nextDue.getDate() + (c.cycleDays || 90));
    const daysLeft = Math.ceil((nextDue.getTime() - refTime) / DAY_MS);

    let status = '正常';
    if (daysLeft < 0) status = `已逾期 ${Math.abs(daysLeft)} 天`;
    else if (daysLeft <= 30) status = `即將到期（剩 ${daysLeft} 天）`;

    return {
      caseId: c.caseId,
      assessmentType: c.assessmentType,
      lastAssessedAt: c.lastAssessedAt,
      nextDueDate: nextDue.toISOString().slice(0, 10),
      daysLeft,
      status
    };
  });
}

/**
 * 依評估變化產出個別化照顧計畫草稿（B2 核心指標）
 */
export function draftCarePlan({ caseId, adlScorePrev, adlScoreNow, focusArea, familySupportNote }) {
  const diff = adlScoreNow - adlScorePrev;
  const trend = diff > 0 ? `進步 ${diff} 分` : diff < 0 ? `下降 ${Math.abs(diff)} 分` : '維持穩定基準';

  return {
    caseId,
    indicator: 'B2 個案服務計畫',
    adlTrend: `${adlScorePrev} → ${adlScoreNow}（${trend}）`,
    goalDraft: `維持並促進 ${caseId} 於「${focusArea}」之自主參與能力，結合家庭支持（${familySupportNote}）提升生活品質。`,
    interventionDraft: `1. 每日安排分級復能或團體活動至少 1 次。\n2. 定期追蹤量測與飲水/如廁紀錄，若有變化即時調整措施。`,
    reviewStatus: 'DRAFT（須由社工/護理師審閱確認後方可入檔）'
  };
}
