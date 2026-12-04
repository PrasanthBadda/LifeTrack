import { Wifi, WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../lib/pwa';

interface StatusBadgeProps {
  compact?: boolean;
}

export function StatusBadge({ compact = false }: StatusBadgeProps) {
  const isOnline = useOnlineStatus();

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
        isOnline
          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
          : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
      }`}
      title={isOnline ? 'Connected to network' : 'Offline mode — local storage active'}
    >
      {isOnline ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
      {!compact && <span>{isOnline ? 'Online' : 'Offline'}</span>}
    </span>
  );
}
