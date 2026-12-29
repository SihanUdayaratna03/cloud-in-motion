/**
 * Writes public/lessons.json: how many steps each lesson has, and the answers to its practice questions.
 * The server that marks the exams reads it from the live site. Run it with `npm run lessons`.
 */
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { cloudList } = await vite.ssrLoadModule('/src/clouds/index.ts');
const { lessonFacts } = await vite.ssrLoadModule('/shared/lessons.ts');
writeFileSync('public/lessons.json', lessonFacts(cloudList));
await vite.close();
