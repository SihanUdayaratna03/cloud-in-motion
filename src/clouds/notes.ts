import type { Cat, Kind } from '../engine/types';
import type { Service } from './types';

/** The jobs that every cloud has to do. Both service lists use these, in this order. */
export interface Area {
  id: string;
  name: string;
  about: string;
  cat: Cat;
  kind: Kind;
  icon?: string;
}

export const areas: Area[] = [
  { id: 'compute', name: 'Compute', about: 'The part that does the work. Your code runs here.', cat: 'compute', kind: 'server' },
  {
    id: 'containers',
    name: 'Containers',
    about: 'Apps packed in a box, so they run the same way everywhere.',
    cat: 'integration',
    kind: 'container',
  },
  { id: 'storage', name: 'Storage', about: 'Where files, disks and backups are kept.', cat: 'storage', kind: 'bucket' },
  { id: 'databases', name: 'Databases', about: 'Organised data that an app can ask questions about.', cat: 'database', kind: 'db' },
  {
    id: 'network',
    name: 'Networking',
    about: 'The roads, gates and signs between users, servers and data.',
    cat: 'network',
    kind: 'globe',
  },
  { id: 'security', name: 'Security', about: 'Who may come in, what they may do, and who keeps watch.', cat: 'security', kind: 'gate' },
  { id: 'messages', name: 'Messages', about: 'Passing work from one part of a system to another.', cat: 'integration', kind: 'queue' },
  {
    id: 'operate',
    name: 'Building and running',
    about: 'Setting things up, watching them, and keeping the bill small.',
    cat: 'ops',
    kind: 'card',
    icon: 'chart',
  },
  {
    id: 'data',
    name: 'Data and AI',
    about: 'Finding answers in a lot of data, and using AI models.',
    cat: 'compute',
    kind: 'tile',
    icon: 'chip',
  },
];

/**
 * Reads a service list. "# area" starts a group. Then one service on each line:
 * "Name [icon] | what it does | when to use it | closest match on the other cloud | lesson (optional)".
 * A star before the name marks a service to learn first.
 */
export function readNotes(text: string): Service[] {
  let area = areas[0];
  const out: Service[] = [];
  for (const line of text.split('\n').map((l) => l.trim())) {
    if (!line) continue;
    if (line.startsWith('# ')) {
      const hit = areas.find((a) => a.id === line.slice(2));
      if (!hit) throw new Error(`No area called ${line}`);
      area = hit;
      continue;
    }
    const [head, what, when, twin, lesson] = line.split('|').map((x) => x.trim());
    const [, star, name, icon] = head.match(/^(\*?)(.+) \[([a-z-]+)\]$/) ?? [];
    if (!name) throw new Error(`No icon in "${head}"`);
    out.push({
      name,
      icon,
      first: star === '*',
      area: area.name,
      cat: area.cat,
      what,
      when,
      twin,
      lesson: lesson || undefined,
    });
  }
  return out;
}
