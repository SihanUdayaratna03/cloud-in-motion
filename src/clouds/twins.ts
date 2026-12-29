import type { CloudId } from './types';

/** The same idea on both clouds. Lessons are named by their address. */
export interface Twin {
  idea: string;
  aws: { name: string; lesson: string };
  azure: { name: string; lesson: string };
  /** What catches people out when they move from one to the other. */
  differs: string;
}

const t = (idea: string, awsName: string, awsLesson: string, azureName: string, azureLesson: string, differs: string): Twin => ({
  idea,
  aws: { name: awsName, lesson: awsLesson },
  azure: { name: azureName, lesson: azureLesson },
  differs,
});

export const twins: Twin[] = [
  t(
    'Renting computers',
    'AWS basics',
    'what-is-the-cloud',
    'Azure basics',
    'what-is-the-cloud',
    'The idea is identical. Only the names and the menus change.',
  ),
  t(
    'Places in the world',
    'Regions and Availability Zones',
    'regions-and-zones',
    'Regions and availability zones',
    'regions-and-zones',
    'Every AWS Region has at least three zones. Some Azure regions have none, so check before you choose.',
  ),
  t(
    'Who can do what',
    'IAM',
    'iam',
    'Entra ID and RBAC',
    'entra-id',
    'AWS keeps people and permissions in one service. Azure signs people in with Entra ID and grants access with RBAC.',
  ),
  t(
    'Private network',
    'VPC',
    'vpc',
    'Virtual Network',
    'virtual-network',
    'An AWS subnet sits in one zone. An Azure subnet covers the whole region.',
  ),
  t(
    'Virtual server',
    'EC2',
    'ec2',
    'Virtual Machines',
    'virtual-machines',
    'On Azure, shutting down from inside the machine still bills you. You must deallocate it.',
  ),
  t('Files', 'S3', 's3', 'Blob Storage', 'blob-storage', 'S3 has buckets. Azure has a storage account first, with containers inside it.'),
  t(
    'Sharing the load',
    'ELB and Auto Scaling',
    'scaling',
    'Load Balancer and Scale Sets',
    'scaling',
    'AWS has one load balancer family. Azure has separate products for TCP, HTTP and global traffic.',
  ),
  t(
    'SQL database',
    'RDS',
    'rds',
    'Azure SQL Database',
    'azure-sql',
    'RDS gives you a database server. Azure SQL Database gives you just the database.',
  ),
  t(
    'Huge key-based database',
    'DynamoDB',
    'dynamodb',
    'Cosmos DB',
    'cosmos-db',
    'Cosmos DB lets you choose how fresh every read must be, on a scale of five levels.',
  ),
  t(
    'Fast everywhere',
    'Route 53 and CloudFront',
    'route53-cloudfront',
    'Azure DNS and Front Door',
    'front-door',
    'Front Door is a CDN and a global load balancer in one product.',
  ),
  t(
    'Code without servers',
    'Lambda',
    'lambda',
    'Azure Functions',
    'functions',
    'Functions have bindings, which read and write other services without extra code.',
  ),
  t(
    'Messages',
    'SQS, SNS, EventBridge',
    'sqs-sns',
    'Service Bus and Event Grid',
    'messaging',
    'Service Bus does queues and topics in one place. AWS splits them into SQS and SNS.',
  ),
  t(
    'Containers',
    'ECS, EKS, Fargate',
    'containers',
    'Container Apps and AKS',
    'containers',
    'Container Apps can shrink to zero by itself. An ECS service normally keeps at least one task running.',
  ),
  t(
    'Watching it run',
    'CloudWatch and CloudTrail',
    'monitoring',
    'Azure Monitor',
    'monitor',
    'Azure Monitor covers metrics, logs and app tracing under one name.',
  ),
  t(
    'Costs',
    'AWS Budgets',
    'costs',
    'Cost Management',
    'costs',
    'On Azure you can delete a whole resource group and everything in it at once.',
  ),
  t('The whole picture', 'A web app on AWS', 'web-app', 'A web app on Azure', 'web-app', 'The same boxes, joined in the same order.'),
  t(
    'Telling it what to do',
    'Console, CLI, SDK',
    'tools',
    'Portal, CLI, PowerShell',
    'tools',
    'The Azure CLI is thing action, the AWS CLI is service action. Azure also has a full PowerShell version.',
  ),
  t(
    'Disks and shared folders',
    'EBS, EFS, FSx',
    'storage-types',
    'Managed Disks, Azure Files',
    'storage-types',
    'EFS is for Linux only. Azure Files also works for Windows.',
  ),
  t(
    'Remembering answers',
    'ElastiCache',
    'caching',
    'Azure Managed Redis',
    'caching',
    'Both speak Redis. AWS also offers Valkey and Memcached.',
  ),
  t(
    'A front desk for APIs',
    'API Gateway',
    'api-gateway',
    'API Management',
    'api-management',
    'API Management includes a developer portal and costs by the month in most tiers. API Gateway bills by request.',
  ),
  t(
    'Infrastructure as a file',
    'CloudFormation, CDK',
    'infrastructure-as-code',
    'Bicep',
    'bicep',
    'CloudFormation keeps a stack that remembers. Bicep compares with what is really there.',
  ),
  t(
    'Automatic releases',
    'CodePipeline',
    'cicd',
    'Azure DevOps, GitHub Actions',
    'cicd',
    'App Service has slots for swapping. On AWS, CodeDeploy does blue/green.',
  ),
  t(
    'Controlling traffic',
    'Routes, NACLs, endpoints',
    'vpc-advanced',
    'Firewall, Bastion, routes',
    'network-security',
    'AWS has a second firewall on the subnet that forgets. An Azure NSG remembers everywhere.',
  ),
  t(
    'Permissions in depth',
    'IAM in depth',
    'iam-advanced',
    'Conditional Access, PIM',
    'conditional-access',
    'AWS writes conditions into each policy. Azure decides at sign-in and gives powerful roles for hours.',
  ),
  t(
    'Rules for a whole company',
    'Organizations, SCPs',
    'organizations',
    'Azure Policy, management groups',
    'governance',
    'An SCP limits actions. Azure Policy judges the finished resource.',
  ),
  t(
    'Keys and secrets',
    'KMS, Secrets Manager',
    'encryption',
    'Key Vault',
    'key-vault',
    'AWS splits keys and secrets into two services. Key Vault holds both.',
  ),
  t('Kubernetes', 'EKS', 'eks', 'AKS', 'aks', 'EKS charges for every cluster. AKS has a free tier without an uptime promise.'),
  t(
    'Noticing attackers',
    'GuardDuty, Security Hub',
    'threat-detection',
    'Defender, Sentinel',
    'defender-sentinel',
    'Sentinel is a full event system for a security team. On AWS you join several services.',
  ),
  t(
    'Which database?',
    'Choosing a database',
    'choose-database',
    'Choosing a database on Azure',
    'choose-database',
    'The reasoning is the same. Only the names differ.',
  ),
  t(
    'Generative AI',
    'Bedrock',
    'bedrock',
    'Microsoft Foundry',
    'ai-foundry',
    'The catalogs differ, so check that your model is offered in your region.',
  ),
  t(
    'Bad days',
    'Backup and DR',
    'disaster-recovery',
    'Backup and Site Recovery',
    'disaster-recovery',
    'Both offer locked backups. Azure can also ask for a second person’s approval.',
  ),
  t(
    'Judging a design',
    'Six pillars',
    'well-architected',
    'Five pillars',
    'well-architected',
    'AWS adds sustainability as its own pillar.',
  ),
];

export function twinOf(cloud: CloudId, slug: string) {
  const other: CloudId = cloud === 'aws' ? 'azure' : 'aws';
  const hit = twins.find((x) => x[cloud].lesson === slug);
  return (
    hit && {
      idea: hit.idea,
      name: hit[other].name,
      slug: hit[other].lesson,
      to: `/${other}/learn/${hit[other].lesson}`,
      differs: hit.differs,
    }
  );
}
