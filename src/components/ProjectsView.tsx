import React, { useState, useRef } from 'react';
import {
  FileUp,
  Plus,
  ChevronDown,
  LayoutGrid,
  List,
  MoreVertical,
  Copy,
  Trash2,
  Settings,
  Users,
  Lock,
  Check,
  Edit3,
} from 'lucide-react';
import { Folder, Project } from '../types/editor';
import { formatTimecode } from '../utils/sampleMedia';

interface ProjectsViewProps {
  projects: Project[];
  folders: Folder[];
  onCreateNew: () => void;
  onOpenProject: (projectId: string) => void;
  onDuplicateProject: (projectId: string) => void;
  onDeleteProject: (projectId: string) => void;
  onEditProjectSettings: (projectId: string) => void;
  onAddFolder: (name: string) => void;
  onImportProjectFile: (file: File) => void;
  onOpenProModal: () => void;
  onJoinRoomToast: (code: string) => void;
}

export function ProjectsView({
  projects,
  folders,
  onCreateNew,
  onOpenProject,
  onDuplicateProject,
  onDeleteProject,
  onEditProjectSettings,
  onAddFolder,
  onImportProjectFile,
  onOpenProModal,
  onJoinRoomToast,
}: ProjectsViewProps) {
  const [segment, setSegment] = useState<'projects' | 'rooms'>('projects');
  const [activeFolderId, setActiveFolderId] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date' | 'name' | 'duration'>('date');
  const [sortOpen, setSortOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [addingFolder, setAddingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const importRef = useRef<HTMLInputElement>(null);

  const filtered = projects
    .filter((p) => (activeFolderId === 'all' ? true : p.folderId === activeFolderId))
    .sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'duration') return b.duration - a.duration;
      return b.updatedAt - a.updatedAt;
    });

  const sortLabel =
    sortBy === 'date' ? 'Date modified' : sortBy === 'name' ? 'Name (A–Z)' : 'Duration';

  return (
    <div className="max-w-5xl mx-auto px-4 pt-2 pb-28 space-y-5">
      {/* Header Row */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-extrabold text-white tracking-tight leading-tight">
            Your projects
          </h1>
          <p className="text-sm text-slate-400 mt-1">Organize, edit and keep creating.</p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 pt-1">
          <input
            ref={importRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onImportProjectFile(file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => importRef.current?.click()}
            title="Import project JSON"
            aria-label="Import project"
            className="w-10 h-10 rounded-xl bg-[#161927] hover:bg-[#1e2235] border border-white/[0.06] flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <FileUp className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#7c4dff] hover:bg-[#8b5cf6] active:scale-[0.98] text-white text-sm font-semibold shadow-[0_6px_20px_rgba(124,77,255,0.4)] transition-all cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} />
            <span>New project</span>
          </button>
        </div>
      </div>

      {/* Projects / Rooms Segmented Toggle */}
      <div className="inline-grid grid-cols-2 p-1 rounded-full bg-[#141724] border border-white/[0.05]">
        <button
          type="button"
          onClick={() => setSegment('projects')}
          className={`px-6 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer ${
            segment === 'projects'
              ? 'bg-[#7c4dff] text-white shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Projects
        </button>
        <button
          type="button"
          onClick={() => setSegment('rooms')}
          className={`px-6 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer ${
            segment === 'rooms'
              ? 'bg-[#7c4dff] text-white shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Rooms
        </button>
      </div>

      {segment === 'rooms' ? (
        <div className="space-y-4">
          <div className="p-5 rounded-3xl bg-[#141724] border border-white/[0.06] space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#a855f7] via-[#ec4899] to-[#f59e0b] flex items-center justify-center shrink-0">
                <Users className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">Live Collaboration Rooms</h2>
                <p className="text-xs text-slate-400">
                  Edit timelines together in real time. Guests join free via room code.
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                placeholder="Enter invite code (e.g. NOVA-842)"
                className="flex-1 px-4 py-2.5 rounded-xl bg-[#0e101a] border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#7c4dff]"
              />
              <button
                type="button"
                onClick={() => {
                  if (roomCode.trim()) onJoinRoomToast(roomCode.trim());
                }}
                className="px-4 py-2.5 rounded-xl bg-[#00f076] text-[#051a0f] text-sm font-bold cursor-pointer whitespace-nowrap"
              >
                Join Room
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenProModal}
              className="w-full py-3 rounded-xl bg-[#1c2033] hover:bg-[#232840] border border-amber-500/30 text-sm font-semibold text-white flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock className="w-4 h-4 text-amber-400" />
              <span>Create Live Room (PRO)</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Folder Chips Row */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setActiveFolderId('all')}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                activeFolderId === 'all'
                  ? 'bg-[#7c4dff] text-white'
                  : 'bg-[#171a29] text-slate-300 hover:text-white'
              }`}
            >
              All
            </button>
            {folders.map((folder) => (
              <button
                key={folder.id}
                type="button"
                onClick={() => setActiveFolderId(folder.id)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                  activeFolderId === folder.id
                    ? 'bg-[#7c4dff] text-white'
                    : 'bg-[#171a29] text-slate-300 hover:text-white'
                }`}
              >
                {folder.name}
              </button>
            ))}

            {addingFolder ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (newFolderName.trim()) {
                    onAddFolder(newFolderName.trim());
                    setNewFolderName('');
                  }
                  setAddingFolder(false);
                }}
                className="flex items-center gap-1.5"
              >
                <input
                  type="text"
                  autoFocus
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="Folder name"
                  className="px-3 py-1.5 rounded-full bg-[#171a29] border border-[#7c4dff] text-xs text-white focus:outline-none w-32"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-full bg-[#00f076] text-[#051a0f] text-xs font-bold cursor-pointer"
                >
                  Add
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setAddingFolder(true)}
                aria-label="Create folder"
                className="w-9 h-9 rounded-full bg-[#171a29] hover:bg-[#22263b] text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Sort & View Toggle Bar */}
          <div className="flex items-center justify-between gap-3">
            <div className="relative">
              <button
                type="button"
                onClick={() => setSortOpen((prev) => !prev)}
                className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-[#161927] hover:bg-[#1e2235] border border-white/[0.06] text-sm font-medium text-white transition-colors cursor-pointer"
              >
                <span>{sortLabel}</span>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>

              {sortOpen && (
                <div className="absolute left-0 top-12 z-20 w-44 py-1.5 rounded-xl bg-[#1f2233] border border-white/10 shadow-2xl">
                  {(
                    [
                      { id: 'date', label: 'Date modified' },
                      { id: 'name', label: 'Name (A–Z)' },
                      { id: 'duration', label: 'Duration' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setSortBy(opt.id);
                        setSortOpen(false);
                      }}
                      className="w-full px-3.5 py-2 text-left text-sm text-white hover:bg-white/10 flex items-center justify-between cursor-pointer"
                    >
                      <span>{opt.label}</span>
                      {sortBy === opt.id && <Check className="w-4 h-4 text-[#00f076]" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="inline-flex items-center p-1 rounded-2xl bg-[#161927] border border-white/[0.06]">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                className={`w-10 h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-[#312869] text-[#a78bfa]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List view"
                className={`w-10 h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-[#312869] text-[#a78bfa]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Projects Grid or List */}
          {filtered.length === 0 ? (
            <div className="rounded-3xl p-10 bg-[#141724] border border-white/[0.06] text-center">
              <p className="text-sm text-slate-400 mb-4">No projects in this folder yet.</p>
              <button
                type="button"
                onClick={onCreateNew}
                className="px-5 py-2.5 rounded-full bg-[#7c4dff] text-white text-sm font-semibold cursor-pointer"
              >
                + New project
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
              {filtered.map((project) => (
                <div
                  key={project.id}
                  className="relative rounded-2xl bg-[#141724] border border-white/[0.06] hover:border-white/15 overflow-hidden transition-all group"
                >
                  <button
                    type="button"
                    onClick={() => onOpenProject(project.id)}
                    className="w-full text-left block cursor-pointer"
                  >
                    <div className="relative aspect-[16/13] bg-[#0b0d14] overflow-hidden">
                      {project.thumbnail ? (
                        <img
                          src={project.thumbnail}
                          alt={project.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1b1e2e] to-[#0d0f18] text-slate-500 text-xs">
                          {project.aspectRatio}
                        </div>
                      )}
                      <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-black/80 text-white text-xs font-semibold font-mono-tabular">
                        {formatTimecode(project.duration, project.fps)}
                      </div>
                    </div>
                  </button>

                  <div className="p-3 flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenProject(project.id)}
                      className="text-left min-w-0 flex-1 cursor-pointer"
                    >
                      <h3 className="text-sm font-semibold text-white truncate">{project.name}</h3>
                      <p className="text-xs text-slate-400 truncate mt-0.5 font-mono-tabular">
                        {project.aspectRatio} · {project.resolution} · {project.fps}fps
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setMenuOpenId(menuOpenId === project.id ? null : project.id)}
                      aria-label="Project options"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>

                  {menuOpenId === project.id && (
                    <div className="absolute right-2 bottom-12 z-20 w-44 py-1.5 rounded-xl bg-[#1f2233] border border-white/10 shadow-2xl">
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpenId(null);
                          onOpenProject(project.id);
                        }}
                        className="w-full px-3.5 py-2 text-left text-xs font-medium text-white hover:bg-white/10 flex items-center gap-2 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Open in Studio</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpenId(null);
                          onEditProjectSettings(project.id);
                        }}
                        className="w-full px-3.5 py-2 text-left text-xs font-medium text-white hover:bg-white/10 flex items-center gap-2 cursor-pointer"
                      >
                        <Settings className="w-3.5 h-3.5" />
                        <span>Project settings</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpenId(null);
                          onDuplicateProject(project.id);
                        }}
                        className="w-full px-3.5 py-2 text-left text-xs font-medium text-white hover:bg-white/10 flex items-center gap-2 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>Duplicate</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpenId(null);
                          onDeleteProject(project.id);
                        }}
                        className="w-full px-3.5 py-2 text-left text-xs font-medium text-rose-400 hover:bg-rose-500/10 flex items-center gap-2 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2.5">
              {filtered.map((project) => (
                <div
                  key={project.id}
                  className="relative flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#141724] border border-white/[0.06] hover:border-white/15"
                >
                  <button
                    type="button"
                    onClick={() => onOpenProject(project.id)}
                    className="flex items-center gap-3.5 min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <div className="w-20 h-14 rounded-xl overflow-hidden bg-[#0b0d14] shrink-0 relative">
                      {project.thumbnail && (
                        <img
                          src={project.thumbnail}
                          alt={project.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-white truncate">{project.name}</h3>
                      <p className="text-xs text-slate-400 font-mono-tabular mt-0.5">
                        {project.aspectRatio} · {project.resolution} · {project.fps}fps ·{' '}
                        {formatTimecode(project.duration, project.fps)}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMenuOpenId(menuOpenId === project.id ? null : project.id)}
                    aria-label="Project options"
                    className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                  {menuOpenId === project.id && (
                    <div className="absolute right-3 top-14 z-20 w-44 py-1.5 rounded-xl bg-[#1f2233] border border-white/10 shadow-2xl">
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpenId(null);
                          onEditProjectSettings(project.id);
                        }}
                        className="w-full px-3.5 py-2 text-left text-xs font-medium text-white hover:bg-white/10 flex items-center gap-2 cursor-pointer"
                      >
                        <Settings className="w-3.5 h-3.5" />
                        <span>Project settings</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpenId(null);
                          onDuplicateProject(project.id);
                        }}
                        className="w-full px-3.5 py-2 text-left text-xs font-medium text-white hover:bg-white/10 flex items-center gap-2 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>Duplicate</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpenId(null);
                          onDeleteProject(project.id);
                        }}
                        className="w-full px-3.5 py-2 text-left text-xs font-medium text-rose-400 hover:bg-rose-500/10 flex items-center gap-2 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
