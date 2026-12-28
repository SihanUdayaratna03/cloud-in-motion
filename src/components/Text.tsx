import type { ReactNode } from 'react';

/** Turns **bold** and `code` into markup. */
export function Text({ children }: { children: string }) {
  const out: ReactNode[] = children.split(/(\*\*[^*]+\*\*|`[^`]+`)/).map((part, i) => {
    if (part.startsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>;
    return part;
  });
  return <>{out}</>;
}
