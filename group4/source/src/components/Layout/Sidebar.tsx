import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  Bot,
  Camera,
  FileText,
  HandCoins,
  Languages,
  LayoutDashboard,
  LogOut,
  Settings,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { MenuId } from '../../types';
import { MENU_LABELS } from '../../utils/i18n';
import { BrandLogo } from '../Common/BrandLogo';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const MENU_ITEMS: Array<{ id: MenuId; path: string; icon: React.FC<{ className?: string }> }> = [
  { id: 'dashboard', path: '/dashboard', icon: LayoutDashboard },
  { id: 'register', path: '/patients/register', icon: UserPlus },
  { id: 'patients', path: '/patients', icon: Users },
  { id: 'pain', path: '/pain', icon: Activity },
  { id: 'visual', path: '/visual', icon: Camera },
  { id: 'translate', path: '/translate', icon: Languages },
  { id: 'financial', path: '/financial', icon: HandCoins },
  { id: 'ai-analysis', path: '/ai-analysis', icon: Bot },
  { id: 'reports', path: '/reports', icon: FileText },
  { id: 'settings', path: '/settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { language, rolePermission, isSupabaseConfigured, setAppMode, logout } = useApp();
  const navigate = useNavigate();

  const renderLabel = (id: MenuId) => {
    const label = MENU_LABELS[id];
    if (language === 'ko') return label.ko;
    if (language === 'vi') return label.vi;
    return (
      <span className="flex flex-col leading-tight">
        <span>{label.ko}</span>
        <span className="text-[11px] font-normal opacity-75">{label.vi}</span>
      </span>
    );
  };

  const navContent = (
    <div className="flex h-full flex-col bg-navy-900 text-white">
      {/* Brand Header */}
      <div className="flex items-center justify-between border-b border-navy-700/70 px-5 py-4">
        <button
          type="button"
          onClick={() => {
            navigate('/dashboard');
            onCloseMobile();
          }}
          className="text-left"
        >
          <BrandLogo size="sm" theme="dark" />
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-slate-300 hover:bg-navy-800 lg:hidden"
          aria-label="메뉴 닫기"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Role & DB Badge */}
      <div className="mx-4 mt-4 rounded-xl border border-navy-700 bg-navy-800/80 p-3">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-300">현재 권한</span>
          <span className="rounded-full bg-mint-500/20 px-2 py-0.5 font-semibold text-mint-200">
            {rolePermission.labelKo}
          </span>
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
          <span>데이터 저장소</span>
          <span className={isSupabaseConfigured ? 'text-mint-300' : 'text-amber-300'}>
            {isSupabaseConfigured ? 'Supabase 연결됨' : '로컬 예시 모드'}
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {MENU_ITEMS.map(({ id, path, icon: Icon }) => (
          <NavLink
            key={id}
            to={path}
            end={path === '/patients'}
            onClick={onCloseMobile}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-mint-600 to-mint-500 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-navy-800 hover:text-white'
              }`
            }
          >
            <Icon className="h-4.5 w-4.5 h-[18px] w-[18px] shrink-0" />
            <span className="truncate">{renderLabel(id)}</span>
          </NavLink>
        ))}
      </nav>

      {/* Quick Switch to Patient Portal & Login */}
      <div className="border-t border-navy-700/70 p-3 space-y-2">
        <button
          type="button"
          onClick={() => {
            setAppMode('patient');
            navigate('/patient-portal');
            onCloseMobile();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-mint-400/40 bg-mint-500/15 px-3 py-2.5 text-xs font-semibold text-mint-200 transition hover:bg-mint-500/25"
        >
          <span>환자용 간편 화면 전환</span>
        </button>
        <button
          type="button"
          onClick={() => {
            logout();
            navigate('/login');
            onCloseMobile();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs text-slate-300 transition hover:bg-navy-800 hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>사용자 선택 / 로그인 화면</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="no-print hidden w-64 shrink-0 lg:block">{navContent}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" onClick={onCloseMobile} />
          <div className="relative z-10 w-72 max-w-[85vw]">{navContent}</div>
        </div>
      )}
    </>
  );
};
