import type { Cat, Flow, Lesson, SceneDef } from '../engine/types';

export interface Service {
  name: string;
  area: string;
  cat: Cat;
  /** A name from src/engine/icon-paths.ts. */
  icon: string;
  /** What it does, in one or two plain sentences. */
  what: string;
  when: string;
  /** The closest match on the other cloud. */
  twin: string;
  lesson?: string;
  /** One of the services to learn first. */
  first: boolean;
}

/** A stage of the course. */
export interface Level {
  name: string;
  about: string;
  slugs: string[];
}

export type CloudId = 'aws' | 'azure';

export interface Cloud {
  id: CloudId;
  name: string;
  other: string;
  docs: string;
  home: {
    headline: string;
    lead: string;
    scene: SceneDef;
    flows: Flow[];
    /** Which lesson each building opens. */
    places: Record<string, string>;
  };
  levels: Level[];
  /** In teaching order. */
  lessons: Lesson[];
  services: Service[];
  glossary: { term: string; means: string }[];
  commands: { note: string; code: string }[];
  commandsNote: string;
  play: {
    region: string;
    zone: string;
    zoneShort: string;
    lb: string;
    lbLong: string;
    autoscale: string;
    cdn: string;
    cdnLong: string;
    cache: string;
    cacheLong: string;
    db: string;
    standby: string;
  };
}
