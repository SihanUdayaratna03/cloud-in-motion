import type { Kind, LinkItem, NodeItem, PlateItem, SceneDef } from './types';

/** One grid unit in pixels. */
export const U = 34;
const CX = 0.866;
const CY = 0.5;
/** How far each nested plate rises above the one under it. */
export const LIFT = 0.16;

export type Pt = [number, number];

export const iso = (x: number, y: number, z = 0): Pt => [(x - y) * U * CX, (x + y) * U * CY - z * U];

/** A turn of the whole scene about a point on the ground, in radians. Shapes keep facing the camera. */
export interface Turn {
  a: number;
  cx: number;
  cy: number;
}

const spin = (t: Turn | undefined, x: number, y: number): Pt => {
  if (!t?.a) return [x, y];
  const c = Math.cos(t.a);
  const s = Math.sin(t.a);
  const dx = x - t.cx;
  const dy = y - t.cy;
  return [t.cx + dx * c - dy * s, t.cy + dx * s + dy * c];
};

/** Where a point of the scene lands on screen once the scene is turned. */
export const place = (t: Turn | undefined, x: number, y: number, z = 0): Pt => iso(...spin(t, x, y), z);

/** How near the camera a point of the scene is, once turned: more is nearer. */
export const depth = (t: Turn | undefined, x: number, y: number) => {
  const [a, b] = spin(t, x, y);
  return a + b;
};

/** Does a side of the scene that faces this way on the ground face the camera once turned? */
export const facing = (t: Turn | undefined, nx: number, ny: number) => {
  const [a, b] = spin(t ? { ...t, cx: 0, cy: 0 } : undefined, nx, ny);
  return a + b > 1e-6;
};

/** Lay flat artwork on the ground of a turned scene. */
export const onGround = (t: Turn | undefined, x: number, y: number, z: number) => {
  const [a, b] = place(t, x, y, z);
  const r = t?.a ?? 0;
  const c = Math.cos(r);
  const s = Math.sin(r);
  const f = (n: number) => n.toFixed(4);
  return `matrix(${f((c - s) * CX)},${f((c + s) * CY)},${f((-s - c) * CX)},${f((c - s) * CY)},${a},${b})`;
};

export const pts = (list: Pt[]) => list.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' ');

/** Lay flat artwork on the ground, on the left-facing wall or on the right-facing wall. */
export const onTop = (x: number, y: number, z: number) => {
  const [a, b] = iso(x, y, z);
  return `matrix(${CX},${CY},${-CX},${CY},${a},${b})`;
};
export const onLeft = (x: number, y: number, z: number) => {
  const [a, b] = iso(x, y, z);
  return `matrix(${CX},${CY},0,1,${a},${b})`;
};

export const onRight = (x: number, y: number, z: number) => {
  const [a, b] = iso(x, y, z);
  return `matrix(${CX},${-CY},0,1,${a},${b})`;
};

/** Footprint radius and height of each kind, used for labels and framing. */
export const SIZE: Record<Kind, { r: number; h: number }> = {
  server: { r: 0.65, h: 1.9 },
  db: { r: 0.75, h: 1.45 },
  bucket: { r: 0.8, h: 1.25 },
  tile: { r: 0.8, h: 0.4 },
  card: { r: 0.55, h: 1.7 },
  browser: { r: 0.6, h: 1.6 },
  person: { r: 0.45, h: 1.6 },
  queue: { r: 1, h: 0.75 },
  gate: { r: 0.8, h: 1.65 },
  globe: { r: 0.6, h: 1.7 },
  container: { r: 0.8, h: 1 },
  block: { r: 0.65, h: 1.1 },
  disk: { r: 0.75, h: 0.45 },
  building: { r: 1, h: 1.9 },
};

const inside = (p: PlateItem, x: number, y: number) => x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.d;

export const heightAt = (def: SceneDef, x: number, y: number) => def.plates.filter((p) => inside(p, x, y)).length * LIFT;

/** Number of plates this one is stacked on, itself included. */
export const plateLevel = (def: SceneDef, p: PlateItem) =>
  def.plates.filter((q) => q.x <= p.x && q.y <= p.y && q.x + q.w >= p.x + p.w && q.y + q.d >= p.y + p.d).length;

export function linkPoints(def: SceneDef, l: LinkItem, t?: Turn): Pt[] {
  const a = def.nodes.find((n) => n.id === l.from);
  const b = def.nodes.find((n) => n.id === l.to);
  if (!a || !b) throw new Error(`Link ${l.id} joins a missing node (${l.from} → ${l.to})`);
  const corners: Pt[] = l.via ?? (a.x === b.x || a.y === b.y ? [] : [[b.x, a.y]]);
  const grid: Pt[] = [[a.x, a.y], ...corners, [b.x, b.y]];
  return grid.map(([x, y]) => place(t, x, y, heightAt(def, x, y) + 0.04));
}

export function flowPath(def: SceneDef, path: string[], t?: Turn): { d: string; length: number } {
  const all: Pt[] = [];
  for (const raw of path) {
    const back = raw.startsWith('-');
    const l = def.links.find((k) => k.id === raw.replace(/^-/, ''));
    if (!l) throw new Error(`Flow uses a missing link: ${raw}`);
    const p = linkPoints(def, l, t);
    if (back) p.reverse();
    p.forEach((q) => {
      const last = all[all.length - 1];
      if (!last || Math.hypot(last[0] - q[0], last[1] - q[1]) > 0.5) all.push(q);
    });
  }
  let length = 0;
  for (let i = 1; i < all.length; i++) length += Math.hypot(all[i][0] - all[i - 1][0], all[i][1] - all[i - 1][1]);
  return { d: `M${all.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')}`, length };
}

export interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** Room a sign needs on screen, in CSS pixels. */
export const signWidth = (text: string) => {
  let w = 28;
  for (const ch of text) {
    if (!/\p{Script=Sinhala}/u.test(ch)) w += /\u200d/.test(ch) ? 0 : 6.8;
    else if (/\p{Mc}/u.test(ch)) w += 6.5;
    else if (!/\p{Mn}/u.test(ch)) w += 10;
  }
  return w;
};

export function boundsOf(def: SceneDef, ids: Iterable<string>, notes: Record<string, string> = {}, signScale = 1, t?: Turn): Box | null {
  const set = new Set(ids);
  const b: Box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  const eat = (x: number, y: number) => {
    b.x0 = Math.min(b.x0, x);
    b.y0 = Math.min(b.y0, y);
    b.x1 = Math.max(b.x1, x);
    b.y1 = Math.max(b.y1, y);
  };
  for (const p of def.plates) {
    if (!set.has(p.id)) continue;
    for (const [x, y] of [
      [p.x, p.y],
      [p.x + p.w, p.y],
      [p.x, p.y + p.d],
      [p.x + p.w, p.y + p.d],
    ])
      eat(...place(t, x, y));
  }
  for (const n of def.nodes) {
    if (!set.has(n.id)) continue;
    const s = SIZE[n.kind];
    const [x, y] = place(t, n.x, n.y, heightAt(def, n.x, n.y));
    const half = Math.max(s.r * U * 1.2, (signWidth(n.label ?? '') / 2) * signScale);
    eat(x - half, y - s.h * U - 12);
    eat(x + half, y + s.r * U + 30 * signScale);
    const note = notes[n.id];
    if (note) {
      const w = (signWidth(note) / 2) * signScale;
      eat(x - w, y - s.h * U - 42 * signScale);
      eat(x + w, y);
    }
  }
  return Number.isFinite(b.x0) ? b : null;
}

export const signAnchor = (def: SceneDef, n: NodeItem, t?: Turn): Pt => {
  const [x, y] = place(t, n.x, n.y, heightAt(def, n.x, n.y));
  return [x, y + SIZE[n.kind].r * U * 0.95 + 4];
};

export const noteAnchor = (def: SceneDef, n: NodeItem, t?: Turn): Pt => {
  const [x, y] = place(t, n.x, n.y, heightAt(def, n.x, n.y));
  return [x, y - SIZE[n.kind].h * U - 14];
};

/** How far a note may rise to find a free spot, in CSS pixels. */
const LIFTS = Array.from({ length: 40 }, (_, i) => -4 * i);

/**
 * Move name tags down and notes up, just enough that no two of them overlap.
 * Returns the shift for each, in scene units.
 */
export function layoutSigns(
  def: SceneDef,
  visible: Set<string>,
  notes: Record<string, string> = {},
  k: number,
  only?: string[],
  t?: Turn,
): Record<string, number> {
  const placed: Box[] = [];
  const out: Record<string, number> = {};
  const clear = (b: Box) => placed.every((p) => b.x1 <= p.x0 + 1 || b.x0 >= p.x1 - 1 || b.y1 <= p.y0 + 1 || b.y0 >= p.y1 - 1);
  const place = (id: string, box: (d: number) => Box, tries: number[]) => {
    const d = tries.find((t) => clear(box(t * k))) ?? 0;
    out[id] = d * k;
    placed.push(box(d * k));
  };
  const nodes = def.nodes
    .filter((n) => visible.has(n.id) && (!only?.length || only.includes(n.id)))
    .sort((a, b) => depth(t, a.x, a.y) - depth(t, b.x, b.y));
  for (const n of nodes) {
    if (!n.label) continue;
    const [x, y] = signAnchor(def, n, t);
    const w = (signWidth(n.label) / 2) * k;
    place(n.id, (d) => ({ x0: x - w, x1: x + w, y0: y + d, y1: y + d + 21 * k }), [0, 6, 12, 18, 24]);
  }
  for (const n of nodes) {
    const text = notes[n.id];
    if (!text) continue;
    const [x, y] = noteAnchor(def, n, t);
    const w = (signWidth(text) / 2) * k;
    place(`note-${n.id}`, (d) => ({ x0: x - w, x1: x + w, y0: y + d - 24 * k, y1: y + d + 4 * k }), LIFTS);
  }
  return out;
}
