import type { CSSProperties } from 'react';
import { ICONS } from './icon-paths';

export { ICONS };

export function Icon({ name, size = 20, style }: { name: string; size?: number; style?: CSSProperties }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" style={style}>
      <path d={ICONS[name] ?? ICONS.cube} />
    </svg>
  );
}
