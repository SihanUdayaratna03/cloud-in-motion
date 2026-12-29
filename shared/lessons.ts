import type { Cloud } from '../src/clouds/types';

/** What the server must know about each lesson, by exam. Keys look like aws/beginner. */
export const lessonFacts = (clouds: Cloud[]) =>
  `${JSON.stringify(
    Object.fromEntries(
      clouds.flatMap((c) =>
        c.levels.map((l) => [
          `${c.id}/${l.name.toLowerCase()}`,
          Object.fromEntries(
            l.slugs.map((slug) => {
              const { steps, quiz } = c.lessons.find((x) => x.slug === slug)!;
              return [slug, { steps: steps.length, answers: quiz.map((q) => q.answer), choices: quiz.map((q) => q.options.length) }];
            }),
          ),
        ]),
      ),
    ),
  )}\n`;
