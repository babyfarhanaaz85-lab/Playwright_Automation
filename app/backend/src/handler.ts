import { randomUUID } from 'crypto';
import type {
  APIGatewayProxyEventV2WithJWTAuthorizer,
  APIGatewayProxyResultV2,
} from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DeleteCommand,
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
} from '@aws-sdk/lib-dynamodb';

const TABLE_NAME = process.env.TABLE_NAME ?? '';
const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));

export type Note = {
  userId: string;
  noteId: string;
  title: string;
  body: string;
  createdAt: string;
  updatedAt: string;
};

const MAX_TITLE = 100;
const MAX_BODY = 2000;

function json(statusCode: number, body?: unknown): APIGatewayProxyResultV2 {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? '' : JSON.stringify(body),
  };
}

/** Shape returned to the client (no internal userId). */
function toApi(n: Note) {
  return { id: n.noteId, title: n.title, body: n.body, createdAt: n.createdAt, updatedAt: n.updatedAt };
}

function parseInput(raw: string | undefined): { title: string; body: string } | string {
  if (!raw) return 'Request body is required';
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return 'Request body must be valid JSON';
  }
  const { title, body } = (data ?? {}) as { title?: unknown; body?: unknown };
  if (typeof title !== 'string' || title.trim() === '') return 'title is required';
  if (title.length > MAX_TITLE) return `title must be at most ${MAX_TITLE} characters`;
  if (body !== undefined && typeof body !== 'string') return 'body must be a string';
  if (typeof body === 'string' && body.length > MAX_BODY) return `body must be at most ${MAX_BODY} characters`;
  return { title: title.trim(), body: (body as string | undefined) ?? '' };
}

export async function handler(
  event: APIGatewayProxyEventV2WithJWTAuthorizer,
): Promise<APIGatewayProxyResultV2> {
  // API Gateway's JWT authorizer has already checked the Cognito token.
  const userId = event.requestContext.authorizer?.jwt?.claims?.sub as string | undefined;
  if (!userId) return json(401, { message: 'Unauthorized' });

  const noteId = event.pathParameters?.id;
  const rawBody = event.body && event.isBase64Encoded
    ? Buffer.from(event.body, 'base64').toString('utf8')
    : event.body;

  try {
    switch (event.routeKey) {
      case 'GET /notes': {
        const res = await db.send(new QueryCommand({
          TableName: TABLE_NAME,
          KeyConditionExpression: 'userId = :u',
          ExpressionAttributeValues: { ':u': userId },
        }));
        const notes = ((res.Items ?? []) as Note[])
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          .map(toApi);
        return json(200, notes);
      }

      case 'POST /notes': {
        const input = parseInput(rawBody);
        if (typeof input === 'string') return json(400, { message: input });
        const now = new Date().toISOString();
        const note: Note = { userId, noteId: randomUUID(), ...input, createdAt: now, updatedAt: now };
        await db.send(new PutCommand({ TableName: TABLE_NAME, Item: note }));
        return json(201, toApi(note));
      }

      case 'PUT /notes/{id}': {
        const input = parseInput(rawBody);
        if (typeof input === 'string') return json(400, { message: input });
        const existing = await db.send(new GetCommand({ TableName: TABLE_NAME, Key: { userId, noteId } }));
        if (!existing.Item) return json(404, { message: 'Note not found' });
        const note: Note = { ...(existing.Item as Note), ...input, updatedAt: new Date().toISOString() };
        await db.send(new PutCommand({ TableName: TABLE_NAME, Item: note }));
        return json(200, toApi(note));
      }

      case 'DELETE /notes/{id}': {
        const existing = await db.send(new GetCommand({ TableName: TABLE_NAME, Key: { userId, noteId } }));
        if (!existing.Item) return json(404, { message: 'Note not found' });
        await db.send(new DeleteCommand({ TableName: TABLE_NAME, Key: { userId, noteId } }));
        return json(204);
      }

      default:
        return json(404, { message: 'Route not found' });
    }
  } catch (err) {
    console.error('Unhandled error', err);
    return json(500, { message: 'Internal server error' });
  }
}
