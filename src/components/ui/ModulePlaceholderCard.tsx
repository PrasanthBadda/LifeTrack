import type { LucideIcon } from 'lucide-react';

interface ModulePlaceholderCardProps {
  title: string;
  summary: string;
  tableName: string;
  icon: LucideIcon;
}

export function ModulePlaceholderCard({
  title,
  summary,
  tableName,
  icon: Icon,
}: ModulePlaceholderCardProps) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/60 p-6 shadow-2xs sm:p-8">
      <div className="mx-auto flex max-w-md flex-col items-center text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-800 bg-slate-800/80 text-slate-300">
          <Icon className="h-6 w-6 text-sky-400" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-slate-100">{title}</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{summary}</p>
        <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-950/60 px-3 py-1 text-xs text-slate-400">
          <span>IndexedDB store ready:</span>
          <code className="font-mono font-medium text-sky-300">{tableName}</code>
        </div>
      </div>
    </div>
  );
}
