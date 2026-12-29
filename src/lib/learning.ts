import type { Cloud } from '../clouds/types';

export type Done = 'done' | 'started' | 'new';

/** The id of the exam of a level, as aws/beginner. */
export const examId = (cloud: Cloud, level: number) => `${cloud.id}/${cloud.levels[level].name.toLowerCase()}`;

/** How far somebody is with one lesson. */
export function lessonState(cloud: Cloud, slug: string, seen: Record<string, number[]>) {
  const lesson = cloud.lessons.find((l) => l.slug === slug)!;
  const n = Math.min(seen[`${cloud.id}/${slug}`]?.length ?? 0, lesson.steps.length);
  const all = lesson.steps.length;
  return { lesson, n, all, state: (n >= all ? 'done' : n ? 'started' : 'new') as Done };
}

/** How many lessons of a level are finished. */
export function levelDone(cloud: Cloud, level: number, seen: Record<string, number[]>) {
  const slugs = cloud.levels[level].slugs;
  return { n: slugs.filter((s) => lessonState(cloud, s, seen).state === 'done').length, all: slugs.length };
}
