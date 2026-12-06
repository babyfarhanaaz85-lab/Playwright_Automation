import { test, expect } from '../../fixtures';
import { buildNote } from '../../test-data/notes';
import { env } from '../../utils/env';

test.describe('Notes – API', () => {
  test.skip(!env.appReady, 'Notes app not deployed yet (set APP_READY=true)');

  test('create, list and delete a note', async ({ notesApi }) => {
    const data = buildNote('API');
    const created = await notesApi.create(data.title, data.body);
    expect(created.title).toBe(data.title);

    const notes = await notesApi.list();
    expect(notes.map((n) => n.id)).toContain(created.id);

    await notesApi.delete(created.id);
  });
});
