export const KEEP_STORAGE_KEY = 'expenso_keep_notes';

export const DEFAULT_SAMPLE_NOTES = [
  {
    id: 'sample_1',
    title: 'Weekly Grocery List',
    content: '☑ Fresh vegetables & spinach\n☑ Almond milk\n☐ Whole wheat bread\n☐ Olive oil\n☐ Greek yogurt',
    isPinned: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample_2',
    title: 'Expenso Project Ideas',
    content: '• Google Calendar integration ✓\n• Google Drive file manager ✓\n• Google Photos gallery ✓\n• Google Keep notes app ✓',
    isPinned: true,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'sample_3',
    title: 'Meeting Notes with Team',
    content: 'Discuss quarterly budget targets, review UI design system tokens, and verify dark mode consistency across all dashboard modules.',
    isPinned: false,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'sample_4',
    title: 'Workout Schedule',
    content: 'Monday: Chest & Triceps\nTuesday: Back & Biceps\nWednesday: Cardio & Core\nThursday: Legs & Shoulders',
    isPinned: false,
    createdAt: new Date(Date.now() - 172800000).toISOString(),
  },
];
