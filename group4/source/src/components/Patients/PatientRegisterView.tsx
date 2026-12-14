import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Lock, Save, ShieldCheck, UserPlus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { Patient } from '../../types';
import { generatePatientCode } from '../../utils/clinicalLogic';
import { BiText } from '../Common/BilingualLabel';

export const PatientRegisterView: React.FC = () => {
  const {
    patients,
    editingPatientId,
    setEditingPatientId,
    upsertPatient,
    rolePermission,
  } = useApp();
  const navigate = useNavigate();

  const editingTarget = editingPatientId
    ? patients.find((p) => p.id === editingPatientId)
    : undefined;

  const [form, setForm] = useState({
    fullName: '',
    birthDate: '',
    gender: 'male' as Patient['gender'],
    nationality: 'Vietnam',
    phone: '',
    address: '',
    workplace: '',
    occupation: '',
    visaType: 'E-9 (비전문취업)',
    visaExpiry: '',
    hasHealthInsurance: false,
    hasIndustrialInsurance: false,
    pastMedicalHistory: '',
    currentMedications: '',
    allergies: '',
    privacyConsent: false,
    needsFinancialConsult: false,
  });

  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    if (editingTarget) {
      setForm({
        fullName: editingTarget.fullName,
        birthDate: editingTarget.birthDate,
        gender: editingTarget.gender,
        nationality: editingTarget.nationality,
        phone: editingTarget.phone,
        address: editingTarget.address,
        workplace: editingTarget.workplace,
        occupation: editingTarget.occupation,
        visaType: editingTarget.visaType,
        visaExpiry: editingTarget.visaExpiry,
        hasHealthInsurance: editingTarget.hasHealthInsurance,
        hasIndustrialInsurance: editingTarget.hasIndustrialInsurance,
        pastMedicalHistory: editingTarget.pastMedicalHistory,
        currentMedications: editingTarget.currentMedications,
        allergies: editingTarget.allergies,
        privacyConsent: editingTarget.privacyConsent,
        needsFinancialConsult: editingTarget.needsFinancialConsult,
      });
    }
  }, [editingTarget]);

  const previewCode = editingTarget ? editingTarget.patientCode : generatePatientCode(patients);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.privacyConsent) return;

    const now = new Date().toISOString();
    const patient: Patient = {
      id: editingTarget ? editingTarget.id : `pat-${Date.now()}`,
      patientCode: previewCode,
      fullName: form.fullName.trim(),
      birthDate: form.birthDate,
      gender: form.gender,
      nationality: form.nationality.trim() || 'Vietnam',
      phone: form.phone.trim(),
      address: form.address.trim(),
      workplace: form.workplace.trim(),
      occupation: form.occupation.trim(),
      visaType: form.visaType,
      visaExpiry: form.visaExpiry,
      hasHealthInsurance: form.hasHealthInsurance,
      hasIndustrialInsurance: form.hasIndustrialInsurance,
      pastMedicalHistory: form.pastMedicalHistory.trim(),
      currentMedications: form.currentMedications.trim(),
      allergies: form.allergies.trim(),
      privacyConsent: form.privacyConsent,
      privacyConsentAt: editingTarget?.privacyConsentAt || now,
      status: editingTarget?.status || 'waiting',
      needsFinancialConsult: form.needsFinancialConsult,
      isDemoData: false,
      createdAt: editingTarget?.createdAt || now,
      updatedAt: now,
    };

    await upsertPatient(patient);
    setEditingPatientId(null);
    setSavedNotice(`${patient.patientCode} (${patient.fullName}) 환자 정보가 암호화되어 저장되었습니다.`);
    setTimeout(() => {
      navigate(`/patients/${patient.id}`);
    }, 600);
  };

  if (!rolePermission.canEditPatient) {
    return (
      <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        현재 역할({rolePermission.labelKo})은 환자 인적사항 등록/수정 권한이 제한되어 있습니다. 의사 또는 간호사 역할로 전환해 주세요.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">
            <BiText
              ko={editingTarget ? '환자 인적사항 수정' : '신규 환자 등록'}
              vi={editingTarget ? 'Cập nhật hồ sơ bệnh nhân' : 'Đăng ký bệnh nhân mới'}
            />
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            환자 고유 관리번호가 자동 생성되며, 인적사항과 진료기록은 분리되어 안전하게 저장됩니다.
          </p>
        </div>

        <div className="rounded-2xl border border-navy-200 bg-navy-50 px-4 py-2 text-right">
          <div className="text-[11px] font-semibold text-navy-600">자동 생성 환자번호 / Mã BN</div>
          <div className="font-mono text-base font-bold text-navy-900">{previewCode}</div>
        </div>
      </div>

      {savedNotice && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          <span>{savedNotice}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: 기본 인적사항 */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
            <UserPlus className="h-5 w-5 text-navy-700" />
            <h2 className="text-base font-bold text-navy-900">
              <BiText ko="1. 기본 인적사항" vi="1. Thông tin cá nhân" />
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                이름 / Họ và tên <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="예: NGUYEN VAN A"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                생년월일 / Ngày sinh <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                required
                value={form.birthDate}
                onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">성별 / Giới tính</label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value as Patient['gender'] })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-600 focus:outline-none"
              >
                <option value="male">남성 / Nam</option>
                <option value="female">여성 / Nữ</option>
                <option value="other">기타 / Khác</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">국적 / Quốc tịch</label>
              <input
                type="text"
                value={form.nationality}
                onChange={(e) => setForm({ ...form, nationality: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                연락처 / Số điện thoại <span className="text-rose-500">*</span>
              </label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="010-0000-0000"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                한국 거주지 주소 / Địa chỉ cư trú <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="시/구/동 주소 입력"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-600 focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Section 2: 직장·체류·보험 정보 */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
            <ShieldCheck className="h-5 w-5 text-mint-600" />
            <h2 className="text-base font-bold text-navy-900">
              <BiText ko="2. 직장 · 체류 자격 · 보험 가입 여부" vi="2. Nơi làm việc · Thị thực · Bảo hiểm" />
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">직장명 / Nơi làm việc</label>
              <input
                type="text"
                value={form.workplace}
                onChange={(e) => setForm({ ...form, workplace: e.target.value })}
                placeholder="예: (주)OOO 공장"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">직종 / Ngành nghề</label>
              <input
                type="text"
                value={form.occupation}
                onChange={(e) => setForm({ ...form, occupation: e.target.value })}
                placeholder="예: 제조업, 건설업, 농축산업"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">체류 자격 / Loại thị thực</label>
              <select
                value={form.visaType}
                onChange={(e) => setForm({ ...form, visaType: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-600 focus:outline-none"
              >
                <option value="E-9 (비전문취업)">E-9 (비전문취업)</option>
                <option value="E-7 (특정활동)">E-7 (특정활동)</option>
                <option value="H-2 (방문취업)">H-2 (방문취업)</option>
                <option value="F-2 / F-5 / F-6 (거주·영주·결혼)">F-2 / F-5 / F-6</option>
                <option value="G-1 (기타·인도적/산재체류)">G-1 (기타·산재치료)</option>
                <option value="미등록 / 체류기간 만료">미등록 / 체류기간 만료</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">체류 만료일 / Hạn cư trú</label>
              <input
                type="date"
                value={form.visaExpiry}
                onChange={(e) => setForm({ ...form, visaExpiry: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <label className="flex cursor-pointer items-center gap-2.5 rounded-2xl border border-slate-200 p-3.5 hover:bg-slate-50">
              <input
                type="checkbox"
                checked={form.hasHealthInsurance}
                onChange={(e) => setForm({ ...form, hasHealthInsurance: e.target.checked })}
                className="h-4 w-4 accent-navy-700"
              />
              <div>
                <div className="text-xs font-bold text-navy-900">건강보험 가입</div>
                <div className="text-[11px] text-slate-500">Bảo hiểm y tế (BHYT)</div>
              </div>
            </label>

            <label className="flex cursor-pointer items-center gap-2.5 rounded-2xl border border-slate-200 p-3.5 hover:bg-slate-50">
              <input
                type="checkbox"
                checked={form.hasIndustrialInsurance}
                onChange={(e) => setForm({ ...form, hasIndustrialInsurance: e.target.checked })}
                className="h-4 w-4 accent-navy-700"
              />
              <div>
                <div className="text-xs font-bold text-navy-900">산재보험 가입</div>
                <div className="text-[11px] text-slate-500">Bảo hiểm tai nạn lao động</div>
              </div>
            </label>

            <label className="flex cursor-pointer items-center gap-2.5 rounded-2xl border border-slate-200 p-3.5 hover:bg-slate-50">
              <input
                type="checkbox"
                checked={form.needsFinancialConsult}
                onChange={(e) => setForm({ ...form, needsFinancialConsult: e.target.checked })}
                className="h-4 w-4 accent-mint-600"
              />
              <div>
                <div className="text-xs font-bold text-navy-900">의료비 상담 필요</div>
                <div className="text-[11px] text-slate-500">Cần tư vấn viện phí</div>
              </div>
            </label>
          </div>
        </section>

        {/* Section 3: 기초 의학 정보 */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="mb-4 text-base font-bold text-navy-900">
            <BiText ko="3. 과거 병력 · 복용 약물 · 알레르기" vi="3. Tiền sử bệnh · Thuốc đang dùng · Dị ứng" />
          </h2>
          <div className="grid gap-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">과거 병력 / Tiền sử bệnh lý</label>
              <textarea
                rows={2}
                value={form.pastMedicalHistory}
                onChange={(e) => setForm({ ...form, pastMedicalHistory: e.target.value })}
                placeholder="예: 고혈압, 당뇨, 과거 수술력 등"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-navy-600 focus:outline-none"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">현재 복용 약물 / Thuốc đang sử dụng</label>
                <input
                  type="text"
                  value={form.currentMedications}
                  onChange={(e) => setForm({ ...form, currentMedications: e.target.value })}
                  placeholder="없으면 '없음' 입력"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">약물/음식 알레르기 / Dị ứng</label>
                <input
                  type="text"
                  value={form.allergies}
                  onChange={(e) => setForm({ ...form, allergies: e.target.value })}
                  placeholder="예: 페니실린, 진통제 등"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-600 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Privacy Consent */}
        <div className="rounded-3xl border border-navy-200 bg-navy-50/60 p-5">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              required
              checked={form.privacyConsent}
              onChange={(e) => setForm({ ...form, privacyConsent: e.target.checked })}
              className="mt-1 h-4 w-4 accent-navy-700"
            />
            <div className="text-xs leading-relaxed text-slate-700">
              <div className="flex items-center gap-1.5 font-bold text-navy-900">
                <Lock className="h-3.5 w-3.5 text-mint-600" />
                <span>[필수] 개인정보 수집·암호화 저장 및 의료지원 목적 이용 동의</span>
              </div>
              <p className="mt-1">
                환자의 연락처·거주지·직장 정보는 AES-256 암호화 보호 처리되며, 진료 상담 및 의료비 지원 연계 목적 외에는 사용되지 않습니다. (Thông tin cá nhân được mã hóa bảo mật và chỉ sử dụng cho mục đích hỗ trợ y tế.)
              </p>
            </div>
          </label>
        </div>

        <div className="flex justify-end gap-3">
          {editingTarget && (
            <button
              type="button"
              onClick={() => {
                setEditingPatientId(null);
                navigate('/patients');
              }}
              className="rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              취소
            </button>
          )}
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-2xl bg-navy-700 px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-navy-800"
          >
            <Save className="h-4 w-4" />
            <span>{editingTarget ? '환자 정보 수정 저장' : '환자 등록 및 저장'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
