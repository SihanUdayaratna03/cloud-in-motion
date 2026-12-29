import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { covers, LEVELS, NEEDED, RULES } from '../shared/exam';
import { lessonFacts } from '../shared/lessons';
import { cloudList } from '../src/clouds';
import { pdf } from '../src/lib/certificate';

describe('exams', () => {
  it('tells the server about the lessons as they are now. If not, run `npm run lessons`', () => {
    expect(readFileSync('public/lessons.json', 'utf8') === lessonFacts(cloudList)).toBe(true);
  });
  it('has an exam for every level', () => {
    for (const c of cloudList) {
      expect(c.levels.map((l) => l.name)).toEqual(LEVELS);
      expect(covers[c.id].every((x) => x.length > 40)).toBe(true);
      // Ten questions of each paper come from ten different lessons.
      for (const l of c.levels) expect(l.slugs.length).toBeGreaterThanOrEqual(RULES.questions - RULES.practical);
    }
  });
  it('needs 28 right answers', () => expect(NEEDED).toBe(28));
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
