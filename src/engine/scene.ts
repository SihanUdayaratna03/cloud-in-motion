import type { Cat, Kind, LinkItem, NodeItem, PlateItem, SceneDef, Step, Tone } from './types';

export const plate = (id: string, x: number, y: number, w: number, d: number, label: string, tone: Tone = 'plain'): PlateItem => ({
  id,
  x,
  y,
  w,
  d,
  label,
  tone,
});

export const node = (id: string, kind: Kind, x: number, y: number, label: string, cat: Cat, icon?: string): NodeItem => ({
  id,
  kind,
  x,
  y,
  label,
  cat,
  icon,
});

export const link = (id: string, from: string, to: string, via?: [number, number][], hold?: boolean): LinkItem => ({
  id,
  from,
  to,
  via,
  hold,
});

export const scene = (plates: PlateItem[], nodes: NodeItem[], links: LinkItem[] = []): SceneDef => ({
  plates,
  nodes,
  links,
});

/** Steps only say what changes, so the visible set is everything added so far minus what was dropped. */
export function visibleAt(def: SceneDef, steps: Step[], index: number): Set<string> {
  const on = new Set<string>();
  for (let i = 0; i <= index; i++) {
    steps[i].add?.forEach((id) => on.add(id));
    steps[i].drop?.forEach((id) => on.delete(id));
  }
  const dropped = new Set(steps.slice(0, index + 1).flatMap((s) => s.drop ?? []));
  for (const l of def.links) {
    if (!l.hold && !dropped.has(l.id) && on.has(l.from) && on.has(l.to)) on.add(l.id);
    if (!on.has(l.from) || !on.has(l.to)) on.delete(l.id);
  }
  return on;
}
