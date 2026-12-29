import type { Cloud } from '../types';

export const glossary: Cloud['glossary'] = [
  { term: 'ARN', means: 'Amazon Resource Name. The full, unique name of one thing in AWS, such as `arn:aws:s3:::my-photos`.' },
  { term: 'Auto Scaling', means: 'Changing the number of servers to match demand.' },
  { term: 'Availability', means: 'How much of the time something works. 99.9% still means almost nine hours of downtime a year.' },
  { term: 'Availability Zone', means: 'One or more data centres in a Region with their own power and network.' },
  { term: 'Bucket', means: 'A named container for files in S3.' },
  { term: 'CDN', means: 'Content delivery network. Keeps copies of files near users.' },
  { term: 'CIDR', means: 'A way to write a range of IP addresses. `10.0.1.0/24` is 256 addresses.' },
  { term: 'Cold start', means: 'The short wait while a new copy of a Lambda function starts.' },
  { term: 'Container', means: 'An app running from an image that holds everything it needs.' },
  { term: 'DNS', means: 'The system that turns names such as example.com into addresses.' },
  { term: 'Durability', means: 'How unlikely it is that stored data is lost.' },
  { term: 'Edge location', means: 'A site close to users where CloudFront keeps copies.' },
  { term: 'Elasticity', means: 'Growing and shrinking as demand changes.' },
  { term: 'Failover', means: 'Switching to a standby when the main copy fails.' },
  { term: 'High availability', means: 'Designing so that one failure does not stop the service.' },
  { term: 'IaC', means: 'Infrastructure as code. Describing your setup in files, so it can be repeated and reviewed.' },
  { term: 'Instance', means: 'One running virtual server.' },
  { term: 'Latency', means: 'The delay between asking and getting an answer.' },
  { term: 'Least privilege', means: 'Giving only the permissions that are needed.' },
  { term: 'Managed service', means: 'One where AWS does the patching, backups and repairs.' },
  { term: 'MFA', means: 'Multi-factor authentication. A second proof, such as a phone code, on top of a password.' },
  { term: 'Region', means: 'A separate area of the world with several Availability Zones.' },
  { term: 'Role', means: 'A set of permissions that a person or app can use for a limited time.' },
  { term: 'Security group', means: 'A firewall around a server or database that lists what may come in.' },
  { term: 'Serverless', means: 'There are servers, but you never see, size or patch them.' },
  { term: 'Shared responsibility', means: 'AWS secures the cloud itself. You secure what you put in it.' },
  { term: 'Snapshot', means: 'A saved copy of a disk or database at one moment.' },
  { term: 'Stateless', means: 'Keeping nothing important on the server, so any server can answer.' },
  { term: 'Subnet', means: 'A slice of a VPC inside one Availability Zone.' },
  { term: 'TTL', means: 'Time to live. How long a cached copy may be used.' },
];

export const commandsNote =
  'Install the AWS CLI and sign in first. **AWS CloudShell**, in the console’s top bar, has it ready in your browser. Replace the example IDs with your own.';

export const commands: Cloud['commands'] = [
  { note: 'Who am I signed in as?', code: 'aws sts get-caller-identity' },
  { note: 'List the Regions you can use', code: 'aws ec2 describe-regions --query "Regions[].RegionName"' },
  {
    note: 'Show running servers',
    code: 'aws ec2 describe-instances \\\n  --filters Name=instance-state-name,Values=running \\\n  --query "Reservations[].Instances[].[InstanceId,InstanceType,PublicIpAddress]" \\\n  --output table',
  },
  { note: 'Stop a server (you can start it again)', code: 'aws ec2 stop-instances --instance-ids i-0abc1234' },
  { note: 'Terminate a server (permanent)', code: 'aws ec2 terminate-instances --instance-ids i-0abc1234' },
  { note: 'Open a terminal on a server without SSH', code: 'aws ssm start-session --target i-0abc1234' },
  { note: 'Create a bucket', code: 'aws s3 mb s3://my-unique-bucket-name' },
  { note: 'Copy a folder to S3, only what changed', code: 'aws s3 sync ./site s3://my-unique-bucket-name' },
  { note: 'Make a link that works for one hour', code: 'aws s3 presign s3://my-photos/beach.jpg --expires-in 3600' },
  { note: 'Run a Lambda function', code: 'aws lambda invoke --function-name checkout out.json' },
  { note: 'Follow a function’s logs', code: 'aws logs tail /aws/lambda/checkout --follow' },
  { note: 'Find disks that no server uses', code: 'aws ec2 describe-volumes --filters Name=status,Values=available' },
  {
    note: 'See this month’s cost by service',
    code: 'aws ce get-cost-and-usage \\\n  --time-period Start=2026-12-01,End=2027-01-01 \\\n  --granularity MONTHLY --metrics UnblendedCost \\\n  --group-by Type=DIMENSION,Key=SERVICE',
  },
];
