import { Activity } from 'lucide-react';
import { NAV_SECTIONS } from '../../config/navigation';
import type { SectionId } from '../../types/navigation';
import { StatusBadge } from './StatusBadge';

interface DesktopSidebarProps {
  activeSection: SectionId;
  onSelectSection: (section: SectionId) => void;
}

export function DesktopSidebar({ activeSection, onSelectSection }: DesktopSidebarProps) {
  return (
    <aside className="hidden md:flex md:w-64 md:shrink-0 md:flex-col md:border-r md:border-slate-800 md:bg-slate-900/70">
      <div className="flex h-16 items-center gap-3 border-b border-slate-800/80 px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-800 text-sky-400 shadow-xs">
          <Activity className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold tracking-tight text-slate-100">
            LifeTrack
          </p>
          <p className="truncate text-xs text-slate-400">Personal Dashboard</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-3" aria-label="Primary navigation">
        {NAV_SECTIONS.map((section) => {
          const Icon = section.icon;
          const isActive = section.id === activeSection;

          return (
            <button
              key={section.id}
              type="button"
              onClick={() => onSelectSection(section.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-sky-500/15 text-sky-300 ring-1 ring-sky-500/30'
                  : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
              }`}
            >
              <Icon
                className={`h-4.5 w-4.5 shrink-0 transition-colors ${
                  isActive ? 'text-sky-400' : 'text-slate-500 group-hover:text-slate-300'
                }`}
              />
              <span className="truncate">{section.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="border-t border-slate-800/80 p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-400">Status</span>
          <StatusBadge />
        </div>
      </div>
    </aside>
  );
}
