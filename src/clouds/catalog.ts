import type { Cat } from '../engine/types';
import type { Level, Service } from './types';
import type { Lesson } from '../engine/types';

/**
 * Reads a service list. "# Area | category" starts a group, then one service on each line:
 * "Name | what it is for | closest match on the other cloud | lesson (optional)".
 */
export function readCatalog(text: string): Service[] {
  let area = '';
  let cat: Cat = 'neutral';
  const out: Service[] = [];
  for (const line of text.split('\n').map((l) => l.trim())) {
    if (!line) continue;
    if (line.startsWith('#')) {
      const [a, c] = line.slice(1).split('|');
      area = a.trim();
      cat = c.trim() as Cat;
      continue;
    }
    const [name, what, twin, lesson] = line.split('|').map((x) => x.trim());
    out.push({ name, area, cat, what, when: '', twin: twin || 'No direct match', lesson: lesson || undefined });
  }
  return out;
}

/** Puts lessons in the order the levels ask for, and complains if one is missing or listed twice. */
export function arrange(levels: Level[], lessons: Lesson[]): Lesson[] {
  const order = levels.flatMap((l) => l.slugs);
  const extra = lessons.filter((l) => !order.includes(l.slug)).map((l) => l.slug);
  if (extra.length || new Set(order).size !== order.length)
    throw new Error(`Check the levels: ${extra.join(', ') || 'a lesson is listed twice'}`);
  return order.map((slug) => {
    const hit = lessons.find((l) => l.slug === slug);
    if (!hit) throw new Error(`No lesson called ${slug}`);
    return hit;
  });
}
