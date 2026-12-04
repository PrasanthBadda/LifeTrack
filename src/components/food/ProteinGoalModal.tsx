import { CheckCircle2, Trophy, X } from 'lucide-react';
import { useEffect } from 'react';
import { formatNutrientValue } from '../../lib/food';

interface ProteinGoalModalProps {
  currentProtein: number;
  targetProtein: number;
  onClose: () => void;
}

export function ProteinGoalModal({
  currentProtein,
  targetProtein,
  onClose,
}: ProteinGoalModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="protein-goal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-sm rounded-2xl border border-emerald-500/40 bg-slate-900 p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-400">
            <Trophy className="h-6 w-6" />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close protein goal notification"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Goal Reached
          </span>
          <h2
            id="protein-goal-title"
            className="mt-2.5 text-lg font-semibold text-slate-100"
          >
            Protein Goal Achieved!
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
            Congratulations! You&apos;ve reached your daily protein goal. Keep up the great work!
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs">
          <div>
            <p className="text-slate-400">Current intake</p>
            <p className="mt-0.5 text-base font-semibold text-emerald-300">
              {formatNutrientValue(currentProtein, 'g')}
            </p>
          </div>
          <div>
            <p className="text-slate-400">Daily goal</p>
            <p className="mt-0.5 text-base font-semibold text-slate-100">
              {formatNutrientValue(targetProtein, 'g')}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
        >
          Close
        </button>
      </div>
    </div>
  );
}
