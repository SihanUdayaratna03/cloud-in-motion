import type { Lesson } from '../engine/types';
import type { Level } from './types';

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
