import type { LucideIcon } from 'lucide-react';

export type SectionId = 'home' | 'wellbeing' | 'gym' | 'food' | 'learnings';

export interface NavSection {
  id: SectionId;
  label: string;
  shortLabel: string;
  description: string;
  icon: LucideIcon;
}
