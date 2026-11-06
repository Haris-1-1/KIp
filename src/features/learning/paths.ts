import type { LearningPath } from './types.ts';

// Die Pfade ordnen ausschliesslich bereits vorhandene, quellenbelegte Kategorien.
// Sie enthalten selbst keine neuen religioesen Aussagen.
export const LEARNING_PATHS = [
  {
    id: 'grundlagen-und-miteinander',
    title: 'Grundlagen & Miteinander',
    description: 'Grundwissen aufbauen und respektvolles Miteinander vertiefen.',
    steps: [
      { id: 'grundlagen', title: 'Grundlagen', description: 'Mit den Grundlagenfragen beginnen.', category: 'Grundlagen' },
      { id: 'miteinander', title: 'Respektvolles Miteinander', description: 'Wissen zum respektvollen Umgang pruefen.', category: 'Respektvolles Miteinander' },
    ],
  },
  {
    id: 'gebet-und-fasten',
    title: 'Gebet & Fasten',
    description: 'Die vorhandenen Fragen zu Gebet, Waschung und Fasten geordnet bearbeiten.',
    steps: [
      { id: 'gebet', title: 'Gebet', description: 'Mit den vorhandenen Gebetsfragen lernen.', category: 'Gebet' },
      { id: 'gebetswaschung', title: 'Gebetswaschung', description: 'Die Fragen zur Gebetswaschung bearbeiten.', category: 'Gebetswaschung' },
      { id: 'fasten', title: 'Fasten', description: 'Das vorhandene Wissen zum Fasten pruefen.', category: 'Fasten' },
    ],
  },
  {
    id: 'quran-und-geschichte',
    title: 'Quran & Prophetengeschichte',
    description: 'Vorhandene Fragen zu Quran und Prophetengeschichte der Reihe nach bearbeiten.',
    steps: [
      { id: 'quran', title: 'Quran', description: 'Mit den vorhandenen Quran-Fragen lernen.', category: 'Quran' },
      { id: 'prophetengeschichte', title: 'Prophetengeschichte', description: 'Die quellenbelegten Geschichtsfragen bearbeiten.', category: 'Prophetengeschichte' },
    ],
  },
] as const satisfies readonly LearningPath[];
