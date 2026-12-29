import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import certificate from '../api/certificate';
import finish from '../api/exam/finish';
import save from '../api/exam/save';
import start from '../api/exam/start';
import progress from '../api/progress';
import report from '../api/report';
import type { Certificate, Paper, Result } from '../shared/exam';
import { use } from '../server/db';
import { checkDate, cleanName } from '../server/exam';

const db = new PGlite();
const schema = readFileSync('server/schema.sql', 'utf8');
const rows = async <T>(sql: string, ...values: unknown[]) => (await db.query<T>(sql, values)).rows;

beforeAll(async () => {
  await db.exec(schema);
  use(async (sql, values) => (await db.query(sql, values)).rows);
});
beforeEach(() => db.exec('truncate sittings, certificates, learners, reports, visits'));

type Route = { fetch(r: Request): Promise<Response> };
async function ask<T>(route: Route, method: string, body: unknown, path = 'x', address = '1.2.3.4') {
  const url = `http://site/api/${path}${method === 'GET' ? `?${new URLSearchParams(body as Record<string, string>)}` : ''}`;
  const sent = typeof body === 'string' ? body : JSON.stringify(body);
  const r = await route.fetch(new Request(url, { method, headers: { 'x-real-ip': address }, body: method === 'GET' ? undefined : sent }));
  return { status: r.status, body: (await r.json()) as T & { error?: string } };
}

const today = () => new Date().toISOString().slice(0, 10);
const begin = async (exam = 'aws/beginner', name = 'Nethmi Perera') =>
  (await ask<Paper>(start, 'POST', { exam, name, date: today() })).body;
/** Answers with this many right. Everything else is wrong. */
async function answers(id: string, right: number) {
  const [{ picks }] = await rows<{ picks: { right: number; order: number[] }[] }>('select picks from sittings where id = $1', id);
  return picks.map((p, i) => (i < right ? p.right : (p.right + 1) % p.order.length));
}
const pass = async (right = 40, exam?: string, name?: string) => {
  const { id } = await begin(exam, name);
  return { id, ...(await ask<Result>(finish, 'POST', { id, answers: await answers(id, right) })).body };
};
const minutesAgo = (id: string, n: number) =>
  db.query(
    `update sittings set started = started - $2::int * interval '1 minute', ends = ends - $2::int * interval '1 minute' where id = $1`,
    [id, n],
  );

describe('the exam on the server', () => {
  it('has a schema that can run twice', () => db.exec(schema));

  it('sets a paper of 40 questions for an hour', async () => {
    const paper = await begin();
    expect(paper.items.length).toBe(40);
    expect(paper.left).toBe(3_600_000);
    expect(paper.items.filter((x) => x.own).length).toBe(30);
  });

  it('marks 28 as a pass and gives a certificate that anybody can check', async () => {
    const r = await pass(28);
    expect(r).toMatchObject({ right: 28, total: 40, passed: true });
    expect(r.wrong.length).toBe(12);
    for (const w of r.wrong) expect(w.given).not.toBe(w.right);
    expect(r.certificate).toMatchObject({ name: 'Nethmi Perera', score: 70, cloud: 'aws', level: 0, date: today(), corrected: false });
    expect(r.certificate!.number).toMatch(/^AWS-1-[A-Z2-9]{6}$/);
    for (const number of [r.certificate!.number, ` ${r.certificate!.number.toLowerCase().replaceAll('-', ' ')} `])
      expect((await ask<Certificate>(certificate, 'GET', { number })).body).toEqual(r.certificate);
  });

  it('marks 27 as a fail and keeps the right answers secret', async () => {
    const r = await pass(27);
    expect(r).toMatchObject({ right: 27, passed: false, certificate: null, wrong: [] });
    expect(r.weak.reduce((n, x) => n + x.n, 0)).toBe(13);
    expect(await rows('select * from certificates')).toEqual([]);
  });

  it('marks an exam once, so that nobody can try answers out', async () => {
    const { id } = await begin();
    const first = await ask<Result>(finish, 'POST', { id, answers: await answers(id, 10) });
    const second = await ask<Result>(finish, 'POST', { id, answers: await answers(id, 40) });
    expect(second.body).toEqual(first.body);
    expect((await ask(save, 'POST', { id, answers: await answers(id, 40) })).status).toBe(409);
  });

  it('gives the same certificate when an exam is handed in twice at once', async () => {
    const { id } = await begin('azure/industry');
    const body = { id, answers: await answers(id, 40) };
    const both = await Promise.all([ask<Result>(finish, 'POST', body), ask<Result>(finish, 'POST', body)]);
    expect(both[0].body.certificate!.number).toBe(both[1].body.certificate!.number);
    expect(both[0].body.certificate!.number).toMatch(/^AZURE-3-/);
  });

  it('counts only what was saved in time', async () => {
    const { id } = await begin();
    expect((await ask(save, 'POST', { id, answers: await answers(id, 5) })).status).toBe(200);
    await minutesAgo(id, 61);
    expect((await ask(save, 'POST', { id, answers: await answers(id, 40) })).body.error).toBe('over');
    expect((await ask<Result>(finish, 'POST', { id, answers: await answers(id, 40) })).body.right).toBe(5);
  });

  it('refuses names, dates, exams and answers that make no sense', async () => {
    const good = { exam: 'aws/beginner', name: 'A', date: today() };
    const tries: [object, string][] = [
      [{ name: '' }, 'name'],
      [{ name: 'x'.repeat(61) }, 'name'],
      [{ name: '<b>Me</b>' }, 'name'],
      [{ name: '12345' }, 'name'],
      [{ date: '2026-01-01' }, 'date'],
      [{ date: 'today' }, 'date'],
      [{ exam: 'aws/expert' }, 'unknown'],
      [{ exam: 'constructor' }, 'unknown'],
    ];
    for (const [change, error] of tries) expect((await ask(start, 'POST', { ...good, ...change })).body.error, error).toBe(error);
    const { id } = await begin();
    expect((await ask(finish, 'POST', { id, answers: [1] })).body.error).toBe('answers');
    expect((await ask(finish, 'POST', { id: "' or 1=1", answers: [] })).status).toBe(404);
    expect((await ask(finish, 'POST', '{')).body.error).toBe('unreadable');
    expect((await ask(finish, 'GET', {})).status).toBe(405);
    const silly = Array.from({ length: 40 }, (_, i) => [9, -1, 1.5, 'a', null][i % 5]);
    expect((await ask<Result>(finish, 'POST', { id, answers: silly })).body.right).toBe(0);
  });

  it('knows names and dates from everywhere', () => {
    for (const name of ['සිහාන් උදයරත්න', 'ශ්‍රී ලංකා', 'José O’Neill-Smith', 'محمد علي', '王小明']) expect(cleanName(name)).toBe(name);
    expect(cleanName('  Nethmi \n  Perera ')).toBe('Nethmi Perera');
    const noon = Date.parse('2026-12-30T12:30:00Z');
    expect(['2026-12-30', '2026-12-31'].map((d) => checkDate(d, noon))).toEqual(['2026-12-30', '2026-12-31']);
    expect(() => checkDate('2026-12-29', noon)).toThrow();
    expect(() => checkDate('2027-01-01', noon)).toThrow();
  });

  it('corrects a name once', async () => {
    const { id, certificate: c } = await pass();
    expect((await ask<Certificate>(certificate, 'PATCH', { id, name: 'Nethmi Silva' })).body).toMatchObject({
      name: 'Nethmi Silva',
      corrected: true,
    });
    expect((await ask(certificate, 'PATCH', { id, name: 'Somebody Else' })).body.error).toBe('corrected');
    expect((await ask<Certificate>(certificate, 'GET', { number: c!.number })).body.name).toBe('Nethmi Silva');
  });

  it('removes a certificate with the name, and does not bring it back', async () => {
    const { id, certificate: c } = await pass();
    expect((await ask(certificate, 'DELETE', { id })).status).toBe(200);
    expect((await ask(certificate, 'GET', { number: c!.number })).status).toBe(404);
    expect((await ask<Result>(finish, 'POST', { id })).body.certificate).toBeNull();
    expect(await rows("select 1 from sittings where name <> '' union all select 1 from certificates where name <> ''")).toEqual([]);
  });

  it('stops one address that asks too often, and no other', async () => {
    const send = (address?: string) => ask(report, 'POST', { place: '/aws', message: 'A mistake' }, 'report', address);
    for (let i = 0; i < 20; i++) expect((await send()).status).toBe(200);
    expect((await send()).body.error).toBe('too-often');
    expect((await send('5.6.7.8')).status).toBe(200);
  });

  it('shows the owner how the exams go', async () => {
    await pass(40);
    await pass(20);
    await begin();
    expect(await rows('select exam, started, finished, passed, average_percent::float as average from exam_overview')).toEqual([
      { exam: 'aws/beginner', started: 3, finished: 2, passed: 1, average: 75 },
    ]);
    const hard = await rows<{ asked: number; wrong_percent: string }>('select * from hard_questions');
    expect(hard.reduce((n, x) => n + x.asked, 0)).toBe(80);
    expect(Math.round(hard.reduce((n, x) => n + (x.asked * +x.wrong_percent) / 100, 0))).toBe(20);
  });
});

describe('progress on more than one device', () => {
  type All = {
    seen: Record<string, number[]>;
    best: Record<string, number>;
    certificates: Record<string, Certificate & { sitting: string }>;
  };
  const sync = (code: string, p: object) => ask<All>(progress, 'POST', { code, progress: p });
  const create = async (p: object) => (await ask<{ code: string }>(progress, 'PUT', { progress: p })).body.code;

  it('puts both devices together, and loses nothing', async () => {
    const code = await create({ seen: { 'aws/vpc': [0, 1] }, best: { 'aws/vpc': 2 } });
    expect(code).toMatch(/^([A-Z2-9]{4}-){2}[A-Z2-9]{4}$/);
    const phone = await sync(code.toLowerCase().replaceAll('-', ''), {
      seen: { 'aws/vpc': [1, 2], 'aws/s3': [0] },
      best: { 'aws/vpc': 1 },
    });
    expect(phone.body).toMatchObject({ seen: { 'aws/vpc': [0, 1, 2], 'aws/s3': [0] }, best: { 'aws/vpc': 2 } });
    expect((await sync(code, {})).body).toEqual(phone.body);
  });

  it('keeps the better certificate', async () => {
    const [low, high] = [await pass(30), await pass(38)];
    const code = await create({ exams: { 'aws/beginner': high.id } });
    for (const id of [low.id, high.id]) {
      const { certificates } = (await sync(code, { exams: { 'aws/beginner': id } })).body;
      expect(certificates['aws/beginner']).toMatchObject({ score: 95, sitting: high.id, number: high.certificate!.number });
    }
  });

  it('leaves out what the site could not have sent', async () => {
    const code = await create({
      seen: { 'aws/vpc': [0, 99, -1, 'x', 0.5], 'aws/nothing': [0], __proto__: [1] },
      best: { 'aws/vpc': 99, 'aws/s3': 'many' },
      exams: { 'aws/beginner': 'not an id', other: crypto.randomUUID() },
      extra: 'x',
    });
    expect((await sync(code, {})).body).toEqual({ seen: { 'aws/vpc': [0] }, best: {}, certificates: {} });
  });

  it('does not store the code, and forgets the copy when asked', async () => {
    const code = await create({});
    expect(JSON.stringify(await rows('select * from learners'))).not.toContain(code.replaceAll('-', ''));
    expect((await sync('AAAA-BBBB-CCCC', {})).status).toBe(404);
    expect((await ask(progress, 'DELETE', { code })).status).toBe(200);
    expect((await sync(code, {})).status).toBe(404);
  });
});

it('keeps reports', async () => {
  expect((await ask(report, 'POST', { place: '/aws/learn/vpc/2', lang: 'si', message: ' මෙතන වැරදියි ' })).status).toBe(200);
  expect(await rows('select place, lang, message from reports')).toEqual([
    { place: '/aws/learn/vpc/2', lang: 'si', message: 'මෙතන වැරදියි' },
  ]);
  expect((await ask(report, 'POST', { place: '/aws', message: 'x' })).body.error).toBe('message');
});
