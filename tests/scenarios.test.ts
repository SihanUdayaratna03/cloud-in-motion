import { describe, expect, it } from 'vitest';
import type { Both } from '../shared/exam';
import { cloudList } from '../src/clouds';
import { mark } from '../src/clouds/scenarios';
import { autoPlace, boardAnswers, inZone, NETWORKS, SLOTS, spotsFor } from '../src/lib/board';
import { scenarios as aws } from '../src/clouds/aws/scenarios';
import { scenarios as azure } from '../src/clouds/azure/scenarios';

const sets = { aws, azure };

/** Every text of a scenario, in both languages. */
const texts = (s: (typeof aws)[number]): Both[] => [
  s.title,
  s.who,
  s.brief,
  ...s.needs.map((n) => n.text),
  ...s.decisions.flatMap((d) => [d.ask, ...d.options.flatMap((o) => [o.text, o.why])]),
  ...Object.values(s.answer),
  ...Object.values(s.avoid),
];

describe.each(cloudList.map((c) => [c.id, c] as const))('%s design scenarios', (id, cloud) => {
  const list = sets[id];
  const names = new Set(cloud.services.map((s) => s.name));

  it('has scenarios at every level, with the same ids on both clouds', () => {
    expect([0, 1, 2].map((k) => list.filter((s) => s.level === k).length)).toEqual([2, 4, 4]);
    expect(new Set(list.map((s) => s.id)).size).toBe(list.length);
    expect(list.map((s) => s.id)).toEqual(aws.map((s) => s.id));
  });

  it.each(list.map((s) => [s.id, s]))('%s names only services that the notes have', (_, s) => {
    const used = [...Object.keys(s.answer), ...Object.keys(s.avoid), ...s.needs.flatMap((n) => n.all.flat())].filter(
      (x) => !x.startsWith('decision:'),
    );
    expect(used.filter((x) => !names.has(x))).toEqual([]);
  });

  it.each(list.map((s) => [s.id, s]))('%s has one right answer to each decision, and names only its own', (_, s) => {
    for (const d of s.decisions) expect(d.options.filter((o) => o.right)).toHaveLength(1);
    const asked = s.needs.flatMap((n) => n.all.flat()).filter((x) => x.startsWith('decision:'));
    expect(asked.filter((x) => !s.decisions.some((d) => `decision:${d.id}` === x))).toEqual([]);
  });

  it.each(list.map((s) => [s.id, s]))('%s has every text in English and in Sinhala', (_, s) => {
    for (const x of texts(s)) {
      expect(x.en.trim().length).toBeGreaterThan(1);
      expect(x.si).toMatch(/[\u0D80-\u0DFF]|^[A-Za-z0-9 &.,'’()-]+$/);
    }
  });

  it.each(list.map((s) => [s.id, s]))('%s gives the model design full marks, and nothing to an empty one', (_, s) => {
    const right = Object.fromEntries(s.decisions.map((d) => [d.id, d.options.findIndex((o) => o.right)]));
    const model = mark(s, new Set(Object.keys(s.answer)), right);
    expect(model.needs.filter((n) => !n.met).map((n) => n.need.text.en)).toEqual([]);
    expect(model).toMatchObject({ score: 100, passed: true, extra: [] });
    expect(mark(s, new Set(), {})).toMatchObject({ score: 0, passed: false });
  });

  it.each(list.map((s) => [s.id, s]))('%s builds the model design on the board, and the board answers its own decisions', (_, s) => {
    const names = Object.keys(s.answer);
    const placed = autoPlace(s, cloud, names);
    const network = names.some((n) => NETWORKS.has(n));
    // Every service of the model has a place, and no two share one.
    expect(names.filter((n) => !NETWORKS.has(n) && !placed.some((p) => p.name === n))).toEqual([]);
    expect(new Set(placed.map((p) => `${p.spot}:${p.slot}`)).size).toBe(placed.length);
    for (const p of placed) expect(SLOTS[p.spot][p.slot]).toBeDefined();
    if (!network) expect(placed.filter((p) => inZone(p.spot))).toEqual([]);
    const asked = Object.fromEntries(s.decisions.filter((d) => !d.board).map((d) => [d.id, d.options.findIndex((o) => o.right)]));
    const result = mark(s, new Set(names), { ...asked, ...boardAnswers(s, cloud, placed) });
    expect(result.score).toBe(100);
    // A database left in one zone, or in a public subnet, is caught.
    for (const d of s.decisions.filter((x) => x.board)) {
      const worse =
        d.board === 'db-private'
          ? placed.map((p) => (['RDS', 'Aurora'].includes(p.name) ? { ...p, spot: 'public-a' as const, slot: 1 } : p))
          : placed.filter((p) => p.spot.slice(-1) !== 'b');
      expect(d.options[boardAnswers(s, cloud, worse)[d.id]].right).toBeFalsy();
    }
  });

  it('has a place on the board for every service', () => {
    for (const sv of cloud.services) if (!NETWORKS.has(sv.name)) expect(spotsFor(sv).length).toBeGreaterThan(0);
  });

  it.each(list.map((s) => [s.id, s]))('%s takes points off for services nobody asked for', (_, s) => {
    const right = Object.fromEntries(s.decisions.map((d) => [d.id, d.options.findIndex((o) => o.right)]));
    const avoid = Object.keys(s.avoid);
    expect(avoid.filter((x) => x in s.answer)).toEqual([]);
    const result = mark(s, new Set([...Object.keys(s.answer), ...avoid]), right);
    expect(result.extra.sort()).toEqual(avoid.sort());
    expect(result.score).toBe(100 - 5 * avoid.length);
  });
});
