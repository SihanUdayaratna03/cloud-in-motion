import { useSyncExternalStore } from 'react';
import type { Certificate, Item, Kept, Paper, Result } from '../../shared/exam';
import { call, codeOf } from './api';

export interface Sitting {
  /** Given by the server. Whoever has it can answer this exam, so it stays in this browser. */
  id: string;
  name: string;
  /** When the time is over, by the clock of this device. */
  ends: number;
  items: Item[];
  /** The chosen answer as its place in the order shown, or null. */
  answers: (number | null)[];
  flags: boolean[];
}
/** The last result, with the paper it belongs to. */
export interface Marked extends Result {
  items: Item[];
}
interface Saved {
  sitting: Record<string, Sitting | undefined>;
  result: Record<string, Marked | undefined>;
  certificate: Record<string, Kept | undefined>;
}

const KEY = 'cloud-in-motion-papers';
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
const put = (id: string, part: { sitting?: Sitting | null; result?: Marked | null; certificate?: Kept | null }) => {
  const next = { ...data };
  for (const [key, value] of Object.entries(part))
    Object.assign(next, { [key]: { ...next[key as keyof Saved], [id]: value ?? undefined } });
  save(next);
};

export const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
export const useExams = () => useSyncExternalStore(subscribe, () => data);
export const examsNow = () => data;
/** Empties the papers and certificates of this browser, for example when their owner signs out. */
export const forgetExams = () => save({ sitting: {}, result: {}, certificate: {} });

/** Asks the server for a paper. The clock starts when it arrives. */
export async function start(id: string, name: string, date: string) {
  const paper = await call<Paper>('POST', 'exam/start', { exam: id, name, date });
  put(id, {
    result: null,
    sitting: {
      id: paper.id,
      name,
      ends: Date.now() + paper.left,
      items: paper.items,
      answers: paper.items.map(() => null),
      flags: paper.items.map(() => false),
    },
  });
}

/* The answers go to the server a few seconds after each change, so that they count even if this browser never comes back. */
let waiting: { sitting: Sitting; timer: ReturnType<typeof setTimeout> } | undefined;
function send(closing = false) {
  if (!waiting) return;
  const { sitting, timer } = waiting;
  clearTimeout(timer);
  waiting = undefined;
  // A failure here is harmless: the next change, or handing in, sends all answers again.
  call('POST', 'exam/save', { id: sitting.id, answers: sitting.answers }, { keepalive: closing }).catch(() => {});
}
if (typeof document !== 'undefined')
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') send(true);
  });

export function answer(id: string, at: number, option: number) {
  const s = data.sitting[id];
  if (!s) return;
  const sitting = { ...s, answers: s.answers.map((a, i) => (i === at ? option : a)) };
  put(id, { sitting });
  if (waiting) clearTimeout(waiting.timer);
  waiting = { sitting, timer: setTimeout(send, 5_000) };
}
export function flag(id: string, at: number) {
  const s = data.sitting[id];
  if (s) put(id, { sitting: { ...s, flags: s.flags.map((f, i) => (i === at ? !f : f)) } });
}

/** Hands in the exam. Says why it did not work, or nothing. */
export async function finish(id: string): Promise<string | undefined> {
  const s = data.sitting[id];
  if (!s) return;
  if (waiting) clearTimeout(waiting.timer);
  waiting = undefined;
  try {
    const result = await call<Result>('POST', 'exam/finish', { id: s.id, answers: s.answers });
    const before = data.certificate[id];
    // A second pass replaces the certificate only when it is better.
    const better = result.certificate && result.certificate.score > (before?.score ?? 0);
    put(id, {
      sitting: null,
      result: { ...result, items: s.items },
      certificate: better ? { ...result.certificate!, sitting: s.id } : (before ?? null),
    });
  } catch (e) {
    const code = codeOf(e);
    if (code === 'unknown') put(id, { sitting: null });
    return code;
  }
}

export async function correctName(id: string, name: string) {
  const c = data.certificate[id]!;
  const next = await call<Certificate>('PATCH', 'certificate', { id: c.sitting, name });
  put(id, { certificate: { ...next, sitting: c.sitting } });
}
export async function removeCertificate(id: string) {
  await call('DELETE', 'certificate', { id: data.certificate[id]!.sitting });
  put(id, { certificate: null, result: null });
}

/** Takes over what the server knows. A certificate that is newer than the question to the server stays. */
export function takeCertificates(found: Record<string, Kept>, asked: Record<string, Kept>) {
  const next = { ...found };
  for (const [k, c] of Object.entries(data.certificate))
    if (c && c.sitting !== asked[k]?.sitting && c.score > (found[k]?.score ?? 0)) next[k] = c;
  const same = Object.keys({ ...next, ...data.certificate }).every((k) => JSON.stringify(next[k]) === JSON.stringify(data.certificate[k]));
  if (!same) save({ ...data, certificate: next });
}
