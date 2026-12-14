import React, { useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CARE_LEVEL_META, evaluatePainAndTriage } from '../../utils/clinicalLogic';
import { ACCOMPANYING_SYMPTOMS, BODY_PARTS, PAIN_TYPES, RED_FLAG_SYMPTOMS } from '../../utils/i18n';
import { BiText } from '../Common/BilingualLabel';

export const PainAnalysisView: React.FC = () => {
  const {
    selectedPatient,
    painAssessments,
    addPainAssessment,
    confirmPainAssessment,
    rolePermission,
  } = useApp();

  const [nrsScore, setNrsScore] = useState<number>(5);
  const [bodyParts, setBodyParts] = useState<string[]>(['lower_back']);
  const [onsetTime, setOnsetTime] = useState('');
  const [painCause, setPainCause] = useState('');
  const [painTypes, setPainTypes] = useState<string[]>(['throbbing']);
  const [accompanyingSymptoms, setAccompanyingSymptoms] = useState<string[]>([]);
  const [redFlagSymptoms, setRedFlagSymptoms] = useState<string[]>([]);
  const [staffNotesMap, setStaffNotesMap] = useState<Record<string, string>>({});
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  if (!selectedPatient) {
    return <div className="p-6 text-sm text-slate-500">먼저 환자를 선택하거나 등록해 주세요.</div>;
  }

  const toggleItem = (list: string[], setList: (next: string[]) => void, id: string) => {
    setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const previewTriage = evaluatePainAndTriage({
    nrsScore,
    redFlagSymptoms,
    accompanyingSymptoms,
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    addPainAssessment({
      id: `pain-${Date.now()}`,
      patientId: selectedPatient.id,
      nrsScore,
      bodyParts,
      onsetTime: onsetTime.trim() || '미상',
      painCause: painCause.trim() || '환자 설명 대기',
      painTypes,
      accompanyingSymptoms,
      redFlagSymptoms,
      patientSummary: `${previewTriage.summaryKo} / ${previewTriage.summaryVi}`,
      recommendedLevel: previewTriage.recommendedLevel,
      staffReviewRequired: true,
      staffConfirmed: false,
      staffEvaluationNote: '',
      createdAt: new Date().toISOString(),
    });
    setSavedMsg('통증 척도(NRS) 및 증상 기록이 저장되어 의료진 확인 대기열에 반영되었습니다.');
    setTimeout(() => setSavedMsg(null), 3000);
  };

  const patientPains = painAssessments.filter((p) => p.patientId === selectedPatient.id);

  const nrsColor = (score: number) => {
    if (score >= 7) return 'bg-rose-600 text-white border-rose-700';
    if (score >= 4) return 'bg-amber-500 text-white border-amber-600';
    return 'bg-emerald-500 text-white border-emerald-600';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">
          <BiText ko="숫자 통증 척도(NRS) 및 증상 분석" vi="Thang điểm đau (NRS) & Phân tích triệu chứng" />
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          대상 환자: <strong className="text-navy-800">{selectedPatient.fullName}</strong> ({selectedPatient.patientCode})
        </p>
      </div>

      {/* Clinical Safety Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-900">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
        <div>
          <strong>중요 임상 원칙:</strong> 통증 점수(NRS)만으로 응급도를 단독 판단하지 않습니다. 반드시{' '}
          <strong>위험 증상(Red Flag)</strong>과 <strong>의료진 대면 평가</strong>를 함께 고려하여 진료 수준을 결정합니다.
        </div>
      </div>

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          <span>{savedMsg}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        {/* NRS 0-10 Selector */}
        <div>
          <label className="mb-2 block text-sm font-bold text-navy-900">
            1. 숫자 통증 척도 (NRS 0~10점) / Chọn mức độ đau (0-10)
          </label>
          <div className="grid grid-cols-6 gap-2 sm:grid-cols-11">
            {Array.from({ length: 11 }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setNrsScore(i)}
                className={`flex flex-col items-center justify-center rounded-2xl border py-3 text-lg font-extrabold transition ${
                  nrsScore === i
                    ? `${nrsColor(i)} scale-105 shadow-md`
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span>{i}</span>
                <span className="text-[10px] font-normal opacity-80">
                  {i === 0 ? '없음' : i <= 3 ? '경미' : i <= 6 ? '중등' : '극심'}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Body Parts & Onset */}
        <div className="grid gap-5 lg:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-bold text-navy-900">
              2. 통증 부위 선택 / Vị trí đau
            </label>
            <div className="flex flex-wrap gap-2">
              {BODY_PARTS.map((bp) => {
                const active = bodyParts.includes(bp.id);
                return (
                  <button
                    key={bp.id}
                    type="button"
                    onClick={() => toggleItem(bodyParts, setBodyParts, bp.id)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'border-navy-700 bg-navy-700 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {bp.ko} ({bp.vi})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-navy-900">
                3. 통증 발생 시간 / Thời điểm bắt đầu đau
              </label>
              <input
                type="text"
                value={onsetTime}
                onChange={(e) => setOnsetTime(e.target.value)}
                placeholder="예: 오늘 오전 9시경, 3일 전부터"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-navy-900">
                4. 통증 원인 / Nguyên nhân nghi ngờ
              </label>
              <input
                type="text"
                value={painCause}
                onChange={(e) => setPainCause(e.target.value)}
                placeholder="예: 무거운 물건 운반 중, 작업 중 부딪힘, 원인 미상"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-600 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Pain Type */}
        <div>
          <label className="mb-2 block text-sm font-bold text-navy-900">
            5. 통증 유형 / Kiểu đau
          </label>
          <div className="flex flex-wrap gap-2">
            {PAIN_TYPES.map((pt) => {
              const active = painTypes.includes(pt.id);
              return (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => toggleItem(painTypes, setPainTypes, pt.id)}
                  className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                    active
                      ? 'border-mint-600 bg-mint-600 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {pt.ko} · {pt.vi}
                </button>
              );
            })}
          </div>
        </div>

        {/* Accompanying & Red Flag Symptoms */}
        <div className="grid gap-5 lg:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-bold text-navy-900">
              6. 동반 증상 / Triệu chứng đi kèm
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {ACCOMPANYING_SYMPTOMS.map((sym) => (
                <label
                  key={sym.id}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 p-2.5 text-xs hover:bg-slate-50"
                >
                  <input
                    type="checkbox"
                    checked={accompanyingSymptoms.includes(sym.id)}
                    onChange={() => toggleItem(accompanyingSymptoms, setAccompanyingSymptoms, sym.id)}
                    className="h-4 w-4 accent-navy-700"
                  />
                  <span>
                    {sym.ko} <span className="text-slate-400">/ {sym.vi}</span>
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-4">
            <label className="mb-2 flex items-center gap-1.5 text-sm font-bold text-rose-800">
              <AlertTriangle className="h-4 w-4 text-rose-600" />
              <span>7. 위험 증상 확인 (Red Flag) / Dấu hiệu nguy hiểm</span>
            </label>
            <div className="space-y-2">
              {RED_FLAG_SYMPTOMS.map((rf) => (
                <label
                  key={rf.id}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border border-rose-100 bg-white p-2.5 text-xs"
                >
                  <input
                    type="checkbox"
                    checked={redFlagSymptoms.includes(rf.id)}
                    onChange={() => toggleItem(redFlagSymptoms, setRedFlagSymptoms, rf.id)}
                    className="h-4 w-4 accent-rose-600"
                  />
                  <span className="font-medium text-slate-800">
                    {rf.ko} <span className="text-slate-400">/ {rf.vi}</span>
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Live Preview Summary */}
        <div className="rounded-2xl border border-navy-200 bg-navy-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-navy-900">
              <Activity className="h-4 w-4 text-mint-600" />
              <span>자동 상태 요약 및 진료 권장 수준 (의료진 확인 필요)</span>
            </div>
            <span
              className={`rounded-full border px-3 py-1 text-xs font-bold ${
                CARE_LEVEL_META[previewTriage.recommendedLevel].badgeClass
              }`}
            >
              {CARE_LEVEL_META[previewTriage.recommendedLevel].ko}
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-700">{previewTriage.summaryKo}</p>
          <p className="mt-0.5 text-xs text-slate-500">{previewTriage.summaryVi}</p>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="rounded-2xl bg-navy-700 px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-navy-800"
          >
            통증·증상 기록 저장 및 의료진 전달
          </button>
        </div>
      </form>

      {/* Saved Pain Records & Staff Confirmation */}
      <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-base font-bold text-navy-900">
          환자 통증 기록 및 의료진 확인 ({patientPains.length}건)
        </h2>
        {patientPains.map((item) => (
          <div key={item.id} className="rounded-2xl border border-slate-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-navy-700 px-2.5 py-1 text-xs font-bold text-white">
                  NRS {item.nrsScore}/10
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                    CARE_LEVEL_META[item.recommendedLevel].badgeClass
                  }`}
                >
                  {CARE_LEVEL_META[item.recommendedLevel].ko}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    item.staffConfirmed ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {item.staffConfirmed ? '의료진 확인 완료' : '의료진 확인 대기'}
                </span>
              </div>
              <span className="text-xs text-slate-400">
                {new Date(item.createdAt).toLocaleString('ko-KR')}
              </span>
            </div>

            <p className="mt-2 text-xs text-slate-700">{item.patientSummary}</p>
            <div className="mt-1 text-xs text-slate-500">
              발생: {item.onsetTime} · 원인: {item.painCause}
            </div>

            {item.staffConfirmed ? (
              <div className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-900">
                <strong>의료진 확인 소견:</strong> {item.staffEvaluationNote || '이상 소견 확인 및 진료 연계 완료'}
              </div>
            ) : (
              rolePermission.canConfirmMedicalReview && (
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                  <input
                    type="text"
                    value={staffNotesMap[item.id] || ''}
                    onChange={(e) => setStaffNotesMap({ ...staffNotesMap, [item.id]: e.target.value })}
                    placeholder="의료진 평가 및 확인 메모 입력..."
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-navy-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      confirmPainAssessment(
                        item.id,
                        staffNotesMap[item.id] || '활력징후 확인 후 의료진 평가 완료',
                        false
                      )
                    }
                    className="rounded-xl bg-mint-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-mint-700"
                  >
                    의료진 확인 완료
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      confirmPainAssessment(
                        item.id,
                        staffNotesMap[item.id] || '의료진 판단에 따라 응급 평가로 상향',
                        true
                      )
                    }
                    className="rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-700"
                  >
                    응급 상향 지정
                  </button>
                </div>
              )
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
