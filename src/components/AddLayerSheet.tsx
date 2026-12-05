import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Image as ImageIcon,
  Music,
  Shapes,
  Flower2,
  Type,
  PenTool,
  Move,
  X,
  Layers,
  LayoutGrid,
  Box,
  Sun,
  Video,
  Upload,
  Search,
  Mic,
} from 'lucide-react';
import { Layer, ShapeKind } from '../types/editor';
import { getSampleMediaAssets } from '../utils/sampleMedia';

interface AddLayerSheetProps {
  open: boolean;
  compWidth: number;
  compHeight: number;
  playheadTime: number;
  onClose: () => void;
  onAddLayer: (layer: Layer, startTextEdit?: boolean) => void;
  onStartDrawMode: () => void;
}

type AddTab = 'media' | 'audio' | 'shape' | 'element';

const AUDIO_TRACKS = [
  { id: 'a-1', name: 'LEGACY', artist: 'Nova Beats', dur: 6, bars: [45, 80, 55, 95, 70, 88, 40, 92, 65, 78] },
  { id: 'a-2', name: 'Straight Up', artist: 'Phonk Lab', dur: 5, bars: [60, 90, 40, 85, 95, 50, 75, 88, 42, 70] },
  { id: 'a-3', name: 'XYZ', artist: 'Synthwave', dur: 7, bars: [35, 70, 90, 65, 80, 95, 55, 60, 85, 50] },
  { id: 'a-4', name: 'Safar ...ed (:', artist: 'Ambient', dur: 8, bars: [50, 62, 74, 88, 66, 52, 78, 92, 60, 48] },
  { id: 'a-5', name: '2026 ...رسى', artist: '808 Bass', dur: 6, bars: [85, 95, 70, 60, 90, 85, 50, 75, 88, 65] },
  { id: 'a-6', name: 'The Au...Slowed', artist: 'VFX SFX', dur: 4, bars: [40, 55, 80, 95, 72, 68, 84, 58, 45, 70] },
];

export function AddLayerSheet({
  open,
  compWidth,
  compHeight,
  playheadTime,
  onClose,
  onAddLayer,
  onStartDrawMode,
}: AddLayerSheetProps) {
  const [tab, setTab] = useState<AddTab>('media');
  const [mediaFilter, setMediaFilter] = useState<'Tudo' | 'PSD'>('Tudo');
  const [audioSearch, setAudioSearch] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);

  const samples = getSampleMediaAssets();
  const visibleSamples =
    mediaFilter === 'PSD' ? samples.filter((s) => s.tag === 'PSD' || s.tag === 'Frames') : samples;

  const filteredAudio = AUDIO_TRACKS.filter(
    (t) =>
      !audioSearch.trim() ||
      t.name.toLowerCase().includes(audioSearch.toLowerCase()) ||
      t.artist.toLowerCase().includes(audioSearch.toLowerCase())
  );

  const makeBaseLayer = (partial: Partial<Layer> & { name: string; type: Layer['type'] }): Layer => ({
    id: `layer-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    visible: true,
    locked: false,
    startTime: Number(playheadTime.toFixed(2)),
    duration: 4,
    x: 0,
    y: 0,
    width: Math.round(compWidth * 0.72),
    height: Math.round(compHeight * 0.72),
    scale: 1,
    rotation: 0,
    opacity: 100,
    blendMode: 'normal',
    speed: 1,
    volume: 100,
    effects: [],
    keyframes: [],
    ...partial,
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onAddLayer(
          makeBaseLayer({
            name: file.name.replace(/\.[^.]+$/, '') || 'Image',
            type: 'image',
            src: reader.result,
            width: Math.round(compWidth * 0.85),
            height: Math.round(compHeight * 0.85),
          })
        );
        onClose();
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onAddLayer(
      makeBaseLayer({
        name: file.name.replace(/\.[^.]+$/, '') || 'Audio Track',
        type: 'audio',
        width: 100,
        height: 100,
        duration: 6,
      })
    );
    onClose();
    e.target.value = '';
  };

  const addShape = (shapeKind: ShapeKind, label: string) => {
    onAddLayer(
      makeBaseLayer({
        name: label,
        type: 'shape',
        shapeKind,
        color: '#cbd5e1',
        width: Math.round(Math.min(compWidth, compHeight) * 0.42),
        height: Math.round(Math.min(compWidth, compHeight) * 0.42),
      })
    );
    onClose();
  };

  const tabClass = (active: boolean) =>
    `flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 transition-colors cursor-pointer ${
      active ? 'text-[#00f076]' : 'text-slate-400 hover:text-white'
    }`;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 360 }}
            className="w-full max-w-2xl bg-[#101820] rounded-t-3xl border-t border-white/10 shadow-2xl overflow-hidden flex h-[345px]"
          >
        {/* Left Main Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Tabs */}
          <div className="grid grid-cols-4 border-b border-white/[0.08] bg-[#0e2022]/60 shrink-0">
            <button type="button" onClick={() => setTab('media')} className={tabClass(tab === 'media')}>
              <ImageIcon className="w-5 h-5" />
              <span className="text-xs font-semibold">Media</span>
            </button>
            <button type="button" onClick={() => setTab('audio')} className={tabClass(tab === 'audio')}>
              <Music className="w-5 h-5" />
              <span className="text-xs font-semibold">Audio</span>
            </button>
            <button type="button" onClick={() => setTab('shape')} className={tabClass(tab === 'shape')}>
              <Shapes className="w-5 h-5" />
              <span className="text-xs font-semibold">Shape</span>
            </button>
            <button type="button" onClick={() => setTab('element')} className={tabClass(tab === 'element')}>
              <Flower2 className="w-5 h-5" />
              <span className="text-xs font-semibold">Element</span>
            </button>
          </div>

          {/* Tab Body */}
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
            className="flex-1 overflow-y-auto p-3"
          >
            {tab === 'media' && (
              <div className="flex gap-3 h-full">
                <div className="w-16 shrink-0 flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={() => setMediaFilter('PSD')}
                    className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-colors cursor-pointer ${
                      mediaFilter === 'PSD' ? 'bg-white/10 text-[#00f076]' : 'text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#1a2030] flex items-center justify-center">
                      <Layers className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold">PSD</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMediaFilter('Tudo')}
                    className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-colors cursor-pointer ${
                      mediaFilter === 'Tudo' ? 'bg-white/10 text-[#00f076]' : 'text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#1a2030] flex items-center justify-center">
                      <LayoutGrid className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold">Tudo ▾</span>
                  </button>
                </div>

                <div className="flex-1 grid grid-cols-3 gap-2 auto-rows-max">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="aspect-square rounded-xl bg-[#161c2c] border border-dashed border-[#00f076]/50 hover:bg-[#1c2438] flex flex-col items-center justify-center gap-1 text-[#00f076] cursor-pointer"
                  >
                    <Upload className="w-5 h-5" />
                    <span className="text-[10px] font-bold">Upload</span>
                  </button>

                  {visibleSamples.map((asset) => (
                    <button
                      key={asset.id}
                      type="button"
                      onClick={() => {
                        onAddLayer(
                          makeBaseLayer({
                            name: asset.name,
                            type: 'image',
                            src: asset.src,
                            width: Math.round(compWidth * 0.85),
                            height: Math.round(compHeight * 0.85),
                          })
                        );
                        onClose();
                      }}
                      className="relative aspect-square rounded-xl overflow-hidden bg-[#161c2c] border border-white/10 hover:border-[#00f076] transition-all cursor-pointer group"
                    >
                      <img
                        src={asset.src}
                        alt={asset.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <span className="absolute bottom-1 left-1 right-1 px-1 py-0.5 rounded bg-black/70 text-[9px] text-white truncate text-center">
                        {asset.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {tab === 'audio' && (
              <div className="space-y-3">
                <input
                  ref={audioInputRef}
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={handleAudioUpload}
                />

                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={audioSearch}
                    onChange={(e) => setAudioSearch(e.target.value)}
                    placeholder="Search song or artist"
                    className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#151b2b] border border-white/[0.06] text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#00f076]"
                  />
                </div>

                <div className="flex gap-3">
                  <div className="w-16 shrink-0 flex flex-col items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        if (isRecording) {
                          setIsRecording(false);
                          onAddLayer(
                            makeBaseLayer({
                              name: 'Voiceover Mic',
                              type: 'audio',
                              duration: 5,
                            })
                          );
                          onClose();
                        } else {
                          setIsRecording(true);
                        }
                      }}
                      className="flex flex-col items-center gap-1 cursor-pointer"
                    >
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                          isRecording
                            ? 'bg-rose-500 animate-pulse shadow-[0_0_16px_rgba(244,63,94,0.8)]'
                            : 'bg-[#dc2626] hover:bg-[#ef4444]'
                        } text-white`}
                      >
                        <Mic className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-semibold text-white">
                        {isRecording ? 'Stop' : 'Record'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => audioInputRef.current?.click()}
                      className="flex flex-col items-center gap-1 text-slate-300 hover:text-white cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#182032] flex items-center justify-center">
                        <LayoutGrid className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-semibold">All</span>
                    </button>
                  </div>

                  {/* Horizontal 2-Row Scrollable Audio Cards (Video 00:02-00:03) */}
                  <div className="flex-1 overflow-x-auto pb-1">
                    <div className="grid grid-rows-2 grid-flow-col auto-cols-[120px] gap-2">
                      {filteredAudio.map((track) => (
                        <button
                          key={track.id}
                          type="button"
                          onClick={() => {
                            onAddLayer(
                              makeBaseLayer({
                                name: track.name,
                                type: 'audio',
                                duration: track.dur,
                              })
                            );
                            onClose();
                          }}
                          className="rounded-xl bg-[#151b2b] hover:bg-[#1b2338] border border-white/[0.06] overflow-hidden text-left cursor-pointer group"
                        >
                          <div className="h-11 bg-[#0a291b] px-2 flex items-center justify-between gap-0.5">
                            {track.bars.map((h, i) => (
                              <span
                                key={i}
                                className="w-1 rounded-full bg-[#00f076] group-hover:bg-[#4ade80] transition-all"
                                style={{ height: `${h}%` }}
                              />
                            ))}
                          </div>
                          <div className="px-2 py-1.5">
                            <div className="text-[11px] font-bold text-white truncate">{track.name}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'shape' && (
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { kind: 'circle' as const, label: 'Circle' },
                  { kind: 'rect' as const, label: 'Square' },
                  { kind: 'rounded' as const, label: 'Rounded' },
                  { kind: 'line' as const, label: 'Line' },
                  { kind: 'wide-line' as const, label: 'Wide Line' },
                  { kind: 'arrow' as const, label: 'Arrow' },
                  { kind: 'polygon' as const, label: 'Polygon' },
                  { kind: 'triangle' as const, label: 'Triangle' },
                  { kind: 'diamond' as const, label: 'Diamond' },
                  { kind: 'star' as const, label: 'Star' },
                  { kind: 'ring' as const, label: 'Ring' },
                ].map((item) => (
                  <button
                    key={item.kind}
                    type="button"
                    onClick={() => addShape(item.kind, item.label)}
                    className="p-3.5 rounded-2xl bg-[#151b2b] hover:bg-[#1c2438] border border-white/[0.06] flex flex-col items-center justify-center gap-2.5 cursor-pointer"
                  >
                    <svg viewBox="0 0 40 40" className="w-8 h-8 text-slate-300" fill="currentColor">
                      {item.kind === 'circle' && <circle cx="20" cy="20" r="14" />}
                      {item.kind === 'rect' && <rect x="6" y="6" width="28" height="28" />}
                      {item.kind === 'rounded' && <rect x="6" y="6" width="28" height="28" rx="7" />}
                      {item.kind === 'line' && (
                        <line x1="6" y1="34" x2="34" y2="6" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                      )}
                      {item.kind === 'wide-line' && (
                        <line x1="6" y1="34" x2="34" y2="6" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
                      )}
                      {item.kind === 'arrow' && (
                        <path d="M8 28 L24 12 L16 12 L16 8 L32 8 L32 24 L28 24 L28 16 L12 32 Z" />
                      )}
                      {item.kind === 'polygon' && <polygon points="20,4 34,12 34,28 20,36 6,28 6,12" />}
                      {item.kind === 'triangle' && <polygon points="20,6 35,34 5,34" />}
                      {item.kind === 'diamond' && <polygon points="20,4 36,20 20,36 4,20" />}
                      {item.kind === 'star' && (
                        <polygon points="20,4 24,14 35,14 26,21 30,32 20,25 10,32 14,21 5,14 16,14" />
                      )}
                      {item.kind === 'ring' && (
                        <circle cx="20" cy="20" r="12" fill="none" stroke="currentColor" strokeWidth="5" />
                      )}
                    </svg>
                    <span className="text-xs font-semibold text-white">{item.label}</span>
                  </button>
                ))}
              </div>
            )}

            {tab === 'element' && (
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onAddLayer(
                      makeBaseLayer({
                        name: 'Solid',
                        type: 'solid',
                        color: '#7c4dff',
                        width: compWidth,
                        height: compHeight,
                      })
                    );
                    onClose();
                  }}
                  className="p-4 rounded-2xl bg-[#151b2b] hover:bg-[#1c2438] border border-white/[0.06] flex flex-col items-center justify-center gap-2.5 cursor-pointer"
                >
                  <div className="w-8 h-6 rounded border-2 border-white" />
                  <span className="text-xs font-semibold text-white">Solid</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onAddLayer(
                      makeBaseLayer({
                        name: '3D model',
                        type: '3d',
                        color: '#38bdf8',
                        width: Math.round(compWidth * 0.55),
                        height: Math.round(compWidth * 0.55),
                      })
                    );
                    onClose();
                  }}
                  className="p-4 rounded-2xl bg-[#151b2b] hover:bg-[#1c2438] border border-white/[0.06] flex flex-col items-center justify-center gap-2.5 cursor-pointer"
                >
                  <Box className="w-7 h-7 text-white" />
                  <span className="text-xs font-semibold text-white">3D model</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onAddLayer(
                      makeBaseLayer({
                        name: 'Light',
                        type: 'light',
                        color: 'rgba(255, 240, 180, 0.9)',
                        blendMode: 'screen',
                        width: Math.round(compWidth * 0.7),
                        height: Math.round(compWidth * 0.7),
                      })
                    );
                    onClose();
                  }}
                  className="p-4 rounded-2xl bg-[#151b2b] hover:bg-[#1c2438] border border-white/[0.06] flex flex-col items-center justify-center gap-2.5 cursor-pointer"
                >
                  <Sun className="w-7 h-7 text-white" />
                  <span className="text-xs font-semibold text-white">Light</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onAddLayer(
                      makeBaseLayer({
                        name: 'Camera',
                        type: 'camera',
                        width: compWidth,
                        height: compHeight,
                      })
                    );
                    onClose();
                  }}
                  className="p-4 rounded-2xl bg-[#151b2b] hover:bg-[#1c2438] border border-white/[0.06] flex flex-col items-center justify-center gap-2.5 cursor-pointer"
                >
                  <Video className="w-7 h-7 text-white" />
                  <span className="text-xs font-semibold text-white">Camera</span>
                </button>
              </div>
            )}
          </motion.div>
        </div>

        {/* Right Vertical Rail */}
        <div className="w-[88px] shrink-0 bg-[#0d191e] border-l border-white/[0.08] flex flex-col items-center justify-between py-2">
          <button
            type="button"
            onClick={() => {
              onAddLayer(
                makeBaseLayer({
                  name: 'Text',
                  type: 'text',
                  text: 'Text',
                  fontFamily: 'Montserrat',
                  color: '#ffffff',
                  fontSize: 96,
                  fontWeight: 700,
                  letterSpacing: 0,
                  lineSpacing: 1.15,
                  textAlign: 'center',
                  width: Math.round(compWidth * 0.75),
                  height: 180,
                }),
                true
              );
              onClose();
            }}
            className="flex flex-col items-center gap-1 py-1.5 px-2 text-slate-200 hover:text-[#00f076] cursor-pointer"
          >
            <Type className="w-5 h-5" />
            <span className="text-[11px] font-semibold">Text</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onStartDrawMode();
            }}
            className="flex flex-col items-center gap-1 py-1.5 px-2 text-slate-200 hover:text-[#00f076] cursor-pointer"
          >
            <PenTool className="w-5 h-5" />
            <span className="text-[11px] font-semibold">Draw</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onAddLayer(
                makeBaseLayer({
                  name: 'Adjustment',
                  type: 'adjustment',
                  width: compWidth,
                  height: compHeight,
                })
              );
              onClose();
            }}
            className="flex flex-col items-center gap-1 py-1.5 px-2 text-slate-200 hover:text-[#00f076] cursor-pointer"
          >
            <Flower2 className="w-5 h-5" />
            <span className="text-[11px] font-semibold">Adjustment</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onAddLayer(
                makeBaseLayer({
                  name: 'Null',
                  type: 'null',
                  width: 120,
                  height: 120,
                })
              );
              onClose();
            }}
            className="flex flex-col items-center gap-1 py-1.5 px-2 text-slate-200 hover:text-[#00f076] cursor-pointer"
          >
            <Move className="w-5 h-5" />
            <span className="text-[11px] font-semibold">Null</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close add menu"
            className="p-2 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
