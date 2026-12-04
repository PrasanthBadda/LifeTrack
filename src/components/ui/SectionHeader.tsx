import type { LucideIcon } from 'lucide-react';

interface SectionHeaderProps {
  title: string;
  description: string;
  icon: LucideIcon;
  badge?: string;
}

export function SectionHeader({
  title,
  description,
  icon: Icon,
  badge,
}: SectionHeaderProps) {
  return (
    <div className="flex flex-col gap-3 border-b border-slate-800 pb-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-slate-800 bg-slate-900 text-slate-100 shadow-2xs">
          <Icon className="h-5 w-5 text-sky-400" />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-slate-100 sm:text-2xl">
              {title}
            </h1>
            {badge && (
              <span className="rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-0.5 text-xs font-medium text-slate-300">
                {badge}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-400">{description}</p>
        </div>
      </div>
    </div>
  );
}
