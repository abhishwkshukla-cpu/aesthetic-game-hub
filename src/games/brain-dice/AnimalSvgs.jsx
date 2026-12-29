import React from 'react';

export const ANIMAL_IDS = [
  'cat',
  'chimp',
  'chameleon',
  'monkey',
  'elephant',
  'lion',
  'owl',
  'fox',
  'panda',
  'wolf',
  'deer',
  'star',
];

export const AnimalSvg = React.memo(function AnimalSvg({ id, className = 'w-8 h-8' }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      fill="none"
      stroke="#0B0D12"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* 1. Cat */}
      {id === 'cat' && (
        <>
          <path d="M10 18 L12 8 L20 14 H28 L36 8 L38 18 C40 24 38 36 24 38 C10 36 8 24 10 18 Z" fill="#0B0D12" fillOpacity="0.08" />
          <circle cx="18" cy="24" r="1.8" fill="#0B0D12" />
          <circle cx="30" cy="24" r="1.8" fill="#0B0D12" />
          <path d="M22 29 L24 31 L26 29" />
          <path d="M6 25 H13 M6 29 H13 M35 25 H42 M35 29 H42" strokeWidth="1.8" />
        </>
      )}

      {/* 2. Chimpanzee */}
      {id === 'chimp' && (
        <>
          <circle cx="10" cy="23" r="5" />
          <circle cx="38" cy="23" r="5" />
          <circle cx="24" cy="24" r="13" fill="#0B0D12" fillOpacity="0.08" />
          <path d="M16 22 C16 17 32 17 32 22 C33 28 30 34 24 34 C18 34 15 28 16 22 Z" fill="#FFFFFF" />
          <circle cx="20" cy="22" r="1.5" fill="#0B0D12" />
          <circle cx="28" cy="22" r="1.5" fill="#0B0D12" />
          <path d="M20 28 Q24 31 28 28" />
        </>
      )}

      {/* 3. Chameleon */}
      {id === 'chameleon' && (
        <>
          <path d="M10 30 C10 20 18 14 28 15 C34 16 39 21 39 26 C39 30 34 31 28 31 H16 C12 31 10 34 12 37 C14 39 18 38 18 35" fill="#0B0D12" fillOpacity="0.08" />
          <circle cx="32" cy="22" r="3" fill="#FFFFFF" />
          <circle cx="32" cy="22" r="1.2" fill="#0B0D12" />
          <path d="M18 31 V36 M26 31 V36" />
        </>
      )}

      {/* 4. Monkey */}
      {id === 'monkey' && (
        <>
          <circle cx="11" cy="22" r="4.5" />
          <circle cx="37" cy="22" r="4.5" />
          <ellipse cx="24" cy="24" rx="12" ry="11" fill="#0B0D12" fillOpacity="0.08" />
          <path d="M22 13 C24 9 27 10 26 13" />
          <circle cx="20" cy="22" r="1.6" fill="#0B0D12" />
          <circle cx="28" cy="22" r="1.6" fill="#0B0D12" />
          <path d="M19 28 Q24 32 29 28" />
        </>
      )}

      {/* 5. Elephant Face */}
      {id === 'elephant' && (
        <>
          <path d="M14 16 C7 14 6 24 10 30 C12 32 15 30 16 26" fill="#0B0D12" fillOpacity="0.08" />
          <path d="M34 16 C41 14 42 24 38 30 C36 32 33 30 32 26" fill="#0B0D12" fillOpacity="0.08" />
          <path d="M15 16 C15 10 33 10 33 16 V26 C33 30 28 32 27 32 V39 C27 42 23 42 23 39 V32 C20 32 15 30 15 26 Z" fill="#FFFFFF" />
          <circle cx="20" cy="21" r="1.6" fill="#0B0D12" />
          <circle cx="28" cy="21" r="1.6" fill="#0B0D12" />
        </>
      )}

      {/* 6. Lion */}
      {id === 'lion' && (
        <>
          <polygon
            points="24,6 29,11 36,9 37,16 42,21 38,27 40,34 33,36 29,41 24,38 19,41 15,36 8,34 10,27 6,21 11,16 12,9 19,11"
            fill="#0B0D12"
            fillOpacity="0.1"
          />
          <circle cx="24" cy="24" r="9.5" fill="#FFFFFF" />
          <circle cx="20.5" cy="22.5" r="1.4" fill="#0B0D12" />
          <circle cx="27.5" cy="22.5" r="1.4" fill="#0B0D12" />
          <polygon points="22,26 26,26 24,28.5" fill="#0B0D12" />
        </>
      )}

      {/* 7. Owl */}
      {id === 'owl' && (
        <>
          <path d="M13 12 L18 16 H30 L35 12 L36 28 C36 36 30 40 24 40 C18 40 12 36 12 28 Z" fill="#0B0D12" fillOpacity="0.08" />
          <circle cx="19" cy="23" r="4.5" fill="#FFFFFF" />
          <circle cx="29" cy="23" r="4.5" fill="#FFFFFF" />
          <circle cx="19" cy="23" r="1.5" fill="#0B0D12" />
          <circle cx="29" cy="23" r="1.5" fill="#0B0D12" />
          <polygon points="22,27 26,27 24,31" fill="#0B0D12" />
        </>
      )}

      {/* 8. Fox */}
      {id === 'fox' && (
        <>
          <path d="M10 10 L18 17 H30 L38 10 L40 24 L24 38 L8 24 Z" fill="#0B0D12" fillOpacity="0.08" />
          <circle cx="18" cy="23" r="1.5" fill="#0B0D12" />
          <circle cx="30" cy="23" r="1.5" fill="#0B0D12" />
          <circle cx="24" cy="34" r="2" fill="#0B0D12" />
        </>
      )}

      {/* 9. Panda */}
      {id === 'panda' && (
        <>
          <circle cx="13" cy="14" r="4.5" fill="#0B0D12" />
          <circle cx="35" cy="14" r="4.5" fill="#0B0D12" />
          <circle cx="24" cy="26" r="13" fill="#FFFFFF" />
          <ellipse cx="19" cy="24" rx="3.2" ry="4" transform="rotate(-15 19 24)" fill="#0B0D12" />
          <ellipse cx="29" cy="24" rx="3.2" ry="4" transform="rotate(15 29 24)" fill="#0B0D12" />
          <circle cx="19" cy="24" r="1" fill="#FFFFFF" stroke="none" />
          <circle cx="29" cy="24" r="1" fill="#FFFFFF" stroke="none" />
          <path d="M22 31 L24 33 L26 31" />
        </>
      )}

      {/* 10. Wolf */}
      {id === 'wolf' && (
        <>
          <path d="M12 9 L19 16 H29 L36 9 L38 24 L29 38 H19 L10 24 Z" fill="#0B0D12" fillOpacity="0.1" />
          <path d="M16 22 L20 24 M32 22 L28 24" />
          <polygon points="22,31 26,31 24,34" fill="#0B0D12" />
        </>
      )}

      {/* 11. Deer */}
      {id === 'deer' && (
        <>
          <path d="M16 18 L12 8 M14 13 L9 12 M32 18 L36 8 M34 13 L39 12" />
          <path d="M16 20 H32 L30 34 L24 40 L18 34 Z" fill="#0B0D12" fillOpacity="0.08" />
          <circle cx="20" cy="26" r="1.5" fill="#0B0D12" />
          <circle cx="28" cy="26" r="1.5" fill="#0B0D12" />
          <circle cx="24" cy="35" r="1.8" fill="#0B0D12" />
        </>
      )}

      {/* 12. Star */}
      {id === 'star' && (
        <polygon
          points="24,6 29.5,17.5 42,19.3 33,28 35.2,40.5 24,34.5 12.8,40.5 15,28 6,19.3 18.5,17.5"
          fill="#0B0D12"
          fillOpacity="0.15"
        />
      )}
    </svg>
  );
});
