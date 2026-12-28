import type { Cat, Flow, Lesson, SceneDef } from '../engine/types';

export interface Service {
  name: string;
  area: string;
  cat: Cat;
  what: string;
  when: string;
  /** The closest match on the other cloud. */
  twin: string;
  lesson?: string;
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
    /** One line for the front page. */
    door: string;
    scene: SceneDef;
    flows: Flow[];
    /** Which lesson each building opens. */
    places: Record<string, string>;
  };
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
