import { describe, expect, it } from 'vitest';
import { visibleAt } from '../src/engine/scene';
import { flowPath, linkPoints } from '../src/engine/iso';
import { cloudList, clouds } from '../src/clouds';
import { twins } from '../src/clouds/twins';

for (const site of cloudList) {
  const slugs = site.lessons.map((l) => l.slug);

  describe(`${site.name} lessons`, () => {
    it('have unique addresses', () => expect(new Set(slugs).size).toBe(slugs.length));

    for (const l of site.lessons) {
      describe(l.title, () => {
        const ids = [...l.scene.plates, ...l.scene.nodes, ...l.scene.links].map((x) => x.id);
        const nodes = l.scene.nodes.map((n) => n.id);

        it('only names things that exist', () => {
          expect(new Set(ids).size).toBe(ids.length);
          l.scene.links.forEach((k) => linkPoints(l.scene, k));
          for (const s of l.steps) {
            for (const id of [...(s.add ?? []), ...(s.drop ?? [])]) expect(ids, `${s.title}: ${id}`).toContain(id);
            for (const id of [...(s.focus ?? []), ...(s.down ?? []), ...Object.keys(s.notes ?? {})])
              expect(nodes, `${s.title}: ${id}`).toContain(id);
            s.flows?.forEach((f) => flowPath(l.scene, f.path));
          }
        });

        it('only animates and points at things on screen', () => {
          l.steps.forEach((s, i) => {
            const on = visibleAt(l.scene, l.steps, i);
            expect(on.size, s.title).toBeGreaterThan(0);
            for (const f of s.flows ?? []) for (const p of f.path) expect([...on], `${s.title}: ${p}`).toContain(p.replace(/^-/, ''));
            for (const id of [...(s.focus ?? []), ...(s.down ?? []), ...Object.keys(s.notes ?? {})])
              expect([...on], `${s.title}: ${id}`).toContain(id);
          });
        });

        it('flows run in one unbroken line', () => {
          for (const s of l.steps)
            for (const f of s.flows ?? []) {
              let at: string | undefined;
              for (const p of f.path) {
                const k = l.scene.links.find((x) => x.id === p.replace(/^-/, ''))!;
                const [a, b] = p.startsWith('-') ? [k.to, k.from] : [k.from, k.to];
                if (at) expect(a, `${s.title}: ${f.path.join(' ')}`).toBe(at);
                at = b;
              }
            }
        });

        it('ends with a recap and has fair questions', () => {
          expect(l.steps[l.steps.length - 1].kind).toBe('Recap');
          expect(l.quiz.length).toBeGreaterThanOrEqual(3);
          for (const q of l.quiz) {
            expect(new Set(q.options).size).toBe(4);
            expect(q.options[q.answer]).toBeTruthy();
          }
        });
      });
    }
  });

  describe(`${site.name} map and reference`, () => {
    it('opens a real lesson from every place on the map', () => {
      for (const slug of Object.values(site.home.places)) expect(slugs).toContain(slug);
      const nodes = site.home.scene.nodes.map((n) => n.id);
      for (const id of Object.keys(site.home.places)) expect(nodes).toContain(id);
      site.home.flows.forEach((f) => flowPath(site.home.scene, f.path));
    });
    it('links services to real lessons', () => {
      for (const s of site.services) if (s.lesson) expect(slugs, s.name).toContain(s.lesson);
    });
  });
}

describe('comparing the clouds', () => {
  it('uses each lesson in one pair at most', () => {
    for (const id of ['aws', 'azure'] as const) {
      const used = twins.map((t) => t[id].lesson);
      expect(new Set(used).size).toBe(used.length);
    }
  });
  it('lists every service once', () => {
    for (const c of cloudList) {
      const names = c.services.map((s) => s.name);
      expect(
        names.filter((n, i) => names.indexOf(n) !== i),
        c.name,
      ).toEqual([]);
    }
  });

  it('points at real lessons on both sides', () => {
    for (const t of twins)
      for (const id of ['aws', 'azure'] as const)
        expect(
          clouds[id].lessons.map((l) => l.slug),
          t.idea,
        ).toContain(t[id].lesson);
  });
});
