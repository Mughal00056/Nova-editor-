import React from 'react';
import { NovaLogo } from './NovaLogo';
import { UserProfile } from '../types/editor';

interface TopHeaderProps {
  profile: UserProfile;
  onProfileClick: () => void;
}

export function TopHeader({ profile, onProfileClick }: TopHeaderProps) {
  const initial = (profile.username.trim()[0] || 'L').toUpperCase();

  return (
    <header className="sticky top-0 z-30 bg-[#0b0c12]/90 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <NovaLogo size={34} />
          <span className="text-[19px] font-bold tracking-tight text-white whitespace-nowrap">
            Nova Editor
          </span>
        </div>

        <button
          type="button"
          onClick={onProfileClick}
          aria-label="Open profile"
          className="w-10 h-10 rounded-full bg-[#00f076] hover:brightness-110 active:scale-95 text-[#051a0f] font-bold text-base flex items-center justify-center transition-all cursor-pointer shrink-0"
        >
          {initial}
        </button>
      </div>
    </header>
  );
}
