import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Diamond,
  MoreVertical,
  LayoutGrid,
  ChevronDown,
  ZoomOut,
  ZoomIn,
  Maximize2,
  Grid3X3,
  Image as ImageIcon,
  Undo2,
  Redo2,
  SkipBack,
  Play,
  Pause,
  SkipForward,
  CopyPlus,
  Scan,
  ChevronLeft,
  Plus,
  Sparkles,
  Bookmark,
  PenLine,
  Trash2,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Download,
  Settings,
  ChevronsUpDown,
  X,
  Check,
  Wand2,
  Captions,
  Share2,
  Users,
  FlipHorizontal,
  FlipVertical,
  Magnet,
  Minus,
  AlignCenter,
  AlignLeft,
  AlignRight,
  Star,
  Copy,
  ClipboardPaste,
  Layers,
} from 'lucide-react';
import { EasingKind, Keyframe, Layer, Project } from '../types/editor';
import { renderComposition } from '../utils/canvasRenderer';
import { formatTimecode, getSampleMediaAssets } from '../utils/sampleMedia';
import { AddLayerSheet } from './AddLayerSheet';
import { InspectorSection, LayerInspector } from './LayerInspector';

interface EditorViewProps {
  project: Project;
  previewQuality: 'Full' | '1/2' | '1/4';
  defaultRuleOfThirds: boolean;
  onChangePreviewQuality: (q: 'Full' | '1/2' | '1/4') => void;
  onUpdateProject: (updated: Project) => void;
  onBackToHub: () => void;
  onOpenProjectSettings: () => void;
  onOpenProModal: () => void;
  onToast: (msg: string) => void;
}

const PX_PER_SEC = 54;

const AVAILABLE_FONTS = [
  { name: 'Montserrat', label: 'Montserrat Bold' },
  { name: 'Plus Jakarta Sans', label: 'Jakarta Sans' },
  { name: 'JetBrains Mono', label: 'JetBrains Mono' },
  { name: 'Georgia', label: 'Classic Serif' },
  { name: 'Impact', label: 'Impact Display' },
];

export function EditorView({
  project,
  previewQuality,
  defaultRuleOfThirds,
  onChangePreviewQuality,
  onUpdateProject,
  onBackToHub,
  onOpenProjectSettings,
  onOpenProModal,
  onToast,
}: EditorViewProps) {
  const [playheadTime, setPlayheadTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(
    project.layers[0]?.id ?? null
  );
  const [inspectorSection, setInspectorSection] = useState<InspectorSection>('grid');
  const [zoomPercent, setZoomPercent] = useState(100);
  const [ruleOfThirds, setRuleOfThirds] = useState(defaultRuleOfThirds);
  const [novaMenuOpen, setNovaMenuOpen] = useState(false);
  const [topDotsOpen, setTopDotsOpen] = useState(false);
  const [layerMenuOpen, setLayerMenuOpen] = useState(false);
  const [addSheetOpen, setAddSheetOpen] = useState(false);
  const [upscaled, setUpscaled] = useState(false);
  const [compactTimeline, setCompactTimeline] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [renamingLayer, setRenamingLayer] = useState(false);
  const [renameValue, setRenameValue] = useState('');
  const [inlineTextEdit, setInlineTextEdit] = useState(false);
  const [fontPickerOpen, setFontPickerOpen] = useState(false);
  const [showAllFonts, setShowAllFonts] = useState(false);
  const [copiedLayer, setCopiedLayer] = useState<Layer | null>(null);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [libraryModalOpen, setLibraryModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportingVideo, setExportingVideo] = useState(false);
  const [drawMode, setDrawMode] = useState(false);
  const [drawColor, setDrawColor] = useState('#00f076');
  const [currentDrawStroke, setCurrentDrawStroke] = useState<Array<{ x: number; y: number }>>([]);
  const [keyframeBanner, setKeyframeBanner] = useState<string | null>(null);

  const [undoStack, setUndoStack] = useState<Project[]>([]);
  const [redoStack, setRedoStack] = useState<Project[]>([]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timelineScrollRef = useRef<HTMLDivElement>(null);
  const dragLayerState = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);
  const dragClipState = useRef<{
    layerId: string;
    startClientX: number;
    origStartTime: number;
  } | null>(null);

  const selectedLayer = project.layers.find((l) => l.id === selectedLayerId) ?? null;

  useEffect(() => {
    if (!keyframeBanner) return;
    const t = setTimeout(() => setKeyframeBanner(null), 3200);
    return () => clearTimeout(t);
  }, [keyframeBanner]);

  const commitProject = useCallback(
    (next: Project, pushHistory = true) => {
      if (pushHistory) {
        setUndoStack((prev) => [...prev.slice(-24), project]);
        setRedoStack([]);
      }
      onUpdateProject({ ...next, updatedAt: Date.now(), unsaved: true });
    },
    [project, onUpdateProject]
  );

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((r) => [...r, project]);
    onUpdateProject(prev);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((s) => [...s, project]);
    onUpdateProject(next);
  };

  useEffect(() => {
    if (!isPlaying) return;
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setPlayheadTime((prev) => {
        const next = prev + dt;
        return next >= project.duration ? 0 : next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, project.duration]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const qualityMul = previewQuality === 'Full' ? 0.5 : previewQuality === '1/2' ? 0.35 : 0.22;
    const targetW = Math.max(240, Math.round(project.width * qualityMul));
    const targetH = Math.max(240, Math.round(project.height * qualityMul));

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    renderComposition(ctx, project, playheadTime, {
      upscaled,
      ruleOfThirds,
      selectedLayerId,
      includeSelectionOverlay: !isPlaying,
    });

    if (drawMode && currentDrawStroke.length > 1) {
      const sx = targetW / project.width;
      const sy = targetH / project.height;
      ctx.save();
      ctx.translate(targetW / 2, targetH / 2);
      ctx.scale(sx, sy);
      ctx.beginPath();
      ctx.strokeStyle = drawColor;
      ctx.lineWidth = 16;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.moveTo(currentDrawStroke[0].x, currentDrawStroke[0].y);
      for (let i = 1; i < currentDrawStroke.length; i++) {
        ctx.lineTo(currentDrawStroke[i].x, currentDrawStroke[i].y);
      }
      ctx.stroke();
      ctx.restore();
    }
  }, [
    project,
    playheadTime,
    previewQuality,
    upscaled,
    ruleOfThirds,
    selectedLayerId,
    isPlaying,
    drawMode,
    currentDrawStroke,
    drawColor,
  ]);

  const updateSelectedLayer = (patch: Partial<Layer>, pushHistory = true) => {
    if (!selectedLayerId) return;
    const nextLayers = project.layers.map((l) =>
      l.id === selectedLayerId ? { ...l, ...patch } : l
    );
    commitProject({ ...project, layers: nextLayers }, pushHistory);
  };

  const handleSaveFrame = (format: 'png' | 'jpeg') => {
    const offscreen = document.createElement('canvas');
    offscreen.width = project.width;
    offscreen.height = project.height;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return;
    renderComposition(ctx, project, playheadTime, {
      upscaled,
      ruleOfThirds: false,
      includeSelectionOverlay: false,
    });
    const mime = format === 'png' ? 'image/png' : 'image/jpeg';
    const url = offscreen.toDataURL(mime, 0.95);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.name.replace(/\s+/g, '_')}_frame.${format}`;
    a.click();
    setNovaMenuOpen(false);
    onToast(`Saved frame (${format.toUpperCase()})`);
  };

  const handleExportVideo = async () => {
    const canvas = document.createElement('canvas');
    canvas.width = Math.min(720, project.width);
    canvas.height = Math.round((canvas.width * project.height) / project.width);
    const ctx = canvas.getContext('2d');
    if (!ctx || typeof MediaRecorder === 'undefined') {
      handleSaveFrame('png');
      return;
    }

    setExportingVideo(true);
    try {
      const stream = canvas.captureStream(Math.min(30, project.fps));
      const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${project.name.replace(/\s+/g, '_')}.webm`;
        a.click();
        URL.revokeObjectURL(url);
        setExportingVideo(false);
        setExportModalOpen(false);
        onToast('Exported WebM video');
      };

      recorder.start();
      const totalMs = Math.min(3500, project.duration * 1000);
      const start = performance.now();
      const step = (now: number) => {
        const elapsed = now - start;
        const simTime = (elapsed / 1000) % project.duration;
        renderComposition(ctx, project, simTime, {
          upscaled,
          ruleOfThirds: false,
          includeSelectionOverlay: false,
        });
        if (elapsed < totalMs) {
          requestAnimationFrame(step);
        } else {
          recorder.stop();
        }
      };
      requestAnimationFrame(step);
    } catch {
      setExportingVideo(false);
      handleSaveFrame('png');
    }
  };

  const handleAddLayer = (layer: Layer, startTextEdit = false) => {
    const neededDuration = Math.max(project.duration, layer.startTime + layer.duration);
    const nextLayers = [...project.layers, layer];
    commitProject({
      ...project,
      duration: neededDuration,
      layers: nextLayers,
      thumbnail: layer.src || project.thumbnail,
    });
    setSelectedLayerId(layer.id);
    setInspectorSection('grid');
    if (startTextEdit) setInlineTextEdit(true);
  };

  const handleDuplicateSelected = () => {
    if (!selectedLayer) {
      setAddSheetOpen(true);
      return;
    }
    const clone: Layer = {
      ...selectedLayer,
      id: `layer-${Date.now()}`,
      name: `${selectedLayer.name} copy`,
      x: selectedLayer.x + 30,
      y: selectedLayer.y + 30,
      keyframes: selectedLayer.keyframes.map((k) => ({ ...k, id: `kf-${Date.now()}-${Math.random()}` })),
      effects: selectedLayer.effects.map((e) => ({ ...e, id: `fx-${Date.now()}-${Math.random()}` })),
    };
    commitProject({ ...project, layers: [...project.layers, clone] });
    setSelectedLayerId(clone.id);
    onToast('Layer duplicated');
  };

  const handleDeleteSelected = () => {
    if (!selectedLayerId) return;
    const nextLayers = project.layers.filter((l) => l.id !== selectedLayerId);
    commitProject({ ...project, layers: nextLayers });
    setSelectedLayerId(nextLayers[0]?.id ?? null);
    setInspectorSection('grid');
    setInlineTextEdit(false);
  };

  const handleSplitLayer = () => {
    if (!selectedLayer) return;
    const splitPoint = playheadTime;
    if (
      splitPoint <= selectedLayer.startTime + 0.1 ||
      splitPoint >= selectedLayer.startTime + selectedLayer.duration - 0.1
    ) {
      onToast('Move playhead inside the clip to split');
      return;
    }
    const leftDur = splitPoint - selectedLayer.startTime;
    const rightDur = selectedLayer.duration - leftDur;
    const leftClip: Layer = { ...selectedLayer, duration: Number(leftDur.toFixed(2)) };
    const rightClip: Layer = {
      ...selectedLayer,
      id: `layer-${Date.now()}`,
      name: `${selectedLayer.name} (2)`,
      startTime: Number(splitPoint.toFixed(2)),
      duration: Number(rightDur.toFixed(2)),
    };
    const nextLayers = project.layers.flatMap((l) =>
      l.id === selectedLayer.id ? [leftClip, rightClip] : [l]
    );
    commitProject({ ...project, layers: nextLayers });
    setSelectedLayerId(rightClip.id);
    onToast('Clip split at playhead');
  };

  const handleTrimStart = () => {
    if (!selectedLayer) return;
    const end = selectedLayer.startTime + selectedLayer.duration;
    if (playheadTime >= end - 0.15) return;
    updateSelectedLayer({
      startTime: Number(playheadTime.toFixed(2)),
      duration: Number((end - playheadTime).toFixed(2)),
    });
    onToast('Trimmed clip start');
  };

  const handleTrimEnd = () => {
    if (!selectedLayer) return;
    if (playheadTime <= selectedLayer.startTime + 0.15) return;
    updateSelectedLayer({
      duration: Number((playheadTime - selectedLayer.startTime).toFixed(2)),
    });
    onToast('Trimmed clip end');
  };

  const handleToggleKeyframe = (
    prop: Keyframe['property'],
    value: number,
    easing: EasingKind
  ) => {
    if (!selectedLayer) return;
    const existing = selectedLayer.keyframes.find(
      (k) => k.property === prop && Math.abs(k.time - playheadTime) < 0.08
    );
    const nextKfs = existing
      ? selectedLayer.keyframes.filter((k) => k.id !== existing.id)
      : [
          ...selectedLayer.keyframes,
          {
            id: `kf-${Date.now()}`,
            time: Number(playheadTime.toFixed(2)),
            property: prop,
            value,
            easing,
          },
        ];
    updateSelectedLayer({ keyframes: nextKfs });
    if (!existing && selectedLayer.keyframes.length === 0) {
      setKeyframeBanner('Keyframe created. Now move the playhead and change the value');
    } else {
      onToast(existing ? 'Keyframe removed' : `Keyframe added at ${formatTimecode(playheadTime, project.fps)}`);
    }
  };

  const toCompCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { cx: 0, cy: 0 };
    const rect = canvas.getBoundingClientRect();
    const nx = (clientX - rect.left) / rect.width - 0.5;
    const ny = (clientY - rect.top) / rect.height - 0.5;
    return { cx: nx * project.width, cy: ny * project.height };
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { cx, cy } = toCompCoords(e.clientX, e.clientY);
    if (drawMode) {
      setCurrentDrawStroke([{ x: cx, y: cy }]);
      return;
    }

    const hit = [...project.layers]
      .reverse()
      .find(
        (l) =>
          l.visible &&
          !l.locked &&
          playheadTime >= l.startTime &&
          playheadTime <= l.startTime + l.duration &&
          Math.abs(cx - l.x) <= (l.width * l.scale) / 2 + 28 &&
          Math.abs(cy - l.y) <= (l.height * l.scale) / 2 + 28
      );

    if (hit) {
      setSelectedLayerId(hit.id);
      dragLayerState.current = {
        active: true,
        startX: e.clientX,
        startY: e.clientY,
        origX: hit.x,
        origY: hit.y,
      };
    } else {
      setSelectedLayerId(null);
      setInspectorSection('grid');
      setInlineTextEdit(false);
    }
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (drawMode && currentDrawStroke.length > 0) {
      const { cx, cy } = toCompCoords(e.clientX, e.clientY);
      setCurrentDrawStroke((prev) => [...prev, { x: cx, y: cy }]);
      return;
    }

    if (!dragLayerState.current?.active || !selectedLayerId || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleRatioX = project.width / rect.width;
    const scaleRatioY = project.height / rect.height;
    const dx = (e.clientX - dragLayerState.current.startX) * scaleRatioX;
    const dy = (e.clientY - dragLayerState.current.startY) * scaleRatioY;
    let nx = Math.round(dragLayerState.current.origX + dx);
    let ny = Math.round(dragLayerState.current.origY + dy);
    if (project.magneticSnapping !== false) {
      if (Math.abs(nx) < 22) nx = 0;
      if (Math.abs(ny) < 22) ny = 0;
    }
    updateSelectedLayer({ x: nx, y: ny }, false);
  };

  const handleCanvasPointerUp = () => {
    if (drawMode && currentDrawStroke.length > 1) {
      handleAddLayer({
        id: `layer-${Date.now()}`,
        name: 'Brush Stroke',
        type: 'draw',
        visible: true,
        locked: false,
        startTime: Number(playheadTime.toFixed(2)),
        duration: 4,
        x: 0,
        y: 0,
        width: project.width,
        height: project.height,
        scale: 1,
        rotation: 0,
        opacity: 100,
        blendMode: 'normal',
        speed: 1,
        volume: 100,
        effects: [],
        keyframes: [],
        drawPaths: [{ points: currentDrawStroke, color: drawColor, size: 16 }],
      });
      setCurrentDrawStroke([]);
      setDrawMode(false);
      onToast('Drawing added as layer');
      return;
    }
    dragLayerState.current = null;
  };

  const generateAutoCaptions = () => {
    const phrases = ['TURN IDEAS', 'INTO REALITY', 'NOVA STUDIO'];
    const baseTime = playheadTime;
    const added: Layer[] = phrases.map((txt, idx) => ({
      id: `cap-${Date.now()}-${idx}`,
      name: `Caption: ${txt}`,
      type: 'text',
      text: txt,
      fontFamily: 'Montserrat',
      color: idx === 1 ? '#00f076' : '#ffffff',
      fontSize: 88,
      fontWeight: 800,
      borderWidth: 6,
      borderColor: '#000000',
      animationIn: 'pop',
      visible: true,
      locked: false,
      startTime: Number((baseTime + idx * 1.2).toFixed(2)),
      duration: 1.15,
      x: 0,
      y: Math.round(project.height * 0.24),
      width: Math.round(project.width * 0.8),
      height: 160,
      scale: 1,
      rotation: 0,
      opacity: 100,
      blendMode: 'normal',
      speed: 1,
      volume: 100,
      effects: [],
      keyframes: [],
    }));
    const maxEnd = baseTime + phrases.length * 1.2 + 0.5;
    commitProject({
      ...project,
      duration: Math.max(project.duration, maxEnd),
      layers: [...project.layers, ...added],
    });
    setSelectedLayerId(added[0].id);
    onToast('Auto-captions generated on timeline');
  };

  const timelineTotalWidth = Math.max(560, project.duration * PX_PER_SEC + 160);
  const rulerTicks = Array.from({ length: Math.ceil(project.duration) * 5 + 1 });

  return (
    <div className="fixed inset-0 z-40 bg-[#0b0c12] flex flex-col overflow-hidden select-none">
      {/* Inline Top Text Editor Bar (Video 00:10-00:18) vs Normal Studio Header */}
      <AnimatePresence mode="wait" initial={false}>
      {inlineTextEdit && selectedLayer?.type === 'text' ? (
        <motion.header
          key="inline-text-header"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.18 }}
          className="bg-[#10121e] border-b border-white/[0.08] px-3 py-2 space-y-2 shrink-0 relative z-40"
        >
          <div className="flex items-center gap-2">
            <input
              type="text"
              autoFocus
              value={selectedLayer.text ?? ''}
              onChange={(e) =>
                updateSelectedLayer(
                  { text: e.target.value, name: e.target.value.slice(0, 14) || 'Text' },
                  false
                )
              }
              placeholder="Enter text..."
              className="flex-1 px-4 py-2 rounded-2xl bg-[#181b2a] border border-white/10 text-base font-medium text-white focus:outline-none focus:border-[#00f076]"
            />
            <button
              type="button"
              onClick={() => {
                setInlineTextEdit(false);
                setFontPickerOpen(false);
              }}
              aria-label="Finish editing text"
              className="w-10 h-10 rounded-full bg-[#00f076] text-[#051a0f] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Check className="w-5 h-5" strokeWidth={2.8} />
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 relative">
            <button
              type="button"
              onClick={() => setFontPickerOpen((f) => !f)}
              className="px-3 py-1.5 rounded-xl bg-[#181b2a] border border-white/[0.06] text-xs font-semibold text-white flex items-center gap-1.5 max-w-[140px] truncate cursor-pointer"
            >
              <span className="truncate">{selectedLayer.fontFamily || 'Montserrat'}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </button>

            <div className="flex items-center gap-1 bg-[#181b2a] rounded-xl px-1.5 py-1 border border-white/[0.06]">
              <button
                type="button"
                onClick={() =>
                  updateSelectedLayer({ fontSize: Math.max(16, (selectedLayer.fontSize || 96) - 6) })
                }
                className="p-1 text-slate-300 hover:text-white cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs font-mono-tabular font-bold text-white px-1.5">
                {selectedLayer.fontSize || 96}
              </span>
              <button
                type="button"
                onClick={() =>
                  updateSelectedLayer({ fontSize: Math.min(260, (selectedLayer.fontSize || 96) + 6) })
                }
                className="p-1 text-slate-300 hover:text-white cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                const next =
                  selectedLayer.textAlign === 'center'
                    ? 'left'
                    : selectedLayer.textAlign === 'left'
                    ? 'right'
                    : 'center';
                updateSelectedLayer({ textAlign: next });
              }}
              className="w-8 h-8 rounded-xl bg-[#181b2a] border border-white/[0.06] flex items-center justify-center text-white cursor-pointer"
            >
              {selectedLayer.textAlign === 'left' ? (
                <AlignLeft className="w-4 h-4" />
              ) : selectedLayer.textAlign === 'right' ? (
                <AlignRight className="w-4 h-4" />
              ) : (
                <AlignCenter className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                const palette = ['#ffffff', '#00f076', '#7c4dff', '#38bdf8', '#f59e0b', '#ef4444'];
                const idx = palette.indexOf(selectedLayer.color || '#ffffff');
                updateSelectedLayer({ color: palette[(idx + 1) % palette.length] });
              }}
              title="Cycle text color"
              className="w-8 h-8 rounded-full border-2 border-white/30 shrink-0 cursor-pointer"
              style={{ backgroundColor: selectedLayer.color || '#ffffff' }}
            />

            {/* Font Picker Popover (Video 00:14) */}
            <AnimatePresence>
              {fontPickerOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: -6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: -6 }}
                  transition={{ duration: 0.14 }}
                  className="absolute left-0 top-11 z-50 w-72 rounded-2xl bg-[#1a1d24] border border-white/10 shadow-2xl p-3 space-y-2.5 origin-top-left"
                >
                  <div className="flex items-center gap-2 text-[11px] text-amber-300/90">
                    <Star className="w-3.5 h-3.5 shrink-0" />
                    <span>No favorites yet — tap the ★ on a font in &quot;See all fonts&quot;</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      updateSelectedLayer({ fontFamily: 'Montserrat' });
                      setFontPickerOpen(false);
                    }}
                    className="w-full p-2.5 rounded-xl bg-[#133b2b] border border-[#00f076]/40 flex items-center gap-3 text-left cursor-pointer"
                  >
                    <span className="text-base font-extrabold text-white">Abc</span>
                    <span className="text-xs font-semibold text-white">Montserrat Bold</span>
                  </button>

                  <AnimatePresence initial={false}>
                    {showAllFonts && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.16 }}
                        className="space-y-1 max-h-40 overflow-y-auto overflow-x-hidden"
                      >
                        {AVAILABLE_FONTS.map((f) => (
                          <button
                            key={f.name}
                            type="button"
                            onClick={() => {
                              updateSelectedLayer({ fontFamily: f.name });
                              setFontPickerOpen(false);
                            }}
                            className="w-full px-3 py-2 rounded-lg hover:bg-white/10 text-left text-xs text-white flex items-center justify-between cursor-pointer"
                          >
                            <span style={{ fontFamily: f.name }}>{f.label}</span>
                            {selectedLayer.fontFamily === f.name && (
                              <Check className="w-3.5 h-3.5 text-[#00f076]" />
                            )}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <button
                    type="button"
                    onClick={() => setShowAllFonts((s) => !s)}
                    className="w-full py-2 rounded-xl bg-[#242836] hover:bg-[#2d3242] text-xs font-semibold text-white flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LayoutGrid className="w-3.5 h-3.5 text-[#00f076]" />
                    <span>{showAllFonts ? 'Hide all fonts' : 'See all fonts'}</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.header>
      ) : (
        /* Normal Studio Header */
        <motion.header
          key="normal-studio-header"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.16 }}
          className="h-14 px-3 bg-[#10121e] border-b border-white/[0.06] flex items-center justify-between gap-2 shrink-0 relative z-40"
        >
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => {
                if (selectedLayer) {
                  setSelectedLayerId(null);
                  setInspectorSection('grid');
                } else {
                  setIsPlaying(false);
                  onBackToHub();
                }
              }}
              aria-label="Back"
              className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center text-slate-200 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            {selectedLayer ? (
              renamingLayer ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    updateSelectedLayer({ name: renameValue.trim() || selectedLayer.name });
                    setRenamingLayer(false);
                  }}
                  className="flex items-center gap-1"
                >
                  <input
                    type="text"
                    autoFocus
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    onBlur={() => {
                      updateSelectedLayer({ name: renameValue.trim() || selectedLayer.name });
                      setRenamingLayer(false);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#1a1d2e] border border-[#00f076] text-sm font-semibold text-white w-32 focus:outline-none"
                  />
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setRenameValue(selectedLayer.name);
                    setRenamingLayer(true);
                  }}
                  className="flex items-center gap-2 text-base font-semibold text-white truncate cursor-pointer"
                >
                  <span className="truncate max-w-[130px]">{selectedLayer.name}</span>
                  <PenLine className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              )
            ) : (
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-base font-semibold text-white truncate">{project.name}</span>
                {project.unsaved && (
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {selectedLayer && (
              <>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setLayerMenuOpen((p) => !p)}
                    aria-label="Layer actions menu"
                    className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center text-slate-200 cursor-pointer"
                  >
                    <CopyPlus className="w-5 h-5" />
                  </button>

                  {/* Video 00:23 Layer Actions Dropdown */}
                  <AnimatePresence>
                    {layerMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.94, y: -6 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.94, y: -6 }}
                        transition={{ duration: 0.14 }}
                        className="absolute right-0 top-12 z-50 w-56 py-2 rounded-2xl bg-[#1f2026] border border-white/10 shadow-2xl origin-top-right"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setLayerMenuOpen(false);
                            onToast(`Selected ${project.layers.length} layers`);
                          }}
                          className="w-full px-4 py-2.5 text-left text-xs text-white hover:bg-white/10 flex items-center gap-3 cursor-pointer"
                        >
                          <Layers className="w-4 h-4 text-slate-300" />
                          <span>Select all layers</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setLayerMenuOpen(false);
                            handleDuplicateSelected();
                          }}
                          className="w-full px-4 py-2.5 text-left text-xs text-white hover:bg-white/10 flex items-center gap-3 cursor-pointer"
                        >
                          <CopyPlus className="w-4 h-4 text-slate-300" />
                          <span>Duplicate Layer</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setCopiedLayer(selectedLayer);
                            setLayerMenuOpen(false);
                            onToast('Copied layer & style');
                          }}
                          className="w-full px-4 py-2.5 text-left text-xs text-white hover:bg-white/10 flex items-center gap-3 cursor-pointer"
                        >
                          <Copy className="w-4 h-4 text-slate-300" />
                          <span>Copy Layer (including style)</span>
                        </button>
                        <button
                          type="button"
                          disabled={!copiedLayer}
                          onClick={() => {
                            if (copiedLayer) {
                              handleAddLayer({
                                ...copiedLayer,
                                id: `layer-${Date.now()}`,
                                startTime: Number(playheadTime.toFixed(2)),
                              });
                            }
                            setLayerMenuOpen(false);
                          }}
                          className={`w-full px-4 py-2.5 text-left text-xs flex items-center gap-3 cursor-pointer ${
                            copiedLayer ? 'text-white hover:bg-white/10' : 'text-slate-500'
                          }`}
                        >
                          <ClipboardPaste className="w-4 h-4" />
                          <span>Paste {copiedLayer ? '1 Layer' : '0 Layers'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            updateSelectedLayer({ locked: !selectedLayer.locked });
                            setLayerMenuOpen(false);
                          }}
                          className="w-full px-4 py-2.5 text-left text-xs text-white hover:bg-white/10 flex items-center gap-3 cursor-pointer"
                        >
                          <Lock className="w-4 h-4 text-slate-300" />
                          <span>{selectedLayer.locked ? 'Unlock layer' : 'Lock layer'}</span>
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <button
                  type="button"
                  onClick={handleDeleteSelected}
                  aria-label="Delete layer"
                  className="w-10 h-10 rounded-full hover:bg-rose-500/15 flex items-center justify-center text-rose-500 cursor-pointer"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onOpenProModal}
              aria-label="Nova PRO"
              className="w-10 h-10 rounded-full hover:bg-[#7c4dff]/20 flex items-center justify-center text-[#7c4dff] cursor-pointer"
            >
              <Diamond className="w-5 h-5" fill="currentColor" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setTopDotsOpen((p) => !p)}
                aria-label="Project menu"
                className="w-10 h-10 rounded-full bg-[#0e444e] hover:bg-[#135b68] flex items-center justify-center text-[#2dd4bf] cursor-pointer"
              >
                <MoreVertical className="w-5 h-5" />
              </button>

              {/* Video 00:27 Full Teal Dots Project Menu */}
              <AnimatePresence>
                {topDotsOpen && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.94, y: -6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.94, y: -6 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 top-12 z-50 w-64 py-2 rounded-2xl bg-[#1f2026] border border-white/10 shadow-2xl max-h-[75dvh] overflow-y-auto origin-top-right"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setTopDotsOpen(false);
                        onOpenProjectSettings();
                      }}
                      className="w-full px-4 py-2.5 text-left text-xs text-white hover:bg-white/10 flex items-center gap-3 cursor-pointer"
                    >
                      <Settings className="w-4 h-4 text-slate-300" />
                      <span>Composition settings</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTopDotsOpen(false);
                        onToast('Project share link copied to clipboard');
                      }}
                      className="w-full px-4 py-2.5 text-left text-xs text-white hover:bg-white/10 flex items-center gap-3 cursor-pointer"
                    >
                      <Share2 className="w-4 h-4 text-slate-300" />
                      <span>Share project</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTopDotsOpen(false);
                        setExportModalOpen(true);
                      }}
                      className="w-full px-4 py-2.5 text-left text-xs text-white hover:bg-white/10 flex items-center gap-3 cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-[#00f076]" />
                      <span>Export video</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTopDotsOpen(false);
                        onOpenProModal();
                      }}
                      className="w-full px-4 py-2.5 text-left text-xs text-white hover:bg-white/10 flex items-center justify-between cursor-pointer"
                    >
                      <span className="flex items-center gap-3">
                        <Users className="w-4 h-4 text-slate-300" />
                        <span>Collaborate (real time)</span>
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-[#7c4dff] text-[9px] font-bold">PRO</span>
                    </button>

                    {selectedLayer && (
                      <>
                        <div className="my-1 border-t border-white/10" />
                        <button
                          type="button"
                          onClick={() => {
                            updateSelectedLayer({ flipX: !selectedLayer.flipX });
                            setTopDotsOpen(false);
                          }}
                          className="w-full px-4 py-2.5 text-left text-xs text-white hover:bg-white/10 flex items-center gap-3 cursor-pointer"
                        >
                          <FlipHorizontal className="w-4 h-4 text-slate-300" />
                          <span>Flip Horizontally</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            updateSelectedLayer({ flipY: !selectedLayer.flipY });
                            setTopDotsOpen(false);
                          }}
                          className="w-full px-4 py-2.5 text-left text-xs text-white hover:bg-white/10 flex items-center gap-3 cursor-pointer"
                        >
                          <FlipVertical className="w-4 h-4 text-slate-300" />
                          <span>Flip Vertically</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            updateSelectedLayer({
                              x: 0,
                              y: 0,
                              width: project.width,
                              height: project.height,
                              scale: 1,
                            });
                            setTopDotsOpen(false);
                          }}
                          className="w-full px-4 py-2.5 text-left text-xs text-white hover:bg-white/10 flex items-center gap-3 cursor-pointer"
                        >
                          <Maximize2 className="w-4 h-4 text-slate-300" />
                          <span>Fit to Composition Area</span>
                        </button>
                      </>
                    )}

                    <div className="my-1 border-t border-white/10" />
                    <button
                      type="button"
                      onClick={() =>
                        commitProject({
                          ...project,
                          magneticSnapping: !(project.magneticSnapping ?? true),
                        })
                      }
                      className="w-full px-4 py-2.5 text-left text-xs text-white hover:bg-white/10 flex items-center justify-between cursor-pointer"
                    >
                      <span className="flex items-center gap-3">
                        <Magnet className="w-4 h-4 text-slate-300" />
                        <span>Magnetic Snapping</span>
                      </span>
                      <span
                        className={`w-9 h-5 rounded-full transition-colors flex items-center px-0.5 ${
                          (project.magneticSnapping ?? true) ? 'bg-[#00f076]' : 'bg-slate-600'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded-full bg-white transition-transform ${
                            (project.magneticSnapping ?? true) ? 'translate-x-4' : 'translate-x-0'
                          }`}
                        />
                      </span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.header>
      )}
      </AnimatePresence>

      {/* Main Preview Canvas Stage */}
      <div
        className={`relative bg-[#19191b] flex items-center justify-center overflow-hidden transition-all ${
          compactTimeline ? 'flex-[1.6]' : 'flex-1'
        } min-h-[190px]`}
      >
        {/* Keyframe Helper Banner (Video 00:40) */}
        <AnimatePresence>
          {keyframeBanner && (
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className="absolute top-3 left-1/2 -translate-x-1/2 z-40 px-4 py-2.5 rounded-2xl bg-[#161923]/95 border border-white/15 text-xs font-semibold text-white text-center shadow-2xl max-w-[90%]"
            >
              {keyframeBanner}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Draw Mode Floating Banner */}
        <AnimatePresence>
          {drawMode && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.16 }}
              className="absolute top-3 left-3 z-30 flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#141726]/95 border border-[#00f076]"
            >
            <span className="text-xs font-bold text-[#00f076]">Draw on Canvas</span>
            {['#00f076', '#ffffff', '#7c4dff', '#ef4444', '#38bdf8'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setDrawColor(c)}
                className={`w-4 h-4 rounded-full border ${
                  drawColor === c ? 'border-white scale-125' : 'border-transparent'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
            <button
              type="button"
              onClick={() => {
                setDrawMode(false);
                setCurrentDrawStroke([]);
              }}
              className="text-xs text-slate-300 hover:text-white ml-1 cursor-pointer"
            >
              Done
            </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Top-Right Nova Dropdown */}
        <div className="absolute top-2.5 right-3 z-30">
          <button
            type="button"
            onClick={() => setNovaMenuOpen((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#111217]/90 hover:bg-[#1e2029] border border-white/10 text-xs font-semibold text-white cursor-pointer"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-slate-300" />
            <span>Nova</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          <AnimatePresence>
            {novaMenuOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: -6 }}
                transition={{ duration: 0.14 }}
                className="absolute right-0 top-10 z-50 w-56 py-2 rounded-2xl bg-[#1f1f24] border border-white/10 shadow-2xl origin-top-right"
              >
                <button
                  type="button"
                  onClick={() => setZoomPercent((z) => Math.max(40, z - 20))}
                  className="w-full px-4 py-2.5 text-left text-sm text-white hover:bg-white/10 flex items-center gap-3 cursor-pointer"
                >
                  <ZoomOut className="w-4 h-4 text-slate-300" />
                  <span>Zoom out · {zoomPercent}%</span>
                </button>
                <button
                  type="button"
                  onClick={() => setZoomPercent((z) => Math.min(200, z + 20))}
                  className="w-full px-4 py-2.5 text-left text-sm text-white hover:bg-white/10 flex items-center gap-3 cursor-pointer"
                >
                  <ZoomIn className="w-4 h-4 text-slate-300" />
                  <span>Zoom in</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoomPercent(100);
                    setNovaMenuOpen(false);
                  }}
                  className="w-full px-4 py-2.5 text-left text-sm text-white hover:bg-white/10 flex items-center gap-3 cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4 text-slate-300" />
                  <span>Fit (100%)</span>
                </button>
                <div className="my-1.5 border-t border-white/10" />
                <button
                  type="button"
                  onClick={() => {
                    setRuleOfThirds((r) => !r);
                    setNovaMenuOpen(false);
                  }}
                  className="w-full px-4 py-2.5 text-left text-sm text-white hover:bg-white/10 flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Grid3X3 className="w-4 h-4 text-slate-300" />
                    <span>Rule of thirds grid</span>
                  </span>
                  {ruleOfThirds && <Check className="w-4 h-4 text-[#00f076]" />}
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveFrame('png')}
                  className="w-full px-4 py-2.5 text-left text-sm text-white hover:bg-white/10 flex items-center gap-3 cursor-pointer"
                >
                  <ImageIcon className="w-4 h-4 text-slate-300" />
                  <span>Save frame (PNG)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveFrame('jpeg')}
                  className="w-full px-4 py-2.5 text-left text-sm text-white hover:bg-white/10 flex items-center gap-3 cursor-pointer"
                >
                  <ImageIcon className="w-4 h-4 text-slate-300" />
                  <span>Save frame (JPEG)</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Composition Frame with White Corner Brackets */}
        <div
          className="relative flex items-center justify-center transition-transform duration-150"
          style={{
            transform: `scale(${zoomPercent / 100})`,
            height: '92%',
            aspectRatio: `${project.width} / ${project.height}`,
            maxWidth: '92%',
          }}
        >
          <span className="pointer-events-none absolute -top-0.5 -left-0.5 w-3 h-3 border-t-2 border-l-2 border-white/80 z-20" />
          <span className="pointer-events-none absolute -top-0.5 -right-0.5 w-3 h-3 border-t-2 border-r-2 border-white/80 z-20" />
          <span className="pointer-events-none absolute -bottom-0.5 -left-0.5 w-3 h-3 border-b-2 border-l-2 border-white/80 z-20" />
          <span className="pointer-events-none absolute -bottom-0.5 -right-0.5 w-3 h-3 border-b-2 border-r-2 border-white/80 z-20" />

          <canvas
            ref={canvasRef}
            onPointerDown={handleCanvasPointerDown}
            onPointerMove={handleCanvasPointerMove}
            onPointerUp={handleCanvasPointerUp}
            className={`w-full h-full touch-none ${
              project.background === 'Transparent' ? 'bg-checkerboard' : 'bg-black'
            } ${drawMode ? 'cursor-crosshair' : 'cursor-move'}`}
          />
        </div>

        {/* Video 00:10-00:35 Green Floating "Edit text" Pill on Canvas */}
        <AnimatePresence>
          {selectedLayer?.type === 'text' && !inlineTextEdit && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.88, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.88, y: 8 }}
              transition={{ type: 'spring', damping: 24, stiffness: 360 }}
              onClick={() => setInlineTextEdit(true)}
              className="absolute bottom-3 left-3 z-30 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#00f076] hover:brightness-110 active:scale-95 text-[#051a0f] text-xs font-extrabold shadow-[0_6px_20px_rgba(0,240,118,0.45)] cursor-pointer"
            >
              <PenLine className="w-3.5 h-3.5" />
              <span>Edit text</span>
            </motion.button>
          )}
        </AnimatePresence>

        {/* Bottom-right Preview Quality Indicator */}
        <button
          type="button"
          onClick={() => {
            const next =
              previewQuality === '1/2' ? 'Full' : previewQuality === 'Full' ? '1/4' : '1/2';
            onChangePreviewQuality(next);
          }}
          title="Cycle preview resolution"
          className="absolute bottom-2.5 right-3 z-20 px-2.5 py-1 rounded-lg bg-[#111217]/90 border border-white/10 text-xs font-bold text-slate-300 hover:text-white font-mono-tabular cursor-pointer"
        >
          {previewQuality === '1/2' ? '½' : previewQuality === '1/4' ? '¼' : '1×'}
        </button>
      </div>

      {/* Resize Pill Bar + Transport Row */}
      <div className="bg-[#10121e] border-y border-white/[0.06] shrink-0">
        <button
          type="button"
          onClick={() => setCompactTimeline((c) => !c)}
          aria-label="Toggle preview height"
          className="w-full py-1.5 flex items-center justify-center gap-3 text-slate-400 hover:text-white cursor-pointer"
        >
          <ChevronsUpDown className="w-3.5 h-3.5" />
          <span className="w-12 h-1 rounded-full bg-white/40" />
          <ChevronsUpDown className="w-3.5 h-3.5" />
        </button>

        <div className="grid grid-cols-7 items-center h-12 px-2 max-w-2xl mx-auto">
          <button
            type="button"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            aria-label="Undo"
            className={`flex items-center justify-center h-10 cursor-pointer ${
              undoStack.length > 0 ? 'text-white hover:text-[#00f076]' : 'text-slate-600'
            }`}
          >
            <Undo2 className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            aria-label="Redo"
            className={`flex items-center justify-center h-10 cursor-pointer ${
              redoStack.length > 0 ? 'text-white hover:text-[#00f076]' : 'text-slate-600'
            }`}
          >
            <Redo2 className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setPlayheadTime((t) => Math.max(0, Number((t - 1 / project.fps).toFixed(3))));
            }}
            aria-label="Previous frame"
            className="flex items-center justify-center h-10 text-slate-300 hover:text-white cursor-pointer"
          >
            <SkipBack className="w-5 h-5 fill-current" />
          </button>

          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="flex items-center justify-center h-10 text-white hover:text-[#00f076] cursor-pointer"
          >
            {isPlaying ? (
              <Pause className="w-6 h-6 fill-current" />
            ) : (
              <Play className="w-6 h-6 fill-current" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setPlayheadTime((t) =>
                Math.min(project.duration, Number((t + 1 / project.fps).toFixed(3)))
              );
            }}
            aria-label="Next frame"
            className="flex items-center justify-center h-10 text-slate-300 hover:text-white cursor-pointer"
          >
            <SkipForward className="w-5 h-5 fill-current" />
          </button>

          <button
            type="button"
            onClick={handleDuplicateSelected}
            aria-label="Duplicate or add layer"
            className="flex items-center justify-center h-10 text-slate-300 hover:text-white cursor-pointer"
          >
            <CopyPlus className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => setZoomPercent(100)}
            aria-label="Fit canvas"
            className="flex items-center justify-center h-10 text-slate-300 hover:text-white cursor-pointer"
          >
            <Scan className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Multi-Track Timeline Section */}
      <div
        className={`relative bg-[#07080e] flex flex-col overflow-hidden ${
          compactTimeline ? 'h-32' : 'h-44 sm:h-52'
        } shrink-0`}
      >
        <div className="relative h-8 flex items-center border-b border-white/[0.05] shrink-0">
          <button
            type="button"
            onClick={() => setSidebarCollapsed((s) => !s)}
            aria-label="Toggle track headers"
            className="z-20 w-9 h-7 ml-1 rounded-lg bg-[#141622] hover:bg-[#1c2033] flex items-center justify-center text-slate-300 cursor-pointer"
          >
            <ChevronLeft
              className={`w-4 h-4 transition-transform ${sidebarCollapsed ? 'rotate-180' : ''}`}
            />
          </button>

          <div className="absolute left-1/2 -translate-x-1/2 z-20 px-3 py-1 rounded-xl bg-[#181a26] border border-white/[0.06] text-xs font-bold text-white font-mono-tabular">
            {formatTimecode(playheadTime, project.fps)}
          </div>
        </div>

        <div
          ref={timelineScrollRef}
          className="relative flex-1 overflow-auto"
          onPointerDown={(e) => {
            if (!timelineScrollRef.current) return;
            const rect = timelineScrollRef.current.getBoundingClientRect();
            const headerOffset = sidebarCollapsed ? 0 : 104;
            const x = e.clientX - rect.left + timelineScrollRef.current.scrollLeft - headerOffset;
            if (x >= 0 && e.clientY - rect.top <= 26) {
              setIsPlaying(false);
              setPlayheadTime(Math.max(0, Math.min(project.duration, x / PX_PER_SEC)));
            }
          }}
        >
          <div
            className="relative min-h-full"
            style={{ width: timelineTotalWidth + (sidebarCollapsed ? 0 : 104) }}
          >
            <div className="h-5 flex items-end border-b border-white/[0.04]">
              {!sidebarCollapsed && <div className="w-[104px] shrink-0" />}
              <div className="relative flex-1 h-full flex items-end">
                {rulerTicks.map((_, idx) => (
                  <div
                    key={idx}
                    className={`border-l border-white/20 shrink-0 ${
                      idx % 5 === 0 ? 'h-3.5 border-white/35' : 'h-2'
                    }`}
                    style={{ width: PX_PER_SEC / 5 }}
                  />
                ))}
              </div>
            </div>

            <div
              className="pointer-events-none absolute top-0 bottom-0 z-20 w-[1.5px] bg-[#ef4444]"
              style={{
                left: (sidebarCollapsed ? 0 : 104) + playheadTime * PX_PER_SEC,
              }}
            >
              <div className="w-2.5 h-2.5 -ml-[4px] bg-[#ef4444] rotate-45 -mt-1" />
            </div>

            <div className="py-2 space-y-2">
              {project.layers.length === 0 ? (
                <div className="px-6 py-6 text-center text-xs text-slate-500">
                  Tap <span className="text-[#00f076] font-semibold">+ Add</span> below to insert media, shapes, or text.
                </div>
              ) : (
                [...project.layers].reverse().map((layer) => {
                  const isSel = layer.id === selectedLayerId;
                  const isText = layer.type === 'text';
                  const leftPx = layer.startTime * PX_PER_SEC;
                  const widthPx = Math.max(48, layer.duration * PX_PER_SEC);
                  const sortedKfs = [...layer.keyframes].sort((a, b) => a.time - b.time);
                  const firstKfOffset =
                    sortedKfs.length > 0 ? (sortedKfs[0].time - layer.startTime) * PX_PER_SEC : 0;
                  const lastKfOffset =
                    sortedKfs.length > 1
                      ? (sortedKfs[sortedKfs.length - 1].time - layer.startTime) * PX_PER_SEC
                      : firstKfOffset;

                  return (
                    <div key={layer.id} className="flex items-center h-11">
                      {!sidebarCollapsed && (
                        <div
                          className={`sticky left-0 z-10 w-[104px] h-11 px-2 flex items-center justify-between gap-1 shrink-0 rounded-r-xl transition-colors ${
                            isSel ? 'bg-[#0e6b3a]' : 'bg-[#141724]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              const nextLayers = project.layers.map((l) =>
                                l.id === layer.id ? { ...l, visible: !l.visible } : l
                              );
                              commitProject({ ...project, layers: nextLayers });
                            }}
                            aria-label="Toggle visibility"
                            className="p-1 text-[#00f076] hover:text-white cursor-pointer"
                          >
                            {layer.visible ? (
                              <Eye className="w-4 h-4" />
                            ) : (
                              <EyeOff className="w-4 h-4 text-slate-400" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              const nextLayers = project.layers.map((l) =>
                                l.id === layer.id ? { ...l, locked: !l.locked } : l
                              );
                              commitProject({ ...project, layers: nextLayers });
                            }}
                            aria-label="Toggle lock"
                            className="p-1 text-white/70 hover:text-white cursor-pointer"
                          >
                            {layer.locked ? (
                              <Lock className="w-3.5 h-3.5 text-amber-400" />
                            ) : (
                              <Unlock className="w-3.5 h-3.5 opacity-40" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => setSelectedLayerId(layer.id)}
                            className="w-8 h-8 rounded-md overflow-hidden bg-black/50 border border-white/15 shrink-0 flex items-center justify-center text-[10px] font-bold text-white cursor-pointer"
                          >
                            {layer.src ? (
                              <img
                                src={layer.src}
                                alt=""
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            ) : isText ? (
                              <span>Tr</span>
                            ) : (
                              <span>{layer.type.slice(0, 2).toUpperCase()}</span>
                            )}
                          </button>
                        </div>
                      )}

                      <div className="relative flex-1 h-11">
                        <div
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            setSelectedLayerId(layer.id);
                            dragClipState.current = {
                              layerId: layer.id,
                              startClientX: e.clientX,
                              origStartTime: layer.startTime,
                            };
                          }}
                          onPointerMove={(e) => {
                            if (!dragClipState.current || dragClipState.current.layerId !== layer.id)
                              return;
                            const dx = e.clientX - dragClipState.current.startClientX;
                            const nextStart = Math.max(
                              0,
                              Number((dragClipState.current.origStartTime + dx / PX_PER_SEC).toFixed(2))
                            );
                            const nextLayers = project.layers.map((l) =>
                              l.id === layer.id ? { ...l, startTime: nextStart } : l
                            );
                            commitProject({ ...project, layers: nextLayers }, false);
                          }}
                          onPointerUp={() => {
                            dragClipState.current = null;
                          }}
                          style={{ left: leftPx, width: widthPx }}
                          className={`absolute top-0.5 bottom-0.5 rounded-lg overflow-hidden flex items-center px-2.5 cursor-grab active:cursor-grabbing ${
                            isText
                              ? isSel
                                ? 'border-2 border-[#00f076] bg-[#6d28d9]'
                                : 'border border-purple-400/30 bg-[#5b21b6]'
                              : isSel
                              ? 'border-2 border-[#00f076] bg-[#0f291c]'
                              : 'border border-white/15 bg-[#1b1f33]'
                          }`}
                        >
                          {layer.src && (
                            <div
                              className="absolute inset-0 opacity-35 bg-repeat-x bg-contain pointer-events-none"
                              style={{ backgroundImage: `url(${layer.src})` }}
                            />
                          )}
                          <span className="relative z-10 text-xs font-semibold text-white truncate drop-shadow">
                            {layer.name}
                          </span>

                          {/* Keyframe Connector Bar + Diamonds (Video 00:40-00:53) */}
                          {sortedKfs.length > 1 && (
                            <div
                              className="absolute top-1/2 -translate-y-1/2 h-[2px] bg-amber-300/80 pointer-events-none"
                              style={{
                                left: Math.max(6, firstKfOffset + 4),
                                width: Math.max(0, lastKfOffset - firstKfOffset),
                              }}
                            />
                          )}

                          {sortedKfs.map((kf) => (
                            <span
                              key={kf.id}
                              className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-amber-300 border border-[#0b0c12] rotate-45 pointer-events-none z-20"
                              style={{
                                left: Math.max(4, (kf.time - layer.startTime) * PX_PER_SEC),
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Contextual Bar */}
      {selectedLayer ? (
        <LayerInspector
          layer={selectedLayer}
          playheadTime={playheadTime}
          activeSection={inspectorSection}
          onChangeSection={setInspectorSection}
          onUpdateLayer={updateSelectedLayer}
          onSplitLayer={handleSplitLayer}
          onTrimStart={handleTrimStart}
          onTrimEnd={handleTrimEnd}
          onToggleKeyframe={handleToggleKeyframe}
          onToast={onToast}
        />
      ) : (
        <div className="bg-[#0d0f1a] border-t border-white/[0.08] px-3 py-3 shrink-0">
          <div className="max-w-2xl mx-auto flex items-center justify-around gap-2 overflow-x-auto">
            <button
              type="button"
              onClick={() => setAddSheetOpen(true)}
              className="flex flex-col items-center gap-1.5 min-w-[60px] cursor-pointer group"
            >
              <div className="w-12 h-11 rounded-2xl bg-[#00f076] group-hover:brightness-110 active:scale-95 text-[#051a0f] flex items-center justify-center shadow-[0_0_20px_rgba(0,240,118,0.4)] transition-all">
                <Plus className="w-6 h-6" strokeWidth={2.6} />
              </div>
              <span className="text-xs font-semibold text-[#00f076]">Add</span>
            </button>

            <button
              type="button"
              onClick={() => setAiModalOpen(true)}
              className="flex flex-col items-center gap-1.5 min-w-[60px] text-slate-300 hover:text-white cursor-pointer"
            >
              <div className="w-12 h-11 rounded-2xl flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <span className="text-xs font-medium">AI</span>
            </button>

            <button
              type="button"
              onClick={() => setLibraryModalOpen(true)}
              className="flex flex-col items-center gap-1.5 min-w-[60px] text-slate-300 hover:text-white cursor-pointer"
            >
              <div className="w-12 h-11 rounded-2xl flex items-center justify-center">
                <Bookmark className="w-6 h-6" />
              </div>
              <span className="text-xs font-medium">Library</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setUpscaled((u) => !u);
                onToast(!upscaled ? 'HD Clarity Upscale enabled' : 'Upscale disabled');
              }}
              className={`flex flex-col items-center gap-1.5 min-w-[60px] cursor-pointer ${
                upscaled ? 'text-[#00f076]' : 'text-slate-300 hover:text-white'
              }`}
            >
              <div className="w-12 h-11 rounded-2xl flex items-center justify-center">
                <span className="px-1.5 py-0.5 rounded bg-current/15 border border-current text-[11px] font-extrabold tracking-tight">
                  HD
                </span>
              </div>
              <span className="text-xs font-medium">Upscale</span>
            </button>

            <button
              type="button"
              onClick={generateAutoCaptions}
              className="flex flex-col items-center gap-1.5 min-w-[60px] text-slate-300 hover:text-white cursor-pointer"
            >
              <div className="w-12 h-11 rounded-2xl flex items-center justify-center">
                <Captions className="w-6 h-6" />
              </div>
              <span className="text-xs font-medium">Captions</span>
            </button>
          </div>
        </div>
      )}

      {/* Add Layer Bottom Sheet */}
      <AddLayerSheet
        open={addSheetOpen}
        compWidth={project.width}
        compHeight={project.height}
        playheadTime={playheadTime}
        onClose={() => setAddSheetOpen(false)}
        onAddLayer={handleAddLayer}
        onStartDrawMode={() => {
          setDrawMode(true);
          onToast('Draw directly on the canvas');
        }}
      />

      {/* AI Tools Modal */}
      <AnimatePresence>
        {aiModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget) setAiModalOpen(false);
            }}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 360 }}
              className="w-full max-w-md bg-[#141726] rounded-t-3xl sm:rounded-3xl border border-white/10 p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Wand2 className="w-4 h-4 text-[#7c4dff]" />
                  <span>AI Studio Tools</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setAiModalOpen(false)}
                  className="p-1.5 rounded-full bg-white/10 text-slate-300 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAiModalOpen(false);
                  generateAutoCaptions();
                }}
                className="w-full p-3.5 rounded-2xl bg-[#1b1f33] hover:bg-[#232842] text-left cursor-pointer"
              >
                <div className="text-sm font-bold text-white">Auto Kinetic Captions</div>
                <div className="text-xs text-slate-400 mt-0.5">
                  Generates timed animated typography layers at playhead.
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setUpscaled(true);
                  setAiModalOpen(false);
                  onToast('AI Super-Resolution & Contrast applied');
                }}
                className="w-full p-3.5 rounded-2xl bg-[#1b1f33] hover:bg-[#232842] text-left cursor-pointer"
              >
                <div className="text-sm font-bold text-white">AI HD Upscale</div>
                <div className="text-xs text-slate-400 mt-0.5">
                  Enhances edge crispness and dynamic contrast across canvas.
                </div>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* NovaVision Stock Library Modal */}
      <AnimatePresence>
        {libraryModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget) setLibraryModalOpen(false);
            }}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 360 }}
              className="w-full max-w-md bg-[#141726] rounded-t-3xl sm:rounded-3xl border border-white/10 p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white">NovaVision Library</h3>
                <button
                  type="button"
                  onClick={() => setLibraryModalOpen(false)}
                  className="p-1.5 rounded-full bg-white/10 text-slate-300 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {getSampleMediaAssets().map((asset) => (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => {
                      handleAddLayer({
                        id: `layer-${Date.now()}`,
                        name: asset.name,
                        type: 'image',
                        src: asset.src,
                        visible: true,
                        locked: false,
                        startTime: Number(playheadTime.toFixed(2)),
                        duration: 4,
                        x: 0,
                        y: 0,
                        width: Math.round(project.width * 0.85),
                        height: Math.round(project.height * 0.85),
                        scale: 1,
                        rotation: 0,
                        opacity: 100,
                        blendMode: 'normal',
                        speed: 1,
                        volume: 100,
                        effects: [],
                        keyframes: [],
                      });
                      setLibraryModalOpen(false);
                    }}
                    className="aspect-square rounded-xl overflow-hidden border border-white/10 hover:border-[#00f076] cursor-pointer"
                  >
                    <img
                      src={asset.src}
                      alt={asset.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Export Modal */}
      <AnimatePresence>
        {exportModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget && !exportingVideo) setExportModalOpen(false);
            }}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 360 }}
              className="w-full max-w-md bg-[#141726] rounded-t-3xl sm:rounded-3xl border border-white/10 p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-white">Export Composition</h3>
                <button
                  type="button"
                  disabled={exportingVideo}
                  onClick={() => setExportModalOpen(false)}
                  className="p-1.5 rounded-full bg-white/10 text-slate-300 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#0e101b] text-xs text-slate-300 font-mono-tabular space-y-1">
                <div>
                  Resolution: {project.width} × {project.height} ({project.resolution})
                </div>
                <div>Frame Rate: {project.fps} fps</div>
                <div>Layers: {project.layers.length}</div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={exportingVideo}
                  onClick={() => {
                    handleSaveFrame('png');
                    setExportModalOpen(false);
                  }}
                  className="py-3 rounded-xl bg-[#1c2033] hover:bg-[#252b44] text-white text-sm font-semibold cursor-pointer"
                >
                  Save Frame (PNG)
                </button>
                <button
                  type="button"
                  disabled={exportingVideo}
                  onClick={handleExportVideo}
                  className="py-3 rounded-xl bg-[#00f076] hover:brightness-110 text-[#051a0f] text-sm font-bold cursor-pointer"
                >
                  {exportingVideo ? 'Rendering...' : 'Export Video (WebM)'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
