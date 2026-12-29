import { LEVELS, NAME_MAX, NEEDED, RULES, type Certificate, type CloudId, type Item, type Paper, type Result } from '../shared/exam.js';
import { bank } from './bank.js';
import { query } from './db.js';
import { code, idOf, Problem, type Body } from './http.js';

/** A question of a sitting, as it is kept in the database. */
interface Pick {
  own: boolean;
  slug: string;
  /** Its number in the exam file, or among the questions of the lesson. */
  n: number;
  /** The order in which the answers are shown. */
  order: number[];
  /** The place of the right answer in that order. */
  right: number;
}
export type Answers = (number | null)[];
interface Sitting {
  id: string;
  exam: string;
  picks: Pick[];
  answers: Answers;
  ends: Date;
  finished: Date | null;
}

/** An answer that was on its way when the time ended still counts. */
const GRACE = 30_000;
const FIELDS = 'id, exam, picks, answers, ends, finished';

const below = (n: number) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
const shuffle = <T>(list: T[]) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = below(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/** All practical questions of the level, and one each from ten of its lessons. */
export function draw(exam: string): Pick[] {
  const { own, lessons } = bank[exam];
  const pick = (from: boolean, slug: string, n: number, choices: number, right: number): Pick => {
    const order = shuffle(Array.from({ length: choices }, (_, i) => i));
    return { own: from, slug, n, order, right: order.indexOf(right) };
  };
  const practical = own.map((x, n) => pick(true, x.slug, n, x.options.length, 0));
  const theory = shuffle(Object.keys(lessons))
    .slice(0, RULES.questions - practical.length)
    .map((slug) => {
      const { answers, choices } = lessons[slug];
      const n = below(answers.length);
      return pick(false, slug, n, choices[n], answers[n]);
    });
  return shuffle([...practical, ...theory]);
}

/** The paper as the visitor sees it, without a sign of which answer is right. */
export const items = (exam: string, picks: Pick[]): Item[] =>
  picks.map(({ own, slug, n, order }) => {
    if (!own) return { own, slug, n, order };
    const { q, code, options } = bank[exam].own[n];
    return { own, slug, q, code, options: order.map((i) => options[i]) };
  });

export function cleanName(value: unknown): string {
  const name = typeof value === 'string' ? value.normalize('NFC').replace(/\s+/g, ' ').trim() : '';
  // Sinhala needs the zero width joiner. Other invisible characters have no place in a name.
  if (!name || name.length > NAME_MAX || /[\p{Cc}\p{Co}\p{Cn}<>]|(?![\u200c\u200d])\p{Cf}/u.test(name) || !/\p{L}/u.test(name))
    throw new Problem(400, 'name');
  return name;
}

/** Today, wherever on earth the visitor is. */
export function checkDate(value: unknown, now = Date.now()): string {
  const day = (hours: number) => new Date(now + hours * 3_600_000).toISOString().slice(0, 10);
  if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(value) || value < day(-12) || value > day(14)) throw new Problem(400, 'date');
  return value;
}

export function cleanAnswers(value: unknown, picks: Pick[]): Answers {
  if (!Array.isArray(value) || value.length !== picks.length) throw new Problem(400, 'answers');
  return value.map((a: unknown, i) =>
    Number.isInteger(a) && (a as number) >= 0 && (a as number) < picks[i].order.length ? (a as number) : null,
  );
}

export async function start(body: Body): Promise<Paper> {
  const { exam } = body;
  if (typeof exam !== 'string' || !Object.hasOwn(bank, exam)) throw new Problem(404, 'unknown');
  const name = cleanName(body.name);
  const date = checkDate(body.date);
  const id = crypto.randomUUID();
  const picks = draw(exam);
  const left = RULES.minutes * 60_000;
  await query(
    'insert into sittings (id, exam, name, date, picks, answers, ends) values ($1, $2, $3, $4, $5::jsonb, $6::jsonb, $7)',
    id,
    exam,
    name,
    date,
    JSON.stringify(picks),
    JSON.stringify(picks.map(() => null)),
    new Date(Date.now() + left).toISOString(),
  );
  // Exams that nobody handed in are not kept.
  await query("delete from sittings where finished is null and started < now() - interval '30 days'");
  return { id, left, items: items(exam, picks) };
}

async function find(id: string): Promise<Sitting> {
  const [s] = await query<Sitting>(`select ${FIELDS} from sittings where id = $1`, id);
  if (!s) throw new Problem(404, 'unknown');
  return s;
}
const over = (s: Sitting) => Date.now() > new Date(s.ends).getTime() + GRACE;

/** Keeps the answers so far, so that they count even if the visitor never comes back in time. */
export async function save(body: Body) {
  const s = await find(idOf(body.id));
  if (s.finished || over(s)) throw new Problem(409, 'over');
  await query(
    'update sittings set answers = $2::jsonb where id = $1 and finished is null',
    s.id,
    JSON.stringify(cleanAnswers(body.answers, s.picks)),
  );
  return { left: Math.max(0, new Date(s.ends).getTime() - Date.now()) };
}

/** Hands in the exam. Doing it twice gives the same result. */
export async function finish(body: Body): Promise<Result> {
  let s = await find(idOf(body.id));
  if (!s.finished) {
    const answers = over(s) ? s.answers : cleanAnswers(body.answers, s.picks);
    const right = s.picks.filter((p, i) => p.right === answers[i]).length;
    const [done] = await query<Sitting>(
      `update sittings set answers = $2::jsonb, correct = $3, passed = $4, finished = now() where id = $1 and finished is null returning ${FIELDS}`,
      s.id,
      JSON.stringify(answers),
      right,
      right >= NEEDED,
    );
    s = done ?? (await find(s.id));
  }
  const wrong = s.picks.flatMap((p, at) => (p.right === s.answers[at] ? [] : [{ p, at }]));
  const right = s.picks.length - wrong.length;
  const passed = right >= NEEDED;
  const lessons = [...new Set(wrong.map((x) => x.p.slug))];
  return {
    right,
    total: s.picks.length,
    passed,
    weak: lessons.map((slug) => ({ slug, n: wrong.filter((x) => x.p.slug === slug).length })).sort((a, b) => b.n - a.n),
    // The right answers stay secret after a fail, so that the next try is a real one.
    wrong: passed
      ? wrong.map(({ p, at }) => ({ at, given: s.answers[at], right: p.right, why: p.own ? bank[s.exam].own[p.n].why : undefined }))
      : [],
    certificate: passed ? await issue(s, Math.round((right / s.picks.length) * 100)) : null,
  };
}

interface Row {
  number: string;
  exam: string;
  name: string;
  date: string;
  score: number;
  corrected: boolean;
}
const ROW = 'number, exam, name, date::text as date, score, corrected';
export function certificateOf({ exam, ...row }: Row): Certificate {
  const [cloud, level] = exam.split('/');
  return { ...row, cloud: cloud as CloudId, level: LEVELS.findIndex((l) => l.toLowerCase() === level) };
}

/** The certificate of a sitting. It is made the first time somebody asks for it. */
async function issue(s: Sitting, score: number): Promise<Certificate | null> {
  const [cloud, level] = s.exam.split('/');
  const place = LEVELS.findIndex((l) => l.toLowerCase() === level) + 1;
  for (let i = 0; i < 5; i++) {
    const [row] = await query<Row & { gone: boolean }>(
      `select ${ROW}, removed is not null as gone from certificates where sitting = $1`,
      s.id,
    );
    if (row) {
      const { gone, ...rest } = row;
      return gone ? null : certificateOf(rest);
    }
    await query(
      `insert into certificates (number, sitting, exam, name, date, score)
       select $1, id, exam, name, date, $3 from sittings where id = $2 on conflict do nothing`,
      `${cloud.toUpperCase()}-${place}-${code(6)}`,
      s.id,
      score,
    );
  }
  throw new Error('No certificate number was free');
}

/** Finds a certificate by its number, however it was typed. */
export async function look(body: Body): Promise<Certificate> {
  const number = String(body.number ?? '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const [row] = /^(AWS|AZURE)-[123]-[A-Z0-9]{6}$/.test(number)
    ? await query<Row>(`select ${ROW} from certificates where number = $1 and removed is null`, number)
    : [];
  if (!row) throw new Problem(404, 'unknown');
  return certificateOf(row);
}

/** Corrects a mistyped name. It works once, so that a certificate cannot go from hand to hand. */
export async function correct(body: Body): Promise<Certificate> {
  const id = idOf(body.id);
  const name = cleanName(body.name);
  const [row] = await query<Row>(
    `update certificates set name = $2, corrected = true where sitting = $1 and not corrected and removed is null returning ${ROW}`,
    id,
    name,
  );
  if (!row) throw new Problem(409, 'corrected');
  await query('update sittings set name = $2 where id = $1', id, name);
  return certificateOf(row);
}

/** Takes a certificate off the site, and the name with it. */
export async function remove(body: Body) {
  const id = idOf(body.id);
  await query("update certificates set removed = now(), name = '' where sitting = $1", id);
  await query("update sittings set name = '' where id = $1", id);
  return { removed: true };
}
