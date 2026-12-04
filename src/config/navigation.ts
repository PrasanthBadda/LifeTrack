import { BookOpen, Dumbbell, HeartPulse, Home, Utensils } from 'lucide-react';
import type { NavSection } from '../types/navigation';

export const NAV_SECTIONS: NavSection[] = [
  {
    id: 'home',
    label: 'Home',
    shortLabel: 'Home',
    description: 'Overview and system readiness across all life-tracking modules.',
    icon: Home,
  },
  {
    id: 'wellbeing',
    label: 'Well-being',
    shortLabel: 'Well-being',
    description: 'Space reserved for sleep, mood, energy, and mindfulness tracking.',
    icon: HeartPulse,
  },
  {
    id: 'gym',
    label: 'Gym',
    shortLabel: 'Gym',
    description: 'Space reserved for workouts, exercises, sets, and strength progress.',
    icon: Dumbbell,
  },
  {
    id: 'food',
    label: 'Food',
    shortLabel: 'Food',
    description: 'Space reserved for meals, hydration, and nutrition logging.',
    icon: Utensils,
  },
  {
    id: 'learnings',
    label: 'My Learnings',
    shortLabel: 'Learnings',
    description: 'Space reserved for study sessions, notes, books, and skill milestones.',
    icon: BookOpen,
  },
];
