# LifeTrack – Personal Life Management Dashboard

LifeTrack is a personal life-tracking application designed to help individuals organize, monitor, and improve different aspects of their daily lives through a single dashboard.

Built with React and TypeScript, LifeTrack brings productivity, health tracking, fitness, nutrition, and continuous learning together in one responsive application.

## Features

### 1. Home Dashboard
- Centralized overview of personal activities.
- Task management with deadlines and priorities.
- Reward points and experience-based progression system.
- Overview of personal progress.

### 2. Well-being
- Record daily sleep and wake-up times.
- Automatically calculate sleep duration.
- View sleep history and weekly statistics.
- Track average, total, and longest sleep duration.

### 3. Gym
- Create and manage workout sessions.
- Organize workouts by muscle groups or workout types.
- Add exercises and track sets, weights, and repetitions.
- Review workout history and statistics.

### 4. Food and Nutrition
- Create reusable food items with nutritional information.
- Track daily calories, protein, carbohydrates, fats, fiber, and sugar.
- Automatically calculate nutrition based on food quantity.
- Configure daily nutritional targets.
- Receive notifications when daily protein goals are reached.

### 5. My Learnings
- Maintain a list of completed and planned learning topics.
- Organize learning activities by category.
- Track priorities, notes, important concepts, and resources.
- Monitor learning progress.

### 6. Tasks and Productivity
- Create tasks with deadlines and priorities.
- Earn reward points and experience points by completing tasks.
- Apply penalties for missed deadlines.
- Track progression through a level-based system.

### 7. Data Management
- Export application data for backup.
- Restore data from previously exported backups.
- Manage personal application data.

## Tech Stack

| Technology | Purpose |
|---|---|
| React | User interface |
| TypeScript | Type safety |
| Vite | Development and build tooling |
| Tailwind CSS | Styling |
| IndexedDB | Local data storage |
| Dexie.js | IndexedDB management |
| Lucide React | Icons |
| Vite PWA | Progressive Web App functionality |
| Supabase | Planned cloud synchronization |

## Getting Started

### Prerequisites

- Node.js
- npm
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/PrasanthBadda/LifeTrack.git
```

Navigate to the project directory:

```bash
cd LifeTrack
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal to access LifeTrack.

### Production Build

To create a production build:

```bash
npm run build
```

To preview the production build:

```bash
npm run preview
```

## Data Storage

LifeTrack currently uses IndexedDB for local data persistence.

The application follows a local-first approach, allowing users to store and access their tracking data directly on their devices.

Cloud-based synchronization between devices is planned for a future development phase.

## Progressive Web App

LifeTrack is designed as a Progressive Web App (PWA), providing an installable application experience on supported devices.

## Future Improvements

- Cloud database integration using Supabase.
- User authentication.
- Synchronization across multiple devices.
- Further improvements to analytics and personal progress tracking.

## Author

**Prasanth Badda**

Computer Science Undergraduate

GitHub: [PrasanthBadda](https://github.com/PrasanthBadda)

---

*LifeTrack – Track your habits. Manage your goals. Improve your life.*
