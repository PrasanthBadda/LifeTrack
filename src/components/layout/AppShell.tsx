import { Activity } from 'lucide-react';
import type { ReactNode } from 'react';
import type { SectionId } from '../../types/navigation';
import { DesktopSidebar } from './DesktopSidebar';
import { MobileBottomNav } from './MobileBottomNav';
import { StatusBadge } from './StatusBadge';

interface AppShellProps {
  activeSection: SectionId;
  onSelectSection: (section: SectionId) => void;
  children: ReactNode;
}

export function AppShell({ activeSection, onSelectSection, children }: AppShellProps) {
  return (
    <div className="flex min-h-dvh overflow-x-clip bg-slate-950 text-slate-100">
      <DesktopSidebar
        activeSection={activeSection}
        onSelectSection={onSelectSection}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Compact mobile top bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-800/80 bg-slate-950/90 px-4 backdrop-blur-md md:hidden">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-sky-400">
              <Activity className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold tracking-tight text-slate-100">
              LifeTrack
            </span>
          </div>
          <StatusBadge />
        </header>

        <main className="flex-1 px-4 py-5 pb-24 sm:px-6 md:px-8 md:py-8 md:pb-10">
          <div className="mx-auto w-full max-w-5xl">{children}</div>
        </main>
      </div>

      <MobileBottomNav
        activeSection={activeSection}
        onSelectSection={onSelectSection}
      />
    </div>
  );
}
