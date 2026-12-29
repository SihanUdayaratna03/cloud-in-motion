import { useSyncExternalStore } from 'react';
import { clouds as english } from '../clouds';
import { twins as englishTwins, type Twin } from '../clouds/twins';
import type { Cloud, CloudId } from '../clouds/types';
import { applyLesson, type LessonText } from './text';

export type Lang = 'en' | 'si';

/** Everything a second language brings. It is loaded only when somebody asks for it. */
export interface Pack {
  /** Interface text, keyed by the English sentence. */
  ui: Record<string, string>;
  lessons: Record<CloudId, Record<string, LessonText>>;
  /** What each service does and when to use it, keyed by its name. */
  notes: Record<CloudId, Record<string, [what: string, when: string]>>;
  /** Glossary terms stay in English, because that is what the consoles show. */
  glossary: Record<CloudId, Record<string, string>>;
  /** In the same order as the commands. */
  commands: Record<CloudId, string[]>;
  /** Idea and difference, keyed by the AWS lesson. */
  twins: Record<string, [idea: string, differs: string]>;
}

const KEY = 'lang';
const listeners = new Set<() => void>();
let lang: Lang = 'en';
let pack: Pack | undefined;
let made: { clouds: Record<CloudId, Cloud>; twins: Twin[] } = { clouds: english, twins: englishTwins };

export function translate(p: Pack) {
  const cloud = (c: Cloud): Cloud => ({
    ...c,
    home: { ...c.home, headline: p.ui[c.home.headline] ?? c.home.headline, lead: p.ui[c.home.lead] ?? c.home.lead },
    lessons: c.lessons.map((l) => (p.lessons[c.id][l.slug] ? applyLesson(l, p.lessons[c.id][l.slug]) : l)),
    services: c.services.map((s) => {
      const [what, when] = p.notes[c.id][s.name] ?? [s.what, s.when];
      return { ...s, what, when };
    }),
    glossary: c.glossary.map((g) => ({ ...g, means: p.glossary[c.id][g.term] ?? g.means })),
    commands: c.commands.map((x, i) => ({ ...x, note: p.commands[c.id][i] ?? x.note })),
    commandsNote: p.ui[c.commandsNote] ?? c.commandsNote,
  });
  return {
    clouds: { aws: cloud(english.aws), azure: cloud(english.azure) },
    twins: englishTwins.map((t) => {
      const [idea, differs] = p.twins[t.aws.lesson] ?? [t.idea, t.differs];
      return { ...t, idea, differs };
    }),
  };
}

/** Switches the language. Resolves to false if the text could not be loaded, and then nothing changes. */
export async function setLang(next: Lang): Promise<boolean> {
  if (next === 'si' && !pack) {
    try {
      pack = (await import('./si')).si;
    } catch {
      return false;
    }
  }
  lang = next;
  made = next === 'si' && pack ? translate(pack) : { clouds: english, twins: englishTwins };
  document.documentElement.lang = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    /* The choice lasts until the tab closes. */
  }
  listeners.forEach((l) => l());
  return true;
}

/** The language to begin with: a link with ?lang=si, then the last choice, then the browser. */
export function firstLang(): Lang {
  const url = new URL(location.href);
  const asked = url.searchParams.get('lang');
  if (asked) {
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
    return asked === 'si' ? 'si' : 'en';
  }
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) return saved === 'si' ? 'si' : 'en';
  } catch {
    /* Fall through to the browser's language. */
  }
  return navigator.languages?.[0]?.startsWith('si') ? 'si' : 'en';
}

export const useLang = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => lang,
  );

/** Interface text in the current language. {name} is filled in from the values. */
export function t(text: string, values: Record<string, string | number> = {}): string {
  const found = lang === 'si' ? (pack?.ui[text] ?? text) : text;
  return found.replace(/\{(\w+)\}/g, (whole, key) => (key in values ? String(values[key]) : whole));
}

/** Both clouds, and the pairs between them, in the current language. */
export const cloudsNow = () => made.clouds;
export const cloudListNow = () => [made.clouds.aws, made.clouds.azure];
export const twinsNow = () => made.twins;

export function twinOf(cloud: CloudId, slug: string) {
  const other: CloudId = cloud === 'aws' ? 'azure' : 'aws';
  const hit = made.twins.find((x) => x[cloud].lesson === slug);
  return (
    hit && {
      name: hit[other].name,
      slug: hit[other].lesson,
      to: `/${other}/learn/${hit[other].lesson}`,
      differs: hit.differs,
    }
  );
}
