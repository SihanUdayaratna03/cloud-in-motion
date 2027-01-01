/**
 * Copies the icons this site uses out of Tabler Icons (MIT) into src/engine/icon-paths.ts.
 * To add one: find it on tabler.io/icons, add "our name: their name" below, and run `npm run icons`.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const WANTED = {
  // Buttons and menus
  'arrows-lr': 'arrows-left-right',
  book: 'book-2',
  check: 'check',
  copy: 'copy',
  cross: 'x',
  doc: 'file-text',
  down: 'download',
  flag: 'flag',
  left: 'chevron-left',
  list: 'list',
  moon: 'moon',
  pause: 'player-pause',
  play: 'player-play',
  pulse: 'activity',
  retry: 'refresh',
  right: 'chevron-right',
  search: 'search',
  sun: 'sun',
  translate: 'language',
  undo: 'arrow-back-up',
  'turn-left': 'rotate-2',
  'turn-right': 'rotate-clockwise-2',
  front: 'view-360',
  redo: 'arrow-forward-up',
  trash: 'trash',
  move: 'arrows-move',

  // Things in the pictures
  bell: 'bell',
  bolt: 'bolt',
  chart: 'chart-line',
  chip: 'cpu',
  clock: 'clock',
  code: 'code',
  coin: 'coin',
  cube: 'box',
  eye: 'eye',
  folder: 'folder',
  fork: 'arrows-split-2',
  gear: 'settings',
  globe: 'world',
  grid: 'layout-grid',
  image: 'photo',
  key: 'key',
  lambda: 'lambda',
  mail: 'mail',
  snow: 'snowflake',
  lock: 'lock',
  map: 'map',
  route: 'route',
  scale: 'arrows-diagonal',
  shield: 'shield',
  table: 'table',
  tag: 'tag',
  user: 'user',
  users: 'users',

  // Services and lessons
  api: 'api',
  app: 'app-window',
  arch: 'building-arch',
  archive: 'building-warehouse',
  badge: 'id-badge-2',
  braces: 'braces',
  brain: 'brain',
  bridge: 'building-bridge',
  broadcast: 'broadcast',
  bucket: 'bucket',
  certificate: 'certificate',
  checklist: 'checklist',
  checkup: 'checkup-list',
  cloud: 'cloud',
  console: 'terminal-2',
  database: 'database',
  'database-bolt': 'database-bolt',
  'database-gear': 'database-cog',
  'database-search': 'database-search',
  'database-star': 'database-star',
  disk: 'device-sd-card',
  door: 'door',
  exit: 'door-exit',
  'file-code': 'file-code',
  'file-search': 'file-search',
  filter: 'filter',
  firewall: 'firewall-flame',
  flow: 'schema',
  'folder-bolt': 'folder-bolt',
  'folder-cog': 'folder-cog',
  folders: 'folders',
  gauge: 'gauge',
  gavel: 'gavel',
  hexagons: 'hexagons',
  history: 'history',
  lifebuoy: 'lifebuoy',
  'load-balancer': 'load-balancer',
  'lock-check': 'lock-check',
  'map-pin': 'map-pin',
  megaphone: 'speakerphone',
  merge: 'git-merge',
  monitor: 'activity-heartbeat',
  network: 'cloud-lock',
  notebook: 'notebook',
  packages: 'packages',
  password: 'lock-password',
  piggy: 'pig-money',
  queue: 'stack-2',
  radar: 'radar',
  robot: 'robot-face',
  rocket: 'rocket',
  scan: 'zoom-scan',
  server: 'server-2',
  'server-bolt': 'server-bolt',
  'shield-check': 'shield-check',
  signpost: 'directions',
  sitemap: 'sitemap',
  sparkles: 'sparkles',
  stairs: 'stairs-up',
  stream: 'ripple',
  tool: 'tool',
  topology: 'topology-star-3',
  truck: 'truck-delivery',
  'user-check': 'user-check',
  'user-key': 'user-key',
  'user-plus': 'user-plus',
  'users-group': 'users-group',
  vault: 'vault',
  waf: 'shield-half',
  warehouse: 'chart-histogram',
  webpage: 'world-www',
};

const root = dirname(createRequire(import.meta.url).resolve('@tabler/icons/package.json'));
const read = (name) => {
  const svg = readFileSync(join(root, 'icons/outline', `${name}.svg`), 'utf8');
  if (/<(circle|rect|line|poly|ellipse)/.test(svg)) throw new Error(`${name} is not made of paths only`);
  return [...svg.matchAll(/<path d="([^"]+)"/g)].map((m) => m[1].replace(/^m/, 'M')).join('');
};
const lines = Object.entries(WANTED).map(([ours, theirs]) => `  ${/^\w+$/.test(ours) ? ours : `'${ours}'`}: '${read(theirs)}',`);

writeFileSync(
  new URL('../src/engine/icon-paths.ts', import.meta.url),
  `/*!
 * Icons from Tabler Icons, https://tabler.io/icons
 * Copyright (c) 2020-2026 Paweł Kuna. MIT License, see public/licenses.txt
 * Written by scripts/icons.mjs. Do not edit by hand.
 */
// prettier-ignore
export const ICONS: Record<string, string> = {
${lines.join('\n')}
};
`,
);
console.log(`${lines.length} icons`);
