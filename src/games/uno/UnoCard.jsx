import React from 'react';
import { COLOR_STYLES, formatCardCorner } from './unoEngine';

function CenterGraphic({ card, colorHex }) {
  if (card.value === 'skip') {
    return (
      <svg viewBox="0 0 40 40" className="w-7 h-7 sm:w-9 sm:h-9">
        <circle cx="20" cy="20" r="13" fill="none" stroke={colorHex} strokeWidth="4" />
        <line x1="11" y1="29" x2="29" y2="11" stroke={colorHex} strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }

  if (card.value === 'reverse') {
    return (
      <svg viewBox="0 0 40 40" className="w-7 h-7 sm:w-9 sm:h-9">
        <path
          d="M11 16 H27 L22 10 M29 24 H13 L18 30"
          fill="none"
          stroke={colorHex}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (card.value === 'draw2') {
    return (
      <svg viewBox="0 0 44 44" className="w-8 h-8 sm:w-9 sm:h-9">
        <rect x="10" y="13" width="14" height="20" rx="2.5" fill={colorHex} stroke="#FFFFFF" strokeWidth="1.5" />
        <rect x="19" y="8" width="14" height="20" rx="2.5" fill={colorHex} stroke="#FFFFFF" strokeWidth="1.5" />
      </svg>
    );
  }

  if (card.value === 'wild') {
    return (
      <svg viewBox="0 0 40 40" className="w-8 h-8 sm:w-10 sm:h-10">
        <path d="M20 20 L20 4 A16 16 0 0 1 36 20 Z" fill="#ED1C24" />
        <path d="M20 20 L36 20 A16 16 0 0 1 20 36 Z" fill="#0072BC" />
        <path d="M20 20 L20 36 A16 16 0 0 1 4 20 Z" fill="#FFDE00" />
        <path d="M20 20 L4 20 A16 16 0 0 1 20 4 Z" fill="#00A651" />
      </svg>
    );
  }

  if (card.value === 'wild4') {
    return (
      <svg viewBox="0 0 48 48" className="w-8 h-8 sm:w-10 sm:h-10">
        <rect x="7" y="18" width="12" height="17" rx="2" fill="#ED1C24" stroke="#FFFFFF" strokeWidth="1.2" />
        <rect x="14" y="13" width="12" height="17" rx="2" fill="#0072BC" stroke="#FFFFFF" strokeWidth="1.2" />
        <rect x="21" y="17" width="12" height="17" rx="2" fill="#FFDE00" stroke="#FFFFFF" strokeWidth="1.2" />
        <rect x="27" y="10" width="12" height="17" rx="2" fill="#00A651" stroke="#FFFFFF" strokeWidth="1.2" />
      </svg>
    );
  }

  return (
    <span
      className="text-xl sm:text-2xl font-black tracking-tight select-none"
      style={{ color: colorHex === '#FFDE00' ? '#D97706' : colorHex }}
    >
      {card.value}
    </span>
  );
}

export const UnoCardBack = React.memo(function UnoCardBack({ size = 'mini' }) {
  const dimensions =
    size === 'pile'
      ? 'w-24 h-36 sm:w-28 sm:h-40 rounded-2xl p-1'
      : 'w-9 h-14 sm:w-11 sm:h-16 rounded-lg p-[2px]';

  const innerRadius = size === 'pile' ? 'rounded-[13px]' : 'rounded-[6px]';

  return (
    <div
      className={`${dimensions} bg-white ring-1 ring-black/25 shadow-md shadow-black/20 select-none flex`}
    >
      <div
        className={`w-full h-full ${innerRadius} bg-[#111827] flex items-center justify-center overflow-hidden`}
      >
        <div
          className={`${
            size === 'pile' ? 'w-16 h-10' : 'w-6 h-4 sm:w-7 sm:h-5'
          } rounded-[50%] bg-[#ED1C24] -rotate-[24deg] flex items-center justify-center shadow`}
        >
          <span
            className={`${
              size === 'pile' ? 'text-xs' : 'text-[7px] sm:text-[8px]'
            } font-black tracking-wider text-[#FFDE00] rotate-[24deg]`}
          >
            UNO
          </span>
        </div>
      </div>
    </div>
  );
});

const UnoCard = React.memo(function UnoCard({ card, size = 'hand' }) {
  const style = COLOR_STYLES[card.color] || COLOR_STYLES.wild;
  const corner = formatCardCorner(card.value);
  const isYellow = card.color === 'yellow';
  const cornerTextColor = isYellow ? 'text-slate-900' : 'text-white';

  const dimensions =
    size === 'pile'
      ? 'w-24 h-36 sm:w-28 sm:h-40'
      : 'w-16 h-24 sm:w-20 sm:h-28';

  return (
    <div
      className={`${dimensions} rounded-2xl bg-white p-[3px] sm:p-1 ring-1 ring-black/20 shadow-md shadow-black/20 select-none flex`}
    >
      <div
        className={`w-full h-full rounded-[13px] ${style.bg} relative flex items-center justify-center overflow-hidden`}
      >
        <span
          className={`absolute top-1 left-1.5 text-[10px] sm:text-xs font-black leading-none ${cornerTextColor}`}
        >
          {corner}
        </span>

        <div className="w-[74%] h-[62%] bg-white rounded-[50%] -rotate-[26deg] flex items-center justify-center shadow-inner ring-1 ring-black/10">
          <div className="rotate-[26deg] flex items-center justify-center">
            <CenterGraphic card={card} colorHex={style.hex} />
          </div>
        </div>

        <span
          className={`absolute bottom-1 right-1.5 text-[10px] sm:text-xs font-black leading-none rotate-180 ${cornerTextColor}`}
        >
          {corner}
        </span>
      </div>
    </div>
  );
});

export default UnoCard;
