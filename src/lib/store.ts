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

export const useProgress = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => data,
  );
