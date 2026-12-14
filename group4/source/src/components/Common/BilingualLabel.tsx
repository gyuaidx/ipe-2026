import React from 'react';
import { AlertCircle, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const BiText: React.FC<{ ko: string; vi: string; className?: string; subClassName?: string }> = ({
  ko,
  vi,
  className = '',
  subClassName = 'text-xs text-slate-500 font-normal',
}) => {
  const { language } = useApp();
  if (language === 'ko') return <span className={className}>{ko}</span>;
  if (language === 'vi') return <span className={className}>{vi}</span>;
  return (
    <span className={className}>
      {ko} <span className={subClassName}>/ {vi}</span>
    </span>
  );
};

export const ApiStatusBanner: React.FC<{
  mode: 'demo' | 'live';
  title: string;
  description: string;
}> = ({ mode, title, description }) => {
  if (mode === 'live') {
    return (
      <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-2.5 text-xs text-emerald-800">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
        <div>
          <span className="font-semibold">{title}</span> — {description}
        </div>
      </div>
    );
  }
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-2.5 text-xs text-amber-900">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
      <div>
        <span className="font-semibold">[개발용 예시 데이터 / 로컬 모드] {title}</span> — {description}
      </div>
    </div>
  );
};
