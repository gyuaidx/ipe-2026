import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  theme?: 'dark' | 'light';
}

/**
 * IPE PROJECT 로고: 심플한 의료 십자가와 연결(Bridge)을 상징하는 SVG 로고
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md', theme = 'dark' }) => {
  const iconSize = size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';
  const titleColor = theme === 'dark' ? 'text-white' : 'text-navy-900';
  const subColor = theme === 'dark' ? 'text-mint-200' : 'text-mint-700';

  return (
    <div className="flex items-center gap-3">
      <div
        className={`flex ${iconSize} shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-navy-700 via-navy-600 to-mint-600 p-2 shadow-md ring-1 ring-white/20`}
      >
        <svg viewBox="0 0 36 36" fill="none" className="h-full w-full" aria-hidden="true">
          {/* 의료 십자가 */}
          <rect x="15" y="5" width="6" height="16" rx="2" fill="#ffffff" />
          <rect x="10" y="10" width="16" height="6" rx="2" fill="#ffffff" />
          {/* 연결(Bridge) 아치 */}
          <path
            d="M5 27C9.5 21.5 26.5 21.5 31 27"
            stroke="#34d399"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="7" cy="27" r="2.2" fill="#ffffff" />
          <circle cx="29" cy="27" r="2.2" fill="#ffffff" />
        </svg>
      </div>
      <div className="leading-tight">
        <div className={`font-extrabold tracking-tight ${size === 'lg' ? 'text-xl' : 'text-base'} ${titleColor}`}>
          IPE PROJECT
        </div>
        <div className={`text-[11px] font-semibold tracking-wide ${subColor}`}>
          Integrated Patient Experience
        </div>
      </div>
    </div>
  );
};
