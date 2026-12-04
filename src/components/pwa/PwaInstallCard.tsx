import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePwaInstall } from '../../lib/pwa';

interface PwaInstallCardProps {
  compact?: boolean;
}

export function PwaInstallCard({ compact = false }: PwaInstallCardProps) {
  const {
    isInstalled,
    canPromptInstall,
    isIosManualInstall,
    dismissed,
    promptInstall,
    dismissBanner,
  } = usePwaInstall();

  if (isInstalled) {
    if (!compact) {
      return null;
    }
    return (
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-300">
        LifeTrack is installed and running in app mode.
      </div>
    );
  }

  if (!compact && dismissed) {
    return null;
  }

  if (!compact && !canPromptInstall && !isIosManualInstall) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-400">
            <Smartphone className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              Install LifeTrack App
            </h3>
            {canPromptInstall ? (
              <p className="mt-0.5 text-xs text-slate-400">
                Install LifeTrack on your device for quick offline access and a native app experience.
              </p>
            ) : isIosManualInstall ? (
              <p className="mt-0.5 text-xs text-slate-400">
                In Safari, tap <Share className="mx-0.5 inline h-3.5 w-3.5 text-sky-400" />{' '}
                <strong>Share</strong> and choose <strong>Add to Home Screen</strong>.
              </p>
            ) : (
              <p className="mt-0.5 text-xs text-slate-400">
                Use your browser&apos;s address bar or menu (<strong>Install app</strong> /{' '}
                <strong>Add to Home screen</strong>) to install LifeTrack offline.
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {canPromptInstall && (
            <button
              type="button"
              onClick={() => void promptInstall()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400"
            >
              <Download className="h-3.5 w-3.5" />
              Install
            </button>
          )}
          {!compact && (
            <button
              type="button"
              onClick={dismissBanner}
              aria-label="Dismiss install prompt"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
