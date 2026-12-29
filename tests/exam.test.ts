import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cloudList } from '../src/clouds';
import { loadExam, NEEDED, RULES, covers } from '../src/exams';
import { pdf } from '../src/lib/certificate';
import { draw, mark, rightAnswer } from '../src/lib/exam';

const SINHALA = /[\u0d80-\u0dff]/;
const code = (s: string) => [...s.matchAll(/`[^`]+`/g)].map((m) => m[0]).sort();

describe('exams', async () => {
  for (const c of cloudList)
    for (const [k, level] of c.levels.entries()) {
      const name = level.name.toLowerCase();
      const own = await loadExam(c.id, name);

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

      it(`${c.name} ${level.name} draws a full paper and marks it`, () => {
        const picks = draw(c, level.slugs, own);
        expect(picks.length).toBe(RULES.questions);
        expect(new Set(picks.map((p) => `${p.own}${p.slug}${p.n}`)).size).toBe(RULES.questions);
        for (const p of picks) expect([...p.order].sort()).toEqual([0, 1, 2, 3]);
        const all = picks.map((p) => rightAnswer(c, p));
        expect(mark(c, picks, all)).toMatchObject({ right: 40, passed: true });
        expect(
          mark(
            c,
            picks,
            all.map((a, i) => (i < NEEDED ? a : null)),
          ),
        ).toMatchObject({ right: 28, passed: true });
        expect(
          mark(
            c,
            picks,
            all.map((a, i) => (i < NEEDED - 1 ? a : (a + 1) % 4)),
          ),
        ).toMatchObject({ right: 27, passed: false });
      });
    }

  it('has no stray lines in the exam files', () => {
    const texts = cloudList.flatMap((c) => c.levels.map((l) => readFileSync(`src/exams/${c.id}-${l.name.toLowerCase()}.txt`, 'utf8')));
    expect(texts.join('\n')).not.toMatch(/^[^#Qq|=x!\n]/m);
  });
});

describe('certificate file', () => {
  it('is a PDF whose table of contents points at its parts', () => {
    const text = new TextDecoder('latin1').decode(pdf(new Uint8Array([255, 216, 255, 217]), 10, 7, ['Title (one)', 'සිංහල නම', 'A \\ B']));
    expect(text.startsWith('%PDF-1.4')).toBe(true);
    const offsets = [...text.matchAll(/^(\d{10}) 00000 n $/gm)].map((m) => +m[1]);
    expect(offsets.length).toBe(7);
    offsets.forEach((o, i) => expect(text.slice(o, o + 8)).toContain(`${i + 1} 0 obj`));
    expect(text).toContain('(Title \\(one\\))');
    expect(text.slice(+text.match(/startxref\n(\d+)/)![1]).startsWith('xref')).toBe(true);
  });
});
