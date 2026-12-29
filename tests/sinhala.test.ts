import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { cloudList } from '../src/clouds';
import { areas } from '../src/clouds/notes';
import { twins } from '../src/clouds/twins';
import { translate } from '../src/i18n';
import { si } from '../src/i18n/si';
import { MISSIONS, simulate } from '../src/lib/sim';

const sources = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? sources(join(dir, f.name)) : [join(dir, f.name)]));

/** Text passed straight to t(), including both halves of a choice such as t(on ? 'A' : 'B'). */
const called = sources('src')
  .filter((f) => f.endsWith('.tsx') || f.endsWith('map.ts'))
  .flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/\bt\(\s*((?:[^'()]*\?\s*)?'(?:[^'\\]|\\.)*'(?:\s*:\s*'(?:[^'\\]|\\.)*')?)/g)])
  .flatMap((m) => [...m[1].matchAll(/'((?:[^'\\]|\\.)*)'/g)].map((x) => x[1].replace(/\\'/g, "'")))
  .filter((s) => s.length > 2);

const fromData = cloudList.flatMap((c) => [
  c.home.headline,
  c.home.lead,
  c.commandsNote,
  ...c.levels.flatMap((l) => [l.name, l.about]),
  ...c.lessons.flatMap((l) => [l.group, ...l.steps.map((s) => s.kind)]),
]);
const fromAreas = areas.flatMap((a) => [a.name, a.about]);
const fromModel = MISSIONS.flatMap((m) => [m.title, m.hint]);
for (const servers of [1, 2])
  for (let bits = 0; bits < 2 ** 8; bits++) {
    const on = (n: number) => !!(bits & (1 << n));
    for (const rps of [300, 10000]) {
      const design = { servers, zones: on(0) ? 2 : 1, lb: on(1), autoscale: on(2), cdn: on(3), cache: on(4), standby: on(5) };
      const r = simulate(design, { server: on(6), zone: on(7), db: false }, rps);
      fromModel.push(r.why, ...r.weak);
    }
  }

const values = (s: string) => [...s.matchAll(/\{\w+\}/g)].map((m) => m[0]).sort();
const code = (s: string) => [...s.matchAll(/`[^`]+`/g)].map((m) => m[0]).sort();

describe('Sinhala interface', () => {
  it('covers every sentence', () => {
    const missing = [...new Set([...called, ...fromData, ...fromAreas, ...fromModel])].filter((s) => !(s in si.ui));
    expect(missing).toEqual([]);
  });
  it('keeps the same values', () => {
    for (const [en, text] of Object.entries(si.ui)) expect(values(text), en).toEqual(values(en));
  });
  it('covers the notes on every service', () => {
    for (const c of cloudList) expect(Object.keys(si.notes[c.id]).sort()).toEqual(c.services.map((s) => s.name).sort());
  });
  it('covers the glossary, the commands and the pairs', () => {
    for (const c of cloudList) {
      expect(Object.keys(si.glossary[c.id]).sort()).toEqual(c.glossary.map((g) => g.term).sort());
      expect(si.commands[c.id].length).toBe(c.commands.length);
    }
    expect(Object.keys(si.twins).sort()).toEqual(twins.map((x) => x.aws.lesson).sort());
  });
});

describe('Sinhala lessons', () => {
  const made = translate(si).clouds;
  for (const c of cloudList) {
    it(`has no lesson for ${c.name} that English lacks`, () => {
      const slugs = c.lessons.map((l) => l.slug);
      for (const slug of Object.keys(si.lessons[c.id])) expect(slugs).toContain(slug);
    });
    for (const l of c.lessons) {
      const x = si.lessons[c.id][l.slug];
      it(`${c.name}: ${l.title}`, () => {
        expect(x, 'has no Sinhala text yet').toBeTruthy();
        expect(x.learn.length).toBe(l.learn.length);
        expect(x.steps.length).toBe(l.steps.length);
        expect(new Set(x.steps.map((s) => s.title)).size).toBe(l.steps.length);
        l.steps.forEach((s, i) => {
          const y = x.steps[i];
          expect(y.body.length, s.title).toBeGreaterThan(0);
          expect(y.list.length, `${s.title}: list`).toBe(s.list?.length ?? 0);
          expect(y.points.length, `${s.title}: points`).toBe(s.points?.length ?? 0);
          expect(
            y.compare.map((p) => p.items.length),
            `${s.title}: comparison`,
          ).toEqual(s.compare?.map((p) => p.items.length) ?? []);
          expect(!!y.plain, `${s.title}: everyday comparison`).toBe(!!s.plain);
          expect(!!y.cmd, `${s.title}: command`).toBe(!!s.cmd);
          expect(y.notes.length, `${s.title}: notes`).toBe(Object.keys(s.notes ?? {}).length);
          expect(code([...y.body, ...y.list].join(' ')), `${s.title}: code`).toEqual(code([...s.body, ...(s.list ?? [])].join(' ')));
        });
        expect(x.quiz.length).toBe(l.quiz.length);
        for (const q of x.quiz) {
          expect(new Set(q.options).size, q.q).toBe(4);
          expect(q.why, q.q).toBeTruthy();
        }
        expect(made[c.id].lessons.find((m) => m.slug === l.slug)!.title).toBe(x.title);
      });
    }
  }
});
