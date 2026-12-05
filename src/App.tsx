import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Diamond, Sparkles, X, Check, Wand2, Captions, Zap } from 'lucide-react';
import {
  AppTab,
  Folder,
  Layer,
  PresetItem,
  Project,
  UserProfile,
} from './types/editor';
import { INITIAL_PRESETS } from './data/presets';
import { getSampleMediaAssets } from './utils/sampleMedia';
import { TopHeader } from './components/TopHeader';
import { BottomNav } from './components/BottomNav';
import { HomeView } from './components/HomeView';
import { ProjectsView } from './components/ProjectsView';
import { PresetsView } from './components/PresetsView';
import { ProfileView } from './components/ProfileView';
import { ProjectSettingsSheet } from './components/ProjectSettingsSheet';
import { EditorView } from './components/EditorView';

const STORAGE_KEYS = {
  projects: 'nova_editor_projects_v1',
  folders: 'nova_editor_folders_v1',
  profile: 'nova_editor_profile_v1',
  savedPresets: 'nova_editor_saved_presets_v1',
};

const DEFAULT_PROFILE: UserProfile = {
  username: 'luffyeditz0123',
  email: 'luffyeditz0123@gmail.com',
  plan: 'FREE',
  editingMinutes: 19,
  credits: 10,
  previewQuality: '1/2',
  showRuleOfThirds: false,
  hardwareAcceleration: true,
  autoSave: true,
  themeAccent: 'purple',
};

function createInitialProject(): Project {
  const samples = getSampleMediaAssets();
  const sampleThumb = samples[0]?.src ?? '';
  return {
    id: 'proj-initial-1',
    name: 'New project 1',
    folderId: 'all',
    aspectRatio: '9:16',
    resolution: '1080p',
    width: 1080,
    height: 1920,
    fps: 60,
    background: 'Black',
    customBgColor: '#000000',
    duration: 11,
    updatedAt: Date.now(),
    thumbnail: sampleThumb,
    layers: sampleThumb
      ? [
          {
            id: 'layer-init-1',
            name: 'Image',
            type: 'image',
            src: sampleThumb,
            visible: true,
            locked: false,
            startTime: 0,
            duration: 6,
            x: 0,
            y: 0,
            width: 920,
            height: 1640,
            scale: 1,
            rotation: 0,
            opacity: 100,
            blendMode: 'normal',
            speed: 1,
            volume: 100,
            effects: [],
            keyframes: [],
          },
        ]
      : [],
  };
}

export default function App() {
  const initialSamplesReady = useMemo(() => getSampleMediaAssets(), []);

  const [projects, setProjects] = useState<Project[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.projects);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return [createInitialProject()];
  });

  const [folders, setFolders] = useState<Folder[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.folders);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return [];
  });

  const [profile, setProfile] = useState<UserProfile>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.profile);
      if (raw) return { ...DEFAULT_PROFILE, ...JSON.parse(raw) };
    } catch {
      // ignore
    }
    return DEFAULT_PROFILE;
  });

  const [presets, setPresets] = useState<PresetItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.savedPresets);
      if (raw) {
        const savedIds: string[] = JSON.parse(raw);
        return INITIAL_PRESETS.map((p) => ({ ...p, saved: savedIds.includes(p.id) || p.saved }));
      }
    } catch {
      // ignore
    }
    return INITIAL_PRESETS;
  });

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [settingsSheet, setSettingsSheet] = useState<{
    open: boolean;
    mode: 'create' | 'edit';
    projectId?: string;
  }>({ open: false, mode: 'create' });

  const [proModalOpen, setProModalOpen] = useState(false);
  const [aiLabModalOpen, setAiLabModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Sync sample thumbnail if initial project missed it during SSR/first mount
  useEffect(() => {
    if (initialSamplesReady.length > 0) {
      setProjects((prev) =>
        prev.map((p) =>
          p.id === 'proj-initial-1' && !p.thumbnail
            ? { ...p, thumbnail: initialSamplesReady[0].src }
            : p
        )
      );
    }
  }, [initialSamplesReady]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(projects));
    } catch {
      // ignore quota errors
    }
  }, [projects]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.folders, JSON.stringify(folders));
    } catch {
      // ignore
    }
  }, [folders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
    } catch {
      // ignore
    }
  }, [profile]);

  useEffect(() => {
    try {
      const ids = presets.filter((p) => p.saved).map((p) => p.id);
      localStorage.setItem(STORAGE_KEYS.savedPresets, JSON.stringify(ids));
    } catch {
      // ignore
    }
  }, [presets]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
  };

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 2600);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const activeProject = projects.find((p) => p.id === activeProjectId) ?? null;

  const nextDefaultProjectName = `New project ${projects.length + 1}`;

  const handleOpenCreateSheet = () => {
    setSettingsSheet({ open: true, mode: 'create' });
  };

  const handleDuplicateProject = (id: string) => {
    const src = projects.find((p) => p.id === id);
    if (!src) return;
    const copy: Project = {
      ...src,
      id: `proj-${Date.now()}`,
      name: `${src.name} (copy)`,
      updatedAt: Date.now(),
    };
    setProjects((prev) => [copy, ...prev]);
    showToast('Project duplicated');
  };

  const handleDeleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    if (activeProjectId === id) setActiveProjectId(null);
    showToast('Project deleted');
  };

  const handleImportProjectFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        if (typeof reader.result !== 'string') return;
        const parsed = JSON.parse(reader.result);
        if (parsed && parsed.name && Array.isArray(parsed.layers)) {
          const imported: Project = {
            ...parsed,
            id: `proj-${Date.now()}`,
            updatedAt: Date.now(),
          };
          setProjects((prev) => [imported, ...prev]);
          showToast(`Imported "${imported.name}"`);
        } else {
          showToast('Invalid project JSON file');
        }
      } catch {
        showToast('Could not parse project file');
      }
    };
    reader.readAsText(file);
  };

  const handleApplyPresetToProject = (preset: PresetItem) => {
    let target = projects[0];
    if (!target) {
      target = createInitialProject();
      setProjects([target]);
    }
    const updatedLayers: Layer[] =
      target.layers.length > 0
        ? target.layers.map((l, idx) =>
            idx === 0
              ? {
                  ...l,
                  animationIn: preset.animationIn || l.animationIn,
                  effects: [
                    ...l.effects.filter((f) => f.name !== preset.effectName),
                    {
                      id: `fx-${Date.now()}`,
                      name: preset.effectName,
                      intensity: preset.intensity,
                      enabled: true,
                    },
                  ],
                }
              : l
          )
        : [
            {
              id: `layer-${Date.now()}`,
              name: preset.name,
              type: 'shape',
              shapeKind: 'rounded',
              color: preset.colorAccent,
              animationIn: preset.animationIn || 'pop',
              visible: true,
              locked: false,
              startTime: 0,
              duration: 5,
              x: 0,
              y: 0,
              width: 480,
              height: 480,
              scale: 1,
              rotation: 0,
              opacity: 100,
              blendMode: 'normal',
              speed: 1,
              volume: 100,
              effects: [
                {
                  id: `fx-${Date.now()}`,
                  name: preset.effectName,
                  intensity: preset.intensity,
                  enabled: true,
                },
              ],
              keyframes: [],
            },
          ];

    const updatedProj: Project = {
      ...target,
      layers: updatedLayers,
      updatedAt: Date.now(),
    };
    setProjects((prev) => prev.map((p) => (p.id === updatedProj.id ? updatedProj : p)));
    setActiveProjectId(updatedProj.id);
    showToast(`Applied "${preset.name}" to ${updatedProj.name}`);
  };

  const editingTargetProject =
    settingsSheet.mode === 'edit' && settingsSheet.projectId
      ? projects.find((p) => p.id === settingsSheet.projectId)
      : undefined;

  return (
    <div className="min-h-[100dvh] bg-[#0b0c12] text-white">
      {/* Studio Editor Mode vs Hub Tabs */}
      {activeProject ? (
        <EditorView
          project={activeProject}
          previewQuality={profile.previewQuality}
          defaultRuleOfThirds={profile.showRuleOfThirds}
          onChangePreviewQuality={(q) => setProfile((p) => ({ ...p, previewQuality: q }))}
          onUpdateProject={(updated) =>
            setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
          }
          onBackToHub={() => setActiveProjectId(null)}
          onOpenProjectSettings={() =>
            setSettingsSheet({ open: true, mode: 'edit', projectId: activeProject.id })
          }
          onOpenProModal={() => setProModalOpen(true)}
          onToast={showToast}
        />
      ) : (
        <>
          <TopHeader profile={profile} onProfileClick={() => setActiveTab('profile')} />

          <main>
            {activeTab === 'home' && (
              <HomeView
                projects={projects}
                onCreateNew={handleOpenCreateSheet}
                onOpenProject={(id) => setActiveProjectId(id)}
                onDuplicateProject={handleDuplicateProject}
                onDeleteProject={handleDeleteProject}
                onEditProjectSettings={(id) =>
                  setSettingsSheet({ open: true, mode: 'edit', projectId: id })
                }
                onSeeAllProjects={() => setActiveTab('projects')}
                onOpenAILab={() => setAiLabModalOpen(true)}
              />
            )}

            {activeTab === 'projects' && (
              <ProjectsView
                projects={projects}
                folders={folders}
                onCreateNew={handleOpenCreateSheet}
                onOpenProject={(id) => setActiveProjectId(id)}
                onDuplicateProject={handleDuplicateProject}
                onDeleteProject={handleDeleteProject}
                onEditProjectSettings={(id) =>
                  setSettingsSheet({ open: true, mode: 'edit', projectId: id })
                }
                onAddFolder={(name) => {
                  const id = `folder-${Date.now()}`;
                  setFolders((prev) => [...prev, { id, name }]);
                  showToast(`Created folder "${name}"`);
                }}
                onImportProjectFile={handleImportProjectFile}
                onOpenProModal={() => setProModalOpen(true)}
                onJoinRoomToast={(code) => showToast(`Connecting to collaboration room ${code}...`)}
              />
            )}

            {activeTab === 'presets' && (
              <PresetsView
                presets={presets}
                onToggleSavePreset={(id) =>
                  setPresets((prev) =>
                    prev.map((p) => (p.id === id ? { ...p, saved: !p.saved } : p))
                  )
                }
                onApplyPresetToProject={handleApplyPresetToProject}
                onToast={showToast}
              />
            )}

            {activeTab === 'profile' && (
              <ProfileView
                profile={profile}
                projectCount={projects.length}
                onUpdateProfile={(patch) => setProfile((p) => ({ ...p, ...patch }))}
                onClearCache={() => showToast('Render & thumbnail cache cleared')}
                onOpenProModal={() => setProModalOpen(true)}
                onToast={showToast}
              />
            )}
          </main>

          <BottomNav
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            onCreateNew={handleOpenCreateSheet}
          />
        </>
      )}

      {/* Create / Edit Project Bottom Sheet */}
      <ProjectSettingsSheet
        open={settingsSheet.open}
        mode={settingsSheet.mode}
        initialProject={editingTargetProject}
        defaultName={nextDefaultProjectName}
        onClose={() => setSettingsSheet({ open: false, mode: 'create' })}
        onOpenProModal={() => setProModalOpen(true)}
        onSubmit={(config) => {
          if (settingsSheet.mode === 'edit' && editingTargetProject) {
            setProjects((prev) =>
              prev.map((p) =>
                p.id === editingTargetProject.id
                  ? {
                      ...p,
                      ...config,
                      updatedAt: Date.now(),
                    }
                  : p
              )
            );
            setSettingsSheet({ open: false, mode: 'create' });
            showToast('Project settings updated');
          } else {
            const newProj: Project = {
              id: `proj-${Date.now()}`,
              name: config.name,
              folderId: 'all',
              aspectRatio: config.aspectRatio,
              resolution: config.resolution,
              width: config.width,
              height: config.height,
              fps: config.fps,
              background: config.background,
              customBgColor: config.customBgColor,
              duration: 10,
              updatedAt: Date.now(),
              layers: [],
            };
            setProjects((prev) => [newProj, ...prev]);
            setSettingsSheet({ open: false, mode: 'create' });
            setActiveProjectId(newProj.id);
          }
        }}
      />

      {/* AI Lab Modal (from Home AI Lab card) */}
      <AnimatePresence>
        {aiLabModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget) setAiLabModalOpen(false);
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
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#7c4dff]/20 flex items-center justify-center text-[#a78bfa]">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">AI Lab</h3>
                    <p className="text-xs text-slate-400">Advanced motion &amp; edit assistants</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAiLabModalOpen(false)}
                  className="p-2 rounded-full bg-white/10 text-slate-300 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setAiLabModalOpen(false);
                    if (projects[0]) setActiveProjectId(projects[0].id);
                    else handleOpenCreateSheet();
                    showToast('Opened Studio — tap Captions to auto-generate');
                  }}
                  className="w-full p-4 rounded-2xl bg-[#1b1f33] hover:bg-[#232842] flex items-center gap-3.5 text-left cursor-pointer"
                >
                  <Captions className="w-5 h-5 text-[#00f076] shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-white">Kinetic Auto Captions</div>
                    <div className="text-xs text-slate-400">Sync bold animated typography to your timeline</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAiLabModalOpen(false);
                    if (projects[0]) setActiveProjectId(projects[0].id);
                    else handleOpenCreateSheet();
                    showToast('Opened Studio — tap Upscale to enhance clarity');
                  }}
                  className="w-full p-4 rounded-2xl bg-[#1b1f33] hover:bg-[#232842] flex items-center gap-3.5 text-left cursor-pointer"
                >
                  <Zap className="w-5 h-5 text-[#38bdf8] shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-white">HD Super Upscale</div>
                    <div className="text-xs text-slate-400">Boost sharpness and micro-contrast in real time</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAiLabModalOpen(false);
                    setActiveTab('presets');
                  }}
                  className="w-full p-4 rounded-2xl bg-[#1b1f33] hover:bg-[#232842] flex items-center gap-3.5 text-left cursor-pointer"
                >
                  <Wand2 className="w-5 h-5 text-[#a78bfa] shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-white">Preset Motion Matcher</div>
                    <div className="text-xs text-slate-400">Browse 3,531 shakes, transitions, and CCs</div>
                  </div>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Nova PRO Modal */}
      <AnimatePresence>
        {proModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget) setProModalOpen(false);
            }}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 360 }}
              className="w-full max-w-md bg-[#141726] rounded-t-3xl sm:rounded-3xl border border-[#7c4dff]/40 p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Diamond className="w-6 h-6 text-[#7c4dff]" fill="currentColor" />
                  <h3 className="text-xl font-extrabold text-white">Nova Editor PRO</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setProModalOpen(false)}
                  className="p-2 rounded-full bg-white/10 text-slate-300 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-sm text-slate-300">
                Unlock Live Collaboration Rooms, 4K 120fps exports, unlimited cloud preset packs, and priority AI Lab credits.
              </p>

              <ul className="space-y-2 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#00f076]" />
                  <span>Create Live Collaboration Rooms (guests join free)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#00f076]" />
                  <span>2160p (4K) &amp; 120fps hardware-accelerated export</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#00f076]" />
                  <span>All 3,531 community shakes, CCs &amp; 3D rigs</span>
                </li>
              </ul>

              <button
                type="button"
                onClick={() => {
                  setProfile((p) => ({ ...p, plan: 'PRO', credits: p.credits + 100 }));
                  setProModalOpen(false);
                  showToast('Activated Nova PRO preview mode (+100 Credits)');
                }}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#7c4dff] to-[#a855f7] hover:brightness-110 text-white font-bold text-sm cursor-pointer shadow-lg"
              >
                {profile.plan === 'PRO' ? 'PRO Active' : 'Unlock PRO Preview'}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle Floating Toast */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.94 }}
            transition={{ duration: 0.16 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-[#191b24]/95 border border-white/15 text-xs font-medium text-white shadow-2xl whitespace-nowrap pointer-events-none"
          >
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
