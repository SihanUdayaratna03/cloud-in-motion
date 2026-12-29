import { useSyncExternalStore } from 'react';
import type { Cloud } from '../clouds/types';
import { NEEDED, RULES, type ExamQuestion } from '../exams';

/** A question of the sitting: from the exam file, or from the quiz of a lesson. The words come later, in the current language. */
export interface Pick {
  own: boolean;
  slug: string;
  n: number;
  /** The order in which the answers appear. */
  order: number[];
}
export interface Sitting {
  name: string;
  /** The date of the exam, as 2026-12-30. */
  date: string;
  /** When the clock started, in milliseconds. */
  started: number;
  picks: Pick[];
  /** The chosen answer as its number in the file, or null. */
  answers: (number | null)[];
  flags: boolean[];
}
export interface Result {
  picks: Pick[];
  answers: (number | null)[];
  right: number;
  passed: boolean;
}
export interface Certificate {
  name: string;
  date: string;
  /** In percent. */
  score: number;
  number: string;
}
interface Saved {
  sitting: Record<string, Sitting | undefined>;
  result: Record<string, Result | undefined>;
  certificate: Record<string, Certificate | undefined>;
}

const KEY = 'cloud-in-motion-exams';
const listeners = new Set<() => void>();

function load(): Saved {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return { sitting: raw.sitting ?? {}, result: raw.result ?? {}, certificate: raw.certificate ?? {} };
  } catch {
    return { sitting: {}, result: {}, certificate: {} };
  }
}
let data: Saved = load();

function save(next: Saved) {
  data = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* Private mode: the exam lasts until the tab closes. */
  }
  listeners.forEach((l) => l());
}

export const useExams = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => data,
  );

const shuffle = <T>(list: T[]) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/** All practical questions of the level, and one each from ten of its lessons. */
export function draw(cloud: Cloud, slugs: string[], own: ExamQuestion[]): Pick[] {
  const practical = own.map((x, n): Pick => ({ own: true, slug: x.slug, n, order: shuffle(x.options.map((_, i) => i)) }));
  const lessons = shuffle(slugs)
    .slice(0, RULES.questions - practical.length)
    .map((slug): Pick => {
      const { quiz } = cloud.lessons.find((l) => l.slug === slug)!;
      const n = Math.floor(Math.random() * quiz.length);
      return { own: false, slug, n, order: shuffle(quiz[n].options.map((_, i) => i)) };
    });
  return shuffle([...practical, ...lessons]);
}

export const rightAnswer = (cloud: Cloud, p: Pick) => (p.own ? 0 : cloud.lessons.find((l) => l.slug === p.slug)!.quiz[p.n].answer);
export const endsAt = (s: Sitting) => s.started + RULES.minutes * 60_000;

export function mark(cloud: Cloud, picks: Pick[], answers: (number | null)[]): Result {
  const right = picks.filter((p, i) => answers[i] === rightAnswer(cloud, p)).length;
  return { picks, answers, right, passed: right >= NEEDED };
}

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const code = () => [...crypto.getRandomValues(new Uint8Array(6))].map((b) => LETTERS[b % LETTERS.length]).join('');

export function start(id: string, who: { name: string; date: string }, picks: Pick[]) {
  const sitting: Sitting = { ...who, started: Date.now(), picks, answers: picks.map(() => null), flags: picks.map(() => false) };
  save({ ...data, sitting: { ...data.sitting, [id]: sitting }, result: { ...data.result, [id]: undefined } });
}

const change = (id: string, edit: (s: Sitting) => Partial<Sitting>) => {
  const s = data.sitting[id];
  if (s) save({ ...data, sitting: { ...data.sitting, [id]: { ...s, ...edit(s) } } });
};
export const answer = (id: string, at: number, option: number) =>
  change(id, (s) => ({ answers: s.answers.map((a, i) => (i === at ? option : a)) }));
export const flag = (id: string, at: number) => change(id, (s) => ({ flags: s.flags.map((f, i) => (i === at ? !f : f)) }));

export function finish(id: string, cloud: Cloud, level: number) {
  const s = data.sitting[id];
  if (!s) return;
  const result = mark(cloud, s.picks, s.answers);
  const score = Math.round((result.right / s.picks.length) * 100);
  const before = data.certificate[id];
  // A second pass replaces the certificate only when it is better.
  const certificate =
    result.passed && score > (before?.score ?? 0)
      ? { name: s.name, date: s.date, score, number: `${cloud.id.toUpperCase()}-${level + 1}-${code()}` }
      : before;
  save({
    sitting: { ...data.sitting, [id]: undefined },
    result: { ...data.result, [id]: result },
    certificate: { ...data.certificate, [id]: certificate },
  });
}

export function rename(id: string, name: string) {
  const c = data.certificate[id];
  if (c && name.trim()) save({ ...data, certificate: { ...data.certificate, [id]: { ...c, name: name.trim() } } });
}
