import { link, node, plate, scene } from '../../engine/scene';
import { arrange } from '../catalog';
import type { Cloud, Level } from '../types';
import { catalog } from './catalog';
import { build } from './lessons/build';
import { grow } from './lessons/grow';
import { builder } from './lessons/builder';
import { industry } from './lessons/industry';
import { start } from './lessons/start';
import { commands, commandsNote, glossary, services } from './reference';

const levels: Level[] = [
  {
    name: 'Beginner',
    about: 'The words, the account, and your first app, file and database.',
    slugs: [
      'what-is-the-cloud',
      'regions-and-zones',
      'tools',
      'resource-groups',
      'entra-id',
      'costs',
      'virtual-machines',
      'app-service',
      'blob-storage',
      'virtual-network',
      'azure-sql',
      'scaling',
      'functions',
      'monitor',
    ],
  },
  {
    name: 'Builder',
    about: 'Everything a real web app needs, up to the first automatic release.',
    slugs: ['storage-types', 'front-door', 'cosmos-db', 'caching', 'containers', 'api-management', 'messaging', 'web-app', 'bicep', 'cicd'],
  },
  {
    name: 'Industry',
    about: 'What companies expect: tight networks and permissions, Kubernetes, AI, and a plan for bad days.',
    slugs: [
      'network-security',
      'conditional-access',
      'governance',
      'key-vault',
      'defender-sentinel',
      'aks',
      'choose-database',
      'ai-foundry',
      'disaster-recovery',
      'well-architected',
    ],
  },
];

export const azure: Cloud = {
  id: 'azure',
  name: 'Azure',
  other: 'AWS',
  docs: 'https://learn.microsoft.com/azure/',
  home: {
    headline: 'Azure, taken apart and explained',
    lead: 'Start from nothing. Each lesson builds one part of Azure in front of you, says what it is for, and shows what goes wrong without it.',
    scene: scene(
      [
        plate('sub', -1, -1, 25, 19.6, 'Subscription', 'land'),
        plate('rg', 0.4, 0, 14, 17, 'Resource group', 'plain'),
        plate('vnet', 1.6, 8.6, 11.8, 7.4, 'Virtual network', 'net'),
      ],
      [
        node('cloud', 'browser', -11, 11.2, 'Azure basics', 'neutral', 'cloud'),
        node('dns', 'globe', -6, 2.6, 'Front Door', 'network'),
        node('entra', 'gate', -6, 11.2, 'Entra ID', 'security'),
        node('web', 'browser', 3.4, 2.6, 'App Service', 'compute', 'code'),
        node('blob', 'bucket', 8, 2.6, 'Blob Storage', 'storage'),
        node('fn', 'tile', 12.4, 2.6, 'Functions', 'compute', 'bolt'),
        node('rgc', 'card', 3.4, 6.8, 'Resource groups', 'neutral', 'folder'),
        node('lb', 'block', 8, 6.8, 'Scale Sets', 'network', 'fork'),
        node('vm', 'server', 8, 11.4, 'Virtual Machines', 'compute'),
        node('vn', 'block', 3.6, 11.4, 'Virtual Network', 'network', 'route'),
        node('sql', 'db', 12.4, 11.4, 'Azure SQL', 'database'),
        node('cos', 'db', 18, 2.6, 'Cosmos DB', 'database', 'globe'),
        node('sb', 'queue', 18.6, 6.8, 'Service Bus', 'integration'),
        node('aca', 'container', 18, 11.2, 'Container Apps', 'integration'),
        node('mon', 'card', 22.4, 5, 'Monitor', 'ops', 'chart'),
        node('cost', 'card', 22.4, 12.6, 'Costs', 'ops', 'coin'),
        node('zones', 'building', 18, 15.6, 'Regions', 'neutral'),
        node('all', 'browser', 4, 22.4, 'A full web app', 'compute', 'grid'),
      ],
      [
        link('a', 'cloud', 'entra'),
        link('b', 'entra', 'vn'),
        link('c', 'dns', 'web'),
        link('d', 'web', 'blob'),
        link('e', 'blob', 'fn'),
        link('f', 'fn', 'cos'),
        link('g', 'vn', 'vm'),
        link('h', 'vm', 'sql'),
        link('i', 'lb', 'vm'),
        link('j', 'cloud', 'dns', [[-11, 2.6]]),
        link('k', 'cos', 'sb', [
          [18, 5],
          [18.6, 5],
        ]),
        link('l', 'sb', 'aca', [
          [18.6, 9],
          [18, 9],
        ]),
      ],
    ),
    flows: [
      { path: ['j', 'c', 'd', 'e', 'f', 'k', 'l'], n: 6 },
      { path: ['a', 'b', 'g', 'h'], tone: 'data', n: 4 },
    ],
    places: {
      cloud: 'what-is-the-cloud',
      zones: 'regions-and-zones',
      rgc: 'resource-groups',
      entra: 'entra-id',
      vn: 'virtual-network',
      vm: 'virtual-machines',
      web: 'app-service',
      lb: 'scaling',
      blob: 'blob-storage',
      sql: 'azure-sql',
      cos: 'cosmos-db',
      dns: 'front-door',
      fn: 'functions',
      sb: 'messaging',
      aca: 'containers',
      mon: 'monitor',
      cost: 'costs',
      all: 'web-app',
    },
  },
  levels,
  lessons: arrange(levels, [...start, ...build, ...grow, ...builder, ...industry]),
  services: [...services, ...catalog],
  glossary,
  commands,
  commandsNote,
  play: {
    region: 'One Azure region',
    zone: 'Zone',
    zoneShort: 'Zone',
    lb: 'App Gateway',
    lbLong: 'Load balancer (Application Gateway)',
    autoscale: 'Autoscale',
    cdn: 'Front Door',
    cdnLong: 'CDN (Front Door)',
    cache: 'Managed Redis',
    cacheLong: 'Cache (Azure Managed Redis)',
    db: 'Azure SQL',
    standby: 'Standby database (zone redundancy)',
  },
};
