/** Unique, recognisable test data so parallel tests never clash and cleanup is easy. */
export const TEST_PREFIX = 'PW';

export function uniqueId() {
  return `${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`;
}

export function buildNote(label = 'Note') {
  const id = uniqueId();
  return {
    title: `${TEST_PREFIX} ${label} ${id}`,
    body: `Created by Playwright (${id})`,
  };
}

/** Fixed data for screenshot tests (served through a mocked API). */
export const sampleNotes = [
  {
    id: 'note-1',
    title: 'Grocery list',
    body: 'Milk, eggs, bread',
    createdAt: '2026-01-02T10:00:00.000Z',
    updatedAt: '2026-01-02T10:00:00.000Z',
  },
  {
    id: 'note-2',
    title: 'Interview prep',
    body: 'Revise Playwright fixtures and CI pipeline',
    createdAt: '2026-01-01T09:00:00.000Z',
    updatedAt: '2026-01-01T09:00:00.000Z',
  },
];
