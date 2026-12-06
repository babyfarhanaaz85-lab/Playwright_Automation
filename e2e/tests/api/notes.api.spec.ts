import { test, expect } from '../../fixtures';
import { buildNote } from '../../test-data/notes';

test.describe('Notes – API', () => {
  test('create, read, update and delete a note @smoke', async ({ notesApi, testPrefix }) => {
    // Create
    const createRes = await notesApi.create({ title: `${testPrefix} API note`, body: 'v1' });
    expect(createRes.status()).toBe(201);
    const created = await createRes.json();
    expect(created).toMatchObject({ title: `${testPrefix} API note`, body: 'v1' });
    expect(created.id).toBeTruthy();

    // Read
    const notes = await notesApi.listNotes();
    expect(notes.map((n) => n.id)).toContain(created.id);

    // Update
    const updateRes = await notesApi.update(created.id, { title: `${testPrefix} API note`, body: 'v2' });
    expect(updateRes.status()).toBe(200);
    expect((await updateRes.json()).body).toBe('v2');

    // Delete
    const deleteRes = await notesApi.delete(created.id);
    expect(deleteRes.status()).toBe(204);
    expect((await notesApi.listNotes()).map((n) => n.id)).not.toContain(created.id);
  });

  test('rejects a note without a title', async ({ notesApi }) => {
    const res = await notesApi.create({ body: 'no title' });
    expect(res.status()).toBe(400);
    expect((await res.json()).message).toBe('title is required');
  });

  test('rejects a title longer than 100 characters', async ({ notesApi }) => {
    const res = await notesApi.create({ title: 'x'.repeat(101), body: '' });
    expect(res.status()).toBe(400);
  });

  test('returns 404 when updating a note that does not exist', async ({ notesApi }) => {
    const res = await notesApi.update('does-not-exist', buildNote());
    expect(res.status()).toBe(404);
  });

  test('requires a login token', async ({ anonymousApi }) => {
    const res = await anonymousApi.list();
    expect(res.status()).toBe(401);
  });

  test('rejects an invalid token', async ({ request }) => {
    const res = await request.get(`${process.env.API_URL}/notes`, {
      headers: { Authorization: 'Bearer not-a-real-token' },
    });
    expect(res.status()).toBe(401);
  });
});
