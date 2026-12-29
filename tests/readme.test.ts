import { existsSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { cloudList } from '../src/clouds';

const readme = readFileSync('README.md', 'utf8');

test('the README lists every lesson, and only lessons that exist', () => {
  const found = new Set([...readme.matchAll(/vercel\.app\/(aws|azure)\/learn\/([\w-]+)\)/g)].map((m) => `${m[1]}/${m[2]}`));
  const real = new Set(cloudList.flatMap((c) => c.lessons.map((l) => `${c.id}/${l.slug}`)));
  expect([...found].sort()).toEqual([...real].sort());
});

test('the README counts lessons and services as they are', () => {
  const count = (f: (c: (typeof cloudList)[number]) => number) => cloudList.reduce((n, c) => n + f(c), 0);
  expect(readme).toContain(`${count((c) => c.lessons.length)} animated lessons`);
  expect(readme).toContain(`${count((c) => c.services.length)} services`);
});

test('every picture in the README is in the repository', () => {
  const pictures = [...readme.matchAll(/(?:src|srcset)="(docs\/[^"]+)"/g)].map((m) => m[1]);
  expect(pictures.filter((p) => !existsSync(p))).toEqual([]);
});
