import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Pencil, ChevronDown, Minus, Plus, Lock, Users, Check } from 'lucide-react';
import {
  AspectRatioKey,
  CanvasBackgroundKey,
  Project,
  ResolutionKey,
} from '../types/editor';

interface ProjectSettingsSheetProps {
  open: boolean;
  mode: 'create' | 'edit';
  initialProject?: Project;
  defaultName: string;
  onClose: () => void;
  onSubmit: (config: {
    name: string;
    aspectRatio: AspectRatioKey;
    resolution: ResolutionKey;
    width: number;
    height: number;
    fps: number;
    background: CanvasBackgroundKey;
    customBgColor: string;
  }) => void;
  onOpenProModal: () => void;
}

const ASPECT_RATIOS: Array<{ key: AspectRatioKey; label: string; wBox: number; hBox: number }> = [
  { key: '16:9', label: '16:9', wBox: 24, hBox: 14 },
  { key: '9:16', label: '9:16', wBox: 14, hBox: 24 },
  { key: '4:5', label: '4:5', wBox: 18, hBox: 22 },
  { key: '1:1', label: '1:1', wBox: 20, hBox: 20 },
  { key: '21:9', label: '21:9', wBox: 26, hBox: 12 },
];

const RESOLUTIONS: Array<{ key: ResolutionKey; label: string; base: number }> = [
  { key: '480p', label: '480p', base: 480 },
  { key: '720p', label: '720p (HD)', base: 720 },
  { key: '1080p', label: '1080p (FHD)', base: 1080 },
  { key: '1440p', label: '1440p (QHD)', base: 1440 },
  { key: '2160p', label: '2160p (4K)', base: 2160 },
];

const FPS_OPTIONS = [12, 15, 23.98, 24, 25, 29.97, 30, 48, 50, 59.94, 60, 90, 120];

const BACKGROUNDS: Array<{ key: CanvasBackgroundKey; swatchClass: string; color?: string }> = [
  { key: 'Black', swatchClass: 'bg-black border border-white/15', color: '#000000' },
  { key: 'Dark gray', swatchClass: 'bg-[#2a2d36] border border-white/15', color: '#2a2d36' },
  { key: 'Light gray', swatchClass: 'bg-[#d4d4d8]', color: '#d4d4d8' },
  { key: 'White', swatchClass: 'bg-white', color: '#ffffff' },
  { key: 'Green', swatchClass: 'bg-[#16a34a]', color: '#16a34a' },
  { key: 'Blue', swatchClass: 'bg-[#2563eb]', color: '#2563eb' },
  { key: 'Transparent', swatchClass: 'bg-checkerboard border border-white/15' },
  { key: 'Custom', swatchClass: 'bg-[#1f2230] border border-white/25' },
];

export function computeDimensions(ratio: AspectRatioKey, res: ResolutionKey, customW = 1080, customH = 1920) {
  if (ratio === 'custom') return { width: customW, height: customH };
  const base = RESOLUTIONS.find((r) => r.key === res)?.base ?? 1080;
  switch (ratio) {
    case '16:9':
      return { width: Math.round((base * 16) / 9), height: base };
    case '9:16':
      return { width: base, height: Math.round((base * 16) / 9) };
    case '4:5':
      return { width: base, height: Math.round((base * 5) / 4) };
    case '1:1':
      return { width: base, height: base };
    case '21:9':
      return { width: Math.round((base * 21) / 9), height: base };
    default:
      return { width: 1080, height: 1920 };
  }
}

export function ProjectSettingsSheet({
  open,
  mode,
  initialProject,
  defaultName,
  onClose,
  onSubmit,
  onOpenProModal,
}: ProjectSettingsSheetProps) {
  const [sheetTab, setSheetTab] = useState<'PROJECT' | 'ELEMENT'>('PROJECT');
  const [name, setName] = useState(defaultName);
  const [aspectRatio, setAspectRatio] = useState<AspectRatioKey>('9:16');
  const [resolution, setResolution] = useState<ResolutionKey>('1080p');
  const [customWidth, setCustomWidth] = useState(1080);
  const [customHeight, setCustomHeight] = useState(1920);
  const [showCustomSize, setShowCustomSize] = useState(false);
  const [fps, setFps] = useState<number>(60);
  const [background, setBackground] = useState<CanvasBackgroundKey>('Black');
  const [customBgColor, setCustomBgColor] = useState('#1e1b4b');

  // Dropdown states
  const [openDropdown, setOpenDropdown] = useState<'res' | 'fps' | 'bg' | null>(null);

  useEffect(() => {
    if (open) {
      setOpenDropdown(null);
      setSheetTab('PROJECT');
      if (mode === 'edit' && initialProject) {
        setName(initialProject.name);
        setAspectRatio(initialProject.aspectRatio);
        setResolution(initialProject.resolution);
        setCustomWidth(initialProject.width);
        setCustomHeight(initialProject.height);
        setShowCustomSize(initialProject.aspectRatio === 'custom');
        setFps(initialProject.fps);
        setBackground(initialProject.background);
        setCustomBgColor(initialProject.customBgColor || '#1e1b4b');
      } else {
        setName(defaultName);
        setAspectRatio('9:16');
        setResolution('1080p');
        setCustomWidth(1080);
        setCustomHeight(1920);
        setShowCustomSize(false);
        setFps(60);
        setBackground('Black');
      }
    }
  }, [open, mode, initialProject, defaultName]);

  const dims = computeDimensions(aspectRatio, resolution, customWidth, customHeight);
  const resLabel = RESOLUTIONS.find((r) => r.key === resolution)?.label ?? '1080p (FHD)';
  const currentBgMeta = BACKGROUNDS.find((b) => b.key === background) ?? BACKGROUNDS[0];

  const handleSave = () => {
    onSubmit({
      name: name.trim() || defaultName,
      aspectRatio,
      resolution,
      width: dims.width,
      height: dims.height,
      fps,
      background,
      customBgColor,
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/70 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ y: '100%', opacity: 0.6 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.6 }}
            transition={{ type: 'spring', damping: 30, stiffness: 350 }}
            className="relative w-full max-w-lg bg-[#141726] rounded-t-3xl md:rounded-3xl border border-white/[0.08] shadow-2xl max-h-[92dvh] overflow-y-auto px-5 pt-3 pb-7"
          >
            {/* Drag Handle */}
            <div className="w-11 h-1.5 bg-white/25 rounded-full mx-auto mb-4" />

        {/* PROJECT / ELEMENT Segmented Header */}
        <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#0e101b] border border-white/[0.05] mb-5">
          <button
            type="button"
            onClick={() => setSheetTab('PROJECT')}
            className={`py-2.5 rounded-xl text-xs font-bold tracking-wider transition-colors cursor-pointer ${
              sheetTab === 'PROJECT'
                ? 'bg-[#1d2136] text-[#00f076]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            PROJECT
          </button>
          <button
            type="button"
            onClick={() => setSheetTab('ELEMENT')}
            className={`py-2.5 rounded-xl text-xs font-bold tracking-wider transition-colors cursor-pointer ${
              sheetTab === 'ELEMENT'
                ? 'bg-[#1d2136] text-[#00f076]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            ELEMENT
          </button>
        </div>

        {sheetTab === 'ELEMENT' ? (
          <div className="space-y-4 py-2">
            <div className="p-4 rounded-2xl bg-[#1b1e30] border border-white/[0.06]">
              <h3 className="text-sm font-semibold text-white mb-1">Element Composition Mode</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Reusable component composition with nested timeline tracks, transparent alpha channel, and linked preset parameters.
              </p>
              <div className="mt-4 flex items-center justify-between text-xs text-slate-300">
                <span>Alpha Export Support</span>
                <span className="text-[#00f076] font-semibold">Enabled</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-slate-300">
                <span>Nested Anchoring</span>
                <span className="text-[#00f076] font-semibold">Center Pivot</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setBackground('Transparent');
                setSheetTab('PROJECT');
              }}
              className="w-full py-3 rounded-xl bg-[#1d2136] hover:bg-[#252a44] text-sm font-semibold text-white transition-colors cursor-pointer"
            >
              Configure Alpha Background & Dimensions
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Project Name Input */}
            <div className="relative flex items-center border-b border-white/15 pb-2">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Project name"
                className="w-full bg-transparent text-lg font-medium text-white placeholder-slate-500 focus:outline-none pr-8"
              />
              {name && (
                <button
                  type="button"
                  onClick={() => setName('')}
                  aria-label="Clear project name"
                  className="w-6 h-6 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-[#141726] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5 text-white" />
                </button>
              )}
            </div>

            {/* Aspect Ratio Selector Grid */}
            <div className="grid grid-cols-5 gap-2">
              {ASPECT_RATIOS.map((item) => {
                const isSelected = aspectRatio === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setAspectRatio(item.key);
                      setShowCustomSize(false);
                    }}
                    className={`flex flex-col items-center justify-center gap-2 py-3 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#00f076] border-[#00f076] text-[#051a0f] shadow-[0_0_20px_rgba(0,240,118,0.28)]'
                        : 'bg-[#191d2f] border-white/[0.06] text-slate-300 hover:border-white/15'
                    }`}
                  >
                    <div
                      className={`rounded-[3px] ${isSelected ? 'bg-[#0b4a29]' : 'bg-slate-500/60'}`}
                      style={{ width: item.wBox, height: item.hBox }}
                    />
                    <span className="text-xs font-semibold tabular-nums">{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Custom Size Button */}
            <button
              type="button"
              onClick={() => {
                setShowCustomSize((prev) => !prev);
                setAspectRatio('custom');
              }}
              className={`w-full py-3 rounded-2xl border flex items-center justify-center gap-2 text-sm font-medium transition-colors cursor-pointer ${
                aspectRatio === 'custom'
                  ? 'bg-[#1f243b] border-[#00f076]/60 text-[#00f076]'
                  : 'bg-[#191d2f] border-white/[0.06] text-white hover:bg-[#1f243b]'
              }`}
            >
              <Pencil className="w-4 h-4" />
              <span>Custom size</span>
            </button>

            <AnimatePresence initial={false}>
              {showCustomSize && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.18 }}
                  className="overflow-hidden"
                >
                  <div className="grid grid-cols-2 gap-3 p-3 rounded-2xl bg-[#10121e] border border-white/[0.06]">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Width (px)</label>
                      <input
                        type="number"
                        min={120}
                        max={4096}
                        value={customWidth}
                        onChange={(e) => setCustomWidth(Math.max(120, Number(e.target.value) || 1080))}
                        className="w-full px-3 py-2 rounded-xl bg-[#191d2f] text-white text-sm font-mono-tabular focus:outline-none focus:ring-1 focus:ring-[#00f076]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Height (px)</label>
                      <input
                        type="number"
                        min={120}
                        max={4096}
                        value={customHeight}
                        onChange={(e) => setCustomHeight(Math.max(120, Number(e.target.value) || 1920))}
                        className="w-full px-3 py-2 rounded-xl bg-[#191d2f] text-white text-sm font-mono-tabular focus:outline-none focus:ring-1 focus:ring-[#00f076]"
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Resolution Row */}
            <div className="relative flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-white">Resolution</div>
                <div className="text-xs text-slate-400 mt-0.5">Composition size</div>
                <div className="text-xs text-slate-400 font-mono-tabular">
                  {dims.width} × {dims.height}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpenDropdown(openDropdown === 'res' ? null : 'res')}
                className="min-w-[170px] flex items-center justify-between px-4 py-3 rounded-2xl bg-[#1c2033] hover:bg-[#23283f] text-sm font-medium text-white transition-colors cursor-pointer"
              >
                <span>{resLabel}</span>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>

              <AnimatePresence>
                {openDropdown === 'res' && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -6 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 top-14 z-30 w-52 py-2 rounded-2xl bg-[#1f1f24] border border-white/10 shadow-2xl origin-top-right"
                  >
                    {RESOLUTIONS.map((r) => (
                      <button
                        key={r.key}
                        type="button"
                        onClick={() => {
                          setResolution(r.key);
                          setOpenDropdown(null);
                        }}
                        className="w-full px-4 py-2.5 text-left text-sm text-white hover:bg-white/10 flex items-center justify-between cursor-pointer"
                      >
                        <span>{r.label}</span>
                        {resolution === r.key && <Check className="w-4 h-4 text-[#00f076]" />}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Frames per second Row */}
            <div className="relative space-y-3">
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm font-medium text-white">Frames per second</span>
                <button
                  type="button"
                  onClick={() => setOpenDropdown(openDropdown === 'fps' ? null : 'fps')}
                  className="min-w-[170px] flex items-center justify-between px-4 py-3 rounded-2xl bg-[#1c2033] hover:bg-[#23283f] text-sm font-medium text-white transition-colors cursor-pointer"
                >
                  <span className="font-mono-tabular">{fps} fps</span>
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                </button>
              </div>

              <AnimatePresence>
                {openDropdown === 'fps' && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -6 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 top-12 z-30 w-52 max-h-72 overflow-y-auto py-2 rounded-2xl bg-[#1f1f24] border border-white/10 shadow-2xl origin-top-right"
                  >
                    {FPS_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setFps(opt);
                          setOpenDropdown(null);
                        }}
                        className="w-full px-4 py-2.5 text-left text-sm text-white hover:bg-white/10 flex items-center justify-between font-mono-tabular cursor-pointer"
                      >
                        <span>{opt} fps</span>
                        {fps === opt && <Check className="w-4 h-4 text-[#00f076]" />}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* FPS Green Slider with - / + buttons */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setFps((f) => Math.max(1, Math.round(f - 1)))}
                  aria-label="Decrease FPS"
                  className="w-11 h-11 rounded-full bg-[#1d2136] hover:bg-[#272c45] flex items-center justify-center text-white cursor-pointer shrink-0"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <div className="flex-1">
                  <div className="relative h-8 rounded-lg bg-[#1d2136] overflow-hidden flex items-center px-1">
                    <div
                      className="h-5 rounded-md bg-[#00f076] transition-all"
                      style={{ width: `${Math.min(100, Math.max(4, (fps / 120) * 100))}%` }}
                    />
                    <input
                      type="range"
                      min={1}
                      max={120}
                      value={fps}
                      onChange={(e) => setFps(Number(e.target.value))}
                      className="nova-range absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setFps((f) => Math.min(120, Math.round(f + 1)))}
                  aria-label="Increase FPS"
                  className="w-11 h-11 rounded-full bg-[#1d2136] hover:bg-[#272c45] flex items-center justify-center text-white cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="flex justify-between px-14 text-[11px] text-slate-400 font-mono-tabular">
                <span>1 fps</span>
                <span>120 fps</span>
              </div>
            </div>

            {/* Background Row */}
            <div className="relative flex items-center justify-between gap-4">
              <span className="text-sm font-medium text-white">Background</span>
              <button
                type="button"
                onClick={() => setOpenDropdown(openDropdown === 'bg' ? null : 'bg')}
                className="min-w-[170px] flex items-center justify-between px-4 py-3 rounded-2xl bg-[#1c2033] hover:bg-[#23283f] text-sm font-medium text-white transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <span
                    className={`w-5 h-5 rounded-md inline-block ${currentBgMeta.swatchClass}`}
                    style={
                      background === 'Custom' ? { backgroundColor: customBgColor } : undefined
                    }
                  />
                  <span>{background}</span>
                </span>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>

              <AnimatePresence>
                {openDropdown === 'bg' && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 6 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 bottom-14 z-30 w-52 py-2 rounded-2xl bg-[#1f1f24] border border-white/10 shadow-2xl origin-bottom-right"
                  >
                    {BACKGROUNDS.map((bg) => (
                      <button
                        key={bg.key}
                        type="button"
                        onClick={() => {
                          setBackground(bg.key);
                          if (bg.key !== 'Custom') setOpenDropdown(null);
                        }}
                        className="w-full px-4 py-2.5 text-left text-sm text-white hover:bg-white/10 flex items-center justify-between cursor-pointer"
                      >
                        <span className="flex items-center gap-3">
                          <span
                            className={`w-5 h-5 rounded-md inline-block ${bg.swatchClass}`}
                            style={bg.key === 'Custom' ? { backgroundColor: customBgColor } : undefined}
                          />
                          <span>{bg.key === 'Custom' ? 'Custom...' : bg.key}</span>
                        </span>
                        {background === bg.key && <Check className="w-4 h-4 text-[#00f076]" />}
                      </button>
                    ))}
                    {background === 'Custom' && (
                      <div className="px-4 pt-2 pb-1 flex items-center justify-between border-t border-white/10 mt-1">
                        <span className="text-xs text-slate-400">Pick color</span>
                        <input
                          type="color"
                          value={customBgColor}
                          onChange={(e) => setCustomBgColor(e.target.value)}
                          className="w-8 h-8 rounded cursor-pointer bg-transparent border-0"
                        />
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Live Collaboration PRO Banner */}
            <button
              type="button"
              onClick={onOpenProModal}
              className="w-full text-left p-3.5 rounded-2xl bg-[#191b2b] border border-amber-500/40 hover:border-amber-400/70 transition-colors flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#a855f7] via-[#ec4899] to-[#f59e0b] flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">Live collaboration</span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-gradient-to-r from-[#a855f7] to-[#f97316] text-white">
                      PRO
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5 leading-snug">
                    Creating the room is a PRO feature. People you invite join for free.
                  </p>
                </div>
              </div>
              <Lock className="w-5 h-5 text-amber-400 shrink-0" />
            </button>

            {/* Footer Action Button */}
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-sm font-semibold text-slate-400 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="px-5 py-2.5 text-sm font-bold tracking-wide text-[#00f076] hover:bg-[#00f076]/10 rounded-xl transition-colors cursor-pointer"
              >
                {mode === 'edit' ? 'APPLY SETTINGS' : 'CREATE PROJECT'}
              </button>
            </div>
          </div>
        )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
