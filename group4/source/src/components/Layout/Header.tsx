import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Globe,
  Menu,
  MonitorSmartphone,
  Shield,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { LanguageMode, UserRole } from '../../types';
import { ROLE_PERMISSIONS } from '../../utils/i18n';

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenMobileMenu }) => {
  const {
    language,
    setLanguage,
    patients,
    selectedPatientId,
    setSelectedPatientId,
    userRole,
    setUserRole,
    currentUserName,
    settings,
    updateSettings,
    effectiveMaskPii,
    setAppMode,
  } = useApp();
  const navigate = useNavigate();

  const langOptions: Array<{ id: LanguageMode; label: string }> = [
    { id: 'ko', label: '한국어' },
    { id: 'vi', label: 'Tiếng Việt' },
    { id: 'both', label: '한·베 동시' },
  ];

  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-sm lg:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Mobile menu + Selected patient selector */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="rounded-xl border border-slate-200 p-2 text-navy-700 hover:bg-slate-50 lg:hidden"
            aria-label="메뉴 열기"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5">
            <UserCheck className="h-4 w-4 text-mint-600" />
            <span className="hidden text-xs font-medium text-slate-500 sm:inline">선택 환자:</span>
            <select
              value={selectedPatientId}
              onChange={(e) => setSelectedPatientId(e.target.value)}
              className="bg-transparent text-xs font-semibold text-navy-800 focus:outline-none sm:text-sm"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.patientCode} · {p.fullName}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Right: Language + Role + Masking + Patient View */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Language Toggle */}
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
            <Globe className="ml-1.5 h-3.5 w-3.5 text-navy-600" />
            {langOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLanguage(opt.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  language === opt.id
                    ? 'bg-navy-700 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Role Selector */}
          <div className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 sm:flex">
            <Shield className="h-3.5 w-3.5 text-navy-600" />
            <select
              value={userRole}
              onChange={(e) => setUserRole(e.target.value as UserRole)}
              className="bg-transparent text-xs font-medium text-slate-700 focus:outline-none"
              title="사용자 접근 권한 전환"
            >
              {(Object.keys(ROLE_PERMISSIONS) as UserRole[]).map((roleKey) => (
                <option key={roleKey} value={roleKey}>
                  {ROLE_PERMISSIONS[roleKey].labelKo}
                </option>
              ))}
            </select>
          </div>

          {/* PII Masking Toggle */}
          <button
            type="button"
            onClick={() => updateSettings({ maskSensitiveData: !settings.maskSensitiveData })}
            className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
              effectiveMaskPii
                ? 'border-mint-300 bg-mint-50 text-mint-700'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
            title="개인정보 마스킹 전환"
          >
            {effectiveMaskPii ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{effectiveMaskPii ? '개인정보 보호중' : '정보 표시'}</span>
          </button>

          {/* Patient Portal Quick Switch */}
          <button
            type="button"
            onClick={() => {
              setAppMode('patient');
              navigate('/patient-portal');
            }}
            className="flex items-center gap-1.5 rounded-xl bg-mint-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-mint-700"
          >
            <MonitorSmartphone className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">환자 모드</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/login')}
            className="rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-navy-700 hover:bg-slate-50"
          >
            {currentUserName}
          </button>
        </div>
      </div>
    </header>
  );
};
