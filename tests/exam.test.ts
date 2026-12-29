import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { covers, NEEDED, RULES } from '../shared/exam';
import { bank } from '../server/bank';
import { draw, items } from '../server/exam';
import { makeBank, printBank } from '../server/make-bank';
import { cloudList } from '../src/clouds';
import { pdf } from '../src/lib/certificate';

const SINHALA = /[\u0d80-\u0dff]/;
const code = (s: string) => [...s.matchAll(/`[^`]+`/g)].map((m) => m[0]).sort();

describe('exams', () => {
  it('uses the questions as they are in the files. If not, run `npm run bank`', () => {
    expect(readFileSync('server/bank.js', 'utf8') === printBank(makeBank(cloudList))).toBe(true);
  });

  for (const c of cloudList)
    for (const [k, level] of c.levels.entries()) {
      const id = `${c.id}/${level.name.toLowerCase()}`;
      const { own } = bank[id];

      it(`${c.name} ${level.name} has the promised questions, about every lesson`, () => {
        expect(own.length).toBe(RULES.practical);
        expect(new Set(own.map((x) => x.q.en)).size).toBe(own.length);
        for (const x of own) expect(level.slugs, x.q.en).toContain(x.slug);
        const about = new Set(own.map((x) => x.slug));
        expect(level.slugs.filter((s) => !about.has(s)).length).toBeLessThanOrEqual(2);
        expect(covers[c.id][k]).toBeTruthy();
      });

      it(`${c.name} ${level.name} is complete in both languages`, () => {
        for (const x of own) {
          expect(x.options.length, x.q.en).toBe(4);
          for (const lang of ['en', 'si'] as const) expect(new Set(x.options.map((o) => o[lang])).size, x.q.en).toBe(4);
          expect(x.q.si, x.q.en).toMatch(SINHALA);
          expect(x.why.si, x.q.en).toMatch(SINHALA);
          for (const text of [x.q.en, x.why.en, ...x.options.map((o) => o.en)]) expect(text).not.toMatch(SINHALA);
          for (const both of [x.q, x.why, ...x.options]) expect(code(both.si), both.en).toEqual(code(both.en));
        }
      });

      it(`${c.name} ${level.name} does not give answers away by their length`, () => {
        const longest = own.filter((x) => x.options.slice(1).every((o) => o.en.length < x.options[0].en.length));
        expect(longest.length).toBeLessThanOrEqual(RULES.practical * 0.45);
      });

      it(`${c.name} ${level.name} sets a full paper that hides the answers`, () => {
        const picks = draw(id);
        expect(picks.length).toBe(RULES.questions);
        expect(new Set(picks.map((p) => `${p.own}${p.slug}${p.n}`)).size).toBe(RULES.questions);
        for (const p of picks) {
          expect([...p.order].sort()).toEqual(p.order.map((_, i) => i));
          const answer = p.own ? 0 : c.lessons.find((l) => l.slug === p.slug)!.quiz[p.n].answer;
          expect(p.order[p.right]).toBe(answer);
        }
        const paper = items(id, picks);
        expect(JSON.stringify(paper)).not.toMatch(/"(right|why|answer)"/);
        for (const x of paper) if (x.own) expect(Object.keys(x)).not.toContain('order');
      });
    }

  it('puts the right answer in every place', () => {
    const places = Array.from({ length: 20 }, () => draw('aws/beginner')).flatMap((x) => x.map((p) => p.right));
    for (const at of [0, 1, 2, 3]) expect(places.filter((p) => p === at).length).toBeGreaterThan(100);
  });
  it('needs 28 right answers', () => expect(NEEDED).toBe(28));
  it('has no stray lines in the exam files', () => {
    const texts = cloudList.flatMap((c) => c.levels.map((l) => readFileSync(`server/exams/${c.id}-${l.name.toLowerCase()}.txt`, 'utf8')));
    expect(texts.join('\n')).not.toMatch(/^[^#Qq|=x!\n]/m);
  });
});

describe('certificate file', () => {
  it('is a PDF whose table of contents points at its parts', () => {
    const file = pdf(new Uint8Array([255, 216, 255, 217]), 10, 7, ['Title (one)', 'සිංහල නම', 'A \\ B'], 'https://example.com/a');
    const text = new TextDecoder('latin1').decode(file);
    expect(text.startsWith('%PDF-1.4')).toBe(true);
    const offsets = [...text.matchAll(/^(\d{10}) 00000 n $/gm)].map((m) => +m[1]);
    expect(offsets.length).toBe(8);
    offsets.forEach((o, i) => expect(text.slice(o, o + 8)).toContain(`${i + 1} 0 obj`));
    expect(text).toContain('(Title \\(one\\))');
    expect(text).toContain('/URI (https://example.com/a)');
    expect(text.slice(+text.match(/startxref\n(\d+)/)![1]).startsWith('xref')).toBe(true);
  });
});
