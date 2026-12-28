import { useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from 'react';

const listeners = new Set<() => void>();
const tell = () => listeners.forEach((l) => l());
if (typeof window !== 'undefined') window.addEventListener('popstate', tell);

export function go(to: string, opts: { replace?: boolean; keepScroll?: boolean } = {}) {
  if (to !== location.pathname) history[opts.replace ? 'replaceState' : 'pushState'](null, '', to);
  tell();
  if (!opts.keepScroll) window.scrollTo(0, 0);
}

export const usePath = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => location.pathname,
  );

export function Link({ to, keepScroll, onClick, ...rest }: { to: string; keepScroll?: boolean } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const click = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    go(to, { keepScroll });
  };
  return <a href={to} onClick={click} {...rest} />;
}
