import { readNotes } from '../notes';

/** The AWS services people meet at work. Names checked against the AWS service list, October 2026. */
export const services = readNotes(`
# compute
*EC2 | A server you rent. You choose its size and system, and look after what runs on it. | You need full control of the machine | Virtual Machines | ec2
*Lambda | Runs a small piece of code when something happens, then stops. There is no server to look after. | Work is short, or traffic comes and goes | Azure Functions | lambda
EC2 Auto Scaling | Adds servers when it is busy, removes them when it is quiet, and replaces broken ones. | Traffic changes, or servers must heal themselves | Virtual Machine Scale Sets | scaling
Elastic Beanstalk | You hand over your code. It sets up the servers, load balancer and scaling for you. | You have code and want few decisions | App Service
AWS Batch | Works through thousands of big jobs in a row, then switches the servers off. | You process videos, reports or science data | Azure Batch
# containers
*ECS | Starts your containers, keeps them running and shares traffic between them. | You want containers with little to learn | Container Apps | containers
Fargate | Runs the containers of ECS or EKS without any server for you to manage. | You do not want to patch servers | Container Apps | containers
EKS | Kubernetes, with the difficult control part run by AWS. | Your team already uses Kubernetes | AKS | eks
ECR | A private shelf for your container images. | You build your own images | Container Registry | containers
# storage
*S3 | Keeps files of any kind and size and hands them back over the web. It never fills up. | Photos, backups, logs, websites | Blob Storage | s3
*EBS | A disk that plugs into one EC2 server and keeps its data when the server stops. | A server needs a drive | Managed Disks | storage-types
EFS | A shared folder that many Linux servers can open at the same time. | Several servers need the same files | Azure Files | storage-types
FSx | Ready-made file systems, for example for Windows or NetApp. | You move an app that expects one of these | Azure Files, Azure NetApp Files | storage-types
AWS Backup | One place to plan, keep and restore the backups of many services. | You have more than a few things to back up | Azure Backup | disaster-recovery
# databases
*RDS | Runs a normal SQL database, such as PostgreSQL or MySQL, and does the backups and updates. | Your data fits in tables | Azure SQL Database, Database for PostgreSQL | rds
*DynamoDB | Finds one item by its key in a few milliseconds, however much data there is. | You know in advance what you will look up | Cosmos DB | dynamodb
Aurora | A faster, tougher database by AWS that speaks MySQL and PostgreSQL. | You outgrow a normal RDS database | Azure SQL Hyperscale | choose-database
ElastiCache | Remembers answers in memory, so the database is asked less often. | The same data is read again and again | Azure Managed Redis | caching
Redshift | A warehouse for answering big questions about years of data. | Reports read millions of rows | Microsoft Fabric | choose-database
# network
*VPC | Your own private network inside AWS. Servers and databases live in it. | Always | Virtual Network | vpc
*Elastic Load Balancing | One address in front of many servers. It sends each request to a healthy one. | You have more than one server | Load Balancer, Application Gateway | scaling
*Route 53 | Turns your domain name into an address, and can steer people to a working copy. | You have a domain name | Azure DNS | route53-cloudfront
*CloudFront | Keeps copies of your pages and pictures in cities near your visitors. | Visitors are far away, or files are popular | Front Door | route53-cloudfront
API Gateway | A front desk for your API. It checks keys, limits callers and passes requests on. | Lambda should answer web requests | API Management | api-gateway
NAT gateway | Lets private servers reach the internet without letting the internet reach them. | Private servers need updates | NAT Gateway | vpc
Transit Gateway | A central station that joins many networks. | You have more than a handful of VPCs | Virtual WAN | vpc-advanced
VPN and Direct Connect | Join your office to AWS, through an encrypted tunnel or a private line. | The office and the cloud must talk privately | VPN Gateway and ExpressRoute
# security
*IAM | Decides who can do what. Every request in AWS passes it. | Always | Entra ID with Azure RBAC | iam
IAM Identity Center | One sign-in for people who work in many AWS accounts. | Your company has several accounts | Entra ID | organizations
Cognito | Sign-up and sign-in for the users of your own app. | Your app needs user accounts | Entra External ID
KMS | Makes and guards the keys that lock your data. | You must control who can unlock it | Key Vault | encryption
Secrets Manager | Keeps passwords for your apps and can change them by itself. | An app needs a password | Key Vault | encryption
Certificate Manager | Gives free HTTPS certificates that renew themselves. | Your website needs the padlock | Certificates in App Service and Front Door | route53-cloudfront
WAF | Filters bad web requests before they reach your app. | You run a public website | Web Application Firewall | threat-detection
GuardDuty | Reads the logs and tells you when something looks like an attack. | You run anything real | Defender for Cloud | threat-detection
# messages
*SQS | A waiting line for work. Messages stay until a worker has finished them. | Work can happen a little later | Service Bus queues | sqs-sns
*SNS | Sends one message to many receivers at once. | Several systems care about the same news | Service Bus topics, Event Grid | sqs-sns
EventBridge | Reads events and sends each one to the right place, by rules. | You react to events from AWS or other apps | Event Grid | sqs-sns
Step Functions | Runs several steps in order, waits, and tries again when one fails. | One task has many stages | Logic Apps, Durable Functions
# operate
*CloudWatch | Collects numbers and logs, and rings an alarm when something is wrong. | Always | Azure Monitor | monitoring
CloudTrail | A diary of who did what in your account. | Something changed and you ask who did it | Activity log | monitoring
*AWS Budgets | Sends you an email before spending gets out of hand. | Before you build anything | Cost Management | costs
CloudFormation | Builds everything that is described in a text file, the same way every time. | You want the same setup twice | Bicep | infrastructure-as-code
CodePipeline | Tests your code and releases it, step by step, after every push. | You release often | Azure DevOps, GitHub Actions | cicd
Systems Manager | Opens, updates and runs commands on many servers at once. | You look after more than a few servers | Azure Arc, Update Manager | ec2
AWS Organizations | Keeps many accounts together, with one bill and shared limits. | You separate test from production | Management groups | organizations
Trusted Advisor | Points at waste, weak spots and limits you are close to. | You want a quick health check | Azure Advisor | well-architected
# data
Athena | Asks SQL questions of files that lie in S3, with no database. | You need an answer from logs or CSV files | Microsoft Fabric
Glue | Cleans data and lists what you have. | Files arrive messy and in many formats | Data Factory
Kinesis | Takes in a stream of data that never stops. | Clicks, sensors, live logs | Event Hubs
Bedrock | Ready AI models that your app can call, with your own documents and safety limits. | You add AI to an app | Microsoft Foundry | bedrock
SageMaker AI | A workshop for training and running your own models. | Ready models do not fit your problem | Azure Machine Learning
`);
