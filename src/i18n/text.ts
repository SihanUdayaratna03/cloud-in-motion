/**
 * Lessons in another language are plain text files, so that anybody can correct a sentence.
 * The scene, the animation and the commands come from the English lesson. One line is one thing,
 * and the first characters say what it is:
 *
 *   # address of the lesson          ## title of the next step
 *   T title                          + one item of a numbered list
 *   B one-line description           [ comparison title | item | item
 *   L goal | goal | goal             - one point of the recap
 *   $ note above the command         > everyday comparison
 *   @ note | note                    labels in the picture, in the English order
 *   ? question   = right answer   x wrong answer   ! reason
 *
 * Any other line is a paragraph.
 */
import type { Lesson, Question, Step } from '../engine/types';

export interface StepText {
  title: string;
  body: string[];
  list: string[];
  compare: { title: string; items: string[] }[];
  points: string[];
  notes: string[];
  cmd?: string;
  plain?: string;
}
export interface LessonText {
  title: string;
  blurb: string;
  learn: string[];
  steps: StepText[];
  quiz: Question[];
}

const parts = (s: string) => s.split('|').map((x) => x.trim());

export function readLessons(text: string): Record<string, LessonText> {
  const out: Record<string, LessonText> = {};
  let l!: LessonText;
  let s!: StepText;
  let q!: Question;
  for (const line of text.split('\n').map((x) => x.trim())) {
    if (!line) continue;
    const [, mark, rest] = line.match(/^(##|[#TBL+[$>@?=x!-]) (.*)$/) ?? [];
    if (mark === '#') out[rest] = l = { title: '', blurb: '', learn: [], steps: [], quiz: [] };
    else if (mark === 'T') l.title = rest;
    else if (mark === 'B') l.blurb = rest;
    else if (mark === 'L') l.learn = parts(rest);
    else if (mark === '##') l.steps.push((s = { title: rest, body: [], list: [], compare: [], points: [], notes: [] }));
    else if (mark === '+') s.list.push(rest);
    else if (mark === '[') s.compare.push({ title: parts(rest)[0], items: parts(rest).slice(1) });
    else if (mark === '-') s.points.push(rest);
    else if (mark === '>') s.plain = rest;
    else if (mark === '$') s.cmd = rest;
    else if (mark === '@') s.notes = parts(rest);
    else if (mark === '?') l.quiz.push((q = { q: rest, options: [], answer: 0, why: '' }));
    else if (mark === '=') q.options.unshift(rest);
    else if (mark === 'x') q.options.push(rest);
    else if (mark === '!') q.why = rest;
    else s.body.push(line);
  }
  return out;
}

const applyStep = (en: Step, x: StepText): Step => ({
  ...en,
  title: x.title,
  body: x.body,
  list: en.list && x.list,
  compare: en.compare && x.compare,
  points: en.points && x.points,
  plain: en.plain && x.plain,
  cmd: en.cmd && { ...en.cmd, note: x.cmd ?? en.cmd.note },
  notes: en.notes && Object.fromEntries(Object.keys(en.notes).map((id, i) => [id, x.notes[i] ?? en.notes![id]])),
});

export const applyLesson = (en: Lesson, x: LessonText): Lesson => ({
  ...en,
  title: x.title,
  blurb: x.blurb,
  learn: x.learn,
  steps: en.steps.map((s, i) => (x.steps[i] ? applyStep(s, x.steps[i]) : s)),
  quiz: x.quiz,
});
