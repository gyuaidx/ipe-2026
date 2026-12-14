import React from 'react';
import type { BodyView } from '../../types';

interface BodyMapSvgProps {
  view: BodyView;
  selectedParts: string[];
  onSelectPart: (partId: string) => void;
}

interface ZoneShape {
  id: string;
  labelKo: string;
  d?: string;
  cx?: number;
  cy?: number;
  r?: number;
  rx?: number;
  ry?: number;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
}

const FRONT_ZONES: ZoneShape[] = [
  { id: 'head', labelKo: '머리/안면', cx: 120, cy: 36, r: 22 },
  { id: 'neck', labelKo: '목', x: 108, y: 58, w: 24, h: 16, rx: 4 },
  { id: 'chest', labelKo: '가슴', x: 84, y: 78, w: 72, h: 52, rx: 10 },
  { id: 'abdomen', labelKo: '복부', x: 88, y: 132, w: 64, h: 48, rx: 8 },
  { id: 'pelvis', labelKo: '골반/하복부', x: 86, y: 182, w: 68, h: 32, rx: 10 },
  { id: 'right_shoulder_arm', labelKo: '오른팔/어깨', x: 50, y: 80, w: 28, h: 86, rx: 12 },
  { id: 'left_shoulder_arm', labelKo: '왼팔/어깨', x: 162, y: 80, w: 28, h: 86, rx: 12 },
  { id: 'right_hand', labelKo: '오른손/손목', x: 46, y: 170, w: 26, h: 36, rx: 10 },
  { id: 'left_hand', labelKo: '왼손/손목', x: 168, y: 170, w: 26, h: 36, rx: 10 },
  { id: 'right_leg', labelKo: '오른쪽 다리/무릎', x: 86, y: 218, w: 30, h: 108, rx: 12 },
  { id: 'left_leg', labelKo: '왼쪽 다리/무릎', x: 124, y: 218, w: 30, h: 108, rx: 12 },
  { id: 'right_foot', labelKo: '오른발/발목', x: 82, y: 330, w: 34, h: 24, rx: 8 },
  { id: 'left_foot', labelKo: '왼발/발목', x: 124, y: 330, w: 34, h: 24, rx: 8 },
];

const BACK_ZONES: ZoneShape[] = [
  { id: 'head', labelKo: '머리(후두부)', cx: 120, cy: 36, r: 22 },
  { id: 'neck', labelKo: '뒷목/경추', x: 108, y: 58, w: 24, h: 16, rx: 4 },
  { id: 'upper_back', labelKo: '등 상부', x: 84, y: 78, w: 72, h: 56, rx: 10 },
  { id: 'lower_back', labelKo: '허리(요추)', x: 88, y: 136, w: 64, h: 44, rx: 8 },
  { id: 'buttocks', labelKo: '둔부(엉덩이)', x: 86, y: 182, w: 68, h: 34, rx: 10 },
  { id: 'left_shoulder_arm', labelKo: '왼팔(후면)', x: 50, y: 80, w: 28, h: 86, rx: 12 },
  { id: 'right_shoulder_arm', labelKo: '오른팔(후면)', x: 162, y: 80, w: 28, h: 86, rx: 12 },
  { id: 'left_hand', labelKo: '왼손(후면)', x: 46, y: 170, w: 26, h: 36, rx: 10 },
  { id: 'right_hand', labelKo: '오른손(후면)', x: 168, y: 170, w: 26, h: 36, rx: 10 },
  { id: 'left_leg', labelKo: '왼쪽 다리(후면)', x: 86, y: 218, w: 30, h: 108, rx: 12 },
  { id: 'right_leg', labelKo: '오른쪽 다리(후면)', x: 124, y: 218, w: 30, h: 108, rx: 12 },
  { id: 'left_foot', labelKo: '왼발(뒤꿈치)', x: 82, y: 330, w: 34, h: 24, rx: 8 },
  { id: 'right_foot', labelKo: '오른발(뒤꿈치)', x: 124, y: 330, w: 34, h: 24, rx: 8 },
];

export const BodyMapSvg: React.FC<BodyMapSvgProps> = ({ view, selectedParts, onSelectPart }) => {
  const zones = view === 'front' ? FRONT_ZONES : BACK_ZONES;

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 240 370"
        className="h-80 w-56 select-none drop-shadow-xs sm:h-96 sm:w-64"
        role="img"
        aria-label={view === 'front' ? '인체 전면 그림' : '인체 후면 그림'}
      >
        {/* Silhouette Background */}
        <rect x="6" y="6" width="228" height="358" rx="22" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1.5" />
        <text x="120" y="362" textAnchor="middle" fontSize="10" fill="#64748b" fontWeight="600">
          {view === 'front' ? '전면 (FRONT · Mặt trước)' : '후면 (BACK · Mặt sau)'}
        </text>

        {zones.map((z) => {
          const isSelected = selectedParts.includes(z.id);
          const fill = isSelected ? '#0d9488' : '#e0f2fe';
          const stroke = isSelected ? '#142d57' : '#7dd3fc';
          const strokeWidth = isSelected ? 2.5 : 1.5;

          if (z.r !== undefined && z.cx !== undefined && z.cy !== undefined) {
            return (
              <g
                key={`${view}-${z.id}`}
                onClick={() => onSelectPart(z.id)}
                className="cursor-pointer transition-opacity hover:opacity-85"
              >
                <circle cx={z.cx} cy={z.cy} r={z.r} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
                <title>{z.labelKo}</title>
              </g>
            );
          }

          return (
            <g
              key={`${view}-${z.id}`}
              onClick={() => onSelectPart(z.id)}
              className="cursor-pointer transition-opacity hover:opacity-85"
            >
              <rect
                x={z.x}
                y={z.y}
                width={z.w}
                height={z.h}
                rx={z.rx || 8}
                fill={fill}
                stroke={stroke}
                strokeWidth={strokeWidth}
              />
              <title>{z.labelKo}</title>
            </g>
          );
        })}
      </svg>
      <p className="mt-2 text-center text-xs text-slate-500">
        인체 그림에서 통증·상처 부위를 직접 클릭하세요 (Bấm trực tiếp vào vị trí trên cơ thể).
      </p>
    </div>
  );
};
