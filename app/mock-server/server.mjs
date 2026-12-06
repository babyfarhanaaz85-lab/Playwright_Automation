// Local mock of Amazon Cognito (sign-in) and the Notes API, for running the app and the
// Playwright tests without AWS. Behaves like the real Lambda: same routes, status codes and messages.
//
//   node app/mock-server/server.mjs            (listens on http://localhost:4000)
//
// Test user: MOCK_USER_EMAIL / MOCK_USER_PASSWORD (defaults below).
import http from 'node:http';
import { randomUUID } from 'node:crypto';

const PORT = Number(process.env.MOCK_PORT ?? 4000);
const USER = {
  email: process.env.MOCK_USER_EMAIL ?? 'testuser@example.com',
  password: process.env.MOCK_USER_PASSWORD ?? 'Passw0rd-Local',
  sub: 'local-user-1',
};

const tokens = new Map(); // token -> sub
const notes = new Map(); // sub -> Map(noteId -> note)

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'authorization,content-type,x-amz-target',
};

function send(res, status, body, contentType = 'application/json') {
  res.writeHead(status, { ...CORS, 'Content-Type': contentType });
  res.end(body === undefined ? '' : JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (c) => (data += c));
    req.on('end', () => resolve(data));
  });
}

function parseInput(raw) {
  if (!raw) return 'Request body is required';
  let data;
  try { data = JSON.parse(raw); } catch { return 'Request body must be valid JSON'; }
  const { title, body } = data ?? {};
  if (typeof title !== 'string' || title.trim() === '') return 'title is required';
  if (title.length > 100) return 'title must be at most 100 characters';
  if (body !== undefined && typeof body !== 'string') return 'body must be a string';
  if (typeof body === 'string' && body.length > 2000) return 'body must be at most 2000 characters';
  return { title: title.trim(), body: body ?? '' };
}

const toApi = (n) => ({ id: n.noteId, title: n.title, body: n.body, createdAt: n.createdAt, updatedAt: n.updatedAt });

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204);
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const raw = await readBody(req);

  // ---- Cognito InitiateAuth ----
  if (req.method === 'POST' && url.pathname === '/' && req.headers['x-amz-target']?.endsWith('InitiateAuth')) {
    const { AuthParameters = {} } = JSON.parse(raw || '{}');
    if (AuthParameters.USERNAME !== USER.email || AuthParameters.PASSWORD !== USER.password) {
      return send(res, 400, { __type: 'NotAuthorizedException', message: 'Incorrect username or password.' });
    }
    const token = randomUUID();
    tokens.set(token, USER.sub);
    return send(res, 200, { AuthenticationResult: { IdToken: token, ExpiresIn: 3600, TokenType: 'Bearer' } });
  }

  // ---- Notes API (JWT check like API Gateway) ----
  const match = url.pathname.match(/^\/notes(?:\/([^/]+))?$/);
  if (!match) return send(res, 404, { message: 'Not Found' });
  const token = (req.headers.authorization ?? '').replace(/^Bearer /, '');
  const sub = tokens.get(token);
  if (!sub) return send(res, 401, { message: 'Unauthorized' });
  if (!notes.has(sub)) notes.set(sub, new Map());
  const mine = notes.get(sub);
  const id = match[1];

  if (req.method === 'GET' && !id) {
    return send(res, 200, [...mine.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(toApi));
  }
  if (req.method === 'POST' && !id) {
    const input = parseInput(raw);
    if (typeof input === 'string') return send(res, 400, { message: input });
    const now = new Date().toISOString();
    const note = { noteId: randomUUID(), ...input, createdAt: now, updatedAt: now };
    mine.set(note.noteId, note);
    return send(res, 201, toApi(note));
  }
  if (req.method === 'PUT' && id) {
    const input = parseInput(raw);
    if (typeof input === 'string') return send(res, 400, { message: input });
    const existing = mine.get(id);
    if (!existing) return send(res, 404, { message: 'Note not found' });
    const note = { ...existing, ...input, updatedAt: new Date().toISOString() };
    mine.set(id, note);
    return send(res, 200, toApi(note));
  }
  if (req.method === 'DELETE' && id) {
    if (!mine.delete(id)) return send(res, 404, { message: 'Note not found' });
    return send(res, 204);
  }
  return send(res, 404, { message: 'Route not found' });
});

server.listen(PORT, () => console.log(`Mock Cognito + Notes API on http://localhost:${PORT}`));
