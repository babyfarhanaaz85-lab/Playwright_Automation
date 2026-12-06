import { getConfig } from './config';
import { getSession, signOut } from './auth';

export type Note = { id: string; title: string; body: string; createdAt: string; updatedAt: string };
export type NoteInput = { title: string; body: string };

export class UnauthorizedError extends Error {}

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  const session = getSession();
  if (!session) throw new UnauthorizedError('Not signed in');
  const res = await fetch(`${getConfig().apiUrl}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${session.idToken}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401) {
    signOut();
    throw new UnauthorizedError('Session expired');
  }
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message ?? `Request failed (${res.status})`);
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

export const notesApi = {
  list: () => call<Note[]>('GET', '/notes'),
  create: (input: NoteInput) => call<Note>('POST', '/notes', input),
  update: (id: string, input: NoteInput) => call<Note>('PUT', `/notes/${id}`, input),
  remove: (id: string) => call<void>('DELETE', `/notes/${id}`),
};
