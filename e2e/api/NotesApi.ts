import { APIRequestContext, APIResponse } from '@playwright/test';

export type Note = { id: string; title: string; body: string; createdAt: string; updatedAt: string };

/**
 * Client for the Notes API. Raw methods return the response (for API tests);
 * helper methods return parsed data (for test data setup).
 */
export class NotesApi {
  constructor(
    private readonly request: APIRequestContext,
    private readonly apiUrl: string,
    private readonly token: string | null,
  ) {}

  private headers(): Record<string, string> {
    return this.token ? { Authorization: `Bearer ${this.token}` } : {};
  }

  list(): Promise<APIResponse> {
    return this.request.get(`${this.apiUrl}/notes`, { headers: this.headers() });
  }

  create(data: unknown): Promise<APIResponse> {
    return this.request.post(`${this.apiUrl}/notes`, { headers: this.headers(), data });
  }

  update(id: string, data: unknown): Promise<APIResponse> {
    return this.request.put(`${this.apiUrl}/notes/${id}`, { headers: this.headers(), data });
  }

  delete(id: string): Promise<APIResponse> {
    return this.request.delete(`${this.apiUrl}/notes/${id}`, { headers: this.headers() });
  }

  // ---- helpers for test data ----

  async createNote(title: string, body: string): Promise<Note> {
    const res = await this.create({ title, body });
    if (res.status() !== 201) throw new Error(`Create note failed: ${res.status()} ${await res.text()}`);
    return res.json();
  }

  async listNotes(): Promise<Note[]> {
    const res = await this.list();
    if (!res.ok()) throw new Error(`List notes failed: ${res.status()}`);
    return res.json();
  }

  /** Deletes every note whose title starts with the given prefix. */
  async deleteByTitlePrefix(prefix: string) {
    const notes = await this.listNotes();
    await Promise.all(notes.filter((n) => n.title.startsWith(prefix)).map((n) => this.delete(n.id)));
  }
}
