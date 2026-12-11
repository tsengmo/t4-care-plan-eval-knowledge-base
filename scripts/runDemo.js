import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { classifyDocumentToIndicator, checkAssessmentDeadlines, draftCarePlan } from '../src/evalAdvisor.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const EXPORT_DIR = path.resolve(__dirname, '../data/exports');
fs.mkdirSync(EXPORT_DIR, { recursive: true });

const docs = [
  { docId: 'DOC_01', title: 'Case_A01 三個月身心社會複評與照顧計畫', summary: '包含家庭支持與生活目標' },
  { docId: 'DOC_02', title: '12月團體活動紀錄與教案', summary: '長輩參與度觀察與活動紀錄' },
  { docId: 'DOC_03', title: '長輩肖像權同意書簽署清冊', summary: '去識別化資料管理與隱私同意' }
];

const classifiedDocs = docs.map(classifyDocumentToIndicator);

const deadlines = checkAssessmentDeadlines([
  { caseId: 'Case_A01', assessmentType: '三個月定期複評', lastAssessedAt: '2026-09-18', cycleDays: 90 },
  { caseId: 'Case_A02', assessmentType: '三個月定期複評', lastAssessedAt: '2026-08-25', cycleDays: 90 },
  { caseId: 'Case_B05', assessmentType: '半年照顧計畫檢討', lastAssessedAt: '2026-10-01', cycleDays: 180 }
]);

const carePlan = draftCarePlan({
  caseId: 'Case_A01',
  adlScorePrev: 65,
  adlScoreNow: 70,
  focusArea: '下肢肌力與餐前飲水自主性',
  familySupportNote: '家屬每週六固定電話關心並鼓勵參與活動'
});

const outPath = path.join(EXPORT_DIR, '2026-12-09_T4評鑑歸檔與到期提醒報告.json');
fs.writeFileSync(outPath, JSON.stringify({ classifiedDocs, deadlines, carePlan }, null, 2), 'utf8');

console.log('=== T4 評鑑文件自動歸檔建議 ===');
classifiedDocs.forEach((d) => console.log(`- ${d.title} → [${d.suggestedIndicator}] ${d.suggestedFolder}`));
console.log('\n=== T4 評估到期提醒（提前30天）===');
deadlines.forEach((d) => console.log(`- ${d.caseId} (${d.assessmentType}): 到期日 ${d.nextDueDate}｜${d.status}`));
console.log('\n✅ 已匯出至：', outPath);
