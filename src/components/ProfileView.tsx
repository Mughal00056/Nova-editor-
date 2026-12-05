import React, { useState } from 'react';
import {
  User,
  Clapperboard,
  Clock,
  Store,
  Settings,
  Palette,
  Gauge,
  List,
  Puzzle,
  HelpCircle,
  Info,
  ChevronRight,
  Smartphone,
  X,
  Check,
  Youtube,
  Instagram,
  MessageSquare,
} from 'lucide-react';
import { UserProfile } from '../types/editor';
import { DiscordBannerArtwork } from './NovaLogo';

interface ProfileViewProps {
  profile: UserProfile;
  projectCount: number;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onClearCache: () => void;
  onOpenProModal: () => void;
  onToast: (msg: string) => void;
}

type SettingsSheetKey =
  | null
  | 'account'
  | 'preferences'
  | 'appearance'
  | 'performance'
  | 'storage'
  | 'extensions'
  | 'library'
  | 'help'
  | 'about'
  | 'devices';

export function ProfileView({
  profile,
  projectCount,
  onUpdateProfile,
  onClearCache,
  onOpenProModal,
  onToast,
}: ProfileViewProps) {
  const [activeSheet, setActiveSheet] = useState<SettingsSheetKey>(null);
  const [editUsername, setEditUsername] = useState(profile.username);
  const [editEmail, setEditEmail] = useState(profile.email);

  const initial = (profile.username.trim()[0] || 'L').toUpperCase();

  const group1 = [
    {
      key: 'account' as const,
      icon: User,
      title: 'My account',
      subtitle: 'Email, sign in and out, credits',
    },
    {
      key: 'preferences' as const,
      icon: Settings,
      title: 'Preferences',
      subtitle: 'Theme, language, presets in the library, co...',
    },
    {
      key: 'appearance' as const,
      icon: Palette,
      title: 'Appearance',
      subtitle: 'Themes, colors, background, shapes and c...',
    },
    {
      key: 'performance' as const,
      icon: Gauge,
      title: 'Performance',
      subtitle: 'What can be traded for speed',
    },
    {
      key: 'storage' as const,
      icon: List,
      title: 'Storage',
      subtitle: '4K video cache, thumbnails and downloade...',
    },
  ];

  const group2 = [
    {
      key: 'extensions' as const,
      icon: Puzzle,
      title: 'Extensions',
      subtitle: 'The store: download by link, extra libraries,...',
    },
    {
      key: 'library' as const,
      icon: Store,
      title: 'NovaVision Library',
      subtitle: 'Videos, PNGs, sounds, 3D models and PSDs',
    },
    {
      key: 'help' as const,
      icon: HelpCircle,
      title: 'Help & support',
      subtitle: 'Tutorials, FAQ and contact us',
    },
    {
      key: 'about' as const,
      icon: Info,
      title: 'About the app',
      subtitle: 'Version 0.1126.0 · device and codecs',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 pt-2 pb-28 space-y-5">
      {/* User Profile Card */}
      <section className="rounded-3xl p-5 bg-gradient-to-br from-[#271b59] via-[#181733] to-[#131522] border border-white/[0.08] flex items-center justify-between gap-3">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-16 h-16 rounded-full bg-[#00f076] text-[#051a0f] font-extrabold text-2xl flex items-center justify-center shrink-0">
            {initial}
          </div>
          <div className="min-w-0">
            <h1 className="text-lg font-extrabold text-white truncate">{profile.username}</h1>
            <p className="text-xs text-slate-300 truncate">{profile.email}</p>
            <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-md bg-[#2a2159] text-[#a78bfa] text-[11px] font-bold tracking-wider">
              {profile.plan}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditUsername(profile.username);
            setEditEmail(profile.email);
            setActiveSheet('account');
          }}
          className="px-4 py-2.5 rounded-full bg-[#24283d] hover:bg-[#2f344f] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 shrink-0 transition-colors cursor-pointer"
        >
          <User className="w-4 h-4" />
          <span>Account</span>
        </button>
      </section>

      {/* 3 Metric Cards Row */}
      <section className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl p-4 bg-[#141724] border border-white/[0.06] space-y-3">
          <Clapperboard className="w-5 h-5 text-slate-400" />
          <div>
            <div className="text-2xl font-extrabold text-white font-mono-tabular">{projectCount}</div>
            <div className="text-xs text-slate-400 mt-0.5">Projects</div>
          </div>
        </div>

        <div className="rounded-2xl p-4 bg-[#141724] border border-white/[0.06] space-y-3">
          <Clock className="w-5 h-5 text-slate-400" />
          <div>
            <div className="text-2xl font-extrabold text-white font-mono-tabular">
              {profile.editingMinutes} min
            </div>
            <div className="text-xs text-slate-400 mt-0.5">Editing</div>
          </div>
        </div>

        <div className="rounded-2xl p-4 bg-[#141724] border border-white/[0.06] space-y-3">
          <Store className="w-5 h-5 text-slate-400" />
          <div>
            <div className="text-2xl font-extrabold text-white font-mono-tabular">
              {profile.credits}
            </div>
            <div className="text-xs text-slate-400 mt-0.5">Credits</div>
          </div>
        </div>
      </section>

      {/* Settings List Group 1 */}
      <section className="rounded-3xl bg-[#141724] border border-white/[0.06] divide-y divide-white/[0.06] overflow-hidden">
        {group1.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setEditUsername(profile.username);
                setEditEmail(profile.email);
                setActiveSheet(item.key);
              }}
              className="w-full px-4 py-4 flex items-center justify-between gap-3 hover:bg-white/[0.03] transition-colors text-left cursor-pointer"
            >
              <div className="flex items-center gap-4 min-w-0">
                <Icon className="w-5 h-5 text-slate-200 shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-white">{item.title}</div>
                  <div className="text-xs text-slate-400 truncate mt-0.5">{item.subtitle}</div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
            </button>
          );
        })}
      </section>

      {/* Settings List Group 2 */}
      <section className="rounded-3xl bg-[#141724] border border-white/[0.06] divide-y divide-white/[0.06] overflow-hidden">
        {group2.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setActiveSheet(item.key)}
              className="w-full px-4 py-4 flex items-center justify-between gap-3 hover:bg-white/[0.03] transition-colors text-left cursor-pointer"
            >
              <div className="flex items-center gap-4 min-w-0">
                <Icon className="w-5 h-5 text-slate-200 shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-white">{item.title}</div>
                  <div className="text-xs text-slate-400 truncate mt-0.5">{item.subtitle}</div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
            </button>
          );
        })}
      </section>

      {/* Join Our Discord Banner (Screenshot 16) */}
      <button
        type="button"
        onClick={() => onToast('Discord invite: discord.gg/novavision')}
        className="relative w-full h-36 rounded-3xl overflow-hidden border border-[#3b82f6]/35 flex items-center justify-end px-6 sm:px-10 text-right cursor-pointer group"
      >
        <DiscordBannerArtwork />
        <div className="relative z-10">
          <div className="text-xs font-extrabold tracking-[0.2em] text-blue-200">JOIN OUR</div>
          <div className="text-3xl sm:text-4xl font-black tracking-tight text-white drop-shadow-[0_2px_12px_rgba(59,130,246,0.8)]">
            DISCORD
          </div>
          <div className="inline-block mt-1 px-4 py-0.5 rounded-full bg-white/90 text-[#0f172a] text-[10px] font-extrabold tracking-[0.25em]">
            NOVAVISION
          </div>
        </div>
      </button>

      {/* Social Buttons */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onToast('Opened NovaVision Discord community')}
          aria-label="Discord"
          className="w-12 h-12 rounded-full bg-[#1e2140] hover:bg-[#5865F2] text-[#7c8cff] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <MessageSquare className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => onToast('Opened @novavision.app on Instagram')}
          aria-label="Instagram"
          className="w-12 h-12 rounded-full bg-[#2f1828] hover:bg-[#e1306c] text-[#f472b6] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <Instagram className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => onToast('Opened NovaVision Tutorials on YouTube')}
          aria-label="YouTube"
          className="w-12 h-12 rounded-full bg-[#33161c] hover:bg-[#ff0000] text-[#f87171] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <Youtube className="w-5 h-5" />
        </button>
      </div>

      {/* Connected Devices Card */}
      <button
        type="button"
        onClick={() => setActiveSheet('devices')}
        className="w-full p-4 rounded-2xl bg-[#141724] border border-white/[0.06] hover:border-white/15 flex items-center gap-3.5 text-left transition-colors cursor-pointer"
      >
        <Smartphone className="w-5 h-5 text-slate-200" />
        <span className="text-sm font-semibold text-white">Connected devices</span>
      </button>

      {/* Settings Sub-Sheet Modal */}
      {activeSheet && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveSheet(null);
          }}
        >
          <div className="w-full max-w-md bg-[#141726] rounded-t-3xl sm:rounded-3xl border border-white/10 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white capitalize">
                {activeSheet === 'account'
                  ? 'My account'
                  : activeSheet === 'library'
                  ? 'NovaVision Library'
                  : activeSheet === 'devices'
                  ? 'Connected devices'
                  : activeSheet}
              </h3>
              <button
                type="button"
                onClick={() => setActiveSheet(null)}
                className="p-2 rounded-full bg-white/10 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {activeSheet === 'account' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Username</label>
                  <input
                    type="text"
                    value={editUsername}
                    onChange={(e) => setEditUsername(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0e101a] border border-white/10 text-sm text-white focus:outline-none focus:border-[#00f076]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Email</label>
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0e101a] border border-white/10 text-sm text-white focus:outline-none focus:border-[#00f076]"
                  />
                </div>
                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSheet(null);
                      onOpenProModal();
                    }}
                    className="px-4 py-2.5 rounded-xl bg-[#7c4dff]/20 text-[#a78bfa] text-xs font-bold cursor-pointer"
                  >
                    Upgrade to PRO
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateProfile({
                        username: editUsername.trim() || profile.username,
                        email: editEmail.trim() || profile.email,
                      });
                      setActiveSheet(null);
                      onToast('Account updated');
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[#00f076] text-[#051a0f] text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>Save</span>
                  </button>
                </div>
              </div>
            )}

            {activeSheet === 'performance' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-xl bg-[#0e101a]">
                  <span className="text-sm text-white">Preview Resolution</span>
                  <div className="flex gap-1">
                    {(['Full', '1/2', '1/4'] as const).map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => onUpdateProfile({ previewQuality: q })}
                        className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                          profile.previewQuality === q
                            ? 'bg-[#00f076] text-[#051a0f]'
                            : 'bg-[#1c2033] text-slate-300'
                        }`}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
                <label className="flex items-center justify-between p-3 rounded-xl bg-[#0e101a] cursor-pointer">
                  <span className="text-sm text-white">Hardware GPU Acceleration</span>
                  <input
                    type="checkbox"
                    checked={profile.hardwareAcceleration}
                    onChange={(e) => onUpdateProfile({ hardwareAcceleration: e.target.checked })}
                    className="accent-[#00f076] w-4 h-4"
                  />
                </label>
              </div>
            )}

            {activeSheet === 'preferences' && (
              <div className="space-y-3">
                <label className="flex items-center justify-between p-3 rounded-xl bg-[#0e101a] cursor-pointer">
                  <span className="text-sm text-white">Rule of Thirds Grid by Default</span>
                  <input
                    type="checkbox"
                    checked={profile.showRuleOfThirds}
                    onChange={(e) => onUpdateProfile({ showRuleOfThirds: e.target.checked })}
                    className="accent-[#00f076] w-4 h-4"
                  />
                </label>
                <label className="flex items-center justify-between p-3 rounded-xl bg-[#0e101a] cursor-pointer">
                  <span className="text-sm text-white">Auto-save Compositions</span>
                  <input
                    type="checkbox"
                    checked={profile.autoSave}
                    onChange={(e) => onUpdateProfile({ autoSave: e.target.checked })}
                    className="accent-[#00f076] w-4 h-4"
                  />
                </label>
              </div>
            )}

            {activeSheet === 'appearance' && (
              <div className="space-y-3">
                <p className="text-xs text-slate-400">Studio Accent Highlight</p>
                <div className="grid grid-cols-3 gap-2">
                  {(['purple', 'emerald', 'cyan'] as const).map((acc) => (
                    <button
                      key={acc}
                      type="button"
                      onClick={() => onUpdateProfile({ themeAccent: acc })}
                      className={`py-2.5 rounded-xl text-xs font-bold capitalize border cursor-pointer ${
                        profile.themeAccent === acc
                          ? 'border-[#00f076] bg-[#00f076]/15 text-[#00f076]'
                          : 'border-white/10 bg-[#0e101a] text-slate-300'
                      }`}
                    >
                      {acc}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeSheet === 'storage' && (
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-[#0e101a] space-y-1">
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>Local Workspace Cache</span>
                    <span className="font-mono-tabular">~2.4 MB</span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Saved Projects</span>
                    <span className="font-mono-tabular">{projectCount}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClearCache();
                    setActiveSheet(null);
                  }}
                  className="w-full py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 text-sm font-semibold cursor-pointer"
                >
                  Clear Thumbnail & Render Cache
                </button>
              </div>
            )}

            {(activeSheet === 'extensions' ||
              activeSheet === 'library' ||
              activeSheet === 'help' ||
              activeSheet === 'about' ||
              activeSheet === 'devices') && (
              <div className="space-y-3 text-sm text-slate-300">
                {activeSheet === 'about' && (
                  <div className="p-3.5 rounded-xl bg-[#0e101a] space-y-1.5 text-xs font-mono-tabular">
                    <div>Nova Editor Version 0.1126.0</div>
                    <div className="text-slate-400">Engine: HTML5 Canvas2D + WebAudio</div>
                    <div className="text-slate-400">Export: PNG, JPEG, WebM Video</div>
                  </div>
                )}
                {activeSheet === 'devices' && (
                  <div className="p-3.5 rounded-xl bg-[#0e101a] flex items-center justify-between">
                    <div>
                      <div className="text-sm font-semibold text-white">This Browser Session</div>
                      <div className="text-xs text-[#00f076]">Active now · Synced locally</div>
                    </div>
                  </div>
                )}
                {(activeSheet === 'extensions' || activeSheet === 'library' || activeSheet === 'help') && (
                  <p className="text-xs text-slate-400 leading-relaxed">
                    All built-in NovaVision shapes, textures, transitions, and WebAudio SFX packs are active and ready inside the Studio Editor&apos;s Add &amp; Library panels.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
