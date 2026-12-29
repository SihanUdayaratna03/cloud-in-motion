import { useSyncExternalStore } from 'react';
import type { Progress } from '../../shared/exam';
import { call, codeOf } from './api';
import { examsNow, subscribe as onExams, takeCertificates, type Kept } from './exam';
import { progressNow, subscribe as onProgress, takeProgress } from './store';

/** Keeps the progress of this browser and the server the same, for people who asked for it. */
interface State {
  code?: string;
  status: 'off' | 'busy' | 'saved' | 'offline';
  /** The code no longer opens anything, because the copy was deleted on another device. */
  gone?: boolean;
}
const KEY = 'cloud-in-motion-code';
const listeners = new Set<() => void>();

const read = () => {
  try {
    return localStorage.getItem(KEY) ?? undefined;
  } catch {
    return undefined;
  }
};
const first = read();
let state: State = { code: first, status: first ? 'saved' : 'off' };
let timer: ReturnType<typeof setTimeout> | undefined;

function set(next: State) {
  if (next.code !== state.code)
    try {
      if (next.code) localStorage.setItem(KEY, next.code);
      else localStorage.removeItem(KEY);
    } catch {
      /* The code lasts until the tab closes. */
    }
  state = next;
  listeners.forEach((l) => l());
}

export const useSync = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => void listeners.delete(l);
    },
    () => state,
  );

const mine = (): Progress => ({
  ...progressNow(),
  exams: Object.fromEntries(Object.entries(examsNow().certificate).flatMap(([k, c]) => (c ? [[k, c.sitting]] : []))),
});

/** Something changed here while the server was answering. */
let dirty = false;
let taking = false;

/** Sends what is new here, and takes over what is new there. */
async function exchange(code: string) {
  dirty = false;
  const progress = mine();
  const all = await call<Pick<Progress, 'seen' | 'best'> & { certificates: Record<string, Kept> }>('POST', 'progress', { code, progress });
  taking = true;
  takeProgress(all);
  takeCertificates(all.certificates, progress.exams);
  taking = false;
}

async function refresh() {
  clearTimeout(timer);
  timer = undefined;
  const { code } = state;
  if (!code) return;
  set({ code, status: 'busy' });
  try {
    await exchange(code);
    if (state.code === code) set({ code, status: 'saved' });
  } catch (e) {
    if (state.code === code) set(codeOf(e) === 'unknown' ? { status: 'off', gone: true } : { code, status: 'offline' });
  }
  if (dirty) later();
}
function later() {
  if (!state.code || taking) return;
  if (state.status === 'busy') dirty = true;
  else timer ??= setTimeout(refresh, 8_000);
}

/** Called once when the site opens. */
export function startSync() {
  onProgress(later);
  onExams(later);
  if (state.code) void refresh();
  addEventListener('online', () => void refresh());
  document.addEventListener('visibilitychange', () => {
    // Somebody who switches to another device expects to find everything there.
    if (document.visibilityState === 'hidden' ? timer !== undefined : state.status === 'offline') void refresh();
  });
}

/* These three say why something did not work, or nothing. */
export async function createCode() {
  try {
    const { code } = await call<{ code: string }>('PUT', 'progress', { progress: mine() });
    set({ code, status: 'saved' });
  } catch (e) {
    return codeOf(e);
  }
}
export async function openCode(code: string) {
  const plain = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const pretty = plain.match(/.{1,4}/g)?.join('-') ?? '';
  try {
    await exchange(pretty);
    set({ code: pretty, status: 'saved' });
  } catch (e) {
    return codeOf(e);
  }
}
export async function deleteCopy() {
  try {
    await call('DELETE', 'progress', { code: state.code });
    set({ status: 'off' });
  } catch (e) {
    return codeOf(e);
  }
}
/** Stops on this device. The copy and the other devices stay as they are. */
export const leave = () => set({ status: 'off' });
