import React from 'react';

export function NovaLogo({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="novaGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#080612" />
          <stop offset="55%" stopColor="#6d28d9" />
          <stop offset="85%" stopColor="#c084fc" />
          <stop offset="100%" stopColor="#7c3aed" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="novaRing" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#c084fc" />
          <stop offset="50%" stopColor="#7c3aed" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="28" fill="url(#novaGlow)" opacity="0.55" />
      {/* Swirling galaxy arms */}
      <path
        d="M12 24C16 14 28 10 40 13C49 15 55 24 53 33C51 44 40 52 27 50C18 49 11 42 12 33"
        stroke="url(#novaRing)"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M8 36C14 45 26 48 39 43C50 38 56 28 53 19"
        stroke="#a855f7"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="4 4"
      />
      <path
        d="M16 18C26 14 42 18 49 28"
        stroke="#e879f9"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.85"
      />
      {/* Black hole core */}
      <circle cx="32" cy="31" r="10.5" fill="#06070c" stroke="#c084fc" strokeWidth="2.2" />
      <circle cx="29" cy="28" r="2" fill="#e9d5ff" opacity="0.7" />
    </svg>
  );
}

export function HeroArtworkBackdrop() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
      {/* Atmospheric cyber dark base */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0e101c] via-[#13172b] to-[#080a12]" />
      {/* Editorial poster art shapes */}
      <svg
        viewBox="0 0 800 420"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full opacity-80"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="heroCyan" cx="72%" cy="42%" r="45%">
            <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.45" />
            <stop offset="60%" stopColor="#4f46e5" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#0b0c12" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="hairGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0.85" />
            <stop offset="60%" stopColor="#94a3b8" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#334155" stopOpacity="0.35" />
          </linearGradient>
        </defs>
        <rect width="800" height="420" fill="url(#heroCyan)" />
        {/* Architectural grid lines */}
        <g stroke="rgba(148,163,184,0.12)" strokeWidth="1">
          <line x1="0" y1="80" x2="800" y2="80" />
          <line x1="0" y1="340" x2="800" y2="340" />
          <line x1="480" y1="0" x2="480" y2="420" />
        </g>
        {/* Stylized graphic figure silhouette on right matching hero composition */}
        <g transform="translate(470, 20)" opacity="0.85">
          {/* Flowing silver hair arcs */}
          <path
            d="M150 20 C80 35 40 110 55 230 C75 210 95 160 115 120 C110 180 120 260 135 330 L280 330 C305 250 315 130 270 60 C235 15 190 10 150 20 Z"
            fill="url(#hairGrad)"
          />
          {/* Dark jacket collar */}
          <path d="M90 280 L175 235 L270 280 L295 400 L65 400 Z" fill="#090b12" />
          {/* Luminous cyan eyes */}
          <ellipse cx="152" cy="172" rx="14" ry="7" fill="#38bdf8" opacity="0.9" />
          <ellipse cx="215" cy="172" rx="14" ry="7" fill="#38bdf8" opacity="0.9" />
          <circle cx="152" cy="172" r="4" fill="#ffffff" />
          <circle cx="215" cy="172" r="4" fill="#ffffff" />
          {/* Sharp hair bangs */}
          <path
            d="M115 70 L145 158 L162 110 L185 165 L208 105 L235 158 L255 80"
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.7"
          />
        </g>
      </svg>
      {/* Contrast scrim for crisp typography */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0c0e18]/95 via-[#0c0e18]/65 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0b0c12]/80 via-transparent to-black/20" />
    </div>
  );
}

export function DiscordBannerArtwork() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
      <div className="absolute inset-0 bg-gradient-to-r from-[#0b132b] via-[#1d4ed8]/60 to-[#0f172a]" />
      <svg viewBox="0 0 800 220" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
        <defs>
          <radialGradient id="boltGlow" cx="55%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#1e3a8a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="800" height="220" fill="url(#boltGlow)" />
        {/* Electric lightning arcs */}
        <path
          d="M280 15 L320 85 L290 95 L350 190"
          stroke="#93c5fd"
          strokeWidth="3"
          fill="none"
          opacity="0.7"
        />
        <path
          d="M420 0 L405 65 L440 80 L410 185"
          stroke="#bfdbfe"
          strokeWidth="2.5"
          fill="none"
          opacity="0.6"
        />
        {/* Left stylized character silhouette */}
        <circle cx="150" cy="100" r="68" fill="#cbd5e1" opacity="0.22" />
        <path d="M70 220 C85 140 215 140 230 220 Z" fill="#090d1a" opacity="0.9" />
        <ellipse cx="132" cy="96" rx="10" ry="5" fill="#60a5fa" />
        <ellipse cx="176" cy="96" rx="10" ry="5" fill="#60a5fa" />
      </svg>
      <div className="absolute inset-0 bg-gradient-to-r from-black/20 via-[#0b1536]/40 to-[#0b1536]/80" />
    </div>
  );
}
