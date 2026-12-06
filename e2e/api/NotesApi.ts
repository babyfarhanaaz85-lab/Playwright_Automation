import { APIRequestContext, expect } from '@playwright/test';

export type Note = { id: string; title: string; body: string };

/** Thin client for the Notes API, used for API tests and for test data setup. */
export class NotesApi {
  constructor(
    private readonly request: APIRequestContext,
    private readonly apiUrl: string,
    private readonly token: string,
  ) {}

  private get headers() {
    return { Authorization: `Bearer ${this.token}` };
  }

  async create(title: string, body: string): Promise<Note> {
    const res = await this.request.post(`${this.apiUrl}/notes`, {
      headers: this.headers,
      data: { title, body },
    });
    expect(res.status()).toBe(201);
    return res.json();
  }

  async list(): Promise<Note[]> {
    const res = await this.request.get(`${this.apiUrl}/notes`, { headers: this.headers });
    expect(res.ok()).toBeTruthy();
    return res.json();
  }

  async delete(id: string) {
    const res = await this.request.delete(`${this.apiUrl}/notes/${id}`, { headers: this.headers });
    expect([200, 204]).toContain(res.status());
  }
}
