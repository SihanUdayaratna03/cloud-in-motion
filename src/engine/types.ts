/** What a thing is for. Drives its colour everywhere on the site. */
export type Cat = 'compute' | 'storage' | 'database' | 'network' | 'security' | 'integration' | 'ops' | 'neutral';

export type Tone = 'land' | 'zone' | 'net' | 'public' | 'private' | 'plain';

export type Kind =
  | 'server'
  | 'db'
  | 'bucket'
  | 'tile'
  | 'card'
  | 'browser'
  | 'person'
  | 'queue'
  | 'gate'
  | 'globe'
  | 'container'
  | 'block'
  | 'disk'
  | 'building';

export interface PlateItem {
  id: string;
  x: number;
  y: number;
  w: number;
  d: number;
  label?: string;
  /** How far along the front edge the label starts, in grid units. */
  labelAt?: number;
  tone: Tone;
}

export interface NodeItem {
  id: string;
  kind: Kind;
  x: number;
  y: number;
  label?: string;
  cat: Cat;
  icon?: string;
}

export interface LinkItem {
  id: string;
  from: string;
  to: string;
  /** Extra corners, in grid units, between the two ends. */
  via?: [number, number][];
  /** Only drawn once a step adds it by name. */
  hold?: boolean;
}

export interface SceneDef {
  plates: PlateItem[];
  nodes: NodeItem[];
  links: LinkItem[];
}

export interface Flow {
  /** Link ids in travel order. Prefix with "-" to travel a link backwards. */
  path: string[];
  tone?: 'ok' | 'bad' | 'data';
  /** Packets on the path at once. */
  n?: number;
  /** 0–1. The packet is turned away at this point of the path. */
  stop?: number;
}

export interface StageState {
  visible: Set<string>;
  focus?: string[];
  down?: string[];
  flows?: Flow[];
  notes?: Record<string, string>;
}

export interface Step {
  kind: 'Idea' | 'How it works' | 'Hands on' | 'Watch out' | 'Recap';
  title: string;
  /** Paragraphs. **bold** and `code` are allowed. */
  body: string[];
  /** An everyday comparison. */
  plain?: string;
  compare?: { title: string; items: string[] }[];
  list?: string[];
  cmd?: { note: string; code: string };
  points?: string[];
  add?: string[];
  drop?: string[];
  focus?: string[];
  down?: string[];
  flows?: Flow[];
  notes?: Record<string, string>;
}

export interface Question {
  q: string;
  options: string[];
  answer: number;
  why: string;
}

export interface Lesson {
  slug: string;
  title: string;
  blurb: string;
  group: string;
  learn: string[];
  scene: SceneDef;
  steps: Step[];
  quiz: Question[];
}
