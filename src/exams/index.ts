/**
 * The exam at the end of each level. Every exam has 30 practical questions of its own, in a text file
 * next to this one, and takes 10 more from the lessons of the level. One line is one thing:
 *
 *   # lesson it belongs to      Q question in English      q the same in Sinhala
 *   | a line of output, code or settings, shown as it is
 *   = right answer      x wrong answer      ! reason
 *
 * Answers and reasons hold both languages, with || between them. Without || the text is a command
 * or a name that is the same in every language.
 */
import type { CloudId } from '../clouds/types';
import type { Lang } from '../i18n';

export const RULES = { questions: 40, practical: 30, minutes: 60, pass: 70 };
/** Right answers needed to pass. */
export const NEEDED = Math.ceil((RULES.questions * RULES.pass) / 100);

export type Both = Record<Lang, string>;
export interface ExamQuestion {
  slug: string;
  q: Both;
  code?: string;
  /** The first one is right. They are shuffled when somebody sits the exam. */
  options: Both[];
  why: Both;
}

const both = (s: string): Both => {
  const [en, si = en] = s.split(' || ').map((x) => x.trim());
  return { en, si };
};

export function readExam(text: string): ExamQuestion[] {
  const out: ExamQuestion[] = [];
  let x!: ExamQuestion;
  for (const line of text.split('\n')) {
    const mark = line[0];
    const rest = line.slice(2);
    if (mark === '#') out.push((x = { slug: rest.trim(), q: { en: '', si: '' }, options: [], why: { en: '', si: '' } }));
    else if (mark === 'Q') x.q.en = rest.trim();
    else if (mark === 'q') x.q.si = rest.trim();
    else if (mark === '|') x.code = x.code === undefined ? rest : `${x.code}\n${rest}`;
    else if (mark === '=') x.options.unshift(both(rest));
    else if (mark === 'x') x.options.push(both(rest));
    else if (mark === '!') x.why = both(rest);
  }
  return out;
}

const files = import.meta.glob<string>('./*.txt', { query: '?raw', import: 'default' });
export const loadExam = async (cloud: CloudId, level: string) => readExam(await files[`./${cloud}-${level}.txt`]());

/** What the certificate says was in the exam. It is printed in English. */
export const covers: Record<CloudId, [string, string, string]> = {
  aws: [
    'Accounts and access, costs, servers, storage, private networks, SQL databases, load balancing, functions and monitoring.',
    'Disks and shared folders, DNS and CDN, NoSQL, caching, containers, APIs, queues, infrastructure as code and release pipelines.',
    'Network and access design, multi-account setup, encryption, threat detection, Kubernetes, generative AI and disaster recovery.',
  ],
  azure: [
    'Resource groups and access, costs, virtual machines, web apps, storage, networks, SQL databases, scaling, functions and monitoring.',
    'Disks and file shares, DNS and Front Door, Cosmos DB, caching, containers, APIs, messaging, Bicep and release pipelines.',
    'Network security, conditional access, policy and landing zones, encryption, threat detection, Kubernetes, AI apps and recovery.',
  ],
};
