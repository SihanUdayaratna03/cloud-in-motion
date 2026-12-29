import type { ExamQuestion } from './read-exam.js';

/** Keys look like aws/beginner. */
export type Bank = Record<
  string,
  {
    own: ExamQuestion[];
    /** Per lesson of the level: how many steps it has, and the right answer to each of its questions. */
    lessons: Record<string, { steps: number; answers: number[]; choices: number[] }>;
  }
>;
export const bank: Bank;
