import type { Both } from '../../shared/exam';
import type { CloudId } from './types';

/** One answer to a design decision. Exactly one of them is right. */
export interface Choice {
  text: Both;
  right?: boolean;
  why: Both;
}

/** A choice that no service list can show, such as how many zones to use. */
export interface Decision {
  id: string;
  ask: Both;
  options: Choice[];
  /** Answered by where things are placed on the board, not by a question. */
  board?: 'app-two-zones' | 'db-two-zones' | 'db-private';
}

/**
 * Something the customer asks for. Each group in `all` needs one of its items: a service, by the name the
 * notes use, or `decision:<id>` for a decision answered right.
 */
export interface Need {
  text: Both;
  all: string[][];
}

/** A job from work: a customer, what they need, and a design that does it. */
export interface Scenario {
  id: string;
  level: 0 | 1 | 2;
  title: Both;
  /** Who the customer is, in a few words. */
  who: Both;
  brief: Both;
  needs: Need[];
  decisions: Decision[];
  /** The model design: each service in it, and why it is there. */
  answer: Record<string, Both>;
  /** Services that people often add but that do not belong here, and why. */
  avoid: Record<string, Both>;
}

/** The scenarios of a cloud, easiest first. */
export const scenariosOf = async (cloud: CloudId): Promise<Scenario[]> =>
  [...(cloud === 'aws' ? (await import('./aws/scenarios')).scenarios : (await import('./azure/scenarios')).scenarios)].sort(
    (a, b) => a.level - b.level,
  );

/** What a design gets right, what it misses, and its score. */
export function mark(s: Scenario, picked: Set<string>, answers: Record<string, number>) {
  const right = (id: string) => {
    const d = s.decisions.find((x) => x.id === id);
    return !!d && answers[id] !== undefined && !!d.options[answers[id]]?.right;
  };
  const has = (item: string) => (item.startsWith('decision:') ? right(item.slice(9)) : picked.has(item));
  const needs = s.needs.map((n) => ({
    need: n,
    met: n.all.every((g) => g.some(has)),
    missing: n.all.filter((g) => !g.some(has)).map((g) => g.filter((x) => !x.startsWith('decision:'))),
  }));
  const decisions = s.decisions.map((d) => ({ decision: d, answer: answers[d.id], right: right(d.id) }));
  const wanted = new Set([...Object.keys(s.answer), ...s.needs.flatMap((n) => n.all.flat())]);
  const extra = [...picked].filter((x) => !wanted.has(x));
  const total = needs.length + decisions.length;
  const got = needs.filter((n) => n.met).length + decisions.filter((d) => d.right).length;
  const score = Math.max(0, Math.round((got / total) * 100) - 5 * extra.length);
  return { needs, decisions, extra, score, passed: score >= 70 };
}
