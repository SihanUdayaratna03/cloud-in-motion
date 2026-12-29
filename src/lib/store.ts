import { useSyncExternalStore } from 'react';

interface Saved {
  /** Steps seen, per lesson. Keys look like aws/vpc. */
  seen: Record<string, number[]>;
  /** Best practice score, per lesson. */
  best: Record<string, number>;
}

const KEY = 'cloud-in-motion';
const listeners = new Set<() => void>();

function load(): Saved {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return { seen: raw.seen ?? {}, best: raw.best ?? {} };
  } catch {
    return { seen: {}, best: {} };
  }
}

let data: Saved = load();

function save(next: Saved) {
  data = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* Private mode: progress lasts until the tab closes. */
  }
  listeners.forEach((l) => l());
}

export const markSeen = (slug: string, step: number) => {
  const seen = data.seen[slug] ?? [];
  if (!seen.includes(step)) save({ ...data, seen: { ...data.seen, [slug]: [...seen, step] } });
};

export const markScore = (slug: string, score: number) => {
  if (score > (data.best[slug] ?? -1)) save({ ...data, best: { ...data.best, [slug]: score } });
};

export const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
export const useProgress = () => useSyncExternalStore(subscribe, () => data);
export const progressNow = () => data;
/** Empties the progress of this browser, for example when its owner signs out. */
export const forgetProgress = () => save({ seen: {}, best: {} });

/** Adds what another device has done. */
export function takeProgress(other: Saved) {
  const seen = { ...data.seen };
  const best = { ...data.best };
  let more = false;
  for (const [k, steps] of Object.entries(other.seen)) {
    const mine = seen[k] ?? [];
    const extra = steps.filter((n) => !mine.includes(n));
    if (extra.length) [seen[k], more] = [[...mine, ...extra], true];
  }
  for (const [k, n] of Object.entries(other.best)) if (n > (best[k] ?? -1)) [best[k], more] = [n, true];
  if (more) save({ seen, best });
}
