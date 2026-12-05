import React, { useState } from 'react';
import { Plus, FlaskConical, Folder, ChevronRight, MoreVertical, Copy, Trash2, Edit3, Settings } from 'lucide-react';
import { Project } from '../types/editor';
import { HeroArtworkBackdrop } from './NovaLogo';
import { formatTimecode } from '../utils/sampleMedia';

interface HomeViewProps {
  projects: Project[];
  onCreateNew: () => void;
  onOpenProject: (projectId: string) => void;
  onDuplicateProject: (projectId: string) => void;
  onDeleteProject: (projectId: string) => void;
  onEditProjectSettings: (projectId: string) => void;
  onSeeAllProjects: () => void;
  onOpenAILab: () => void;
}

export function HomeView({
  projects,
  onCreateNew,
  onOpenProject,
  onDuplicateProject,
  onDeleteProject,
  onEditProjectSettings,
  onSeeAllProjects,
  onOpenAILab,
}: HomeViewProps) {
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);

  return (
    <div className="max-w-5xl mx-auto px-4 pt-2 pb-28 space-y-6">
      {/* Hero Banner Card */}
      <section className="relative rounded-3xl overflow-hidden border border-white/[0.08] min-h-[220px] sm:min-h-[250px] flex flex-col justify-between p-5 sm:p-7">
        <HeroArtworkBackdrop />

        <div className="relative z-10 max-w-xl">
          <div className="text-[11px] font-bold tracking-[0.14em] text-slate-300 mb-1.5">
            WELCOME
          </div>
          <h1 className="text-[26px] sm:text-4xl font-extrabold text-white leading-[1.15] tracking-tight text-balance">
            Turn your ideas into reality.
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-2">
            Pro editing in your pocket.
          </p>
        </div>

        <div className="relative z-10 pt-5">
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-2.5 px-5 py-3 rounded-full bg-[#7c4dff] hover:bg-[#8b5cf6] active:scale-[0.98] text-white font-semibold text-sm shadow-[0_8px_24px_rgba(124,77,255,0.45)] transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={2.6} />
            <span>New composition</span>
          </button>
        </div>
      </section>

      {/* 2-Column Quick Feature Cards */}
      <section className="grid grid-cols-2 gap-3.5">
        <button
          type="button"
          onClick={onOpenAILab}
          className="group text-left rounded-3xl p-4 sm:p-5 bg-gradient-to-br from-[#23194d] via-[#181736] to-[#131522] border border-white/[0.06] hover:border-[#7c4dff]/40 transition-all cursor-pointer flex flex-col justify-between min-h-[156px]"
        >
          <div className="w-9 h-9 rounded-xl bg-[#7c4dff]/20 flex items-center justify-center text-[#9d7cff]">
            <FlaskConical className="w-5 h-5" />
          </div>
          <div className="flex items-end justify-between gap-2 mt-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white">AI Lab</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 leading-snug">
                Advanced tools to take your edits further.
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-white shrink-0 mb-1" />
          </div>
        </button>

        <button
          type="button"
          onClick={onSeeAllProjects}
          className="group text-left rounded-3xl p-4 sm:p-5 bg-[#141724] border border-white/[0.06] hover:border-white/15 transition-all cursor-pointer flex flex-col justify-between min-h-[156px]"
        >
          <div className="w-9 h-9 rounded-xl bg-white/[0.06] flex items-center justify-center text-white">
            <Folder className="w-5 h-5" />
          </div>
          <div className="flex items-end justify-between gap-2 mt-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white">Projects</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 leading-snug">
                Open, organize and keep editing.
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-white shrink-0 mb-1" />
          </div>
        </button>
      </section>

      {/* Your Projects Strip */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white tracking-tight">Your projects</h2>
          <button
            type="button"
            onClick={onSeeAllProjects}
            className="inline-flex items-center gap-1 text-sm font-medium text-slate-400 hover:text-white transition-colors cursor-pointer py-1"
          >
            <span>See all</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {projects.length === 0 ? (
          <div className="rounded-3xl p-8 bg-[#141724] border border-white/[0.06] text-center">
            <p className="text-sm text-slate-400 mb-4">No projects yet. Start your first composition.</p>
            <button
              type="button"
              onClick={onCreateNew}
              className="px-5 py-2.5 rounded-full bg-[#7c4dff] text-white text-sm font-semibold cursor-pointer"
            >
              Create project
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {projects.slice(0, 4).map((project) => (
              <div
                key={project.id}
                className="relative rounded-2xl bg-[#141724] border border-white/[0.06] hover:border-white/15 overflow-hidden transition-all group"
              >
                <button
                  type="button"
                  onClick={() => onOpenProject(project.id)}
                  className="w-full text-left cursor-pointer block"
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
        )}
      </section>
    </div>
  );
}
