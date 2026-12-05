import React, { useState, useEffect, useRef } from 'react';
import {
  CloudUpload,
  Search,
  AudioLines,
  ArrowLeftRight,
  Sparkles,
  Image as ImageIcon,
  Palette,
  Type,
  Bookmark,
  Users,
  Play,
  X,
  Check,
} from 'lucide-react';
import { PRESET_CATEGORIES } from '../data/presets';
import { PresetItem } from '../types/editor';

interface PresetsViewProps {
  presets: PresetItem[];
  onToggleSavePreset: (id: string) => void;
  onApplyPresetToProject: (preset: PresetItem) => void;
  onToast: (msg: string) => void;
}

function CategoryIcon({ name, className = 'w-5 h-5' }: { name: string; className?: string }) {
  switch (name) {
    case 'waveform':
      return <AudioLines className={className} />;
    case 'transitions':
      return <ArrowLeftRight className={className} />;
    case 'effects':
      return <Sparkles className={className} />;
    case 'frames':
      return <ImageIcon className={className} />;
    case 'ccs':
      return <Palette className={className} />;
    case 'text':
      return <Type className={className} />;
    case 'saved':
      return <Bookmark className={className} fill="currentColor" />;
    default:
      return <Users className={className} />;
  }
}

function PresetLiveCanvas({ preset }: { preset: PresetItem }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const t = (now - start) / 1000;
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          ctx.clearRect(0, 0, w, h);

          // Background gradient
          const grad = ctx.createLinearGradient(0, 0, w, h);
          grad.addColorStop(0, '#0f172a');
          grad.addColorStop(1, preset.colorAccent);
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);

          // Simulate preset effect live
          let dx = 0;
          let dy = 0;
          let scale = 1;
          let rot = 0;

          if (preset.effectName === 'Shake' || preset.animationIn === 'shake') {
            const amp = (preset.intensity / 100) * 18;
            dx = Math.sin(t * 28) * amp;
            dy = Math.cos(t * 23) * amp * 0.7;
            rot = Math.sin(t * 18) * 0.06;
          } else if (preset.animationIn === 'spin') {
            rot = (t % 2) * Math.PI;
            scale = 0.8 + Math.abs(Math.sin(t * 2)) * 0.3;
          } else if (preset.animationIn === 'pop') {
            scale = 0.75 + Math.abs(Math.sin(t * 4)) * 0.45;
          } else if (preset.animationIn === 'slide-up') {
            dy = Math.sin(t * 3) * 18;
          }

          ctx.save();
          ctx.translate(w / 2 + dx, h / 2 + dy);
          ctx.rotate(rot);
          ctx.scale(scale, scale);

          if (preset.effectName === 'Chromatic') {
            ctx.fillStyle = 'rgba(239, 68, 68, 0.7)';
            ctx.fillRect(-52, -52, 96, 96);
            ctx.fillStyle = 'rgba(59, 130, 246, 0.7)';
            ctx.fillRect(-40, -44, 96, 96);
          }

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.roundRect(-48, -48, 96, 96, 20);
          ctx.fill();

          ctx.fillStyle = '#0f172a';
          ctx.font = 'bold 24px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('NOVA', 0, 0);
          ctx.restore();

          if (preset.effectName === 'Vignette') {
            const vGrad = ctx.createRadialGradient(w / 2, h / 2, 30, w / 2, h / 2, w * 0.7);
            vGrad.addColorStop(0, 'rgba(0,0,0,0)');
            vGrad.addColorStop(1, 'rgba(0,0,0,0.85)');
            ctx.fillStyle = vGrad;
            ctx.fillRect(0, 0, w, h);
          }
        }
      }
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [preset]);

  return (
    <canvas
      ref={canvasRef}
      width={360}
      height={220}
      className="w-full h-48 rounded-2xl bg-[#0b0c12] border border-white/10 object-cover"
    />
  );
}

export function PresetsView({
  presets,
  onToggleSavePreset,
  onApplyPresetToProject,
  onToast,
}: PresetsViewProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<PresetItem | null>(null);

  const savedCount = presets.filter((p) => p.saved).length;
  const todaysPick = presets.find((p) => p.featured) ?? presets[0];

  const matchingPresets = presets.filter((p) => {
    const matchesSearch =
      !query.trim() ||
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.tags.toLowerCase().includes(query.toLowerCase()) ||
      p.category.toLowerCase().includes(query.toLowerCase());
    if (!matchesSearch) return false;
    if (!selectedCategory) return true;
    if (selectedCategory === 'Saved') return Boolean(p.saved);
    return p.category === selectedCategory;
  });

  return (
    <div className="max-w-5xl mx-auto px-4 pt-2 pb-28 space-y-5">
      {/* Header Row */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-extrabold text-white tracking-tight leading-tight">
            Presets
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            3531 presets, really running. Tap to see.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onToast('Preset pack uploader ready — select XML/JSON preset from editor')}
          aria-label="Upload preset"
          className="w-12 h-12 rounded-full bg-[#7c4dff] hover:bg-[#8b5cf6] text-white flex items-center justify-center shadow-[0_6px_20px_rgba(124,77,255,0.45)] transition-all cursor-pointer shrink-0"
        >
          <CloudUpload className="w-5 h-5" />
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or effect (glow, blur, zoom..."
          className="w-full pl-12 pr-10 py-3.5 rounded-full bg-[#151725] border border-white/[0.06] text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#7c4dff]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* 3-Column Gradient Category Grid (matching Screenshot 15) */}
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {PRESET_CATEGORIES.map((cat) => {
          const displayCount = cat.id === 'Saved' ? savedCount : cat.count;
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(isSelected ? null : cat.id)}
              className={`relative overflow-hidden rounded-2xl p-3.5 min-h-[96px] text-left bg-gradient-to-br ${cat.gradient} border transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'border-white ring-2 ring-[#7c4dff]'
                  : 'border-white/[0.08] hover:brightness-110'
              }`}
            >
              {/* Subtle large watermark icon */}
              <div className="absolute -right-2 -bottom-2 opacity-15 pointer-events-none">
                <CategoryIcon name={cat.iconName} className="w-16 h-16 text-white" />
              </div>

              <div className="relative z-10 flex items-center justify-between gap-1">
                <span
                  className={
                    cat.id === 'Saved'
                      ? 'text-amber-400'
                      : cat.id === 'Community'
                      ? 'text-[#a78bfa]'
                      : 'text-white'
                  }
                >
                  <CategoryIcon name={cat.iconName} className="w-5 h-5" />
                </span>
                <span className="text-xs font-semibold text-white/90 font-mono-tabular">
                  {displayCount}
                </span>
              </div>

              <span className="relative z-10 text-sm font-bold text-white mt-3">
                {cat.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filtered Results List when category or search is active */}
      {(selectedCategory || query.trim()) && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">
              {selectedCategory ? `${selectedCategory} Presets` : 'Search Results'} ({matchingPresets.length})
            </h2>
            {selectedCategory && (
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                className="text-xs font-semibold text-[#a78bfa] hover:text-white cursor-pointer"
              >
                Show all
              </button>
            )}
          </div>

          {matchingPresets.length === 0 ? (
            <div className="p-6 rounded-2xl bg-[#141724] border border-white/[0.06] text-center text-sm text-slate-400">
              No matching presets found.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {matchingPresets.map((preset) => (
                <div
                  key={preset.id}
                  className="p-4 rounded-2xl bg-[#141724] border border-white/[0.06] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-white truncate">{preset.name}</h3>
                    <p className="text-xs text-slate-400 truncate mt-0.5">{preset.subtitle}</p>
                    <p className="text-[11px] text-slate-500 truncate mt-1">{preset.tags}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleSavePreset(preset.id)}
                      aria-label="Save preset"
                      className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                        preset.saved
                          ? 'bg-amber-500/15 border-amber-500/40 text-amber-400'
                          : 'bg-[#1a1e30] border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      <Bookmark className="w-4 h-4" fill={preset.saved ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePreset(preset)}
                      className="px-3.5 py-2 rounded-full bg-white text-[#0b0c12] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:bg-slate-200"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>Run</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TODAY'S PICK Featured Showcase Card (Screenshot 15) */}
      {todaysPick && (
        <section className="rounded-3xl bg-[#141724] border border-white/[0.08] overflow-hidden grid grid-cols-12 min-h-[210px]">
          <div className="col-span-6 bg-gradient-to-br from-[#2563eb] to-[#1d4ed8] flex items-center justify-center p-6">
            <AudioLines className="w-12 h-12 text-white/90" />
          </div>
          <div className="col-span-6 p-4 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="text-[11px] font-bold tracking-[0.1em] text-[#38bdf8]">
                TODAY&apos;S PICK
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-white mt-1.5 leading-snug">
                {todaysPick.name}
              </h2>
              <p className="text-xs text-slate-400 mt-2">{todaysPick.subtitle}</p>
              <p className="text-xs text-slate-500 truncate mt-1">{todaysPick.tags}</p>
            </div>

            <div className="pt-4">
              <button
                type="button"
                onClick={() => setActivePreset(todaysPick)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white hover:bg-slate-200 text-[#0b0c12] text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>See it run</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Preset Live Runner Modal */}
      {activePreset && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActivePreset(null);
          }}
        >
          <div className="w-full max-w-md bg-[#141726] rounded-t-3xl sm:rounded-3xl border border-white/10 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] font-bold tracking-wider text-[#38bdf8]">
                  {activePreset.subtitle}
                </div>
                <h3 className="text-lg font-bold text-white">{activePreset.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActivePreset(null)}
                className="p-2 rounded-full bg-white/10 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <PresetLiveCanvas preset={activePreset} />

            <p className="text-xs text-slate-400">{activePreset.tags}</p>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  onToggleSavePreset(activePreset.id);
                  setActivePreset({ ...activePreset, saved: !activePreset.saved });
                }}
                className="px-4 py-3 rounded-xl bg-[#1c2033] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <Bookmark
                  className={`w-4 h-4 ${activePreset.saved ? 'text-amber-400' : 'text-slate-300'}`}
                  fill={activePreset.saved ? 'currentColor' : 'none'}
                />
                <span>{activePreset.saved ? 'Saved' : 'Save'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onApplyPresetToProject(activePreset);
                  setActivePreset(null);
                }}
                className="flex-1 py-3 rounded-xl bg-[#00f076] hover:brightness-110 text-[#051a0f] text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Apply to Project</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
