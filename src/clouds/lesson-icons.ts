import type { Cat } from '../engine/types';

/** One picture for each lesson. Lessons about the same idea share it, whichever cloud they are on. */
const LIST: Record<string, string> = {
  neutral: 'what-is-the-cloud:cloud regions-and-zones:map-pin tools:console',
  compute:
    'ec2:server virtual-machines:server app-service:app lambda:lambda functions:bolt web-app:webpage bedrock:sparkles ai-foundry:sparkles',
  storage: 's3:bucket blob-storage:bucket storage-types:disk',
  database: 'rds:database azure-sql:database dynamodb:database-bolt cosmos-db:braces caching:gauge choose-database:database-search',
  network:
    'vpc:network virtual-network:network scaling:load-balancer route53-cloudfront:globe front-door:globe api-gateway:api api-management:api vpc-advanced:route',
  security:
    'iam:user-key entra-id:badge iam-advanced:user-check conditional-access:lock-check encryption:key key-vault:vault threat-detection:radar defender-sentinel:shield-check network-security:firewall',
  integration: 'containers:packages sqs-sns:queue messaging:queue eks:hexagons aks:hexagons',
  ops: 'costs:piggy resource-groups:folders monitoring:monitor monitor:monitor infrastructure-as-code:file-code bicep:file-code cicd:merge organizations:sitemap governance:gavel disaster-recovery:lifebuoy well-architected:arch',
};

export const lessonIcons: Record<string, { icon: string; cat: Cat }> = Object.fromEntries(
  Object.entries(LIST).flatMap(([cat, all]) =>
    all.split(' ').map((pair) => {
      const [slug, icon] = pair.split(':');
      return [slug, { icon, cat: cat as Cat }];
    }),
  ),
);
