import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Search, X, Plus } from 'lucide-react';

interface EffectsBrowserModalProps {
  open: boolean;
  onClose: () => void;
  onSelectEffect: (effectName: string, category: string) => void;
}

const FILTER_TABS = [
  { id: 'all', label: 'All', count: 1507 },
  { id: 'ae', label: 'After Effects', count: 66 },
  { id: 'am', label: 'Alight Motion', count: 472 },
  { id: 'capcut', label: 'CapCut', count: 169 },
];

const EFFECT_CATEGORIES = [
  {
    id: 'Color & Light',
    label: 'Color & Light',
    count: 39,
    source: 'am',
    bg: 'from-[#1e1b4b] via-[#312e81] to-[#7c2d12]',
    items: ['Exposure / Gamma', 'Hue Shift', 'Brightness & Contrast', 'Colorize', 'Vignette'],
  },
  {
    id: 'Blur',
    label: 'Blur',
    count: 133,
    source: 'ae',
    bg: 'from-[#334155] via-[#475569] to-[#0f172a]',
    items: ['Gaussian Blur', 'Directional Blur', 'Motion Blur', 'Radial Blur', 'Box Blur'],
  },
  {
    id: 'Time',
    label: 'Time',
    count: 4,
    source: 'ae',
    bg: 'from-[#991b1b] via-[#7f1d1d] to-[#1e1b4b]',
    items: ['Echo', 'Posterize Time', 'Time Displacement', 'Freeze Frame'],
  },
  {
    id: 'Distortion',
    label: 'Distortion',
    count: 48,
    source: 'am',
    bg: 'from-[#1f2937] via-[#374151] to-[#111827]',
    items: ['Turbulent Displace', 'S_WarpBubble', 'Wave Warp', 'Pinch / Bulge', 'Tile Shake'],
  },
  {
    id: 'Stylize',
    label: 'Stylize',
    count: 295,
    source: 'ae',
    bg: 'from-[#0f172a] via-[#1e293b] to-[#312e81]',
    items: ['Glow', 'Chromatic Aberration', 'RGB Split', 'Halftone', 'Edge Glow'],
  },
  {
    id: 'Cutout',
    label: 'Cutout',
    count: 28,
    source: 'am',
    bg: 'from-[#064e3b] via-[#065f46] to-[#022c22]',
    items: ['Chroma Key', 'Luma Key', 'Wipe', 'Vignette Mask'],
  },
  {
    id: 'Procedural',
    label: 'Procedural',
    count: 108,
    source: 'am',
    bg: 'from-[#4c1d95] via-[#6d28d9] to-[#1e1b4b]',
    items: ['Fractal Noise', 'Starfield', 'Pulse Grid', 'Scanlines'],
  },
  {
    id: 'Repeat',
    label: 'Repeat',
    count: 6,
    source: 'am',
    bg: 'from-[#1e1b4b] via-[#4338ca] to-[#0f172a]',
    items: ['Motion Tile', 'Radial Repeat', 'Linear Repeat', 'Mirror Tile'],
  },
  {
    id: 'Transform',
    label: 'Transform',
    count: 12,
    source: 'ae',
    bg: 'from-[#0f172a] via-[#1e293b] to-[#020617]',
    items: ['Oscillate Shake', 'Auto Spin', 'Flip', 'Perspective Tilt'],
  },
  {
    id: '3D',
    label: '3D',
    count: 54,
    source: 'ae',
    bg: 'from-[#1e3a8a] via-[#1d4ed8] to-[#0f172a]',
    items: ['3D Sphere', 'Page Turn', 'Cube Spin', 'Flip Card'],
  },
  {
    id: 'Drawing',
    label: 'Drawing',
    count: 18,
    source: 'am',
    bg: 'from-[#1e293b] via-[#334155] to-[#0f172a]',
    items: ['Drawing Progress', 'Neon Stroke', 'Ink Outline'],
  },
  {
    id: 'Text',
    label: 'Text',
    count: 9,
    source: 'am',
    bg: 'from-[#0f172a] via-[#1e293b] to-[#334155]',
    items: ['Text Spacing', 'Text Transform', 'Counter', 'Type Glow'],
  },
  {
    id: 'Audio',
    label: 'Audio',
    count: 9,
    source: 'capcut',
    bg: 'from-[#115e59] via-[#0f766e] to-[#042f2e]',
    items: ['Bass Boost', 'Reverb', 'Spectrum', 'Beat Shake'],
  },
  {
    id: 'Opacity',
    label: 'Opacity',
    count: 8,
    source: 'am',
    bg: 'from-[#450a0a] via-[#7f1d1d] to-[#1f2937]',
    items: ['Blink', 'Fade In/Out', 'Dissolve', 'Flash'],
  },
  {
    id: 'Transition',
    label: 'Transition',
    count: 15,
    source: 'capcut',
    bg: 'from-[#1e293b] via-[#3b0764] to-[#090d16]',
    items: ['Whip Pan Blur', 'Zoom Out Blur', 'Spin Blur', 'Glitch Wipe'],
  },
  {
    id: 'Other',
    label: 'Other',
    count: 18,
    source: 'am',
    bg: 'from-[#2e1065] via-[#4c1d95] to-[#0f172a]',
    items: ['Copy Background', 'Sharpen', 'Noise Grain'],
  },
  {
    id: 'CapCut',
    label: 'CapCut',
    count: 169,
    source: 'capcut',
    bg: 'from-[#18181b] via-[#27272a] to-[#09090b]',
    items: ['Retro DV', 'Playful Shake', 'Chromatic Pulse', 'Diamond Zoom'],
  },
  {
    id: 'Custom',
    label: 'Custom',
    count: 77,
    source: 'all',
    bg: 'from-[#1e293b] via-[#334155] to-[#1e1b4b]',
    items: ['User Shader', 'GLSL Bloom', 'LUT Grade'],
  },
];

export function EffectsBrowserModal({
  open,
  onClose,
  onSelectEffect,
}: EffectsBrowserModalProps) {
  const [filterTab, setFilterTab] = useState('all');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState<string | null>(null);

  if (!open) return null;

  const visibleCats = EFFECT_CATEGORIES.filter((c) => {
    if (filterTab !== 'all' && c.source !== filterTab) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        c.label.toLowerCase().includes(q) ||
        c.items.some((i) => i.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const activeCategoryObj = EFFECT_CATEGORIES.find((c) => c.id === selectedCat);

  return (
    <motion.div
      initial={{ y: 36, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', damping: 28, stiffness: 340 }}
      className="fixed inset-0 z-50 bg-[#0b0c12] flex flex-col"
    >
      {/* Top Bar (Video 00:33) */}
      <header className="h-14 px-3 bg-[#10121e] border-b border-white/[0.06] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              if (selectedCat) setSelectedCat(null);
              else onClose();
            }}
            aria-label="Back"
            className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center text-white cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-base font-bold text-white leading-tight">
              {selectedCat ? selectedCat : 'Effects browser'}
            </h2>
            <p className="text-xs text-slate-400 font-mono-tabular">1508 effects</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSearchOpen((s) => !s)}
          aria-label="Search effects"
          className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center text-white cursor-pointer"
        >
          {searchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
        </button>
      </header>

      {searchOpen && (
        <div className="px-3 py-2 bg-[#10121e] border-b border-white/[0.06]">
          <input
            type="text"
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search 1508 effects (blur, shake, glow, rgb...)"
            className="w-full px-4 py-2.5 rounded-full bg-[#171b2b] border border-white/10 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#00f076]"
          />
        </div>
      )}

      {/* Filter Pills Row */}
      {!selectedCat && (
        <div className="px-3 py-2.5 flex items-center gap-2 overflow-x-auto shrink-0">
          {FILTER_TABS.map((tab) => {
            const active = filterTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterTab(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#7c4dff] text-white'
                    : 'bg-[#171a29] text-slate-300 hover:text-white border border-white/[0.06]'
                }`}
              >
                <span>{tab.label}</span>
                <span className="opacity-75 font-mono-tabular">{tab.count}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Body: 2-Column Visual Category Grid OR Selected Category Effects List */}
      <div className="flex-1 overflow-y-auto px-3 pb-6">
        {activeCategoryObj ? (
          <div className="space-y-2.5 pt-2 max-w-2xl mx-auto">
            {activeCategoryObj.items.map((fxName) => (
              <button
                key={fxName}
                type="button"
                onClick={() => {
                  onSelectEffect(fxName, activeCategoryObj.label);
                  onClose();
                }}
                className="w-full p-4 rounded-2xl bg-[#151827] hover:bg-[#1c2136] border border-white/[0.07] flex items-center justify-between text-left cursor-pointer"
              >
                <div>
                  <div className="text-sm font-bold text-white">{fxName}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{activeCategoryObj.label}</div>
                </div>
                <span className="w-8 h-8 rounded-full bg-[#00f076] text-[#051a0f] flex items-center justify-center">
                  <Plus className="w-4 h-4" strokeWidth={2.6} />
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {visibleCats.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCat(cat.id)}
                className={`relative h-16 rounded-xl overflow-hidden bg-gradient-to-r ${cat.bg} border border-white/[0.08] hover:border-white/30 px-3 flex items-center justify-center transition-all cursor-pointer group`}
              >
                <div className="absolute inset-0 bg-black/25 group-hover:bg-black/10 transition-colors" />
                <span className="relative z-10 text-base font-bold text-white drop-shadow">
                  {cat.label}
                </span>
                <span className="relative z-10 absolute bottom-1.5 right-2.5 text-[11px] font-bold text-white/85 font-mono-tabular">
                  {cat.count}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
