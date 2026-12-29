import React from 'react';

export const ANIMAL_IDS = [
  'cat',
  'elephant',
  'chameleon',
  'lion',
  'fox',
  'owl',
  'monkey',
  'panda',
];

export const ANIMAL_THEMES = {
  cat: {
    color: '#F59E0B',
    cardBg: '#271C0B',
    border: '#F59E0B',
  },
  elephant: {
    color: '#60A5FA',
    cardBg: '#122033',
    border: '#60A5FA',
  },
  chameleon: {
    color: '#10B981',
    cardBg: '#0D261E',
    border: '#10B981',
  },
  lion: {
    color: '#EAB308',
    cardBg: '#29230B',
    border: '#EAB308',
  },
  fox: {
    color: '#F97316',
    cardBg: '#2B180D',
    border: '#F97316',
  },
  owl: {
    color: '#A855F7',
    cardBg: '#211430',
    border: '#A855F7',
  },
  monkey: {
    color: '#D97706',
    cardBg: '#26180B',
    border: '#D97706',
  },
  panda: {
    color: '#2DD4BF',
    cardBg: '#0D2424',
    border: '#2DD4BF',
  },
};

export const AnimalSvg = React.memo(function AnimalSvg({ id, className = 'w-9 h-9' }) {
  const theme = ANIMAL_THEMES[id] || ANIMAL_THEMES.cat;
  const stroke = theme.color;

  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      fill="none"
      stroke={stroke}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* 1. Cat — Warm Amber / Orange (#F59E0B) */}
      {id === 'cat' && (
        <>
          <path
            d="M10 18 L12 8 L20 14 H28 L36 8 L38 18 C40 24 38 36 24 38 C10 36 8 24 10 18 Z"
            fill={stroke}
            fillOpacity="0.22"
          />
          <circle cx="18" cy="24" r="2" fill={stroke} />
          <circle cx="30" cy="24" r="2" fill={stroke} />
          <path d="M22 29 L24 31 L26 29" />
          <path d="M6 25 H13 M6 29 H13 M35 25 H42 M35 29 H42" strokeWidth="1.8" />
        </>
      )}

      {/* 2. Elephant — Cool Slate Blue (#60A5FA) */}
      {id === 'elephant' && (
        <>
          <path d="M14 16 C7 14 6 24 10 30 C12 32 15 30 16 26" fill={stroke} fillOpacity="0.22" />
          <path d="M34 16 C41 14 42 24 38 30 C36 32 33 30 32 26" fill={stroke} fillOpacity="0.22" />
          <path
            d="M15 16 C15 10 33 10 33 16 V26 C33 30 28 32 27 32 V39 C27 42 23 42 23 39 V32 C20 32 15 30 15 26 Z"
            fill={stroke}
            fillOpacity="0.16"
          />
          <circle cx="20" cy="21" r="1.8" fill={stroke} />
          <circle cx="28" cy="21" r="1.8" fill={stroke} />
        </>
      )}

      {/* 3. Chameleon — Vibrant Emerald Green (#10B981) */}
      {id === 'chameleon' && (
        <>
          <path
            d="M10 30 C10 20 18 14 28 15 C34 16 39 21 39 26 C39 30 34 31 28 31 H16 C12 31 10 34 12 37 C14 39 18 38 18 35"
            fill={stroke}
            fillOpacity="0.22"
          />
          <circle cx="32" cy="22" r="3" fill="#0D261E" />
          <circle cx="32" cy="22" r="1.3" fill={stroke} />
          <path d="M18 31 V36 M26 31 V36" />
        </>
      )}

      {/* 4. Lion — Golden Yellow (#EAB308) */}
      {id === 'lion' && (
        <>
          <polygon
            points="24,6 29,11 36,9 37,16 42,21 38,27 40,34 33,36 29,41 24,38 19,41 15,36 8,34 10,27 6,21 11,16 12,9 19,11"
            fill={stroke}
            fillOpacity="0.24"
          />
          <circle cx="24" cy="24" r="9" fill="#29230B" />
          <circle cx="20.5" cy="22.5" r="1.5" fill={stroke} />
          <circle cx="27.5" cy="22.5" r="1.5" fill={stroke} />
          <polygon points="22,26 26,26 24,28.5" fill={stroke} />
        </>
      )}

      {/* 5. Fox — Bright Coral / Red-Orange (#F97316) */}
      {id === 'fox' && (
        <>
          <path d="M10 10 L18 17 H30 L38 10 L40 24 L24 38 L8 24 Z" fill={stroke} fillOpacity="0.24" />
          <circle cx="18" cy="23" r="1.8" fill={stroke} />
          <circle cx="30" cy="23" r="1.8" fill={stroke} />
          <circle cx="24" cy="34" r="2.2" fill={stroke} />
        </>
      )}

      {/* 6. Owl — Soft Purple (#A855F7) */}
      {id === 'owl' && (
        <>
          <path
            d="M13 12 L18 16 H30 L35 12 L36 28 C36 36 30 40 24 40 C18 40 12 36 12 28 Z"
            fill={stroke}
            fillOpacity="0.22"
          />
          <circle cx="19" cy="23" r="4.5" fill="#211430" />
          <circle cx="29" cy="23" r="4.5" fill="#211430" />
          <circle cx="19" cy="23" r="1.6" fill={stroke} />
          <circle cx="29" cy="23" r="1.6" fill={stroke} />
          <polygon points="22,27 26,27 24,31" fill={stroke} />
        </>
      )}

      {/* 7. Monkey — Warm Brown / Copper (#D97706) */}
      {id === 'monkey' && (
        <>
          <circle cx="11" cy="22" r="4.5" fill={stroke} fillOpacity="0.25" />
          <circle cx="37" cy="22" r="4.5" fill={stroke} fillOpacity="0.25" />
          <ellipse cx="24" cy="24" rx="12" ry="11" fill={stroke} fillOpacity="0.22" />
          <path d="M22 13 C24 9 27 10 26 13" />
          <circle cx="20" cy="22" r="1.8" fill={stroke} />
          <circle cx="28" cy="22" r="1.8" fill={stroke} />
          <path d="M19 28 Q24 32 29 28" />
        </>
      )}

      {/* 8. Panda — Crisp White & Teal Accent (#2DD4BF) */}
      {id === 'panda' && (
        <>
          <circle cx="13" cy="14" r="4.5" fill={stroke} stroke={stroke} />
          <circle cx="35" cy="14" r="4.5" fill={stroke} stroke={stroke} />
          <circle cx="24" cy="26" r="13" fill="#F8FAFC" stroke={stroke} />
          <ellipse cx="19" cy="24" rx="3.2" ry="4" transform="rotate(-15 19 24)" fill="#0F172A" stroke="none" />
          <ellipse cx="29" cy="24" rx="3.2" ry="4" transform="rotate(15 29 24)" fill="#0F172A" stroke="none" />
          <circle cx="19" cy="24" r="1.1" fill={stroke} stroke="none" />
          <circle cx="29" cy="24" r="1.1" fill={stroke} stroke="none" />
          <path d="M22 31 L24 33 L26 31" stroke="#0F172A" />
        </>
      )}
    </svg>
  );
});
