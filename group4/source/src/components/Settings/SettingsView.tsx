import React, { useState } from 'react';
import { Database, KeyRound, RefreshCw, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { testSupabaseConnection } from '../../lib/supabase';
import { BiText } from '../Common/BilingualLabel';

export const SettingsView: React.FC = () => {
  const { settings, updateSettings, resetDemoData, isSupabaseConfigured, isAiApiConfigured } = useApp();
  const [testResult, setTestResult] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);

  const handleTestSupabase = async () => {
    setTesting(true);
    const res = await testSupabaseConnection(settings);
    setTestResult(res.message);
    setTesting(false);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">
          <BiText ko="시스템 설정 및 연동 관리" vi="Cài đặt hệ thống & Kết nối" />
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Supabase 데이터베이스 연결, AI/번역 API 키, 환자 개인정보 암호화 키 및 예시 데이터를 관리합니다.
        </p>
      </div>

      {/* Supabase Settings */}
      <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-bold text-navy-900">
            <Database className="h-5 w-5 text-navy-700" />
            <span>Supabase 데이터베이스 연동</span>
          </h2>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              isSupabaseConfigured ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
            }`}
          >
            {isSupabaseConfigured ? '연결 설정됨' : '미연결 (로컬 저장소 모드)'}
          </span>
        </div>

        <div className="grid gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Supabase Project URL</label>
            <input
              type="url"
              value={settings.supabaseUrl}
              onChange={(e) => updateSettings({ supabaseUrl: e.target.value })}
              placeholder="https://your-project.supabase.co"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Supabase Anon Key</label>
            <input
              type="password"
              value={settings.supabaseAnonKey}
              onChange={(e) => updateSettings({ supabaseAnonKey: e.target.value })}
              placeholder="eyJhbGciOiJI..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            테이블 스키마는 프로젝트 내 <code className="rounded bg-slate-100 px-1.5 py-0.5">supabase/schema.sql</code> 파일에 준비되어 있습니다.
          </p>
          <button
            type="button"
            disabled={testing}
            onClick={() => void handleTestSupabase()}
            className="rounded-xl bg-navy-700 px-4 py-2 text-xs font-bold text-white hover:bg-navy-800"
          >
            {testing ? '확인 중...' : '연결 테스트'}
          </button>
        </div>

        {testResult && (
          <div className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-navy-900">
            {testResult}
          </div>
        )}
      </section>

      {/* AI & Translation API */}
      <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-bold text-navy-900">
            <KeyRound className="h-5 w-5 text-mint-600" />
            <span>AI 종합 분석 · 실시간 번역 API 설정</span>
          </h2>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              isAiApiConfigured ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
            }`}
          >
            {isAiApiConfigured ? 'API 키 입력됨' : '미입력 (개발용 예시 모드)'}
          </span>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Gemini API Key (선택)</label>
          <input
            type="password"
            value={settings.geminiApiKey}
            onChange={(e) => updateSettings({ geminiApiKey: e.target.value })}
            placeholder="AIzaSy... (미입력 시 내장 의료용어 사전 및 예시 분석으로 안전하게 동작)"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          />
        </div>
      </section>

      {/* Encryption & Privacy */}
      <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="flex items-center gap-2 text-base font-bold text-navy-900">
          <ShieldCheck className="h-5 w-5 text-navy-700" />
          <span>개인정보 암호화 및 예시 데이터 관리</span>
        </h2>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            AES-256-GCM 클라이언트 암호화 패스프레이즈
          </label>
          <input
            type="password"
            value={settings.encryptionSecret}
            onChange={(e) => updateSettings({ encryptionSecret: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={settings.maskSensitiveData}
              onChange={(e) => updateSettings({ maskSensitiveData: e.target.checked })}
              className="h-4 w-4 accent-navy-700"
            />
            <span>기본 화면에서 환자 민감정보(연락처·주소·생년월일) 마스킹</span>
          </label>

          <button
            type="button"
            onClick={() => {
              if (window.confirm('모든 로컬 데이터를 초기 개발용 예시 데이터 상태로 되돌리시겠습니까?')) {
                resetDemoData();
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>예시 데이터 초기화</span>
          </button>
        </div>
      </section>
    </div>
  );
};
