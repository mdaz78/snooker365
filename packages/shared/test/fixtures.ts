import type { Drill, Week } from '../src/index.ts';

export const drill = (id: string, overrides: Partial<Drill> = {}): Drill => ({
  id,
  name: id,
  minutes: 10,
  diagram: { kind: 'camera', description: 'camera' },
  setup: 'Set up.',
  steps: ['Do it.'],
  score: { type: 'count', label: 'Pots', max: 10 },
  howTo: { steps: [], videos: [] },
  ...overrides,
});

export const week = (number: number, testSessionDrills: Drill[]): Week => ({
  number,
  title: 'Test week',
  isTestWeek: false,
  breakScoreKeys: [],
  sessions: [
    { id: 's1', title: 'Learn', summary: 'New skill', drills: [drill('g0')] },
    { id: 's2', title: 'Drill', summary: 'Scored practice', drills: [drill('g0')] },
    { id: 's3', title: 'Play and test', summary: 'The test', drills: testSessionDrills },
  ],
});
