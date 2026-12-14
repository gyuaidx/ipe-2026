import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  HeartHandshake,
  Languages,
  Lock,
  ShieldCheck,
  Stethoscope,
  User,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { UserRole } from '../../types';
import { ROLE_PERMISSIONS } from '../../utils/i18n';
import { BrandLogo } from '../Common/BrandLogo';

export const LoginSelectView: React.FC = () => {
  const { loginAs, patients, selectedPatientId, setSelectedPatientId, language, setLanguage } = useApp();
  const navigate = useNavigate();

  const [staffRole, setStaffRole] = useState<UserRole>('doctor');
  const [staffName, setStaffName] = useState('김민준');
  const [staffCode, setStaffCode] = useState('MED-2026');
  const [patientChoiceId, setPatientChoiceId] = useState(selectedPatientId || patients[0]?.id || '');

  const handleStaffLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginAs(staffRole, `${staffName.trim() || '담당자'}`, 'staff');
    navigate('/dashboard');
  };

  const handlePatientEnter = () => {
    const chosen = patients.find((p) => p.id === patientChoiceId) || patients[0];
    if (chosen) {
      setSelectedPatientId(chosen.id);
      loginAs('patient', chosen.fullName, 'patient', chosen.id);
    } else {
      loginAs('patient', '베트남 환자', 'patient');
    }
    navigate('/patient-portal');
  };

  const staffRoles: Array<{
    role: UserRole;
    title: string;
    desc: string;
    icon: React.FC<{ className?: string }>;
  }> = [
    { role: 'doctor', title: '의사 (전문의/당직의)', desc: '진료 확인, 응급 평가, 종합 보고서 서명', icon: Stethoscope },
    { role: 'nurse', title: '간호사 (트리아지)', desc: '초진 문진, 통증 척도 및 환부 상태 확인', icon: ShieldCheck },
    { role: 'social_worker', title: '의료사회복지사', desc: '의료비 지원, 산재·긴급복지(129) 연계', icon: HeartHandshake },
    { role: 'interpreter', title: '의료 통역사', desc: '한-베 번역 및 중요 설명 양방향 확인', icon: Languages },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-900 via-navy-800 to-slate-900 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        {/* Top Bar */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <BrandLogo size="lg" theme="dark" />
            <p className="text-sm text-slate-300">
              베트남 국적 외국인 노동자 통합 의료·통역·경제지원 플랫폼 / Hệ thống Hỗ trợ Y tế Toàn diện
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-xl bg-white/10 p-1 backdrop-blur-xs">
            {(['ko', 'vi', 'both'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLanguage(lang)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  language === lang ? 'bg-mint-500 text-white' : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                {lang === 'ko' ? '한국어' : lang === 'vi' ? 'Tiếng Việt' : '한·베 동시'}
              </button>
            ))}
          </div>
        </div>

        {/* Main Two-Column Selection Cards */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Card 1: Staff / Admin Login */}
          <form
            onSubmit={handleStaffLogin}
            className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8"
          >
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-700">
                <Stethoscope className="h-3.5 w-3.5" />
                의료진·기관 관리자 전용 (Staff Portal)
              </div>
              <h2 className="text-xl font-bold text-navy-900">의료진 및 지원인력 로그인</h2>
              <p className="mt-1 text-sm text-slate-500">
                역할별 접근 권한(RBAC)에 따라 환자 개인정보 마스킹 및 승인 권한이 적용됩니다.
              </p>

              {/* Role Selection */}
              <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {staffRoles.map(({ role, title, desc, icon: Icon }) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setStaffRole(role)}
                    className={`flex items-start gap-2.5 rounded-2xl border p-3 text-left transition ${
                      staffRole === role
                        ? 'border-navy-600 bg-navy-50 ring-2 ring-navy-600/20'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <Icon
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        staffRole === role ? 'text-navy-700' : 'text-slate-400'
                      }`}
                    />
                    <div>
                      <div className="text-xs font-bold text-navy-900">{title}</div>
                      <div className="mt-0.5 text-[11px] leading-snug text-slate-500">{desc}</div>
                    </div>
                  </button>
                ))}
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">담당자 성명</label>
                  <input
                    type="text"
                    value={staffName}
                    onChange={(e) => setStaffName(e.target.value)}
                    placeholder="예: 김민준"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-600 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">기관 사번 / 데모코드</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={staffCode}
                      onChange={(e) => setStaffCode(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm focus:border-navy-600 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                <span className="font-semibold text-navy-800">
                  선택된 권한({ROLE_PERMISSIONS[staffRole].labelKo}):
                </span>{' '}
                {ROLE_PERMISSIONS[staffRole].canViewUnmaskedPii
                  ? '개인정보 열람 가능'
                  : '개인정보 자동 마스킹 보호'}
                {' · '}
                {ROLE_PERMISSIONS[staffRole].canConfirmMedicalReview ? '진료 확인 가능' : '보조 열람 전용'}
              </div>
            </div>

            <button
              type="submit"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-navy-700 px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-navy-800"
            >
              <span>의료진 대시보드로 입장</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Card 2: Patient Self-Service Portal */}
          <div className="flex flex-col justify-between rounded-3xl border border-mint-200 bg-gradient-to-b from-white to-mint-50/50 p-6 shadow-xl sm:p-8">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-mint-100 px-3 py-1 text-xs font-semibold text-mint-700">
                <User className="h-3.5 w-3.5" />
                베트남 외국인 환자 전용 (Dành cho Bệnh nhân)
              </div>
              <h2 className="text-xl font-bold text-navy-900">
                환자용 간편 상담 화면
                <span className="mt-0.5 block text-sm font-semibold text-mint-700">
                  Màn hình hỗ trợ đơn giản dành cho bệnh nhân Việt Nam
                </span>
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                큰 버튼과 쉬운 아이콘, 한국어·베트남어 동시 안내를 통해 자신의 통증과 증상을 쉽게 전달할 수 있습니다.
              </p>

              {/* Patient Selection */}
              <div className="mt-5 rounded-2xl border border-mint-200 bg-white p-4">
                <label className="mb-2 flex items-center gap-2 text-xs font-bold text-navy-800">
                  <Users className="h-4 w-4 text-mint-600" />
                  <span>본인 정보 선택 / Chọn hồ sơ của bạn</span>
                </label>
                <select
                  value={patientChoiceId}
                  onChange={(e) => setPatientChoiceId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-navy-900 focus:border-mint-600 focus:outline-none"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.fullName} ({p.patientCode})
                    </option>
                  ))}
                </select>
                <p className="mt-2 text-[11px] text-slate-500">
                  * 처음 방문하신 분은 의료진 화면의 &lsquo;환자 등록&rsquo; 또는 환자 화면에서 안내받을 수 있습니다.
                </p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-2xl border border-slate-200 bg-white p-3">
                  <div className="font-bold text-navy-800">1. 통증·부위 선택</div>
                  <div className="text-slate-500">Chọn mức độ &amp; vị trí đau</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-3">
                  <div className="font-bold text-navy-800">2. 환부 사진 전송</div>
                  <div className="text-slate-500">Gửi ảnh có đồng ý bảo mật</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-3">
                  <div className="font-bold text-navy-800">3. 한·베 음성 통역</div>
                  <div className="text-slate-500">Phiên dịch giọng nói Hàn-Việt</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-3">
                  <div className="font-bold text-navy-800">4. 의료비 지원 안내</div>
                  <div className="text-slate-500">Hướng dẫn 129·1345·1577-0071</div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handlePatientEnter}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-mint-600 px-5 py-4 text-base font-bold text-white shadow-md transition hover:bg-mint-700"
            >
              <span>환자용 화면 시작하기 · Bắt đầu</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          MEDI BRIDGE는 개인정보 보호를 위해 민감정보 암호화 및 마스킹을 적용하며, AI 분석은 의료진 판단 보조 용도로만 제공됩니다.
        </p>
      </div>
    </div>
  );
};
