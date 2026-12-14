import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEMO_FINANCIAL_ASSESSMENTS,
  DEMO_MEDICAL_RECORDS,
  DEMO_PAIN_ASSESSMENTS,
  DEMO_PATIENTS,
  DEMO_TRANSLATIONS,
  DEMO_VISUAL_OBSERVATIONS,
  INITIAL_SAVED_PHRASES,
} from '../data/mockPatients';
import { getSupabaseClient, syncPatientToSupabase } from '../lib/supabase';
import type {
  AiComprehensiveAnalysis,
  AppMode,
  AppSettings,
  FinancialAssessment,
  LanguageMode,
  MedicalRecord,
  MedicalReport,
  MenuId,
  PainAssessment,
  Patient,
  PatientStatus,
  SavedPhrase,
  TranslationEntry,
  UserRole,
  VisualObservation,
} from '../types';
import { matchFinancialPrograms } from '../utils/clinicalLogic';
import { createPiiIntegrityDigest } from '../utils/crypto';
import { ROLE_PERMISSIONS } from '../utils/i18n';

const STORAGE_KEY = 'medi_bridge_state_v1';

interface PersistedState {
  patients: Patient[];
  medicalRecords: MedicalRecord[];
  painAssessments: PainAssessment[];
  visualObservations: VisualObservation[];
  translations: TranslationEntry[];
  savedPhrases: SavedPhrase[];
  financialAssessments: FinancialAssessment[];
  aiAnalyses: AiComprehensiveAnalysis[];
  reports: MedicalReport[];
  settings: AppSettings;
}

const DEFAULT_SETTINGS: AppSettings = {
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL || '',
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
  geminiApiKey: import.meta.env.VITE_GEMINI_API_KEY || '',
  encryptionSecret: 'medi-bridge-hospital-aes256-key',
  maskSensitiveData: false,
  showDemoBadge: true,
};

function buildInitialPersistedState(): PersistedState {
  // 초기 데모 금융평가의 지원제도 목록 자동 계산
  const hydratedFinancial = DEMO_FINANCIAL_ASSESSMENTS.map((fa) => {
    const patient = DEMO_PATIENTS.find((p) => p.id === fa.patientId);
    if (!patient) return fa;
    return {
      ...fa,
      eligiblePrograms: matchFinancialPrograms({
        patient,
        estimatedMedicalCost: fa.estimatedMedicalCost,
        monthlyIncome: fa.monthlyIncome,
        householdSize: fa.householdSize,
        unpaidWages: fa.unpaidWages,
        workRelatedInjury: fa.workRelatedInjury,
      }),
    };
  });

  return {
    patients: DEMO_PATIENTS,
    medicalRecords: DEMO_MEDICAL_RECORDS,
    painAssessments: DEMO_PAIN_ASSESSMENTS,
    visualObservations: DEMO_VISUAL_OBSERVATIONS,
    translations: DEMO_TRANSLATIONS,
    savedPhrases: INITIAL_SAVED_PHRASES,
    financialAssessments: hydratedFinancial,
    aiAnalyses: [],
    reports: [],
    settings: DEFAULT_SETTINGS,
  };
}

function loadStateFromStorage(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildInitialPersistedState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const fallback = buildInitialPersistedState();
    return {
      patients: parsed.patients ?? fallback.patients,
      medicalRecords: parsed.medicalRecords ?? fallback.medicalRecords,
      painAssessments: parsed.painAssessments ?? fallback.painAssessments,
      visualObservations: parsed.visualObservations ?? fallback.visualObservations,
      translations: parsed.translations ?? fallback.translations,
      savedPhrases: parsed.savedPhrases ?? fallback.savedPhrases,
      financialAssessments: parsed.financialAssessments ?? fallback.financialAssessments,
      aiAnalyses: parsed.aiAnalyses ?? fallback.aiAnalyses,
      reports: parsed.reports ?? fallback.reports,
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
    };
  } catch {
    return buildInitialPersistedState();
  }
}

interface AppContextValue {
  isLoggedIn: boolean;
  currentUserName: string;
  loginAs: (role: UserRole, userName: string, mode: AppMode, patientId?: string) => void;
  logout: () => void;
  activeMenu: MenuId;
  setActiveMenu: (menu: MenuId) => void;
  appMode: AppMode;
  setAppMode: (mode: AppMode) => void;
  language: LanguageMode;
  setLanguage: (lang: LanguageMode) => void;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  selectedPatientId: string;
  setSelectedPatientId: (id: string) => void;
  editingPatientId: string | null;
  setEditingPatientId: (id: string | null) => void;
  selectedPatient: Patient | undefined;

  patients: Patient[];
  medicalRecords: MedicalRecord[];
  painAssessments: PainAssessment[];
  visualObservations: VisualObservation[];
  translations: TranslationEntry[];
  savedPhrases: SavedPhrase[];
  financialAssessments: FinancialAssessment[];
  aiAnalyses: AiComprehensiveAnalysis[];
  reports: MedicalReport[];
  settings: AppSettings;

  isSupabaseConfigured: boolean;
  isAiApiConfigured: boolean;
  effectiveMaskPii: boolean;
  rolePermission: (typeof ROLE_PERMISSIONS)[UserRole];

  upsertPatient: (patient: Patient) => Promise<void>;
  deletePatient: (patientId: string) => void;
  updatePatientStatus: (patientId: string, status: PatientStatus, needsFinancialConsult?: boolean) => void;
  addMedicalRecord: (record: MedicalRecord) => void;
  addPainAssessment: (assessment: PainAssessment) => void;
  confirmPainAssessment: (assessmentId: string, staffNote: string, overrideEmergency?: boolean) => void;
  addVisualObservation: (obs: VisualObservation) => void;
  addTranslation: (entry: TranslationEntry) => void;
  confirmTranslation: (id: string, who: 'patient' | 'staff') => void;
  addSavedPhrase: (phrase: SavedPhrase) => void;
  removeSavedPhrase: (id: string) => void;
  addFinancialAssessment: (fa: FinancialAssessment) => void;
  toggleFinancialDocument: (faId: string, docId: string) => void;
  addAiAnalysis: (analysis: AiComprehensiveAnalysis) => void;
  addReport: (report: MedicalReport) => void;
  updateSettings: (next: Partial<AppSettings>) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [persisted, setPersisted] = useState<PersistedState>(loadStateFromStorage);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(true);
  const [currentUserName, setCurrentUserName] = useState<string>('김민준 의료진');
  const [activeMenu, setActiveMenu] = useState<MenuId>('dashboard');
  const [appMode, setAppMode] = useState<AppMode>('staff');
  const [language, setLanguage] = useState<LanguageMode>('ko');
  const [userRole, setUserRole] = useState<UserRole>('doctor');
  const [selectedPatientId, setSelectedPatientId] = useState<string>(
    () => persisted.patients[0]?.id || ''
  );
  const [editingPatientId, setEditingPatientId] = useState<string | null>(null);

  const loginAs = (role: UserRole, userName: string, mode: AppMode, patientId?: string) => {
    setUserRole(role);
    setCurrentUserName(userName);
    setAppMode(mode);
    if (patientId) setSelectedPatientId(patientId);
    setIsLoggedIn(true);
  };

  const logout = () => {
    setIsLoggedIn(false);
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore storage quota warnings on large demo photos
    }
  }, [persisted]);

  const rolePermission = ROLE_PERMISSIONS[userRole];
  const isSupabaseConfigured = Boolean(getSupabaseClient(persisted.settings));
  const isAiApiConfigured = Boolean(
    persisted.settings.geminiApiKey && persisted.settings.geminiApiKey.trim().length > 10
  );

  // 역할상 비노출 권한이거나 사용자가 마스킹을 켠 경우 민감정보 자동 마스킹
  const effectiveMaskPii = persisted.settings.maskSensitiveData || !rolePermission.canViewUnmaskedPii;

  const selectedPatient = useMemo(
    () => persisted.patients.find((p) => p.id === selectedPatientId) || persisted.patients[0],
    [persisted.patients, selectedPatientId]
  );

  const upsertPatient = async (patient: Patient) => {
    const digest = await createPiiIntegrityDigest({
      phone: patient.phone,
      address: patient.address,
      birthDate: patient.birthDate,
      workplace: patient.workplace,
    });
    const securedPatient: Patient = {
      ...patient,
      encryptedFieldsDigest: digest,
      updatedAt: new Date().toISOString(),
    };

    setPersisted((prev) => {
      const exists = prev.patients.some((p) => p.id === securedPatient.id);
      const nextPatients = exists
        ? prev.patients.map((p) => (p.id === securedPatient.id ? securedPatient : p))
        : [securedPatient, ...prev.patients];
      return { ...prev, patients: nextPatients };
    });

    setSelectedPatientId(securedPatient.id);
    await syncPatientToSupabase(securedPatient, persisted.settings);
  };

  const deletePatient = (patientId: string) => {
    setPersisted((prev) => {
      const remaining = prev.patients.filter((p) => p.id !== patientId);
      if (selectedPatientId === patientId) {
        setSelectedPatientId(remaining[0]?.id || '');
      }
      return {
        ...prev,
        patients: remaining,
        medicalRecords: prev.medicalRecords.filter((r) => r.patientId !== patientId),
        painAssessments: prev.painAssessments.filter((p) => p.patientId !== patientId),
        visualObservations: prev.visualObservations.filter((v) => v.patientId !== patientId),
        translations: prev.translations.filter((t) => t.patientId !== patientId),
        financialAssessments: prev.financialAssessments.filter((f) => f.patientId !== patientId),
        aiAnalyses: prev.aiAnalyses.filter((a) => a.patientId !== patientId),
        reports: prev.reports.filter((r) => r.patientId !== patientId),
      };
    });
  };

  const updatePatientStatus = (
    patientId: string,
    status: PatientStatus,
    needsFinancialConsult?: boolean
  ) => {
    setPersisted((prev) => ({
      ...prev,
      patients: prev.patients.map((p) =>
        p.id === patientId
          ? {
              ...p,
              status,
              needsFinancialConsult:
                needsFinancialConsult !== undefined ? needsFinancialConsult : p.needsFinancialConsult,
              updatedAt: new Date().toISOString(),
            }
          : p
      ),
    }));
  };

  const addMedicalRecord = (record: MedicalRecord) => {
    setPersisted((prev) => ({
      ...prev,
      medicalRecords: [record, ...prev.medicalRecords],
    }));
  };

  const addPainAssessment = (assessment: PainAssessment) => {
    setPersisted((prev) => {
      const nextStatus: PatientStatus =
        assessment.recommendedLevel === 'emergency'
          ? 'emergency'
          : assessment.staffConfirmed
          ? 'in_review'
          : 'waiting';
      return {
        ...prev,
        painAssessments: [assessment, ...prev.painAssessments],
        patients: prev.patients.map((p) =>
          p.id === assessment.patientId ? { ...p, status: nextStatus, updatedAt: new Date().toISOString() } : p
        ),
      };
    });
  };

  const confirmPainAssessment = (
    assessmentId: string,
    staffNote: string,
    overrideEmergency?: boolean
  ) => {
    setPersisted((prev) => {
      const target = prev.painAssessments.find((a) => a.id === assessmentId);
      const nextAssessments = prev.painAssessments.map((a) =>
        a.id === assessmentId
          ? {
              ...a,
              staffConfirmed: true,
              staffEvaluationNote: staffNote,
              recommendedLevel: overrideEmergency ? ('emergency' as const) : a.recommendedLevel,
            }
          : a
      );
      const nextPatients = target
        ? prev.patients.map((p) =>
            p.id === target.patientId
              ? {
                  ...p,
                  status: overrideEmergency ? ('emergency' as const) : ('in_review' as const),
                  updatedAt: new Date().toISOString(),
                }
              : p
          )
        : prev.patients;
      return {
        ...prev,
        painAssessments: nextAssessments,
        patients: nextPatients,
      };
    });
  };

  const addVisualObservation = (obs: VisualObservation) => {
    setPersisted((prev) => ({
      ...prev,
      visualObservations: [obs, ...prev.visualObservations],
    }));
  };

  const addTranslation = (entry: TranslationEntry) => {
    setPersisted((prev) => ({
      ...prev,
      translations: [entry, ...prev.translations],
    }));
  };

  const confirmTranslation = (id: string, who: 'patient' | 'staff') => {
    setPersisted((prev) => ({
      ...prev,
      translations: prev.translations.map((t) =>
        t.id === id
          ? {
              ...t,
              patientConfirmed: who === 'patient' ? true : t.patientConfirmed,
              staffConfirmed: who === 'staff' ? true : t.staffConfirmed,
              confirmedAt: new Date().toISOString(),
            }
          : t
      ),
    }));
  };

  const addSavedPhrase = (phrase: SavedPhrase) => {
    setPersisted((prev) => ({
      ...prev,
      savedPhrases: [phrase, ...prev.savedPhrases],
    }));
  };

  const removeSavedPhrase = (id: string) => {
    setPersisted((prev) => ({
      ...prev,
      savedPhrases: prev.savedPhrases.filter((p) => p.id !== id),
    }));
  };

  const addFinancialAssessment = (fa: FinancialAssessment) => {
    setPersisted((prev) => ({
      ...prev,
      financialAssessments: [fa, ...prev.financialAssessments],
      patients: prev.patients.map((p) =>
        p.id === fa.patientId
          ? {
              ...p,
              needsFinancialConsult: fa.socialWorkConsultRequested || p.needsFinancialConsult,
              updatedAt: new Date().toISOString(),
            }
          : p
      ),
    }));
  };

  const toggleFinancialDocument = (faId: string, docId: string) => {
    setPersisted((prev) => ({
      ...prev,
      financialAssessments: prev.financialAssessments.map((fa) => {
        if (fa.id !== faId) return fa;
        const exists = fa.checkedDocuments.includes(docId);
        return {
          ...fa,
          checkedDocuments: exists
            ? fa.checkedDocuments.filter((d) => d !== docId)
            : [...fa.checkedDocuments, docId],
        };
      }),
    }));
  };

  const addAiAnalysis = (analysis: AiComprehensiveAnalysis) => {
    setPersisted((prev) => ({
      ...prev,
      aiAnalyses: [analysis, ...prev.aiAnalyses],
    }));
  };

  const addReport = (report: MedicalReport) => {
    setPersisted((prev) => ({
      ...prev,
      reports: [report, ...prev.reports],
    }));
  };

  const updateSettings = (next: Partial<AppSettings>) => {
    setPersisted((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...next },
    }));
  };

  const resetDemoData = () => {
    const fresh = buildInitialPersistedState();
    setPersisted(fresh);
    setSelectedPatientId(fresh.patients[0]?.id || '');
  };

  return (
    <AppContext.Provider
      value={{
        isLoggedIn,
        currentUserName,
        loginAs,
        logout,
        activeMenu,
        setActiveMenu,
        appMode,
        setAppMode,
        language,
        setLanguage,
        userRole,
        setUserRole,
        selectedPatientId,
        setSelectedPatientId,
        editingPatientId,
        setEditingPatientId,
        selectedPatient,
        patients: persisted.patients,
        medicalRecords: persisted.medicalRecords,
        painAssessments: persisted.painAssessments,
        visualObservations: persisted.visualObservations,
        translations: persisted.translations,
        savedPhrases: persisted.savedPhrases,
        financialAssessments: persisted.financialAssessments,
        aiAnalyses: persisted.aiAnalyses,
        reports: persisted.reports,
        settings: persisted.settings,
        isSupabaseConfigured,
        isAiApiConfigured,
        effectiveMaskPii,
        rolePermission,
        upsertPatient,
        deletePatient,
        updatePatientStatus,
        addMedicalRecord,
        addPainAssessment,
        confirmPainAssessment,
        addVisualObservation,
        addTranslation,
        confirmTranslation,
        addSavedPhrase,
        removeSavedPhrase,
        addFinancialAssessment,
        toggleFinancialDocument,
        addAiAnalysis,
        addReport,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
