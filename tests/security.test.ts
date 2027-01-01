import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import vercel from '../vercel.json' with { type: 'json' };

const headers = Object.fromEntries(vercel.headers[0].headers.map((h) => [h.key, h.value]));
const policy = Object.fromEntries(
  headers['Content-Security-Policy'].split('; ').map((rule) => {
    const [name, ...rest] = rule.split(' ');
    return [name, rest.join(' ')];
  }),
);

it('runs only its own scripts, and talks only to its own API', () => {
  expect(policy).toMatchObject({
    'default-src': "'none'",
    'script-src': "'self'",
    'style-src': "'self'",
    'connect-src': "'self' https://cloud-in-motion-api.vercel.app",
    'base-uri': "'none'",
    'frame-ancestors': "'none'",
    'form-action': "'self'",
    'require-trusted-types-for': "'script'",
    'trusted-types': "'none'",
  });
  expect(headers['Content-Security-Policy']).not.toMatch(/unsafe|\*|http:/);
});

it('sends the other headers that protect a visitor', () => {
  expect(headers).toMatchObject({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Cross-Origin-Opener-Policy': 'same-origin',
  });
  expect(Number(/max-age=(\d+)/.exec(headers['Strict-Transport-Security'])?.[1])).toBeGreaterThanOrEqual(31_536_000);
});

it('never turns text into HTML or code', () => {
  const files = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((f) => /\.tsx?$/.test(f) && !/^(clouds|i18n)\b/.test(f));
  expect(files.length).toBeGreaterThan(30);
  for (const f of files)
    expect(readFileSync(`src/${f}`, 'utf8'), f).not.toMatch(
      /dangerouslySetInnerHTML|\.(?:inner|outer)HTML|insertAdjacentHTML|document\.write|\beval\(|new Function/,
    );
});

it('names every GitHub action by its commit', () => {
  const used = [...readFileSync('.github/workflows/checks.yml', 'utf8').matchAll(/uses: (\S+)/g)].map((m) => m[1]);
  expect(used.length).toBeGreaterThan(0);
  for (const u of used) expect(u).toMatch(/@[0-9a-f]{40}$/);
});
