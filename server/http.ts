import { createHash } from 'node:crypto';
import { query } from './db.js';

/** Something the visitor can put right. The code goes to the site, which has the words for it. */
export class Problem extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(code);
  }
}

export type Body = Record<string, unknown>;
interface Task {
  /** How often one address may do this in an hour. A whole classroom can share one address. */
  hourly: number;
  run: (body: Body) => Promise<unknown>;
}

const MOST = 64 * 1024;
const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  Response.json(body, { status, headers: { 'cache-control': 'no-store', ...headers } });

async function read(request: Request): Promise<Body> {
  if (request.method === 'GET') return Object.fromEntries(new URL(request.url).searchParams);
  const text = await request.text();
  if (text.length > MOST) throw new Problem(413, 'too-long');
  try {
    const body: unknown = JSON.parse(text);
    if (body && typeof body === 'object' && !Array.isArray(body)) return body as Body;
  } catch {
    /* Answered below. */
  }
  throw new Problem(400, 'unreadable');
}

const hour = () => new Date(Math.floor(Date.now() / 3_600_000) * 3_600_000).toISOString();

async function count(request: Request, task: string, hourly: number) {
  const address = request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0] ?? 'unknown';
  const now = hour();
  // The hour is part of the fingerprint, so that visits cannot be followed over time.
  const who = createHash('sha256').update(`${process.env.DATABASE_URL}|${task}|${now}|${address.trim()}`).digest('hex').slice(0, 32);
  const [{ n }] = await query<{ n: number }>(
    'insert into visits (who, hour) values ($1, $2) on conflict (who, hour) do update set n = visits.n + 1 returning n',
    who,
    now,
  );
  // The first visitor of an hour clears away yesterday's counts.
  if (n === 1) await query("delete from visits where hour < now() - interval '1 day'");
  if (n > hourly) throw new Problem(429, 'too-often');
}

/** One address of the API: which methods it knows, and what each of them does. */
export function handler(tasks: Partial<Record<'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE', Task>>) {
  return {
    async fetch(request: Request): Promise<Response> {
      const task = tasks[request.method as keyof typeof tasks];
      if (!task) return json({ error: 'method' }, 405, { allow: Object.keys(tasks).join(', ') });
      const { pathname } = new URL(request.url);
      try {
        const body = await read(request);
        await count(request, `${request.method} ${pathname}`, task.hourly);
        return json(await task.run(body));
      } catch (e) {
        if (e instanceof Problem) return json({ error: e.code }, e.status);
        console.error(`${request.method} ${pathname} failed`, e);
        return json({ error: 'server' }, 500);
      }
    },
  };
}

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export function idOf(value: unknown): string {
  if (typeof value !== 'string' || !ID.test(value)) throw new Problem(404, 'unknown');
  return value;
}

/** Letters and digits that are not mistaken for each other. */
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const code = (length: number) =>
  [...crypto.getRandomValues(new Uint8Array(length))].map((b) => LETTERS[b % LETTERS.length]).join('');
