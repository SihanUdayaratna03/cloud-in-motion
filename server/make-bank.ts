import { readFileSync } from 'node:fs';
import type { Cloud } from '../src/clouds/types.js';
import type { Bank } from './bank.js';
import { readExam } from './read-exam.js';

/** Everything the server needs to set a paper and mark it, made from the lessons and the exam files. */
export function makeBank(clouds: Cloud[]): Bank {
  return Object.fromEntries(
    clouds.flatMap((c) =>
      c.levels.map((l) => {
        const id = `${c.id}/${l.name.toLowerCase()}`;
        const lessons = Object.fromEntries(
          l.slugs.map((slug) => {
            const { steps, quiz } = c.lessons.find((x) => x.slug === slug)!;
            return [slug, { steps: steps.length, answers: quiz.map((q) => q.answer), choices: quiz.map((q) => q.options.length) }];
          }),
        );
        return [id, { own: readExam(readFileSync(`server/exams/${c.id}-${l.name.toLowerCase()}.txt`, 'utf8')), lessons }];
      }),
    ),
  );
}

export const printBank = (bank: Bank) =>
  `// Made by \`npm run bank\` from server/exams and the lessons. Do not edit.\nexport const bank = ${JSON.stringify(bank)};\n`;
