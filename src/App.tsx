import { useState } from 'react';
import { AppShell } from './components/layout/AppShell';
import { FoodSection } from './sections/FoodSection';
import { GymSection } from './sections/GymSection';
import { HomeSection } from './sections/HomeSection';
import { LearningsSection } from './sections/LearningsSection';
import { WellbeingSection } from './sections/WellbeingSection';
import type { SectionId } from './types/navigation';

export function App() {
  const [activeSection, setActiveSection] = useState<SectionId>('home');

  const renderSection = () => {
    switch (activeSection) {
      case 'home':
        return <HomeSection onSelectSection={setActiveSection} />;
      case 'wellbeing':
        return <WellbeingSection />;
      case 'gym':
        return <GymSection />;
      case 'food':
        return <FoodSection />;
      case 'learnings':
        return <LearningsSection />;
    }
  };

  return (
    <AppShell activeSection={activeSection} onSelectSection={setActiveSection}>
      {renderSection()}
    </AppShell>
  );
}

export default App;
