import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { cloudList } from '../src/clouds';
import { lessonIcons } from '../src/clouds/lesson-icons';
import { ICONS } from '../src/engine/icons';

const inPictures = cloudList
  .flatMap((c) => [c.home.scene, ...c.lessons.map((l) => l.scene)])
  .flatMap((s) => s.nodes.flatMap((n) => n.icon ?? []));

it('has every icon that a picture asks for', () => {
  expect([...new Set(inPictures)].filter((n) => !ICONS[n])).toEqual([]);
});

it('gives each service its own icon', () => {
  for (const c of cloudList) {
    const names = c.services.map((s) => s.icon);
    expect(names.filter((n) => !ICONS[n])).toEqual([]);
    expect(new Set(names).size).toBe(names.length);
  }
});

it('gives each lesson an icon, and draws none for a lesson that is gone', () => {
  const slugs = new Set(cloudList.flatMap((c) => c.lessons.map((l) => l.slug)));
  expect(Object.keys(lessonIcons).sort()).toEqual([...slugs].sort());
  expect(Object.values(lessonIcons).filter((l) => !ICONS[l.icon])).toEqual([]);
});

it('ships the licence of the icon set', () => {
  expect(readFileSync('public/licenses.txt', 'utf8')).toMatch(/Tabler Icons[\s\S]*MIT License/);
});
