import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bot,
  CheckCircle2,
  FileText,
  Phone,
  ShieldAlert,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CARE_LEVEL_META, generateAiComprehensiveAnalysis } from '../../utils/clinicalLogic';
import { ApiStatusBanner, BiText } from '../Common/BilingualLabel';

export const AiAnalysisView: React.FC = () => {
  const {
    selectedPatient,
    painAssessments,
    visualObservations,
    translations,
    financialAssessments,
    aiAnalyses,
    addAiAnalysis,
    settings,
    isAiApiConfigured,
  } = useApp();
  const navigate = useNavigate();

  const [isGenerating, setIsGenerating] = useState(false);

  if (!selectedPatient) {
    return <div className="p-6 text-sm text-slate-500">먼저 환자를 선택해 주세요.</div>;
  }

  const pPains = painAssessments.filter((p) => p.patientId === selectedPatient.id);
  const pVisuals = visualObservations.filter((v) => v.patientId === selectedPatient.id);
  const pTranslations = translations.filter((t) => t.patientId === selectedPatient.id);
  const pFinancials = financialAssessments.filter((f) => f.patientId === selectedPatient.id);
  const latestAnalysis = aiAnalyses.find((a) => a.patientId === selectedPatient.id);

  const handleRunAnalysis = async () => {
    setIsGenerating(true);
    try {
      const result = await generateAiComprehensiveAnalysis({
        patient: selectedPatient,
        painAssessments: pPains,
        visualObservations: pVisuals,
        translations: pTranslations,
        financialAssessments: pFinancials,
        geminiApiKey: settings.geminiApiKey,
      });
      addAiAnalysis(result);
    } finally {
      setIsGenerating(false);
    }
  };

  const speakVietnamese = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'vi-VN';
    utter.rate = 0.95;
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">
            <BiText ko="AI 종합 분석 (의료진 판단 보조)" vi="Phân tích tổng hợp AI (Hỗ trợ quyết định)" />
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            대상 환자: <strong className="text-navy-800">{selectedPatient.fullName}</strong> ({selectedPatient.patientCode}) · 통증 {pPains.length}건, 시각 {pVisuals.length}건, 번역 {pTranslations.length}건, 경제지원 {pFinancials.length}건 통합
          </p>
        </div>

        <button
          type="button"
          disabled={isGenerating}
          onClick={() => void handleRunAnalysis()}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-navy-700 to-mint-600 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:opacity-95 disabled:opacity-60"
        >
          <Sparkles className="h-4 w-4" />
          <span>{isGenerating ? '종합 분석 생성 중...' : '9항목 AI 종합 분석 생성'}</span>
        </button>
      </div>

      {/* Crucial Non-Diagnostic Disclaimer */}
      <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-900">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
        <div>
          <strong>AI 역할 제한 고지:</strong> AI는 의학적 진단 및 처방을 하지 않으며, 환자의 다차원 정보를 정리하여{' '}
          <strong>의료진의 판단을 보조하는 역할만 수행</strong>합니다. 최종 진단·처방은 반드시 의료진이 결정합니다.
        </div>
      </div>

      {!isAiApiConfigured && (
        <ApiStatusBanner
          mode="demo"
          title="구조화 로컬 예시 AI 분석 모드"
          description="외부 Gemini API 키가 설정되지 않아 환자의 실제 입력 데이터를 취합한 로컬 규칙 기반 예시 분석을 생성합니다."
        />
      )}

      {!latestAnalysis ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <Bot className="mx-auto h-10 w-10 text-navy-600" />
          <h2 className="mt-3 text-base font-bold text-navy-900">종합 분석을 생성해 주세요</h2>
          <p className="mt-1 text-xs text-slate-500">
            우측 상단의 &lsquo;9항목 AI 종합 분석 생성&rsquo; 버튼을 누르면 환자 상태 요약부터 베트남어 안내문까지 즉시 생성됩니다.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-navy-200 bg-navy-50 px-4 py-2.5 text-xs">
            <span className="font-semibold text-navy-900">
              생성 시각: {new Date(latestAnalysis.createdAt).toLocaleString('ko-KR')} ·{' '}
              {latestAnalysis.isMockAi ? '로컬 구조화 예시 분석' : 'Gemini API 연동 분석'}
            </span>
            <button
              type="button"
              onClick={() => navigate('/reports')}
              className="inline-flex items-center gap-1 rounded-xl bg-navy-700 px-3 py-1.5 text-xs font-bold text-white"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>PDF 보고서로 이동</span>
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {/* 1. 환자 현재 상태 요약 */}
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="text-sm font-bold text-navy-900">1. 환자 현재 상태 요약</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-700">
                {latestAnalysis.currentStatusSummary}
              </p>
            </div>

            {/* 4. 권장 의료기관 방문 및 진료 수준 */}
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="text-sm font-bold text-navy-900">4. 권장 의료기관 방문 및 진료 수준</h3>
              <div className="mt-2">
                <span
                  className={`inline-block rounded-full border px-3 py-1 text-xs font-bold ${
                    CARE_LEVEL_META[latestAnalysis.recommendedCareGuidance.level].badgeClass
                  }`}
                >
                  {CARE_LEVEL_META[latestAnalysis.recommendedCareGuidance.level].ko}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {latestAnalysis.recommendedCareGuidance.reason}
              </p>
            </div>

            {/* 2. 주요 증상 정리 */}
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="text-sm font-bold text-navy-900">2. 주요 증상 및 통증·시각 기록 정리</h3>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                {latestAnalysis.mainSymptomsSummary.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 3. 의료진 확인 필요 사항 */}
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="text-sm font-bold text-navy-900">3. 의료진 확인 필요 사항</h3>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                {latestAnalysis.staffCheckpoints.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 5. 추가로 확인해야 할 질문 */}
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="text-sm font-bold text-navy-900">5. 추가로 확인해야 할 문진 질문 (한·베)</h3>
              <div className="mt-2 space-y-2">
                {latestAnalysis.additionalQuestions.map((q, idx) => (
                  <div key={idx} className="rounded-xl bg-slate-50 p-2.5 text-xs">
                    <div className="font-semibold text-navy-900">{q.ko}</div>
                    <div className="mt-0.5 text-mint-700">{q.vi}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* 6 & 7. 경제적 지원 제도 및 상담기관 */}
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="text-sm font-bold text-navy-900">6·7. 경제적 지원 가능 제도 및 상담기관</h3>
              <ul className="mt-2 space-y-1 text-xs text-slate-700">
                {latestAnalysis.eligibleFinancialPrograms.map((prog, idx) => (
                  <li key={idx}>• {prog}</li>
                ))}
              </ul>
              <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-3">
                {latestAnalysis.counselingContacts.map((c) => (
                  <div key={c.phone} className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-navy-800">{c.name}</span>
                    <a
                      href={`tel:${c.phone}`}
                      className="inline-flex items-center gap-1 font-bold text-mint-700 hover:underline"
                    >
                      <Phone className="h-3 w-3" />
                      {c.phone}
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 8. 환자에게 전달할 베트남어 안내문 */}
          <div className="rounded-3xl border border-mint-200 bg-mint-50/50 p-6 shadow-xs">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-sm font-bold text-navy-900">
                8. 환자에게 전달할 베트남어 안내문 (Hướng dẫn dành cho bệnh nhân)
              </h3>
              <button
                type="button"
                onClick={() => speakVietnamese(latestAnalysis.patientGuideVietnamese)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-mint-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-mint-700"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>베트남어 음성 안내</span>
              </button>
            </div>
            <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-navy-900">
              {latestAnalysis.patientGuideVietnamese}
            </pre>
          </div>

          {/* 9. 의료진용 종합 보고서 */}
          <div className="rounded-3xl border border-navy-200 bg-white p-6 shadow-xs">
            <h3 className="mb-2 text-sm font-bold text-navy-900">9. 의료진용 종합 보고서</h3>
            <pre className="whitespace-pre-wrap rounded-2xl bg-slate-50 p-4 font-sans text-xs leading-relaxed text-slate-800">
              {latestAnalysis.staffComprehensiveReport}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
