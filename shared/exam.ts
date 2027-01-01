/** What the site and its server send each other. The server has the same types in its own repository. */
export type CloudId = 'aws' | 'azure';
export const LEVELS = ['Beginner', 'Builder', 'Industry'];

export const RULES = { questions: 40, practical: 30, minutes: 60, pass: 70 };
/** Right answers needed to pass. */
export const NEEDED = Math.ceil((RULES.questions * RULES.pass) / 100);
/** The longest name that fits on a certificate. */
export const NAME_MAX = 60;

export interface Both {
  en: string;
  si: string;
}

/**
 * One question on the paper. A question from a lesson is only named, because the site has its words.
 * The answers are always given as a place in the order shown, from 0 to 3.
 */
export type Item =
  { own: true; slug: string; q: Both; code?: string; options: Both[] } | { own: false; slug: string; n: number; order: number[] };

export interface Paper {
  /** Secret. Whoever has it can answer this exam, and correct or remove its certificate. */
  id: string;
  /** Milliseconds until the time is over. */
  left: number;
  items: Item[];
}

export interface Certificate {
  number: string;
  name: string;
  /** The date of the exam, as 2026-12-30. */
  date: string;
  /** In percent. */
  score: number;
  cloud: CloudId;
  level: number;
  /** The name was corrected once, and cannot change again. */
  corrected: boolean;
}

/** A certificate, and the secret id of the paper that it came from. */
export type Kept = Certificate & { sitting: string };

export interface Result {
  right: number;
  total: number;
  passed: boolean;
  /** Lessons with wrong answers, the weakest first. */
  weak: { slug: string; n: number }[];
  /** Only after a pass: each wrong answer, with the right one. */
  wrong: { at: number; given: number | null; right: number; why?: Both }[];
  certificate: Certificate | null;
}

/** What somebody has done, as it is kept for them under a code. */
export interface Progress {
  seen: Record<string, number[]>;
  best: Record<string, number>;
  /** The best certificate of each exam. Keys look like aws/beginner. */
  certificates: Record<string, Kept>;
  /** The best score of each design scenario, in percent. Keys look like aws/sale-day. */
  designs?: Record<string, number>;
}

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

/** The person behind an account, as Google told the server at the last sign-in. */
export interface Profile {
  name: string;
  email: string;
  /** The day the account was made, as 2026-12-30. */
  since: string;
}

/** The sign-in client of the site in Google Cloud. It is public: it only names the site to Google. */
export const GOOGLE_CLIENT = '620222128960-38gp1l2elado1hmifb8ugdtmq6h755tj.apps.googleusercontent.com';
