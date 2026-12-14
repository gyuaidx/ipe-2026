export type UserRole = 'doctor' | 'nurse' | 'social_worker' | 'interpreter' | 'patient';

export type AppMode = 'staff' | 'patient';

export type LanguageMode = 'ko' | 'vi' | 'both';

export type MenuId =
  | 'dashboard'
  | 'register'
  | 'patients'
  | 'pain'
  | 'visual'
  | 'translate'
  | 'financial'
  | 'ai-analysis'
  | 'reports'
  | 'settings';

export type PatientStatus = 'waiting' | 'in_review' | 'emergency' | 'completed';

export type CareLevel = 'self_care' | 'outpatient' | 'urgent' | 'emergency';

/**
 * 환자 인적사항 (의료기록과 분리 관리되는 개인정보 모델)
 */
export interface Patient {
  id: string;
  patientCode: string; // 자동 생성: MB-2026-0001
  fullName: string;
  birthDate: string;
  gender: 'male' | 'female' | 'other';
  nationality: string;
  phone: string;
  address: string;
  workplace: string;
  occupation: string;
  visaType: string;
  visaExpiry: string;
  hasHealthInsurance: boolean;
  hasIndustrialInsurance: boolean;
  pastMedicalHistory: string;
  currentMedications: string;
  allergies: string;
  privacyConsent: boolean;
  privacyConsentAt?: string;
  status: PatientStatus;
  needsFinancialConsult: boolean;
  isDemoData?: boolean;
  encryptedFieldsDigest?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * 진료 기록 (환자 인적사항과 별도 테이블/컬렉션으로 관리)
 */
export interface MedicalRecord {
  id: string;
  patientId: string;
  visitDate: string;
  chiefComplaint: string;
  staffNotes: string;
  recommendedCareLevel: CareLevel;
  reviewedByRole: UserRole;
  reviewedByName: string;
  reviewedAt: string;
}

/**
 * 숫자 통증 척도(NRS) 및 증상 기록
 */
export interface PainAssessment {
  id: string;
  patientId: string;
  medicalRecordId?: string;
  nrsScore: number; // 0 ~ 10
  bodyParts: string[];
  onsetTime: string;
  painCause: string;
  painTypes: string[];
  accompanyingSymptoms: string[];
  redFlagSymptoms: string[];
  patientSummary: string;
  recommendedLevel: CareLevel;
  staffReviewRequired: boolean;
  staffConfirmed: boolean;
  staffEvaluationNote: string;
  createdAt: string;
}

export type BodyView = 'front' | 'back';

/**
 * 시각적 상태 확인 및 환부 사진 기록
 */
export interface VisualObservation {
  id: string;
  patientId: string;
  medicalRecordId?: string;
  bodyView: BodyView;
  bodyPartId: string;
  bodyPartLabelKo: string;
  bodyPartLabelVi: string;
  observationTypes: string[]; // 상처, 멍, 부종, 발진, 화상 등
  observationNotes: string;
  photoDataUrl?: string;
  photoConsent: boolean;
  photoConsentAt?: string;
  aiVisualSummary: string;
  isMockAi: boolean;
  observedAt: string;
}

/**
 * 한국어·베트남어 번역 기록 및 양방향 확인
 */
export interface TranslationEntry {
  id: string;
  patientId?: string;
  direction: 'ko-vi' | 'vi-ko';
  sourceText: string;
  translatedText: string;
  category: string;
  isImportantExplanation: boolean;
  patientConfirmed: boolean;
  staffConfirmed: boolean;
  confirmedAt?: string;
  isMockTranslation: boolean;
  createdAt: string;
}

export interface SavedPhrase {
  id: string;
  ko: string;
  vi: string;
  category: 'symptom' | 'triage' | 'medication' | 'financial' | 'consent';
  isCustom?: boolean;
}

export interface SupportProgramItem {
  id: string;
  titleKo: string;
  titleVi: string;
  descriptionKo: string;
  descriptionVi: string;
  eligibilityReasonKo: string;
  eligibilityReasonVi: string;
  priority: 'high' | 'medium' | 'reference';
  requiredDocs: string[];
}

/**
 * 의료비 및 경제적 지원 평가
 */
export interface FinancialAssessment {
  id: string;
  patientId: string;
  estimatedMedicalCost: number;
  monthlyIncome: number;
  householdSize: number;
  unpaidWages: boolean;
  unpaidWagesAmount: number;
  workRelatedInjury: boolean;
  eligiblePrograms: SupportProgramItem[];
  checkedDocuments: string[];
  socialWorkConsultRequested: boolean;
  counselingCenterNotes: string;
  createdAt: string;
}

/**
 * AI 종합 분석 (진단·처방 금지, 9개 필수 항목 구조화)
 */
export interface AiComprehensiveAnalysis {
  id: string;
  patientId: string;
  isMockAi: boolean;
  disclaimerKo: string;
  disclaimerVi: string;
  // 1~9 필수 항목
  currentStatusSummary: string;
  mainSymptomsSummary: string[];
  staffCheckpoints: string[];
  recommendedCareGuidance: {
    level: CareLevel;
    reason: string;
  };
  additionalQuestions: Array<{ ko: string; vi: string }>;
  eligibleFinancialPrograms: string[];
  counselingContacts: Array<{ name: string; phone: string; note: string }>;
  patientGuideVietnamese: string;
  staffComprehensiveReport: string;
  createdAt: string;
}

/**
 * PDF/인쇄 보고서 레코드
 */
export interface MedicalReport {
  id: string;
  patientId: string;
  title: string;
  staffConfirmedBy: string;
  staffConfirmationNote: string;
  includedObservationIds: string[];
  aiAnalysisId?: string;
  createdAt: string;
}

export interface AppSettings {
  supabaseUrl: string;
  supabaseAnonKey: string;
  geminiApiKey: string;
  encryptionSecret: string;
  maskSensitiveData: boolean;
  showDemoBadge: boolean;
}

export interface RolePermission {
  role: UserRole;
  labelKo: string;
  labelVi: string;
  canViewUnmaskedPii: boolean;
  canEditPatient: boolean;
  canConfirmMedicalReview: boolean;
  canManageFinancial: boolean;
  canExportReport: boolean;
  canAccessSettings: boolean;
}
