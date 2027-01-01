/**
 * Writes public/sitemap.xml from public/lessons.json, so that search engines find every lesson.
 * It runs before every build.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const SITE = 'https://cloud-in-motion.vercel.app';
const lessons = JSON.parse(readFileSync('public/lessons.json', 'utf8'));
const paths = ['/', '/compare', '/privacy', '/terms', '/certificate'];
for (const cloud of ['aws', 'azure']) {
  paths.push(`/${cloud}`, `/${cloud}/notes`, `/${cloud}/playground`, `/${cloud}/practice`, `/${cloud}/reference`);
  for (const [level, inside] of Object.entries(lessons)) {
    if (!level.startsWith(`${cloud}/`)) continue;
    paths.push(`/${cloud}/exam/${level.split('/')[1]}`);
    for (const slug of Object.keys(inside)) paths.push(`/${cloud}/learn/${slug}`);
  }
  paths.push(`/${cloud}/scenarios`);
  const scenarios = readFileSync(`src/clouds/${cloud}/scenarios.ts`, 'utf8');
  for (const [, id] of scenarios.matchAll(/^    id: '([a-z0-9-]+)',$/gm)) paths.push(`/${cloud}/scenarios/${id}`);
}
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${SITE}${p}</loc></url>`).join('\n')}
</urlset>
`;
writeFileSync('public/sitemap.xml', xml);
