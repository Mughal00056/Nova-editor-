import React from 'react';
import { Home, Folder, Plus, Store, User } from 'lucide-react';
import { AppTab } from '../types/editor';

interface BottomNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onCreateNew: () => void;
}

export function BottomNav({ activeTab, onSelectTab, onCreateNew }: BottomNavProps) {
  const navBtnClass = (isActive: boolean) =>
    `flex flex-col items-center justify-center gap-1 min-w-[56px] min-h-[48px] transition-colors cursor-pointer ${
      isActive ? 'text-[#8b5cf6]' : 'text-[#8e95ad] hover:text-white'
    }`;

  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#121420]/95 backdrop-blur-md border-t border-white/[0.06]"
    >
      <div className="max-w-5xl mx-auto grid grid-cols-5 items-center h-[68px] px-2">
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className={navBtnClass(activeTab === 'home')}
        >
          <Home className="w-[22px] h-[22px]" strokeWidth={activeTab === 'home' ? 2.4 : 1.9} />
          <span className="text-[11px] font-medium tracking-tight whitespace-nowrap">Home</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('projects')}
          className={navBtnClass(activeTab === 'projects')}
        >
          <Folder className="w-[22px] h-[22px]" strokeWidth={activeTab === 'projects' ? 2.4 : 1.9} />
          <span className="text-[11px] font-medium tracking-tight whitespace-nowrap">Projects</span>
        </button>

        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={onCreateNew}
            aria-label="Create new project"
            className="w-[58px] h-[58px] -mt-6 rounded-full bg-[#7c4dff] hover:bg-[#8b5cf6] active:scale-95 text-white flex items-center justify-center shadow-[0_6px_24px_rgba(124,77,255,0.55)] transition-all cursor-pointer border-4 border-[#0b0c12]"
          >
            <Plus className="w-7 h-7" strokeWidth={2.4} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onSelectTab('presets')}
          className={navBtnClass(activeTab === 'presets')}
        >
          <Store className="w-[22px] h-[22px]" strokeWidth={activeTab === 'presets' ? 2.4 : 1.9} />
          <span className="text-[11px] font-medium tracking-tight whitespace-nowrap">Presets</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('profile')}
          className={navBtnClass(activeTab === 'profile')}
        >
          <User className="w-[22px] h-[22px]" strokeWidth={activeTab === 'profile' ? 2.4 : 1.9} />
          <span className="text-[11px] font-medium tracking-tight whitespace-nowrap">Profile</span>
        </button>
      </div>
    </nav>
  );
}
