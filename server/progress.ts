import { createHash } from 'node:crypto';
import type { Certificate, Progress } from '../shared/exam.js';
import { bank } from './bank.js';
import { query } from './db.js';
import { certificateOf } from './exam.js';
import { code, Problem, type Body } from './http.js';

/** Steps and questions of every lesson. Keys look like aws/vpc. */
const lessons = Object.fromEntries(
  Object.entries(bank).flatMap(([exam, x]) => Object.entries(x.lessons).map(([slug, l]) => [`${exam.split('/')[0]}/${slug}`, l])),
);
const whole = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 0;
const entries = (value: unknown) => (value && typeof value === 'object' ? Object.entries(value as Body) : []);
const UUID = /^[0-9a-f-]{36}$/;

/** Keeps what the site could have sent, and leaves out the rest. */
export function clean(value: unknown): Progress {
  const { seen, best, exams } = (value ?? {}) as Body;
  return {
    seen: Object.fromEntries(
      entries(seen)
        .filter(([k, v]) => Object.hasOwn(lessons, k) && Array.isArray(v))
        .map(([k, v]) => [
          k,
          [...new Set((v as unknown[]).filter((n) => whole(n) && n < lessons[k].steps) as number[])].sort((a, b) => a - b),
        ]),
    ),
    best: Object.fromEntries(
      entries(best).filter(
        (e): e is [string, number] => Object.hasOwn(lessons, e[0]) && whole(e[1]) && e[1] <= lessons[e[0]].answers.length,
      ),
    ),
    exams: Object.fromEntries(
      entries(exams).filter((e): e is [string, string] => Object.hasOwn(bank, e[0]) && typeof e[1] === 'string' && UUID.test(e[1])),
    ),
  };
}

/** Nothing that was done on one device is lost on the other. */
export function merge(a: Progress, b: Progress): Progress {
  const seen = { ...a.seen };
  for (const [k, v] of Object.entries(b.seen)) seen[k] = [...new Set([...(seen[k] ?? []), ...v])].sort((x, y) => x - y);
  const best = { ...a.best };
  for (const [k, v] of Object.entries(b.best)) best[k] = Math.max(best[k] ?? 0, v);
  return { seen, best, exams: { ...a.exams, ...b.exams } };
}

type Kept = Certificate & { sitting: string };
/** The best certificate of each exam, out of all that the devices know. */
async function certificates(all: Progress[]): Promise<Record<string, Kept>> {
  const ids = [...new Set(all.flatMap((p) => Object.values(p.exams)))];
  if (!ids.length) return {};
  const rows = await query<Parameters<typeof certificateOf>[0] & { sitting: string }>(
    `select number, exam, name, date::text as date, score, corrected, sitting from certificates
     where sitting::text in (select jsonb_array_elements_text($1::jsonb)) and removed is null order by score, issued desc`,
    JSON.stringify(ids),
  );
  return Object.fromEntries(rows.map(({ sitting, ...row }) => [row.exam, { ...certificateOf(row), sitting }]));
}
const keep = (p: Progress, found: Record<string, Kept>): Progress => ({
  ...p,
  exams: Object.fromEntries(Object.entries(found).map(([exam, c]) => [exam, c.sitting])),
});

const print = (value: unknown) => {
  const plain = typeof value === 'string' ? value.toUpperCase().replace(/[^A-Z0-9]/g, '') : '';
  if (plain.length !== 12) throw new Problem(404, 'unknown');
  return createHash('sha256').update(plain).digest('hex');
};

/** Starts keeping the progress, and gives the code that opens it elsewhere. */
export async function create(body: Body) {
  const sent = clean(body.progress);
  const progress = keep(sent, await certificates([sent]));
  const key = code(12);
  await query('insert into learners (code, progress) values ($1, $2::jsonb)', print(key), JSON.stringify(progress));
  return { code: key.match(/.{4}/g)!.join('-') };
}

/** Adds what this device has done, and gives back everything. */
export async function sync(body: Body) {
  const key = print(body.code);
  const [row] = await query<{ progress: Progress }>('select progress from learners where code = $1', key);
  if (!row) throw new Problem(404, 'unknown');
  const sent = clean(body.progress);
  const found = await certificates([row.progress, sent]);
  const progress = keep(merge(row.progress, sent), found);
  if (JSON.stringify(progress) !== JSON.stringify(row.progress))
    await query('update learners set progress = $2::jsonb, updated = now() where code = $1', key, JSON.stringify(progress));
  return { seen: progress.seen, best: progress.best, certificates: found };
}

export async function forget(body: Body) {
  await query('delete from learners where code = $1', print(body.code));
  return { removed: true };
}
