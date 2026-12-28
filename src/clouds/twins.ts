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
