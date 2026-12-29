import type { Pack } from '../index';
import { readLessons } from '../text';
import { commands, glossary } from './reference';
import { twins } from './twins';
import { ui } from './ui';

const files = import.meta.glob<string>('./*.txt', { query: '?raw', import: 'default', eager: true });
const lessonsOf = (cloud: string) =>
  Object.assign({}, ...Object.entries(files).flatMap(([name, text]) => (name.startsWith(`./${cloud}-`) ? [readLessons(text)] : [])));

export const si: Pack = { ui, twins, glossary, commands, lessons: { aws: lessonsOf('aws'), azure: lessonsOf('azure') } };
