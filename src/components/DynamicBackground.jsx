import React from 'react';

export default function DynamicBackground({ isGameplay = false }) {
  // Dark Sketchy Gray-Black Matte Surface (Active Gameplay Only)
  if (isGameplay) {
    return (
      <div
        className="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none bg-[#1C1F24]"
        style={{
          backgroundImage:
            'radial-gradient(circle at center, #2A2E35 0%, #1C1F24 65%, #121417 100%)',
        }}
      >
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: `
              repeating-linear-gradient(0deg, rgba(255,255,255,0.28) 0px, rgba(255,255,255,0.28) 1px, transparent 1px, transparent 22px),
              repeating-linear-gradient(90deg, rgba(255,255,255,0.2) 0px, rgba(255,255,255,0.2) 1px, transparent 1px, transparent 22px),
              repeating-linear-gradient(45deg, rgba(0,0,0,0.45) 0px, rgba(0,0,0,0.45) 1px, transparent 1px, transparent 9px)
            `,
          }}
        />
      </div>
    );
  }

  // Crisp Vertical UFO Night-House Background (Landing, Hub, Lobby Only)
  return (
    <div
      className="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none bg-[#07090d]"
      style={{
        backgroundImage: "url('/ufo-bg.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      {/* Subtle dark gradient vignette for crisp text readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/50 via-slate-950/20 to-slate-950/60" />
    </div>
  );
}
