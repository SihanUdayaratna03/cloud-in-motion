/**
 * Every exam has 30 practical questions of its own, in a text file in `server/exams`, and takes 10 more
 * from the lessons of the level. The files stay on the server. One line is one thing:
 *
 *   # lesson it belongs to      Q question in English      q the same in Sinhala
 *   | a line of output, code or settings, shown as it is
 *   = right answer      x wrong answer      ! reason
 *
 * Answers and reasons hold both languages, with || between them. Without || the text is a command
 * or a name that is the same in every language.
 *
 * After a change, run `npm run bank`. It puts the questions into the file that the server reads.
 */
import type { Both } from '../shared/exam.js';

export interface ExamQuestion {
  slug: string;
  q: Both;
  code?: string;
  /** The first one is right. They are shuffled when somebody sits the exam. */
  options: Both[];
  why: Both;
}

const both = (s: string): Both => {
  const [en, si = en] = s.split(' || ').map((x) => x.trim());
  return { en, si };
};

export function readExam(text: string): ExamQuestion[] {
  const out: ExamQuestion[] = [];
  let x!: ExamQuestion;
  for (const line of text.split('\n')) {
    const mark = line[0];
    const rest = line.slice(2);
    if (mark === '#') out.push((x = { slug: rest.trim(), q: { en: '', si: '' }, options: [], why: { en: '', si: '' } }));
    else if (mark === 'Q') x.q.en = rest.trim();
    else if (mark === 'q') x.q.si = rest.trim();
    else if (mark === '|') x.code = x.code === undefined ? rest : `${x.code}\n${rest}`;
    else if (mark === '=') x.options.unshift(both(rest));
    else if (mark === 'x') x.options.push(both(rest));
    else if (mark === '!') x.why = both(rest);
  }
  return out;
}
