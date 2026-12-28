/**
 * A short way to write lessons. Scenes, camera focus and traffic are plain text, one thing per line:
 *
 *   plates  id  x,y  WxD  tone  Label
 *   nodes   id  kind[:icon]  x,y  category  Label
 *   links   from to [via x,y x,y …] [hold]
 *   flow    a>b>c          normal traffic
 *           ~a>b           data moving
 *           !a>b@.6        turned away 60% of the way
 *           a>b*3          three packets at once
 */
import type { Cat, Flow, Kind, Lesson, LinkItem, NodeItem, PlateItem, Question, SceneDef, Step, Tone } from './types';

const lines = (s = '') =>
  s
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
const words = (s?: string) => s?.split(/\s+/).filter(Boolean);
const pair = (s: string) => s.split(',').map(Number) as [number, number];

function plateOf(line: string): PlateItem {
  const [id, at, size, tone, ...label] = line.split(/\s+/);
  const [x, y] = pair(at);
  const [w, d] = size.split('x').map(Number);
  return { id, x, y, w, d, tone: tone as Tone, label: label.join(' ') };
}

function nodeOf(line: string): NodeItem {
  const [id, shape, at, cat, ...label] = line.split(/\s+/);
  const [kind, icon] = shape.split(':');
  const [x, y] = pair(at);
  return { id, kind: kind as Kind, icon, x, y, cat: cat as Cat, label: label.join(' ') };
}

function linkOf(line: string): LinkItem {
  const [from, to, ...rest] = line.split(/\s+/);
  const via = rest.filter((r) => r.includes(',')).map(pair);
  return { id: `${from}-${to}`, from, to, via: via.length ? via : undefined, hold: rest.includes('hold') || undefined };
}

function flowOf(text: string, def: SceneDef): Flow {
  const [, mark, route, , stop, , n] = text.trim().match(/^([~!]?)([^@*]+)(@([\d.]+))?(\*(\d+))?$/) ?? [];
  if (!route) throw new Error(`Cannot read the flow "${text}"`);
  const stops = route.split('>').map((s) => s.trim());
  const path = stops.slice(1).map((to, i) => {
    const from = stops[i];
    if (def.links.some((l) => l.id === `${from}-${to}`)) return `${from}-${to}`;
    if (def.links.some((l) => l.id === `${to}-${from}`)) return `-${to}-${from}`;
    throw new Error(`Flow "${text}" needs a link between ${from} and ${to}`);
  });
  return {
    path,
    tone: mark === '!' ? 'bad' : mark === '~' ? 'data' : 'ok',
    stop: stop ? Number(stop) : undefined,
    n: n ? Number(n) : undefined,
  };
}

interface Extra {
  add?: string;
  drop?: string;
  focus?: string;
  down?: string;
  flow?: string;
  /** "id: text | id: text" */
  notes?: string;
  plain?: string;
  list?: string[];
  compare?: Record<string, string[]>;
  cmd?: [note: string, code: string];
  points?: string[];
}
type Draft = Extra & { kind: Step['kind']; title: string; body: string[] };

export const step = (kind: Step['kind'], title: string, body: string[], extra: Extra = {}): Draft => ({ kind, title, body, ...extra });
export const idea = (title: string, body: string[], extra?: Extra) => step('Idea', title, body, extra);
export const how = (title: string, body: string[], extra?: Extra) => step('How it works', title, body, extra);
export const hands = (title: string, body: string[], extra?: Extra) => step('Hands on', title, body, extra);
export const watch = (title: string, body: string[], extra?: Extra) => step('Watch out', title, body, extra);
export const recap = (title: string, body: string, points: string[], extra?: Extra) => step('Recap', title, [body], { ...extra, points });

/** The right answer comes first. The page shuffles them. */
export const ask = (q: string, right: string, wrong: [string, string, string], why: string): Question => ({
  q,
  options: [right, ...wrong],
  answer: 0,
  why,
});

export function lesson(l: {
  slug: string;
  title: string;
  group: string;
  blurb: string;
  learn: string[];
  plates?: string;
  nodes: string;
  links: string;
  steps: Draft[];
  quiz: Question[];
}): Lesson {
  const scene: SceneDef = { plates: lines(l.plates).map(plateOf), nodes: lines(l.nodes).map(nodeOf), links: lines(l.links).map(linkOf) };
  const steps = l.steps.map(({ add, drop, focus, down, flow, notes, compare, cmd, ...rest }): Step => ({
    ...rest,
    add: add === '*' ? [...scene.plates, ...scene.nodes].map((x) => x.id) : words(add),
    drop: words(drop),
    focus: words(focus),
    down: words(down),
    flows: flow?.split(',').map((f) => flowOf(f, scene)),
    notes: notes
      ? Object.fromEntries(notes.split(' | ').map((n) => [n.slice(0, n.indexOf(':')).trim(), n.slice(n.indexOf(':') + 1).trim()]))
      : undefined,
    compare: compare && Object.entries(compare).map(([title, items]) => ({ title, items })),
    cmd: cmd && { note: cmd[0], code: cmd[1] },
  }));
  return { slug: l.slug, title: l.title, group: l.group, blurb: l.blurb, learn: l.learn, scene, steps, quiz: l.quiz };
}
