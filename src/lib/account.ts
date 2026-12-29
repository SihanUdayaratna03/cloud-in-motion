import { useSyncExternalStore } from 'react';
import { GOOGLE_CLIENT, type Profile, type Progress } from '../../shared/exam';
import { call, codeOf } from './api';
import { forgetExams } from './exam';
import { forgetProgress } from './store';

/**
 * Signing in with Google.
 *
 * The browser goes to Google with a nonce from the server and a random state of its own. Google sends it
 * back to /signin with an ID token in the part of the address after #, which never reaches a server log.
 * The site checks the state, and the server checks the token. The server answers with a session token,
 * kept in this browser. There are no cookies, and Google is not asked for anything but the name and the
 * e-mail address.
 */
export interface Account {
  token: string;
  profile: Profile;
}
const KEY = 'cloud-in-motion-account';
const PENDING = 'cloud-in-motion-signin';
const listeners = new Set<() => void>();

function read(): Account | null {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return raw && typeof raw.token === 'string' && raw.profile ? raw : null;
  } catch {
    return null;
  }
}
let account = read();

function set(next: Account | null) {
  account = next;
  try {
    if (next) localStorage.setItem(KEY, JSON.stringify(next));
    else localStorage.removeItem(KEY);
  } catch {
    /* Private mode: signed in until the tab closes. */
  }
  listeners.forEach((l) => l());
}
export const accountNow = () => account;
export const onAccount = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
export const useAccount = () => useSyncExternalStore(onAccount, () => account);
/**
 * Signs out in this browser. What the account did leaves with it, and comes back at the next sign-in, so
 * that the next person who signs in here does not get it into their own account.
 */
export function forgetHere() {
  set(null);
  forgetProgress();
  forgetExams();
}
export const setProfile = (profile: Profile) => {
  if (account && JSON.stringify(profile) !== JSON.stringify(account.profile)) set({ ...account, profile });
};

const random = () =>
  btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(24)))).replace(/[+/=]/g, (c) => ({ '+': '-', '/': '_', '=': '' })[c]!);
const redirect = () => `${location.origin}/signin`;

/** Sends the browser to Google. Says why it could not, or does not come back. */
export async function startSignIn(back: string) {
  try {
    const { nonce } = await call<{ nonce: string }>('POST', 'auth/start', {});
    const state = random();
    sessionStorage.setItem(PENDING, JSON.stringify({ state, nonce, back }));
    const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    url.search = new URLSearchParams({
      client_id: GOOGLE_CLIENT,
      redirect_uri: redirect(),
      response_type: 'id_token',
      scope: 'openid email profile',
      nonce,
      state,
      prompt: 'select_account',
    }).toString();
    location.assign(url);
  } catch (e) {
    return codeOf(e);
  }
}

const claims = (token: string) => {
  try {
    return JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))) as { nonce?: string };
  } catch {
    return {};
  }
};

/** What /signin found. 'cancelled' when the person closed Google's page, 'expired' when the sign-in is stale. */
export type Arrival = { back: string; created: boolean } | { failed: string };

/** Finishes the sign-in that Google sent back to this page. */
export async function finishSignIn(hash: string, progress: Progress): Promise<Arrival & { progress?: Progress }> {
  const got = new URLSearchParams(hash.replace(/^#/, ''));
  let pending: { state?: string; nonce?: string; back?: string } = {};
  try {
    pending = JSON.parse(sessionStorage.getItem(PENDING) ?? '{}');
  } catch {
    /* Nothing pending. */
  }
  sessionStorage.removeItem(PENDING);
  const back = pending.back?.startsWith('/') && !pending.back.startsWith('//') ? pending.back : '/profile';
  if (got.get('error')) return { failed: got.get('error') === 'access_denied' ? 'cancelled' : 'google' };
  const credential = got.get('id_token');
  // A token that this browser did not ask for is ignored, so that nobody can slip their own account in.
  if (!credential || !pending.state || got.get('state') !== pending.state || claims(credential).nonce !== pending.nonce)
    return { failed: 'expired' };
  try {
    const r = await call<Account & { created: boolean; progress: Progress }>('POST', 'auth/google', { credential, progress });
    set({ token: r.token, profile: r.profile });
    return { back, created: r.created, progress: r.progress };
  } catch (e) {
    return { failed: codeOf(e) };
  }
}

export async function signOut(everywhere = false) {
  const was = account;
  forgetHere();
  if (was) await call('POST', 'auth/signout', { everywhere }, { token: was.token }).catch(() => {});
}

/** Deletes the account on the server. Says why it could not, or nothing. */
export async function deleteAccount() {
  if (!account) return;
  try {
    await call('DELETE', 'me', {}, { token: account.token });
    forgetHere();
  } catch (e) {
    return codeOf(e);
  }
}
