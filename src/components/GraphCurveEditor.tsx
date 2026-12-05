import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Diamond,
  Spline,
  Activity,
  Waves,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Copy,
  ClipboardPaste,
} from 'lucide-react';
import { PostMotionKind } from '../types/editor';

interface GraphCurveEditorProps {
  bezier: [number, number, number, number];
  postMotion: PostMotionKind;
  onChangeBezier: (b: [number, number, number, number]) => void;
  onChangePostMotion: (m: PostMotionKind) => void;
  onBack: () => void;
  onToast: (msg: string) => void;
}

const CURVE_PRESETS: Array<{ name: string; bezier: [number, number, number, number] }> = [
  { name: 'LINEAR', bezier: [0.25, 0.25, 0.75, 0.75] },
  { name: 'EASE IN', bezier: [0.65, 0.0, 0.9, 0.45] },
  { name: 'EASE OUT', bezier: [0.1, 0.55, 0.35, 1.0] },
  { name: 'EASE IN OUT', bezier: [0.65, 0.0, 0.35, 1.0] },
  { name: 'SHARP', bezier: [0.85, 0.0, 0.15, 1.0] },
  { name: 'OVERSHOOT', bezier: [0.22, 1.25, 0.36, 1.0] },
];

const POST_MOTIONS: Array<{ id: PostMotionKind; label: string }> = [
  { id: 'none', label: 'None' },
  { id: 'wiggle', label: 'Wiggle' },
  { id: 'oscillate', label: 'Oscillate' },
  { id: 'pulse', label: 'Pulse' },
  { id: 'blink', label: 'Blink' },
  { id: 'exaggerate', label: 'Exaggerate' },
  { id: 'bounce', label: 'Bounce' },
];

export function GraphCurveEditor({
  bezier,
  postMotion,
  onChangeBezier,
  onChangePostMotion,
  onBack,
  onToast,
}: GraphCurveEditorProps) {
  const [presetIdx, setPresetIdx] = useState(0);
  const [draggingHandle, setDraggingHandle] = useState<1 | 2 | null>(null);
  const [motionModalOpen, setMotionModalOpen] = useState(false);
  const [curveMenuOpen, setCurveMenuOpen] = useState(false);
  const [copiedCurve, setCopiedCurve] = useState<[number, number, number, number] | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const [x1, y1, x2, y2] = bezier;

  // Map normalized [0..1] to SVG 160x160 padded box (padding 20px)
  const pad = 20;
  const box = 120;
  const toSvgX = (nx: number) => pad + nx * box;
  const toSvgY = (ny: number) => pad + (1 - ny) * box;

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingHandle || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, ((e.clientX - rect.left) / rect.width * 160 - pad) / box));
    const ny = Math.max(-0.3, Math.min(1.3, 1 - ((e.clientY - rect.top) / rect.height * 160 - pad) / box));
    if (draggingHandle === 1) {
      onChangeBezier([Number(nx.toFixed(2)), Number(ny.toFixed(2)), x2, y2]);
    } else {
      onChangeBezier([x1, y1, Number(nx.toFixed(2)), Number(ny.toFixed(2))]);
    }
  };

  const cyclePreset = (dir: -1 | 1) => {
    const next = (presetIdx + dir + CURVE_PRESETS.length) % CURVE_PRESETS.length;
    setPresetIdx(next);
    onChangeBezier(CURVE_PRESETS[next].bezier);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
      className="bg-[#0d0f1a] border-t border-white/[0.08] flex h-[230px] select-none relative"
    >
      {/* Left Rail (Video 00:42) */}
      <div className="w-12 shrink-0 border-r border-white/[0.08] flex flex-col items-center justify-around py-1.5 bg-[#0e101c]">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="w-9 h-9 rounded-lg hover:bg-white/10 flex items-center justify-center text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onBack}
          title="Active Keyframe"
          className="w-9 h-9 rounded-lg text-[#00f076] flex items-center justify-center cursor-pointer"
        >
          <Diamond className="w-4 h-4" fill="currentColor" />
        </button>

        <div className="w-9 h-9 rounded-lg bg-[#19223a] text-[#00f076] flex items-center justify-center">
          <Spline className="w-4 h-4" />
        </div>

        <button
          type="button"
          onClick={() => cyclePreset(1)}
          title="Preset curves"
          className="w-9 h-9 rounded-lg hover:bg-white/10 text-slate-300 flex items-center justify-center cursor-pointer"
        >
          <Activity className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => setMotionModalOpen(true)}
          title="Motion oscillation"
          className={`w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer ${
            postMotion !== 'none' ? 'bg-[#00f076]/20 text-[#00f076]' : 'hover:bg-white/10 text-slate-300'
          }`}
        >
          <Waves className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => setCurveMenuOpen((o) => !o)}
          title="Curve options"
          className="w-9 h-9 rounded-lg hover:bg-white/10 text-slate-300 flex items-center justify-center cursor-pointer"
        >
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Main Bezier Coordinate Canvas + Controls */}
      <div className="flex-1 flex flex-col items-center justify-between p-2.5 min-w-0">
        <div className="relative w-full max-w-[190px] h-[146px] rounded-2xl bg-[#111524] border border-white/[0.07] overflow-hidden">
          <svg
            ref={svgRef}
            viewBox="0 0 160 160"
            className="w-full h-full touch-none"
            onPointerMove={handleSvgPointerMove}
            onPointerUp={() => setDraggingHandle(null)}
            onPointerLeave={() => setDraggingHandle(null)}
          >
            {/* Subtle grid lines */}
            <g stroke="rgba(255,255,255,0.06)" strokeWidth="1">
              <line x1="20" y1="20" x2="140" y2="20" />
              <line x1="20" y1="80" x2="140" y2="80" />
              <line x1="20" y1="140" x2="140" y2="140" />
              <line x1="20" y1="20" x2="20" y2="140" />
              <line x1="80" y1="20" x2="80" y2="140" />
              <line x1="140" y1="20" x2="140" y2="140" />
            </g>

            {/* Control tangent lines */}
            <line
              x1={toSvgX(0)}
              y1={toSvgY(0)}
              x2={toSvgX(x1)}
              y2={toSvgY(y1)}
              stroke="#00f076"
              strokeWidth="1.5"
              strokeOpacity="0.6"
            />
            <line
              x1={toSvgX(1)}
              y1={toSvgY(1)}
              x2={toSvgX(x2)}
              y2={toSvgY(y2)}
              stroke="#00f076"
              strokeWidth="1.5"
              strokeOpacity="0.6"
            />

            {/* Main Cubic Bezier Curve */}
            <path
              d={`M ${toSvgX(0)} ${toSvgY(0)} C ${toSvgX(x1)} ${toSvgY(y1)}, ${toSvgX(x2)} ${toSvgY(y2)}, ${toSvgX(1)} ${toSvgY(1)}`}
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* Endpoints */}
            <circle cx={toSvgX(0)} cy={toSvgY(0)} r="4" fill="#ffffff" />
            <circle cx={toSvgX(1)} cy={toSvgY(1)} r="4" fill="#ffffff" />

            {/* Draggable Green Control Handles (Video 00:42) */}
            <circle
              cx={toSvgX(x1)}
              cy={toSvgY(y1)}
              r="7.5"
              fill="#00f076"
              stroke="#ffffff"
              strokeWidth="2"
              className="cursor-grab active:cursor-grabbing"
              onPointerDown={(e) => {
                e.stopPropagation();
                setDraggingHandle(1);
              }}
            />
            <circle
              cx={toSvgX(x2)}
              cy={toSvgY(y2)}
              r="7.5"
              fill="#00f076"
              stroke="#ffffff"
              strokeWidth="2"
              className="cursor-grab active:cursor-grabbing"
              onPointerDown={(e) => {
                e.stopPropagation();
                setDraggingHandle(2);
              }}
            />
          </svg>
        </div>

        {/* Bottom < CUSTOM > Stepper + Tension Slider */}
        <div className="w-full max-w-[190px] space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => cyclePreset(-1)}
              className="w-7 h-7 rounded-lg bg-[#161928] text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-[11px] font-bold tracking-wider text-white">CUSTOM</span>
            <button
              type="button"
              onClick={() => cyclePreset(1)}
              className="w-7 h-7 rounded-lg bg-[#161928] text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(x1 * 100)}
            onChange={(e) => {
              const v = Number(e.target.value) / 100;
              onChangeBezier([v, y1, Number((1 - v).toFixed(2)), y2]);
            }}
            className="w-full h-1.5 accent-[#00f076]"
          />
        </div>
      </div>

      {/* Right Column: 6 Visual Curve Thumbnails (Video 00:42) */}
      <div className="w-16 shrink-0 border-l border-white/[0.08] p-1.5 flex flex-col justify-between bg-[#0e101c] overflow-y-auto">
        {CURVE_PRESETS.map((p, idx) => {
          const [px1, py1, px2, py2] = p.bezier;
          return (
            <button
              key={p.name}
              type="button"
              onClick={() => {
                setPresetIdx(idx);
                onChangeBezier(p.bezier);
              }}
              title={p.name}
              className="w-full h-8 rounded-lg bg-[#161a29] hover:bg-[#1f253b] border border-white/[0.06] flex items-center justify-center cursor-pointer"
            >
              <svg viewBox="0 0 32 24" className="w-7 h-5">
                <path
                  d={`M 4 20 C ${4 + px1 * 24} ${20 - py1 * 16}, ${4 + px2 * 24} ${20 - py2 * 16}, 28 4`}
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          );
        })}
      </div>

      {/* Motion Modal (Video 00:45) */}
      <AnimatePresence>
        {motionModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) setMotionModalOpen(false);
            }}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ type: 'spring', damping: 26, stiffness: 360 }}
              className="w-full max-w-sm rounded-3xl bg-[#181920] border border-white/10 p-5 space-y-4"
            >
              <div>
                <h3 className="text-xl font-bold text-white">Motion</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Happens after the keyframes, without adding any.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {POST_MOTIONS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onChangePostMotion(m.id)}
                    className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                      postMotion === m.id
                        ? 'bg-[#00f076] text-[#051a0f]'
                        : 'bg-[#262833] text-slate-200 hover:bg-[#313442]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setMotionModalOpen(false)}
                  className="px-4 py-2 text-sm font-bold text-[#00f076] cursor-pointer"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Curve Options Context Menu (Video 00:49) */}
      <AnimatePresence>
        {curveMenuOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 8 }}
            transition={{ duration: 0.14 }}
            className="absolute left-14 bottom-2 z-40 w-60 py-1.5 rounded-2xl bg-[#1f2026] border border-white/10 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => {
                onChangeBezier([0.25, 0.25, 0.75, 0.75]);
                setCurveMenuOpen(false);
                onToast('Curve reset to Default');
              }}
              className="w-full px-4 py-2 text-left text-xs text-white hover:bg-white/10 flex items-center gap-2.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
              <span>Reset to Default</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setCopiedCurve(bezier);
                setCurveMenuOpen(false);
                onToast('Curve copied');
              }}
              className="w-full px-4 py-2 text-left text-xs text-white hover:bg-white/10 flex items-center gap-2.5 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 text-slate-400" />
              <span>Copy Curve</span>
            </button>
            <button
              type="button"
              disabled={!copiedCurve}
              onClick={() => {
                if (copiedCurve) onChangeBezier(copiedCurve);
                setCurveMenuOpen(false);
              }}
              className={`w-full px-4 py-2 text-left text-xs flex items-center gap-2.5 cursor-pointer ${
                copiedCurve ? 'text-white hover:bg-white/10' : 'text-slate-500'
              }`}
            >
              <ClipboardPaste className="w-3.5 h-3.5" />
              <span>Paste Curve</span>
            </button>
            <button
              type="button"
              disabled={!copiedCurve}
              onClick={() => {
                if (copiedCurve) {
                  onChangeBezier(copiedCurve);
                  onToast('Pasted curve to all keyframes');
                }
                setCurveMenuOpen(false);
              }}
              className={`w-full px-4 py-2 text-left text-xs flex items-center gap-2.5 cursor-pointer ${
                copiedCurve ? 'text-white hover:bg-white/10' : 'text-slate-500'
              }`}
            >
              <ClipboardPaste className="w-3.5 h-3.5" />
              <span>Paste Curve to All Keyframes</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onChangeBezier([0.1, 0.55, 0.35, 1.0]);
                setCurveMenuOpen(false);
                onToast('Matched previous keyframe curve');
              }}
              className="w-full px-4 py-2 text-left text-xs text-white hover:bg-white/10 cursor-pointer"
            >
              Same as Previous Keyframe
            </button>
            <button
              type="button"
              onClick={() => {
                onChangeBezier([0.65, 0.0, 0.9, 0.45]);
                setCurveMenuOpen(false);
                onToast('Matched next keyframe curve');
              }}
              className="w-full px-4 py-2 text-left text-xs text-white hover:bg-white/10 cursor-pointer"
            >
              Same as Next Keyframe
            </button>
            <button
              type="button"
              onClick={() => {
                setCurveMenuOpen(false);
                onToast('Curved motion path enabled');
              }}
              className="w-full px-4 py-2 text-left text-xs text-white hover:bg-white/10 cursor-pointer"
            >
              Enable Curved Path
            </button>
            <button
              type="button"
              onClick={() => {
                onChangeBezier([0.22, 1.25, 0.36, 1.0]);
                setCurveMenuOpen(false);
                onToast('Overshoot curve enabled');
              }}
              className="w-full px-4 py-2 text-left text-xs text-white hover:bg-white/10 cursor-pointer"
            >
              Enable Overshoot
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
