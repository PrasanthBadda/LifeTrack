import { NAV_SECTIONS } from '../../config/navigation';
import type { SectionId } from '../../types/navigation';

interface MobileBottomNavProps {
  activeSection: SectionId;
  onSelectSection: (section: SectionId) => void;
}

export function MobileBottomNav({ activeSection, onSelectSection }: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-800 bg-slate-900/95 backdrop-blur-md md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="grid grid-cols-5">
        {NAV_SECTIONS.map((section) => {
          const Icon = section.icon;
          const isActive = section.id === activeSection;

          return (
            <button
              key={section.id}
              type="button"
              onClick={() => onSelectSection(section.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-14 flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-medium transition-colors duration-150 ${
                isActive ? 'text-sky-300' : 'text-slate-400 active:bg-slate-800/70'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 h-0.5 w-8 rounded-full bg-sky-400"
                />
              )}
              <Icon
                className={`h-5 w-5 transition-transform duration-150 ${
                  isActive ? 'scale-105 text-sky-400' : 'text-slate-500'
                }`}
              />
              <span className="max-w-full truncate leading-none">{section.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
