import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  HandCoins,
  HeartHandshake,
  PhoneCall,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  COUNSELING_AGENCIES,
  matchFinancialPrograms,
  REQUIRED_SUPPORT_DOCUMENTS,
} from '../../utils/clinicalLogic';
import { BiText } from '../Common/BilingualLabel';

export const FinancialSupportView: React.FC = () => {
  const {
    selectedPatient,
    financialAssessments,
    addFinancialAssessment,
    toggleFinancialDocument,
  } = useApp();

  const [estimatedMedicalCost, setEstimatedMedicalCost] = useState<number>(800000);
  const [monthlyIncome, setMonthlyIncome] = useState<number>(1800000);
  const [householdSize, setHouseholdSize] = useState<number>(1);
  const [unpaidWages, setUnpaidWages] = useState<boolean>(false);
  const [unpaidWagesAmount, setUnpaidWagesAmount] = useState<number>(0);
  const [workRelatedInjury, setWorkRelatedInjury] = useState<boolean>(false);
  const [socialWorkConsultRequested, setSocialWorkConsultRequested] = useState<boolean>(true);
  const [counselingCenterNotes, setCounselingCenterNotes] = useState<string>('');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  if (!selectedPatient) {
    return <div className="p-6 text-sm text-slate-500">먼저 환자를 선택해 주세요.</div>;
  }

  const livePrograms = matchFinancialPrograms({
    patient: selectedPatient,
    estimatedMedicalCost,
    monthlyIncome,
    householdSize,
    unpaidWages,
    workRelatedInjury,
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    addFinancialAssessment({
      id: `fin-${Date.now()}`,
      patientId: selectedPatient.id,
      estimatedMedicalCost,
      monthlyIncome,
      householdSize,
      unpaidWages,
      unpaidWagesAmount: unpaidWages ? unpaidWagesAmount : 0,
      workRelatedInjury,
      eligiblePrograms: livePrograms,
      checkedDocuments: [],
      socialWorkConsultRequested,
      counselingCenterNotes: counselingCenterNotes.trim(),
      createdAt: new Date().toISOString(),
    });
    setSavedMsg('의료비 및 경제적 지원 평가가 저장되어 사회사업팀 상담 및 보고서에 반영되었습니다.');
    setTimeout(() => setSavedMsg(null), 3000);
  };

  const patientFinancials = financialAssessments.filter((f) => f.patientId === selectedPatient.id);
  const latestFinancial = patientFinancials[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">
          <BiText ko="의료비 및 경제적 지원 시스템" vi="Hệ thống Hỗ trợ Viện phí & Tài chính" />
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          대상 환자: <strong className="text-navy-800">{selectedPatient.fullName}</strong> · 건강보험(
          {selectedPatient.hasHealthInsurance ? '가입' : '미가입'}) · 산재보험(
          {selectedPatient.hasIndustrialInsurance ? '가입' : '미가입'})
        </p>
      </div>

      {/* Reference Disclaimer */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-950">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <div>
          <strong>참고 안내 고지:</strong> 본 시스템의 의료비 지원 가능성 분석은 참고 정보로만 제공되며,{' '}
          <strong>지원 자격을 자동 확정하지 않습니다.</strong> 최종 지원 자격과 신청 절차는 반드시 해당 기관(129, 1345, 1577-0071) 및 병원 사회사업팀에서 공식 확인하시기 바랍니다.
        </div>
      </div>

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          <span>{savedMsg}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Economic Assessment Input */}
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5"
        >
          <h2 className="flex items-center gap-2 text-base font-bold text-navy-900">
            <HandCoins className="h-5 w-5 text-mint-600" />
            <span>1. 경제적 상황 및 부담 입력</span>
          </h2>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              예상 의료비 부담 금액 (원) / Chi phí y tế dự kiến (KRW)
            </label>
            <input
              type="number"
              min={0}
              step={50000}
              value={estimatedMedicalCost}
              onChange={(e) => setEstimatedMedicalCost(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-navy-900"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">월 소득 (원)</label>
              <input
                type="number"
                min={0}
                step={100000}
                value={monthlyIncome}
                onChange={(e) => setMonthlyIncome(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">국내 가구원 수 (명)</label>
              <input
                type="number"
                min={1}
                max={10}
                value={householdSize}
                onChange={(e) => setHouseholdSize(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 p-3 text-xs">
              <input
                type="checkbox"
                checked={workRelatedInjury}
                onChange={(e) => setWorkRelatedInjury(e.target.checked)}
                className="h-4 w-4 accent-navy-700"
              />
              <span className="font-semibold text-navy-900">작업 중 사고·질병(산재보험 적용 검토 필요)</span>
            </label>

            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 p-3 text-xs">
              <input
                type="checkbox"
                checked={unpaidWages}
                onChange={(e) => setUnpaidWages(e.target.checked)}
                className="h-4 w-4 accent-rose-600"
              />
              <span className="font-semibold text-rose-800">임금체불 발생 여부 (Nợ lương)</span>
            </label>

            {unpaidWages && (
              <input
                type="number"
                min={0}
                step={100000}
                value={unpaidWagesAmount}
                onChange={(e) => setUnpaidWagesAmount(Number(e.target.value))}
                placeholder="체불 추정 금액 (원)"
                className="w-full rounded-xl border border-rose-200 bg-rose-50/40 px-3 py-2 text-xs"
              />
            )}

            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-mint-200 bg-mint-50/40 p-3 text-xs">
              <input
                type="checkbox"
                checked={socialWorkConsultRequested}
                onChange={(e) => setSocialWorkConsultRequested(e.target.checked)}
                className="h-4 w-4 accent-mint-600"
              />
              <span className="font-bold text-mint-800">의료기관 사회사업팀 상담 연계 요청</span>
            </label>
          </div>

          <textarea
            rows={2}
            value={counselingCenterNotes}
            onChange={(e) => setCounselingCenterNotes(e.target.value)}
            placeholder="추가 경제 상황 메모 (송금 부담, 사업장 협조 여부 등)..."
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs"
          />

          <button
            type="submit"
            className="w-full rounded-2xl bg-navy-700 py-3 text-sm font-bold text-white shadow-md hover:bg-navy-800"
          >
            경제적 지원 평가 저장
          </button>
        </form>

        {/* Right: Matched Programs & Agencies */}
        <div className="space-y-6 lg:col-span-7">
          {/* Matched Programs */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-navy-900">
              <HeartHandshake className="h-5 w-5 text-navy-700" />
              <span>2. 참고 가능 의료비 지원 제도 안내 ({livePrograms.length}건)</span>
            </h2>
            <div className="space-y-3">
              {livePrograms.map((prog) => (
                <div key={prog.id} className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm font-bold text-navy-900">{prog.titleKo}</div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        prog.priority === 'high'
                          ? 'bg-mint-100 text-mint-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {prog.priority === 'high' ? '우선 검토 참고' : '참고 안내'}
                    </span>
                  </div>
                  <div className="text-xs font-medium text-mint-700">{prog.titleVi}</div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{prog.descriptionKo}</p>
                  <div className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-[11px] font-medium text-navy-800">
                    검토 사유: {prog.eligibilityReasonKo}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Official Counseling Agencies */}
          <div className="rounded-3xl border border-navy-200 bg-navy-900 p-6 text-white shadow-md">
            <h2 className="mb-3 flex items-center gap-2 text-base font-bold">
              <PhoneCall className="h-5 w-5 text-mint-400" />
              <span>3. 외국인 노동자 공식 상담기관 연결 (공식 자격 확인)</span>
            </h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {COUNSELING_AGENCIES.map((agency) => (
                <div key={agency.phone} className="flex flex-col justify-between rounded-2xl bg-navy-800 p-4">
                  <div>
                    <div className="text-xs font-semibold text-mint-300">{agency.nameKo}</div>
                    <div className="mt-1 text-2xl font-extrabold tracking-tight text-white">
                      {agency.phone}
                    </div>
                    <p className="mt-2 text-[11px] leading-snug text-slate-300">{agency.roleKo}</p>
                  </div>
                  <a
                    href={`tel:${agency.phone}`}
                    className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-xl bg-mint-500 px-3 py-2 text-xs font-bold text-white hover:bg-mint-600"
                  >
                    <PhoneCall className="h-3.5 w-3.5" />
                    <span>전화 연결</span>
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Required Document Checklist */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-navy-900">
              <ClipboardList className="h-5 w-5 text-navy-700" />
              <span>4. 지원 신청 필요 서류 안내 체크리스트</span>
            </h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {REQUIRED_SUPPORT_DOCUMENTS.map((doc) => {
                const checked = latestFinancial?.checkedDocuments.includes(doc.id) ?? false;
                return (
                  <label
                    key={doc.id}
                    className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs ${
                      checked ? 'border-mint-400 bg-mint-50/50' : 'border-slate-200'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={!latestFinancial}
                      onChange={() => latestFinancial && toggleFinancialDocument(latestFinancial.id, doc.id)}
                      className="mt-0.5 h-4 w-4 accent-mint-600"
                    />
                    <div>
                      <div className="font-semibold text-navy-900">{doc.ko}</div>
                      <div className="text-[11px] text-slate-500">{doc.vi}</div>
                    </div>
                  </label>
                );
              })}
            </div>
            {!latestFinancial && (
              <p className="mt-2 text-[11px] text-slate-400">
                * 먼저 왼쪽의 &lsquo;경제적 지원 평가 저장&rsquo;을 누르면 환자별 서류 준비 현황을 체크할 수 있습니다.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
