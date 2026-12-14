import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  Bot,
  Camera,
  FileText,
  HandCoins,
  PlusCircle,
  Shield,
  Stethoscope,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { CareLevel } from '../../types';
import { CARE_LEVEL_META } from '../../utils/clinicalLogic';
import { maskAddress, maskBirthDate, maskPhone } from '../../utils/crypto';
import { BiText } from '../Common/BilingualLabel';

export const PatientDetailView: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    patients,
    medicalRecords,
    painAssessments,
    visualObservations,
    financialAssessments,
    effectiveMaskPii,
    rolePermission,
    userRole,
    currentUserName,
    addMedicalRecord,
    setSelectedPatientId,
  } = useApp();

  const patient = patients.find((p) => p.id === id) || patients[0];

  const [chiefComplaint, setChiefComplaint] = useState('');
  const [staffNotes, setStaffNotes] = useState('');
  const [careLevel, setCareLevel] = useState<CareLevel>('outpatient');

  if (!patient) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        조회할 환자 정보가 없습니다.
      </div>
    );
  }

  const pRecords = medicalRecords.filter((r) => r.patientId === patient.id);
  const pPain = painAssessments.filter((a) => a.patientId === patient.id);
  const pVisual = visualObservations.filter((v) => v.patientId === patient.id);
  const pFinancial = financialAssessments.filter((f) => f.patientId === patient.id);

  const handleAddRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chiefComplaint.trim()) return;
    addMedicalRecord({
      id: `rec-${Date.now()}`,
      patientId: patient.id,
      visitDate: new Date().toISOString(),
      chiefComplaint: chiefComplaint.trim(),
      staffNotes: staffNotes.trim(),
      recommendedCareLevel: careLevel,
      reviewedByRole: userRole,
      reviewedByName: currentUserName,
      reviewedAt: new Date().toISOString(),
    });
    setChiefComplaint('');
    setStaffNotes('');
  };

  const goFeature = (path: string) => {
    setSelectedPatientId(patient.id);
    navigate(path);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/patients')}
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-navy-700 px-2.5 py-0.5 font-mono text-xs font-bold text-white">
                {patient.patientCode}
              </span>
              <h1 className="text-2xl font-bold text-navy-900">{patient.fullName}</h1>
            </div>
            <p className="text-xs text-slate-500">
              인적사항 테이블과 분리 저장된 진료·통증·시각관찰·지원 기록 통합 상세 화면
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => goFeature('/pain')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-navy-800 hover:bg-slate-50"
          >
            <Activity className="h-3.5 w-3.5 text-rose-500" />
            <span>통증 평가</span>
          </button>
          <button
            type="button"
            onClick={() => goFeature('/visual')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-navy-800 hover:bg-slate-50"
          >
            <Camera className="h-3.5 w-3.5 text-mint-600" />
            <span>시각 확인</span>
          </button>
          <button
            type="button"
            onClick={() => goFeature('/financial')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-navy-800 hover:bg-slate-50"
          >
            <HandCoins className="h-3.5 w-3.5 text-amber-600" />
            <span>의료비 지원</span>
          </button>
          <button
            type="button"
            onClick={() => goFeature('/ai-analysis')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-mint-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-mint-700"
          >
            <Bot className="h-3.5 w-3.5" />
            <span>AI 종합 분석</span>
          </button>
          <button
            type="button"
            onClick={() => goFeature('/reports')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-navy-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>PDF 보고서</span>
          </button>
        </div>
      </div>

      {/* Split Layout: Left Patient Info (Encrypted PII) / Right Medical Records */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* 인적사항 카드 */}
        <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="flex items-center gap-2 text-base font-bold text-navy-900">
              <Shield className="h-4 w-4 text-mint-600" />
              <BiText ko="환자 인적사항" vi="Thông tin cá nhân" />
            </h2>
            <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[10px] text-slate-600">
              AES-GCM
            </span>
          </div>

          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">생년월일</dt>
              <dd className="font-semibold text-slate-800">{maskBirthDate(patient.birthDate, effectiveMaskPii)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">연락처</dt>
              <dd className="font-semibold text-slate-800">{maskPhone(patient.phone, effectiveMaskPii)}</dd>
            </div>
            <div>
              <dt className="text-slate-500">거주지</dt>
              <dd className="mt-0.5 font-medium text-slate-800">{maskAddress(patient.address, effectiveMaskPii)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">직장 / 직종</dt>
              <dd className="text-right font-medium text-slate-800">
                {effectiveMaskPii ? '*** (보호됨)' : patient.workplace} · {patient.occupation}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">체류자격 / 만료</dt>
              <dd className="font-medium text-slate-800">
                {patient.visaType} ({patient.visaExpiry || '-'})
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">건강보험 / 산재보험</dt>
              <dd className="font-semibold">
                {patient.hasHealthInsurance ? '건보 O' : '건보 X'} /{' '}
                {patient.hasIndustrialInsurance ? '산재 O' : '산재 X'}
              </dd>
            </div>
          </dl>

          <div className="space-y-2 rounded-2xl bg-slate-50 p-3.5 text-xs">
            <div>
              <span className="font-bold text-navy-800">과거 병력:</span> {patient.pastMedicalHistory || '없음'}
            </div>
            <div>
              <span className="font-bold text-navy-800">복용 약물:</span> {patient.currentMedications || '없음'}
            </div>
            <div className="text-rose-700">
              <span className="font-bold">알레르기:</span> {patient.allergies || '없음'}
            </div>
          </div>
        </div>

        {/* 진료 기록 및 통합 기록 */}
        <div className="space-y-6 lg:col-span-2">
          {rolePermission.canConfirmMedicalReview && (
            <form onSubmit={handleAddRecord} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-navy-900">
                <Stethoscope className="h-4 w-4 text-navy-700" />
                <BiText ko="새 진료 기록 추가 (인적사항과 분리 저장)" vi="Thêm hồ sơ khám mới" />
              </h2>
              <div className="grid gap-3">
                <input
                  type="text"
                  required
                  value={chiefComplaint}
                  onChange={(e) => setChiefComplaint(e.target.value)}
                  placeholder="주 호소 증상 (예: 작업 중 우측 손목 부상 및 붓기)"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-600 focus:outline-none"
                />
                <textarea
                  rows={2}
                  value={staffNotes}
                  onChange={(e) => setStaffNotes(e.target.value)}
                  placeholder="의료진 관찰 소견 및 조치 사항..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-navy-600 focus:outline-none"
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <select
                    value={careLevel}
                    onChange={(e) => setCareLevel(e.target.value as CareLevel)}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-navy-800"
                  >
                    <option value="self_care">경과 관찰</option>
                    <option value="outpatient">외래 진료 권장</option>
                    <option value="urgent">신속 진료 필요</option>
                    <option value="emergency">응급 평가 필요</option>
                  </select>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-navy-700 px-4 py-2 text-xs font-bold text-white hover:bg-navy-800"
                  >
                    <PlusCircle className="h-4 w-4" />
                    <span>진료 기록 저장</span>
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Medical Records List */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <h3 className="mb-3 text-base font-bold text-navy-900">
              진료 기록 ({pRecords.length}건) · 통증 평가 ({pPain.length}건) · 시각 관찰 ({pVisual.length}건) · 경제 평가 ({pFinancial.length}건)
            </h3>
            <div className="space-y-3">
              {pRecords.map((rec) => (
                <div key={rec.id} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-navy-800">
                      {new Date(rec.visitDate).toLocaleString('ko-KR')} · {rec.reviewedByName}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        CARE_LEVEL_META[rec.recommendedCareLevel].badgeClass
                      }`}
                    >
                      {CARE_LEVEL_META[rec.recommendedCareLevel].ko}
                    </span>
                  </div>
                  <div className="mt-2 text-sm font-semibold text-navy-900">{rec.chiefComplaint}</div>
                  {rec.staffNotes && <p className="mt-1 text-xs text-slate-600">{rec.staffNotes}</p>}
                </div>
              ))}
              {pRecords.length === 0 && (
                <p className="text-xs text-slate-400">아직 등록된 진료 기록이 없습니다.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
