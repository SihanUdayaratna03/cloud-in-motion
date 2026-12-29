import { link, node, plate, scene } from '../../engine/scene';
import { build } from './lessons/build';
import { grow } from './lessons/grow';
import { builder } from './lessons/builder';
import { industry } from './lessons/industry';
import { start } from './lessons/start';
import { commands, commandsNote, glossary, services } from './reference';
import { arrange } from '../catalog';
import type { Cloud, Level } from '../types';
import { catalog } from './catalog';

const levels: Level[] = [
  {
    name: 'Beginner',
    about: 'The words, the account, and your first server, file and database.',
    slugs: [
      'what-is-the-cloud',
      'regions-and-zones',
      'tools',
      'iam',
      'costs',
      'ec2',
      's3',
      'vpc',
      'rds',
      'scaling',
      'lambda',
      'monitoring',
    ],
  },
  {
    name: 'Builder',
    about: 'Everything a real web app needs, up to the first automatic release.',
    slugs: [
      'storage-types',
      'route53-cloudfront',
      'dynamodb',
      'caching',
      'containers',
      'api-gateway',
      'sqs-sns',
      'web-app',
      'infrastructure-as-code',
      'cicd',
    ],
  },
  {
    name: 'Industry',
    about: 'What companies expect: tight networks and permissions, Kubernetes, AI, and a plan for bad days.',
    slugs: [
      'vpc-advanced',
      'iam-advanced',
      'organizations',
      'encryption',
      'threat-detection',
      'eks',
      'choose-database',
      'bedrock',
      'disaster-recovery',
      'well-architected',
    ],
  },
];

export const aws: Cloud = {
  id: 'aws',
  name: 'AWS',
  other: 'Azure',
  docs: 'https://docs.aws.amazon.com/',
  home: {
    headline: 'See how AWS really works',
    lead: 'Short lessons for complete beginners. Each step moves the picture and explains it in plain words, from your first server to a full web app.',
    scene: scene(
      [
        plate('reg', 0, 0, 23, 21, 'One Region', 'land'),
        plate('vpc', 1.4, 6.6, 15, 12.6, 'Your VPC', 'net'),
        plate('za', 6, 7.6, 9.4, 4.8, 'Zone A', 'zone'),
        plate('zb', 6, 13.2, 9.4, 4.8, 'Zone B', 'zone'),
      ],
      [
        node('cloud', 'browser', -6.5, 15.4, 'The cloud', 'neutral', 'cloud'),
        node('edge', 'globe', -6.5, 9.6, 'CloudFront', 'network'),
        node('iam', 'card', 3.4, 2.6, 'IAM', 'security', 'key'),
        node('s3', 'bucket', 8.4, 2.6, 'S3', 'storage'),
        node('fn', 'tile', 13.6, 2.6, 'Lambda', 'compute', 'lambda'),
        node('ddb', 'db', 19, 2.6, 'DynamoDB', 'database', 'bolt'),
        node('vpcg', 'gate', 1.4, 9.6, 'VPC', 'network'),
        node('lb', 'block', 4, 14.4, 'Load balancer', 'network', 'fork'),
        node('ec2', 'server', 8.6, 9.6, 'EC2', 'compute'),
        node('rds', 'db', 13, 9.6, 'RDS', 'database'),
        node('ecs', 'container', 8.6, 15.2, 'Containers', 'integration'),
        node('az', 'building', 13, 15.2, 'Zones', 'neutral'),
        node('q', 'queue', 19.6, 8, 'SQS', 'integration'),
        node('cw', 'card', 19.6, 12.6, 'CloudWatch', 'ops', 'chart'),
        node('cost', 'card', 19.6, 17.4, 'Costs', 'ops', 'coin'),
        node('app', 'browser', 4.4, 24, 'A full web app', 'compute', 'grid'),
      ],
      [
        link('a', 'cloud', 'edge'),
        link('b', 'edge', 'vpcg'),
        link('c', 'vpcg', 'lb', [
          [1.4, 12],
          [4, 12],
        ]),
        link('d', 'lb', 'ec2', [[4, 9.6]]),
        link('e', 'lb', 'ecs', [
          [6.4, 14.4],
          [6.4, 15.2],
        ]),
        link('f', 'ec2', 'rds'),
        link('g', 'edge', 's3', [
          [-6.5, 5],
          [8.4, 5],
        ]),
        link('h', 's3', 'fn'),
        link('i', 'fn', 'ddb'),
        link('j', 'rds', 'q', [
          [16.6, 9.6],
          [16.6, 8],
        ]),
      ],
    ),
    flows: [
      { path: ['a', 'b', 'c', 'd', 'f'], n: 4 },
      { path: ['a', 'b', 'c', 'e'], n: 2 },
      { path: ['g', 'h', 'i'], tone: 'data', n: 4 },
      { path: ['j'], tone: 'data' },
    ],
    places: {
      cloud: 'what-is-the-cloud',
      az: 'regions-and-zones',
      iam: 'iam',
      vpcg: 'vpc',
      ec2: 'ec2',
      s3: 's3',
      lb: 'scaling',
      rds: 'rds',
      ddb: 'dynamodb',
      edge: 'route53-cloudfront',
      fn: 'lambda',
      q: 'sqs-sns',
      ecs: 'containers',
      cw: 'monitoring',
      cost: 'costs',
      app: 'web-app',
    },
  },
  levels,
  lessons: arrange(levels, [...start, ...build, ...grow, ...builder, ...industry]),
  services: [...services, ...catalog],
  glossary,
  commands,
  commandsNote,
  play: {
    region: 'One AWS Region',
    zone: 'Zone',
    zoneShort: 'Zone',
    lb: 'Load balancer',
    lbLong: 'Load balancer (ALB)',
    autoscale: 'Auto Scaling',
    cdn: 'CloudFront',
    cdnLong: 'CDN (CloudFront)',
    cache: 'ElastiCache',
    cacheLong: 'Cache (ElastiCache)',
    db: 'RDS',
    standby: 'Standby database (Multi-AZ)',
  },
};
