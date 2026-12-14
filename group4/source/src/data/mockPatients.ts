import type {
  FinancialAssessment,
  MedicalRecord,
  PainAssessment,
  Patient,
  SavedPhrase,
  TranslationEntry,
  VisualObservation,
} from '../types';
import { DEFAULT_SAVED_PHRASES } from '../utils/i18n';

const todayIso = new Date().toISOString();
const yesterdayIso = new Date(Date.now() - 86400000).toISOString();
const threeDaysAgoIso = new Date(Date.now() - 3 * 86400000).toISOString();

export const DEMO_PATIENTS: Patient[] = [
  {
    id: 'pat-demo-1',
    patientCode: 'MB-2026-0001',
    fullName: 'NGUYEN VAN MINH',
    birthDate: '1992-05-14',
    gender: 'male',
    nationality: 'Vietnam',
    phone: '010-4821-7732',
    address: '경기도 안산시 단원구 원곡동 12-4',
    workplace: '(주)한빛정밀금속',
    occupation: '제조업 프레스 작업 (E-9)',
    visaType: 'E-9 (비전문취업)',
    visaExpiry: '2027-08-30',
    hasHealthInsurance: true,
    hasIndustrialInsurance: true,
    pastMedicalHistory: '특이 과거력 없음',
    currentMedications: '복용 약물 없음',
    allergies: '페니실린 계통 약물 두드러기 과거력',
    privacyConsent: true,
    privacyConsentAt: yesterdayIso,
    status: 'emergency',
    needsFinancialConsult: true,
    isDemoData: true,
    encryptedFieldsDigest: 'A4F812C9B3017E22',
    createdAt: todayIso,
    updatedAt: todayIso,
  },
  {
    id: 'pat-demo-2',
    patientCode: 'MB-2026-0002',
    fullName: 'TRAN THI LAN',
    birthDate: '1996-11-03',
    gender: 'female',
    nationality: 'Vietnam',
    phone: '010-9134-5508',
    address: '경기도 화성시 향남읍 평리 45-8',
    workplace: '성진농산 가공센터',
    occupation: '농축산 포장 및 선별',
    visaType: 'E-9 (비전문취업)',
    visaExpiry: '2026-12-31',
    hasHealthInsurance: false,
    hasIndustrialInsurance: false,
    pastMedicalHistory: '만성 위염 (2024년)',
    currentMedications: '소화제 간헐 복용',
    allergies: '알려진 알레르기 없음',
    privacyConsent: true,
    privacyConsentAt: threeDaysAgoIso,
    status: 'waiting',
    needsFinancialConsult: true,
    isDemoData: true,
    encryptedFieldsDigest: 'D9210B7E45A188F1',
    createdAt: todayIso,
    updatedAt: todayIso,
  },
  {
    id: 'pat-demo-3',
    patientCode: 'MB-2026-0003',
    fullName: 'LE HOANG NAM',
    birthDate: '1988-02-22',
    gender: 'male',
    nationality: 'Vietnam',
    phone: '010-7723-1904',
    address: '인천광역시 남동구 논현동 88-1',
    workplace: '대성건설 현장',
    occupation: '건설 현장 비계 보조',
    visaType: 'H-2 (방문취업)',
    visaExpiry: '2027-03-15',
    hasHealthInsurance: true,
    hasIndustrialInsurance: true,
    pastMedicalHistory: '경증 요추 염좌 (2025년)',
    currentMedications: '근이완제(필요시)',
    allergies: '없음',
    privacyConsent: true,
    privacyConsentAt: yesterdayIso,
    status: 'in_review',
    needsFinancialConsult: false,
    isDemoData: true,
    encryptedFieldsDigest: 'C701E44390AB2D19',
    createdAt: yesterdayIso,
    updatedAt: yesterdayIso,
  },
];

export const DEMO_MEDICAL_RECORDS: MedicalRecord[] = [
  {
    id: 'rec-demo-1',
    patientId: 'pat-demo-1',
    visitDate: todayIso,
    chiefComplaint: '작업 중 금속 절단 파편에 의한 우측 전완부 열상 및 흉부 압박감 호소',
    staffNotes: '응급실 트리아지 대기 중. 산재보험 적용 대상 여부 확인 및 외과 협진 필요.',
    recommendedCareLevel: 'emergency',
    reviewedByRole: 'nurse',
    reviewedByName: '김수연 간호사',
    reviewedAt: todayIso,
  },
  {
    id: 'rec-demo-2',
    patientId: 'pat-demo-2',
    visitDate: todayIso,
    chiefComplaint: '3일 전부터 시작된 상복부 쓰림 및 저온 작업장 노출 후 양측 손목 발진·부종',
    staffNotes: '건강보험 미가입 및 임금체불 호소. 사회사업팀 상담 연계 필요.',
    recommendedCareLevel: 'outpatient',
    reviewedByRole: 'nurse',
    reviewedByName: '이현우 간호사',
    reviewedAt: todayIso,
  },
];

export const DEMO_PAIN_ASSESSMENTS: PainAssessment[] = [
  {
    id: 'pain-demo-1',
    patientId: 'pat-demo-1',
    medicalRecordId: 'rec-demo-1',
    nrsScore: 8,
    bodyParts: ['right_hand', 'chest'],
    onsetTime: '금일 오전 10시 20분경 (작업 시작 2시간 후)',
    painCause: '프레스 작업 중 금속 부품 끼임 및 충격',
    painTypes: ['stabbing', 'throbbing'],
    accompanyingSymptoms: ['swelling', 'dizziness'],
    redFlagSymptoms: ['chest_pain', 'severe_trauma'],
    patientSummary:
      'NRS 8점 + 위험 증상 2건(가슴 통증, 작업 중 중대 외상) 동반: 점수만으로 판단하지 않고 즉시 의료진 응급 평가가 필요합니다.',
    recommendedLevel: 'emergency',
    staffReviewRequired: true,
    staffConfirmed: false,
    staffEvaluationNote: '',
    createdAt: todayIso,
  },
  {
    id: 'pain-demo-2',
    patientId: 'pat-demo-2',
    medicalRecordId: 'rec-demo-2',
    nrsScore: 5,
    bodyParts: ['abdomen', 'left_hand'],
    onsetTime: '3일 전부터 서서히 악화',
    painCause: '불규칙한 식사 및 냉장 작업장 세척제 접촉 추정',
    painTypes: ['burning', 'dull'],
    accompanyingSymptoms: ['nausea', 'swelling'],
    redFlagSymptoms: [],
    patientSummary: 'NRS 5점, 동반 증상 2건: 외래 진료를 통해 원인 파악 및 의료진 확인이 필요합니다.',
    recommendedLevel: 'outpatient',
    staffReviewRequired: true,
    staffConfirmed: true,
    staffEvaluationNote: '활력징후 안정적임. 소화기내과 및 피부과 외래 진료 안내 완료.',
    createdAt: todayIso,
  },
];

// SVG 기반 간단한 데모용 환부 placeholder data URL 생성
function makeDemoVisualSvg(title: string, sub: string, color: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320" viewBox="0 0 480 320">
    <rect width="480" height="320" fill="#f1f5f9"/>
    <rect x="20" y="20" width="440" height="280" rx="16" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
    <circle cx="240" cy="145" r="54" fill="${color}" fill-opacity="0.22" stroke="${color}" stroke-width="3" stroke-dasharray="6 4"/>
    <text x="240" y="142" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">${title}</text>
    <text x="240" y="166" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#475569">${sub}</text>
    <text x="240" y="274" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#0284c7">MEDI BRIDGE 개발용 예시 환부 이미지 (실제 환자 사진 아님)</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEMO_VISUAL_OBSERVATIONS: VisualObservation[] = [
  {
    id: 'vis-demo-1',
    patientId: 'pat-demo-1',
    medicalRecordId: 'rec-demo-1',
    bodyView: 'front',
    bodyPartId: 'right_hand',
    bodyPartLabelKo: '오른손 / 손목',
    bodyPartLabelVi: 'Bàn tay / Cổ tay phải',
    observationTypes: ['wound', 'swelling', 'bruise'],
    observationNotes: '우측 손목 요측 부위 약 3cm 열상 및 주변 부종·멍 관찰됨.',
    photoDataUrl: makeDemoVisualSvg('우측 손목 관찰 (예시)', '1일차 기록 / 부종 및 열상', '#e11d48'),
    photoConsent: true,
    photoConsentAt: todayIso,
    aiVisualSummary:
      '[개발용 예시 AI 시각 요약 — 실API 미연동] 오른손/손목 부위에 상처·부종·멍 소견이 기록되었습니다. 사진만으로 심부 손상 여부를 확정할 수 없으므로 의료진 시진 및 X-ray 확인이 필요합니다.',
    isMockAi: true,
    observedAt: todayIso,
  },
  {
    id: 'vis-demo-2',
    patientId: 'pat-demo-2',
    medicalRecordId: 'rec-demo-2',
    bodyView: 'front',
    bodyPartId: 'left_hand',
    bodyPartLabelKo: '왼손 / 손목',
    bodyPartLabelVi: 'Bàn tay / Cổ tay trái',
    observationTypes: ['rash', 'redness'],
    observationNotes: '세척제 접촉 후 손등 및 손목 부위 홍반성 발진 발생 (3일 전 대비 붉은기 약간 완화).',
    photoDataUrl: makeDemoVisualSvg('좌측 손등 발진 (3일 전 예시)', '초기 발적 관찰', '#f59e0b'),
    photoConsent: true,
    photoConsentAt: threeDaysAgoIso,
    aiVisualSummary:
      '[개발용 예시 AI 시각 요약 — 실API 미연동] 왼손/손목 부위 발진 및 발적 관찰. 접촉성 피부염 감별을 위해 의료진 대면 확인이 필요합니다.',
    isMockAi: true,
    observedAt: threeDaysAgoIso,
  },
  {
    id: 'vis-demo-3',
    patientId: 'pat-demo-2',
    medicalRecordId: 'rec-demo-2',
    bodyView: 'front',
    bodyPartId: 'left_hand',
    bodyPartLabelKo: '왼손 / 손목',
    bodyPartLabelVi: 'Bàn tay / Cổ tay trái',
    observationTypes: ['rash', 'swelling'],
    observationNotes: '금일 재촬영: 가려움은 지속되나 홍반 범위는 소폭 감소.',
    photoDataUrl: makeDemoVisualSvg('좌측 손등 발진 (금일 비교)', '경과 비교용 예시 이미지', '#0ea5e9'),
    photoConsent: true,
    photoConsentAt: todayIso,
    aiVisualSummary:
      '[개발용 예시 AI 시각 요약 — 실API 미연동] 이전 사진 대비 발적 면적이 다소 완화된 것으로 기록되었으나 정확한 평가는 피부과 진찰을 통해 확인하세요.',
    isMockAi: true,
    observedAt: todayIso,
  },
];

export const DEMO_TRANSLATIONS: TranslationEntry[] = [
  {
    id: 'tr-demo-1',
    patientId: 'pat-demo-1',
    direction: 'ko-vi',
    sourceText: '일하다가 다치셨나요? 산재보험 적용 여부를 확인하겠습니다.',
    translatedText:
      'Bạn có bị thương khi đang làm việc không? Chúng tôi sẽ kiểm tra khả năng áp dụng bảo hiểm tai nạn lao động.',
    category: 'triage',
    isImportantExplanation: true,
    patientConfirmed: true,
    staffConfirmed: true,
    confirmedAt: todayIso,
    isMockTranslation: true,
    createdAt: todayIso,
  },
];

export const DEMO_FINANCIAL_ASSESSMENTS: FinancialAssessment[] = [
  {
    id: 'fin-demo-2',
    patientId: 'pat-demo-2',
    estimatedMedicalCost: 850000,
    monthlyIncome: 1750000,
    householdSize: 1,
    unpaidWages: true,
    unpaidWagesAmount: 2100000,
    workRelatedInjury: false,
    eligiblePrograms: [],
    checkedDocuments: ['arc_passport', 'medical_bill'],
    socialWorkConsultRequested: true,
    counselingCenterNotes: '외국인력상담센터 1577-0071 임금체불 상담 및 병원 사회사업팀 연계 예정',
    createdAt: todayIso,
  },
];

export const INITIAL_SAVED_PHRASES: SavedPhrase[] = DEFAULT_SAVED_PHRASES;
