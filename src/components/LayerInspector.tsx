import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Gauge,
  Volume2,
  SquareDashed,
  Droplet,
  Orbit,
  Move,
  Spline,
  Sparkles,
  ArrowLeftRight,
  ArrowLeft,
  Diamond,
  Activity,
  ChevronRight,
  ChevronDown,
  Scissors,
  Bone,
  Type,
  RotateCw,
  Maximize2,
  SlidersHorizontal,
  Plus,
  Check,
  Wand2,
  MoreHorizontal,
} from 'lucide-react';
import { BlendModeKey, EasingKind, Keyframe, Layer, PostMotionKind } from '../types/editor';
import { EffectsBrowserModal } from './EffectsBrowserModal';
import { GraphCurveEditor } from './GraphCurveEditor';

export type InspectorSection =
  | 'grid'
  | 'opacity'
  | 'transform'
  | 'border'
  | 'animate'
  | 'effects'
  | 'speed'
  | 'volume'
  | 'puppet'
  | 'bones'
  | 'text'
  | 'ae-text'
  | 'graph';

interface LayerInspectorProps {
  layer: Layer;
  playheadTime: number;
  activeSection: InspectorSection;
  onChangeSection: (s: InspectorSection) => void;
  onUpdateLayer: (patch: Partial<Layer>, pushHistory?: boolean) => void;
  onSplitLayer: () => void;
  onTrimStart: () => void;
  onTrimEnd: () => void;
  onToggleKeyframe: (prop: Keyframe['property'], value: number, easing: EasingKind) => void;
  onToast: (msg: string) => void;
}

const BLEND_GROUPS: Array<{
  title: string;
  modes: Array<{ id: string; key: BlendModeKey; label: string; filterPreview: string }>;
}> = [
  {
    title: 'Darken',
    modes: [
      { id: 'multiply', key: 'multiply', label: 'Multiply', filterPreview: 'brightness(0.74) contrast(1.2)' },
      { id: 'darken', key: 'darken', label: 'Darken', filterPreview: 'brightness(0.84)' },
      { id: 'darker-color', key: 'darken', label: 'Darker Color', filterPreview: 'brightness(0.68) saturate(1.15)' },
      { id: 'color-burn', key: 'color-burn', label: 'Color Burn', filterPreview: 'contrast(1.45) saturate(1.35)' },
      { id: 'linear-burn', key: 'multiply', label: 'Linear Burn', filterPreview: 'brightness(0.62) contrast(1.35)' },
    ],
  },
  {
    title: 'Lighten',
    modes: [
      { id: 'screen', key: 'screen', label: 'Screen', filterPreview: 'brightness(1.26) contrast(0.95)' },
      { id: 'lighten', key: 'lighten', label: 'Lighten', filterPreview: 'brightness(1.18)' },
      { id: 'lighter-color', key: 'lighten', label: 'Lighter Color', filterPreview: 'brightness(1.32)' },
      { id: 'color-dodge', key: 'color-dodge', label: 'Color Dodge', filterPreview: 'brightness(1.38) saturate(1.4)' },
      { id: 'linear-dodge', key: 'screen', label: 'Linear Dodge', filterPreview: 'brightness(1.48) contrast(1.1)' },
    ],
  },
  {
    title: 'Contrast',
    modes: [
      { id: 'overlay', key: 'overlay', label: 'Overlay', filterPreview: 'contrast(1.35) saturate(1.2)' },
      { id: 'soft-light', key: 'soft-light', label: 'Soft Light', filterPreview: 'contrast(1.16)' },
      { id: 'hard-light', key: 'hard-light', label: 'Hard Light', filterPreview: 'contrast(1.52) brightness(1.05)' },
      { id: 'soft-overlay', key: 'soft-light', label: 'Soft Overlay', filterPreview: 'contrast(1.25) saturate(1.1)' },
      { id: 'vivid-light', key: 'hard-light', label: 'Vivid Light', filterPreview: 'contrast(1.65) saturate(1.45)' },
    ],
  },
  {
    title: 'Difference',
    modes: [
      { id: 'difference', key: 'difference', label: 'Difference', filterPreview: 'invert(0.85) hue-rotate(90deg)' },
      { id: 'exclusion', key: 'exclusion', label: 'Exclusion', filterPreview: 'invert(0.55) contrast(0.9)' },
    ],
  },
  {
    title: 'Color',
    modes: [
      { id: 'hue', key: 'hue', label: 'Hue', filterPreview: 'hue-rotate(60deg)' },
      { id: 'saturation', key: 'saturation', label: 'Saturation', filterPreview: 'saturate(1.8)' },
      { id: 'color', key: 'color', label: 'Color', filterPreview: 'saturate(1.4) contrast(1.05)' },
    ],
  },
];

export function LayerInspector({
  layer,
  playheadTime,
  activeSection,
  onChangeSection,
  onUpdateLayer,
  onSplitLayer,
  onTrimStart,
  onTrimEnd,
  onToggleKeyframe,
  onToast,
}: LayerInspectorProps) {
  const [expandedBlendGroup, setExpandedBlendGroup] = useState<string | null>(null);
  const [selectedBlendLabel, setSelectedBlendLabel] = useState<string>('Normal');
  const [transformMode, setTransformMode] = useState<'move' | 'rotate' | 'scale' | 'skew'>('move');
  const [effectsBrowserOpen, setEffectsBrowserOpen] = useState(false);
  const [effectsMenuOpen, setEffectsMenuOpen] = useState(false);
  const [previousSection, setPreviousSection] = useState<InspectorSection>('transform');
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const movePadDrag = useRef<{ active: boolean; startX: number; startY: number; ox: number; oy: number } | null>(null);
  const dialRef = useRef<HTMLDivElement>(null);

  const hasKeyframeAtNow = (prop: Keyframe['property']) =>
    layer.keyframes.some((k) => k.property === prop && Math.abs(k.time - playheadTime) < 0.08);

  const handleReplaceImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateLayer({ src: reader.result, type: 'image', name: file.name.replace(/\.[^.]+$/, '') });
        onToast('Replaced layer media');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  if (activeSection === 'graph') {
    const activeKf = layer.keyframes[layer.keyframes.length - 1];
    const currentBezier: [number, number, number, number] = activeKf?.bezier ?? [0.25, 0.25, 0.75, 0.75];

    return (
      <GraphCurveEditor
        bezier={currentBezier}
        postMotion={layer.postMotion || 'none'}
        onChangeBezier={(b) => {
          const nextKfs = layer.keyframes.map((k, idx) =>
            idx === layer.keyframes.length - 1 ? { ...k, easing: 'custom' as const, bezier: b } : k
          );
          onUpdateLayer({ keyframes: nextKfs }, false);
        }}
        onChangePostMotion={(m: PostMotionKind) => onUpdateLayer({ postMotion: m })}
        onBack={() => onChangeSection(previousSection)}
        onToast={onToast}
      />
    );
  }

  if (activeSection === 'grid') {
    const isText = layer.type === 'text';

    return (
      <motion.div
        key="grid"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16 }}
        className="bg-[#0d0f1a] border-t border-white/[0.08] px-3 pt-2.5 pb-3 space-y-2.5 select-none"
      >
        <input
          ref={replaceInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleReplaceImage}
        />

        {/* Row 1: 5 utility icon buttons */}
        <div className="grid grid-cols-5 gap-2">
          <button
            type="button"
            onClick={() => onChangeSection('speed')}
            title="Speed"
            className="h-12 rounded-2xl bg-[#161928] hover:bg-[#1e2236] border border-white/[0.05] flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <Gauge className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onTrimStart}
            title="Trim clip start to playhead"
            className="relative h-12 rounded-2xl bg-[#161928] hover:bg-[#1e2236] border border-white/[0.05] flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-0.5">
              <span className="w-2 h-4 border border-dashed border-white/70 rounded-xs" />
              <span className="w-0.5 h-6 bg-white rounded-full" />
              <span className="w-2.5 h-4 border-2 border-white rounded-xs" />
            </div>
          </button>

          <button
            type="button"
            onClick={onSplitLayer}
            title="Split layer at playhead"
            className="relative h-12 rounded-2xl bg-[#161928] hover:bg-[#1e2236] border border-white/[0.05] flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <Scissors className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onTrimEnd}
            title="Trim clip end to playhead"
            className="relative h-12 rounded-2xl bg-[#161928] hover:bg-[#1e2236] border border-white/[0.05] flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-0.5">
              <span className="w-2.5 h-4 border-2 border-white rounded-xs" />
              <span className="w-0.5 h-6 bg-white rounded-full" />
              <span className="w-2 h-4 border border-dashed border-white/70 rounded-xs" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onChangeSection('volume')}
            title="Volume"
            className="h-12 rounded-2xl bg-[#161928] hover:bg-[#1e2236] border border-white/[0.05] flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>

        {isText ? (
          <>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onChangeSection('text')}
                className="h-[68px] rounded-2xl bg-[#161928] hover:bg-[#1e2236] border border-white/[0.05] flex flex-col items-center justify-center gap-1.5 px-2 transition-colors cursor-pointer"
              >
                <Type className="w-5 h-5 text-white" />
                <span className="text-[11px] font-medium text-slate-300 truncate max-w-full">
                  Color, stroke &amp; font
                </span>
              </button>

              <button
                type="button"
                onClick={() => onChangeSection('opacity')}
                className="h-[68px] rounded-2xl bg-[#161928] hover:bg-[#1e2236] border border-white/[0.05] flex flex-col items-center justify-center gap-1.5 px-2 transition-colors cursor-pointer"
              >
                <Droplet className="w-5 h-5 text-white" />
                <span className="text-[11px] font-medium text-slate-300 truncate max-w-full">
                  Opacity &amp; Blending
                </span>
              </button>

              <button
                type="button"
                onClick={() => onChangeSection('animate')}
                className="h-[68px] rounded-2xl bg-[#161928] hover:bg-[#1e2236] border border-white/[0.05] flex flex-col items-center justify-center gap-1.5 px-2 transition-colors cursor-pointer"
              >
                <Orbit className="w-5 h-5 text-white" />
                <span className="text-[11px] font-medium text-slate-300 truncate max-w-full">
                  Animate
                </span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onChangeSection('transform')}
                className="h-[68px] rounded-2xl bg-[#161928] hover:bg-[#1e2236] border border-white/[0.05] flex flex-col items-center justify-center gap-1.5 px-2 transition-colors cursor-pointer"
              >
                <Move className="w-5 h-5 text-white" />
                <span className="text-[11px] font-medium text-slate-300 truncate max-w-full">
                  Move &amp; Transform
                </span>
              </button>

              <button
                type="button"
                onClick={() => onChangeSection('ae-text')}
                className="h-[68px] rounded-2xl bg-[#161928] hover:bg-[#1e2236] border border-white/[0.05] flex flex-col items-center justify-center gap-1.5 px-2 transition-colors cursor-pointer"
              >
                <Wand2 className="w-5 h-5 text-white" />
                <span className="text-[11px] font-medium text-slate-300 truncate max-w-full">
                  AE text animators
                </span>
              </button>

              <button
                type="button"
                onClick={() => onChangeSection('effects')}
                className="h-[68px] rounded-2xl bg-[#161928] hover:bg-[#1e2236] border border-white/[0.05] flex flex-col items-center justify-center gap-1.5 px-2 transition-colors cursor-pointer"
              >
                <Sparkles className="w-5 h-5 text-white" />
                <span className="text-[11px] font-medium text-slate-300 truncate max-w-full">
                  Effects
                </span>
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onChangeSection('border')}
                className="h-[64px] rounded-2xl bg-[#161928] hover:bg-[#1e2236] border border-white/[0.05] flex flex-col items-center justify-center gap-1.5 px-2 transition-colors cursor-pointer"
              >
                <SquareDashed className="w-5 h-5 text-white" />
                <span className="text-[11px] font-medium text-slate-300 truncate max-w-full">
                  Border &amp; Shadow
                </span>
              </button>

              <button
                type="button"
                onClick={() => onChangeSection('opacity')}
                className="h-[64px] rounded-2xl bg-[#161928] hover:bg-[#1e2236] border border-white/[0.05] flex flex-col items-center justify-center gap-1.5 px-2 transition-colors cursor-pointer"
              >
                <Droplet className="w-5 h-5 text-white" />
                <span className="text-[11px] font-medium text-slate-300 truncate max-w-full">
                  Opacity &amp; Blending
                </span>
              </button>

              <button
                type="button"
                onClick={() => onChangeSection('animate')}
                className="h-[64px] rounded-2xl bg-[#161928] hover:bg-[#1e2236] border border-white/[0.05] flex flex-col items-center justify-center gap-1.5 px-2 transition-colors cursor-pointer"
              >
                <Orbit className="w-5 h-5 text-white" />
                <span className="text-[11px] font-medium text-slate-300 truncate max-w-full">
                  Animate
                </span>
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2">
              <button
                type="button"
                onClick={() => onChangeSection('transform')}
                className="h-[64px] rounded-2xl bg-[#161928] hover:bg-[#1e2236] border border-white/[0.05] flex flex-col items-center justify-center gap-1 px-1 transition-colors cursor-pointer"
              >
                <Move className="w-5 h-5 text-white" />
                <span className="text-[10px] font-medium text-slate-300 text-center leading-tight">
                  Move &amp; Transform
                </span>
              </button>

              <button
                type="button"
                onClick={() => onChangeSection('puppet')}
                className="h-[64px] rounded-2xl bg-[#161928] hover:bg-[#1e2236] border border-white/[0.05] flex flex-col items-center justify-center gap-1 px-1 transition-colors cursor-pointer"
              >
                <Spline className="w-5 h-5 text-white" />
                <span className="text-[10px] font-medium text-slate-300 text-center leading-tight">
                  Puppet
                </span>
              </button>

              <button
                type="button"
                onClick={() => onChangeSection('bones')}
                className="h-[64px] rounded-2xl bg-[#161928] hover:bg-[#1e2236] border border-white/[0.05] flex flex-col items-center justify-center gap-1 px-1 transition-colors cursor-pointer"
              >
                <Bone className="w-5 h-5 text-white" />
                <span className="text-[10px] font-medium text-slate-300 text-center leading-tight">
                  Bones
                </span>
              </button>

              <button
                type="button"
                onClick={() => onChangeSection('effects')}
                className="h-[64px] rounded-2xl bg-[#161928] hover:bg-[#1e2236] border border-white/[0.05] flex flex-col items-center justify-center gap-1 px-1 transition-colors cursor-pointer"
              >
                <Sparkles className="w-5 h-5 text-white" />
                <span className="text-[10px] font-medium text-slate-300 text-center leading-tight">
                  Effects
                </span>
              </button>

              <button
                type="button"
                onClick={() => replaceInputRef.current?.click()}
                className="h-[64px] rounded-2xl bg-[#161928] hover:bg-[#1e2236] border border-white/[0.05] flex flex-col items-center justify-center gap-1 px-1 transition-colors cursor-pointer"
              >
                <ArrowLeftRight className="w-5 h-5 text-white" />
                <span className="text-[10px] font-medium text-slate-300 text-center leading-tight">
                  Replace
                </span>
              </button>
            </div>
          </>
        )}
      </motion.div>
    );
  }

  // Video 00:31 Effects Chain Panel
  if (activeSection === 'effects') {
    return (
      <motion.div
        key="effects"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16 }}
        className="bg-[#0d0f1a] border-t border-white/[0.08] flex flex-col h-[230px] select-none relative"
      >
        <div className="px-3 py-2.5 flex items-center justify-between border-b border-white/[0.06] shrink-0">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onChangeSection('grid')}
              className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-white cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <span className="text-base font-bold text-white">Effects</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEffectsBrowserOpen(true)}
              className="px-4 py-2 rounded-full bg-[#1a1d2d] hover:bg-[#23273d] text-xs font-bold text-white cursor-pointer"
            >
              Presets
            </button>
            <button
              type="button"
              onClick={() => setEffectsBrowserOpen(true)}
              className="px-4 py-2 rounded-full bg-[#00f076] hover:brightness-110 text-xs font-bold text-[#051a0f] inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2.8} />
              <span>Effect</span>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          {layer.effects.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-6">
              <p className="text-xs text-slate-300 leading-relaxed">
                Effects run as a chain, top to bottom, on what the layer drew.
              </p>
              <p className="text-xs text-slate-400 mt-1.5">
                Tap &quot;+ Effect&quot; to start.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {layer.effects.map((fx) => (
                <div key={fx.id} className="p-2.5 rounded-xl bg-[#161928] border border-white/[0.06]">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateLayer({
                          effects: layer.effects.map((f) =>
                            f.id === fx.id ? { ...f, enabled: !f.enabled } : f
                          ),
                        })
                      }
                      className={`font-bold cursor-pointer ${
                        fx.enabled ? 'text-[#00f076]' : 'text-slate-500 line-through'
                      }`}
                    >
                      {fx.name}
                    </button>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tabular text-white">{fx.intensity}%</span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateLayer({
                            effects: layer.effects.filter((f) => f.id !== fx.id),
                          })
                        }
                        className="text-rose-400 hover:text-rose-300 text-[11px] font-semibold cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={fx.intensity}
                    onChange={(e) =>
                      onUpdateLayer(
                        {
                          effects: layer.effects.map((item) =>
                            item.id === fx.id ? { ...item, intensity: Number(e.target.value) } : item
                          ),
                        },
                        false
                      )
                    }
                    className="w-full accent-[#00f076]"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bottom-left ••• effects menu button matching video 00:31 */}
        <button
          type="button"
          onClick={() => setEffectsMenuOpen((m) => !m)}
          aria-label="Effects options"
          className="absolute left-3 bottom-3 w-8 h-8 rounded-full bg-[#1a1d2d] hover:bg-[#252a40] flex items-center justify-center text-slate-300 cursor-pointer"
        >
          <MoreHorizontal className="w-4 h-4" />
        </button>

        {effectsMenuOpen && (
          <div className="absolute left-3 bottom-12 z-40 w-44 py-1.5 rounded-xl bg-[#1f2026] border border-white/10 shadow-2xl">
            <button
              type="button"
              onClick={() => {
                onUpdateLayer({ effects: [] });
                setEffectsMenuOpen(false);
                onToast('Cleared all effects');
              }}
              className="w-full px-3.5 py-2 text-left text-xs text-rose-400 hover:bg-white/10 cursor-pointer"
            >
              Clear all effects
            </button>
          </div>
        )}

        <EffectsBrowserModal
          open={effectsBrowserOpen}
          onClose={() => setEffectsBrowserOpen(false)}
          onSelectEffect={(name, category) => {
            onUpdateLayer({
              effects: [
                ...layer.effects,
                { id: `fx-${Date.now()}`, name, category, intensity: 65, enabled: true },
              ],
            });
            onToast(`Added ${name}`);
          }}
        />
      </motion.div>
    );
  }

  // Video 00:55-00:56 Color, stroke & font (with ◇+ keyframe button per row)
  if (activeSection === 'text') {
    const colorHex = (layer.color || '#ffffff').toUpperCase();
    return (
      <motion.div
        key="text"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16 }}
        className="bg-[#0d0f1a] border-t border-white/[0.08] flex flex-col h-[230px] select-none"
      >
        <div className="px-3 py-2 flex items-center justify-between border-b border-white/[0.06] shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onChangeSection('grid')}
              className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-white cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <span className="text-sm font-bold text-white">Color, stroke &amp; font</span>
          </div>
          <span className="text-xs font-mono-tabular text-[#00f076]">
            {layer.fontFamily || 'Montserrat'}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {/* Color Row with #FFFFFFFF & ◇+ */}
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#161928]">
            <span className="text-xs font-semibold text-white">Color</span>
            <div className="flex items-center gap-2">
              {['#ffffff', '#00f076', '#7c4dff', '#38bdf8', '#f59e0b', '#ef4444'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => onUpdateLayer({ color: c })}
                  className={`w-5 h-5 rounded border cursor-pointer ${
                    layer.color === c ? 'border-[#00f076] scale-110' : 'border-white/20'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
              <span className="text-[11px] font-mono-tabular text-slate-400 ml-1">
                {colorHex}FF
              </span>
              <button
                type="button"
                onClick={() => onToggleKeyframe('opacity', layer.opacity, 'ease-out')}
                className="p-1 text-slate-300 hover:text-[#00f076] cursor-pointer"
              >
                <Diamond className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Outline Only Toggle */}
          <label className="flex items-center justify-between p-2.5 rounded-xl bg-[#161928] cursor-pointer">
            <span className="text-xs font-semibold text-white">Outline only</span>
            <input
              type="checkbox"
              checked={Boolean(layer.outlineOnly)}
              onChange={(e) => onUpdateLayer({ outlineOnly: e.target.checked })}
              className="accent-[#00f076] w-4 h-4"
            />
          </label>

          {/* Outline Thickness */}
          <div className="p-2.5 rounded-xl bg-[#161928] flex items-center gap-3">
            <span className="text-xs text-slate-300 w-24 shrink-0">Outline</span>
            <input
              type="range"
              min={0}
              max={20}
              value={layer.borderWidth || 0}
              onChange={(e) => onUpdateLayer({ borderWidth: Number(e.target.value) }, false)}
              className="flex-1 accent-[#00f076]"
            />
            <span className="text-xs font-mono-tabular text-white w-9 text-right">
              {(layer.borderWidth || 0).toFixed(2)}
            </span>
          </div>

          {/* Size Green Slider + ◇+ */}
          <div className="p-2.5 rounded-xl bg-[#161928] flex items-center gap-2.5">
            <span className="text-xs text-slate-300 w-24 shrink-0">Size</span>
            <input
              type="range"
              min={24}
              max={240}
              value={layer.fontSize || 96}
              onChange={(e) => onUpdateLayer({ fontSize: Number(e.target.value) }, false)}
              className="flex-1 accent-[#00f076]"
            />
            <span className="text-xs font-mono-tabular text-white w-8 text-right">
              {layer.fontSize || 96}
            </span>
            <button
              type="button"
              onClick={() => onToggleKeyframe('fontSize', layer.fontSize || 96, 'ease-out')}
              className="p-1 text-slate-300 hover:text-[#00f076] cursor-pointer"
            >
              <Diamond className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Letter Spacing + ◇+ */}
          <div className="p-2.5 rounded-xl bg-[#161928] flex items-center gap-2.5">
            <span className="text-xs text-slate-300 w-24 shrink-0">Letter spacing</span>
            <input
              type="range"
              min={-2}
              max={10}
              step={0.25}
              value={layer.letterSpacing ?? 0}
              onChange={(e) => onUpdateLayer({ letterSpacing: Number(e.target.value) }, false)}
              className="flex-1 accent-[#00f076]"
            />
            <span className="text-xs font-mono-tabular text-white w-9 text-right">
              {(layer.letterSpacing ?? 0).toFixed(2)}
            </span>
            <button
              type="button"
              onClick={() => onToggleKeyframe('x', layer.x, 'ease-out')}
              className="p-1 text-slate-300 hover:text-[#00f076] cursor-pointer"
            >
              <Diamond className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Line Spacing + ◇+ */}
          <div className="p-2.5 rounded-xl bg-[#161928] flex items-center gap-2.5">
            <span className="text-xs text-slate-300 w-24 shrink-0">Line spacing</span>
            <input
              type="range"
              min={0.7}
              max={2.2}
              step={0.05}
              value={layer.lineSpacing ?? 1.15}
              onChange={(e) => onUpdateLayer({ lineSpacing: Number(e.target.value) }, false)}
              className="flex-1 accent-[#00f076]"
            />
            <span className="text-xs font-mono-tabular text-white w-9 text-right">
              {(layer.lineSpacing ?? 1.15).toFixed(2)}
            </span>
            <button
              type="button"
              onClick={() => onToggleKeyframe('y', layer.y, 'ease-out')}
              className="p-1 text-slate-300 hover:text-[#00f076] cursor-pointer"
            >
              <Diamond className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  // Standard Left-Rail Sub-panels
  const activeKeyProp: Keyframe['property'] =
    activeSection === 'opacity'
      ? 'opacity'
      : activeSection === 'transform'
      ? transformMode === 'rotate'
        ? 'rotation'
        : transformMode === 'scale'
        ? 'scale'
        : 'x'
      : 'scale';

  const activeKeyValue =
    activeKeyProp === 'opacity'
      ? layer.opacity
      : activeKeyProp === 'rotation'
      ? layer.rotation
      : activeKeyProp === 'scale'
      ? layer.scale
      : layer.x;

  const isKeyed = hasKeyframeAtNow(activeKeyProp);

  return (
    <motion.div
      key={activeSection}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
      className="bg-[#0d0f1a] border-t border-white/[0.08] flex h-[230px] select-none"
    >
      {/* Left Vertical Rail */}
      <div className="w-14 shrink-0 border-r border-white/[0.08] flex flex-col items-center justify-around py-2 bg-[#0e101c]">
        <button
          type="button"
          onClick={() => onChangeSection('grid')}
          aria-label="Back to layer actions"
          className="w-10 h-10 rounded-xl hover:bg-white/10 flex items-center justify-center text-white cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => onToggleKeyframe(activeKeyProp, activeKeyValue, 'ease-out')}
          title="Add or remove keyframe at playhead"
          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
            isKeyed ? 'bg-[#00f076]/20 text-[#00f076]' : 'hover:bg-white/10 text-white'
          }`}
        >
          <Diamond className="w-5 h-5" fill={isKeyed ? 'currentColor' : 'none'} />
        </button>

        <button
          type="button"
          onClick={() => {
            if (layer.keyframes.length === 0) {
              onToast('Add a keyframe here to adjust the curve');
              return;
            }
            setPreviousSection(activeSection);
            onChangeSection('graph');
          }}
          title="Bezier graph curve editor"
          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
            layer.keyframes.length > 0
              ? 'text-white hover:bg-white/10'
              : 'text-slate-600 hover:text-slate-400'
          }`}
        >
          <Activity className="w-5 h-5" />
        </button>
      </div>

      {/* Right Content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5 min-w-0">
        {activeSection === 'opacity' && (
          <>
            <div className="flex items-center gap-3">
              <Droplet className="w-5 h-5 text-slate-300 shrink-0" />
              <div className="relative flex-1 h-9 rounded-lg bg-[#161928] overflow-hidden flex items-center px-1">
                <div
                  className="h-6 rounded-md bg-[#00f076] transition-all"
                  style={{ width: `${Math.max(2, layer.opacity)}%` }}
                />
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={layer.opacity}
                  onChange={(e) => onUpdateLayer({ opacity: Number(e.target.value) }, false)}
                  className="nova-range absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              </div>
              <div className="w-16 h-10 rounded-xl bg-[#161928] border border-white/[0.06] flex items-center justify-center text-sm font-semibold text-white font-mono-tabular shrink-0">
                {Math.round(layer.opacity)}%
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedBlendLabel('Normal');
                onUpdateLayer({ blendMode: 'normal' });
              }}
              className="w-full px-4 py-3 rounded-xl bg-[#161928] flex items-center justify-between cursor-pointer"
            >
              <span className="text-sm font-semibold text-white">Normal</span>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00f076]">
                <span>{selectedBlendLabel}</span>
                {layer.blendMode === 'normal' && (
                  <span className="w-4 h-4 rounded-full bg-[#00f076] text-[#051a0f] flex items-center justify-center">
                    <Check className="w-3 h-3" strokeWidth={3} />
                  </span>
                )}
              </span>
            </button>

            <div className="space-y-2">
              {BLEND_GROUPS.map((group) => {
                const isOpen = expandedBlendGroup === group.title;
                return (
                  <div key={group.title} className="rounded-xl bg-[#161928] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setExpandedBlendGroup(isOpen ? null : group.title)}
                      className="w-full px-4 py-3 flex items-center gap-3 text-left text-sm font-semibold text-white hover:bg-white/[0.04] cursor-pointer"
                    >
                      {isOpen ? (
                        <ChevronDown className="w-4 h-4 text-slate-400" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-slate-400" />
                      )}
                      <span>{group.title}</span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.15 }}
                          className="px-3 pb-3 flex gap-2.5 overflow-x-auto"
                        >
                          {group.modes.map((m) => {
                            const selected = selectedBlendLabel === m.label;
                            return (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => {
                                  setSelectedBlendLabel(m.label);
                                  onUpdateLayer({ blendMode: m.key });
                                }}
                                className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer group"
                              >
                                <div
                                  className={`w-16 h-12 rounded-xl overflow-hidden border-2 transition-all ${
                                    selected ? 'border-[#00f076]' : 'border-white/10'
                                  }`}
                                >
                                  <div
                                    className="w-full h-full bg-gradient-to-br from-[#c084fc] via-[#60a5fa] to-[#f472b6] relative"
                                    style={{ filter: m.filterPreview }}
                                  >
                                    <div className="absolute bottom-0 inset-x-0 h-5 bg-[#1e1b4b]/80 rounded-t-full" />
                                  </div>
                                </div>
                                <span
                                  className={`text-[11px] font-semibold whitespace-nowrap ${
                                    selected ? 'text-[#00f076]' : 'text-slate-300'
                                  }`}
                                >
                                  {m.label}
                                </span>
                              </button>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {activeSection === 'transform' && (
          <div className="flex h-full gap-2">
            <div className="flex-1 flex flex-col justify-between min-w-0">
              <div className="grid grid-cols-3 gap-2 text-center bg-[#121522] rounded-xl py-1.5 px-2 border border-white/[0.05]">
                <div>
                  <div className="text-xs font-mono-tabular font-bold text-white">
                    {layer.x.toFixed(0)}
                  </div>
                  <div className="text-[10px] text-slate-400">X</div>
                </div>
                <div>
                  <div className="text-xs font-mono-tabular font-bold text-white">
                    {layer.y.toFixed(0)}
                  </div>
                  <div className="text-[10px] text-slate-400">Y</div>
                </div>
                <div>
                  <div className="text-xs font-mono-tabular font-bold text-white">
                    {transformMode === 'rotate'
                      ? `${layer.rotation.toFixed(0)}°`
                      : transformMode === 'scale'
                      ? `${Math.round(layer.scale * 100)}%`
                      : '0'}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {transformMode === 'rotate' ? 'ROT' : transformMode === 'scale' ? 'SCL' : 'Z'}
                  </div>
                </div>
              </div>

              {transformMode === 'move' && (
                <div
                  onPointerDown={(e) => {
                    movePadDrag.current = {
                      active: true,
                      startX: e.clientX,
                      startY: e.clientY,
                      ox: layer.x,
                      oy: layer.y,
                    };
                  }}
                  onPointerMove={(e) => {
                    if (!movePadDrag.current?.active) return;
                    const dx = (e.clientX - movePadDrag.current.startX) * 2.2;
                    const dy = (e.clientY - movePadDrag.current.startY) * 2.2;
                    onUpdateLayer(
                      {
                        x: Math.round(movePadDrag.current.ox + dx),
                        y: Math.round(movePadDrag.current.oy + dy),
                      },
                      false
                    );
                  }}
                  onPointerUp={() => {
                    movePadDrag.current = null;
                  }}
                  onPointerLeave={() => {
                    movePadDrag.current = null;
                  }}
                  className="flex-1 mt-2 rounded-2xl bg-[#161928] border border-white/[0.06] flex items-center justify-center touch-none cursor-move"
                >
                  <span className="text-xs font-medium text-slate-400 pointer-events-none">
                    Slide here to move the layer
                  </span>
                </div>
              )}

              {transformMode === 'rotate' && (
                <div className="flex-1 mt-2 flex items-center justify-center gap-4">
                  <div
                    ref={dialRef}
                    onPointerMove={(e) => {
                      if (e.buttons !== 1 || !dialRef.current) return;
                      const rect = dialRef.current.getBoundingClientRect();
                      const cx = rect.left + rect.width / 2;
                      const cy = rect.top + rect.height / 2;
                      const deg = Math.round((Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI + 90);
                      onUpdateLayer({ rotation: deg }, false);
                    }}
                    className="relative w-28 h-28 rounded-full bg-[#161928] border-2 border-white/15 flex items-center justify-center touch-none cursor-grab"
                  >
                    <div
                      className="absolute inset-2 rounded-full border border-dashed border-white/20 pointer-events-none"
                      style={{ transform: `rotate(${layer.rotation}deg)` }}
                    >
                      <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-[#00f076]" />
                    </div>
                    <span className="text-sm font-bold font-mono-tabular text-white">
                      {layer.rotation.toFixed(2)}°
                    </span>
                  </div>
                </div>
              )}

              {transformMode === 'scale' && (
                <div className="flex-1 mt-2 space-y-2.5 flex flex-col justify-center">
                  <div className="p-2.5 rounded-xl bg-[#161928] flex items-center gap-3">
                    <span className="text-xs font-bold text-slate-300 w-6">X</span>
                    <input
                      type="range"
                      min={15}
                      max={300}
                      value={Math.round(layer.scale * 100)}
                      onChange={(e) => onUpdateLayer({ scale: Number(e.target.value) / 100 }, false)}
                      className="flex-1 accent-[#00f076]"
                    />
                    <span className="text-xs font-mono-tabular text-white w-11 text-right">
                      {Math.round(layer.scale * 100)}%
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#161928] flex items-center gap-3">
                    <span className="text-xs font-bold text-slate-300 w-6">Y</span>
                    <input
                      type="range"
                      min={15}
                      max={300}
                      value={Math.round((layer.scaleY ?? layer.scale) * 100)}
                      onChange={(e) => onUpdateLayer({ scaleY: Number(e.target.value) / 100 }, false)}
                      className="flex-1 accent-[#00f076]"
                    />
                    <span className="text-xs font-mono-tabular text-white w-11 text-right">
                      {Math.round((layer.scaleY ?? layer.scale) * 100)}%
                    </span>
                  </div>
                </div>
              )}

              {transformMode === 'skew' && (
                <div className="flex-1 mt-2 flex flex-col justify-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateLayer({ x: 0, y: 0, scale: 1, scaleY: 1, rotation: 0, flipX: false, flipY: false })
                    }
                    className="py-2.5 rounded-xl bg-[#161928] hover:bg-[#1e2236] text-xs font-bold text-[#00f076] cursor-pointer"
                  >
                    Reset Transform
                  </button>
                </div>
              )}
            </div>

            <div className="w-11 shrink-0 flex flex-col items-center justify-between py-1 bg-[#121522] rounded-xl border border-white/[0.06]">
              <button
                type="button"
                onClick={() => setTransformMode('move')}
                title="Position"
                className={`w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer ${
                  transformMode === 'move' ? 'bg-[#00f076]/20 text-[#00f076]' : 'text-slate-400'
                }`}
              >
                <Move className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setTransformMode('rotate')}
                title="Rotation"
                className={`w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer ${
                  transformMode === 'rotate' ? 'bg-[#00f076]/20 text-[#00f076]' : 'text-slate-400'
                }`}
              >
                <RotateCw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setTransformMode('scale')}
                title="Scale"
                className={`w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer ${
                  transformMode === 'scale' ? 'bg-[#00f076]/20 text-[#00f076]' : 'text-slate-400'
                }`}
              >
                <Maximize2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setTransformMode('skew')}
                title="Reset / Skew"
                className={`w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer ${
                  transformMode === 'skew' ? 'bg-[#00f076]/20 text-[#00f076]' : 'text-slate-400'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {activeSection === 'ae-text' && (
          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-slate-400">AE Text Animators</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(
                [
                  { id: 'none', label: 'None' },
                  { id: 'typewriter', label: 'Typewriter' },
                  { id: 'wave-char', label: 'Wave Float' },
                  { id: 'blur-in', label: 'Blur Reveal' },
                  { id: 'tracking-expand', label: 'Tracking Pop' },
                  { id: 'glitch-word', label: 'Glitch Word' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onUpdateLayer({ aeTextAnimator: item.id })}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold cursor-pointer ${
                    (layer.aeTextAnimator || 'none') === item.id
                      ? 'bg-[#00f076] text-[#051a0f]'
                      : 'bg-[#161928] text-white hover:bg-[#1e2236]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'border' && (
          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-[#161928] space-y-2">
              <div className="flex justify-between text-xs text-slate-300">
                <span>Stroke / Border Width</span>
                <span className="font-mono-tabular">{layer.borderWidth || 0}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={40}
                value={layer.borderWidth || 0}
                onChange={(e) => onUpdateLayer({ borderWidth: Number(e.target.value) }, false)}
                className="w-full accent-[#00f076]"
              />
            </div>
            <div className="p-3 rounded-xl bg-[#161928] space-y-2">
              <div className="flex justify-between text-xs text-slate-300">
                <span>Shadow Blur</span>
                <span className="font-mono-tabular">{layer.shadowBlur || 0}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={80}
                value={layer.shadowBlur || 0}
                onChange={(e) => onUpdateLayer({ shadowBlur: Number(e.target.value) }, false)}
                className="w-full accent-[#00f076]"
              />
            </div>
          </div>
        )}

        {activeSection === 'animate' && (
          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-slate-400">Intro &amp; Motion Animation</div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'none', label: 'None' },
                  { id: 'fade', label: 'Fade In' },
                  { id: 'pop', label: 'Pop Scale' },
                  { id: 'slide-up', label: 'Slide Up' },
                  { id: 'spin', label: 'Spin 360°' },
                  { id: 'shake', label: 'Beat Shake' },
                ] as const
              ).map((anim) => (
                <button
                  key={anim.id}
                  type="button"
                  onClick={() => onUpdateLayer({ animationIn: anim.id })}
                  className={`py-2.5 px-2 rounded-xl text-xs font-semibold cursor-pointer ${
                    (layer.animationIn || 'none') === anim.id
                      ? 'bg-[#00f076] text-[#051a0f]'
                      : 'bg-[#161928] text-white hover:bg-[#1e2236]'
                  }`}
                >
                  {anim.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'speed' && (
          <div className="p-3 rounded-xl bg-[#161928] space-y-2">
            <div className="flex justify-between text-xs text-white">
              <span>Playback Speed</span>
              <span className="font-mono-tabular text-[#00f076]">{layer.speed.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min={25}
              max={400}
              value={Math.round(layer.speed * 100)}
              onChange={(e) => onUpdateLayer({ speed: Number(e.target.value) / 100 }, false)}
              className="w-full accent-[#00f076]"
            />
          </div>
        )}

        {activeSection === 'volume' && (
          <div className="p-3 rounded-xl bg-[#161928] space-y-2">
            <div className="flex justify-between text-xs text-white">
              <span>Audio Gain</span>
              <span className="font-mono-tabular text-[#00f076]">{layer.volume}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={layer.volume}
              onChange={(e) => onUpdateLayer({ volume: Number(e.target.value) }, false)}
              className="w-full accent-[#00f076]"
            />
          </div>
        )}

        {(activeSection === 'puppet' || activeSection === 'bones') && (
          <div className="space-y-2.5">
            <p className="text-xs text-slate-400">
              {activeSection === 'puppet'
                ? 'Puppet Warp Pin Presets'
                : 'IK Skeleton Bone Rig Presets'}
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onUpdateLayer({ rotation: -12, scale: 1.08 })}
                className="py-2.5 rounded-xl bg-[#161928] hover:bg-[#1e2236] text-xs font-semibold text-white cursor-pointer"
              >
                Lean Left
              </button>
              <button
                type="button"
                onClick={() => onUpdateLayer({ rotation: 12, scale: 1.08 })}
                className="py-2.5 rounded-xl bg-[#161928] hover:bg-[#1e2236] text-xs font-semibold text-white cursor-pointer"
              >
                Lean Right
              </button>
              <button
                type="button"
                onClick={() => onUpdateLayer({ rotation: 0, scale: 1 })}
                className="py-2.5 rounded-xl bg-[#161928] hover:bg-[#1e2236] text-xs font-semibold text-[#00f076] cursor-pointer"
              >
                Reset Rig
              </button>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
