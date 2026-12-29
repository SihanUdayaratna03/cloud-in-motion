import { readNotes } from '../notes';

/** The Azure services people meet at work. Names checked against the Azure product list, October 2026. */
export const services = readNotes(`
# compute
*Virtual Machines [server] | A complete computer you rent, Windows or Linux. You look after what runs on it. | You need full control of the system | EC2 | virtual-machines
*App Service [app] | You hand over your code and get a running website, with HTTPS and safe releases. | You want a website, not a server | Elastic Beanstalk | app-service
*Azure Functions [bolt] | Runs a small piece of code when something happens, then stops. | Work is short, or traffic comes and goes | Lambda | functions
Virtual Machine Scale Sets [server-bolt] | A group of equal machines that grows when it is busy and shrinks when it is quiet. | One machine is not enough | EC2 Auto Scaling | scaling
Static Web Apps [webpage] | Publishes a website straight from your Git repository. | Your site is HTML, CSS and JavaScript | Amplify
# containers
*Container Apps [packages] | Runs your container, gives it an address, and shrinks to nothing when nobody visits. | You have an image and want it live | ECS with Fargate | containers
Kubernetes Service (AKS) [hexagons] | Kubernetes, with the difficult control part run by Azure. | Your team needs Kubernetes itself | EKS | aks
Container Registry [archive] | A private shelf for your container images. | You build your own images | ECR | containers
Container Instances [cube] | Starts one container in seconds, without anything around it. | A short job or a quick test | Fargate tasks
# storage
*Blob Storage [bucket] | Keeps files of any kind and size and hands them back over the web. | Photos, backups, video, logs | S3 | blob-storage
*Managed Disks [disk] | The drives of your virtual machines. Azure looks after the hardware. | A machine must keep its data | EBS | storage-types
Azure Files [folders] | A shared network drive that Windows, Linux and Mac can open. | Several machines need the same files | EFS, FSx | storage-types
Azure NetApp Files [folder-bolt] | A very fast shared drive for heavy company systems. | SAP, or thousands of users at once | FSx for NetApp ONTAP | storage-types
Azure Backup [history] | Plans, keeps and restores the backups of machines, disks and databases. | You have anything you cannot lose | AWS Backup | disaster-recovery
# databases
*Azure SQL Database [database] | A SQL Server database without a server. Backups and updates are done for you. | Your data fits in tables | RDS for SQL Server | azure-sql
*Cosmos DB [braces] | Stores JSON documents, finds them in milliseconds, and copies them to many regions. | Users are everywhere and lookups are simple | DynamoDB | cosmos-db
Database for PostgreSQL [table] | PostgreSQL that Azure runs and backs up for you. | You prefer open source SQL | RDS, Aurora PostgreSQL | choose-database
Azure Managed Redis [gauge] | Remembers answers in memory, so the database is asked less often. | The same data is read again and again | ElastiCache | caching
SQL Managed Instance [database-gear] | Almost a full SQL Server, run by Azure. | You move an old SQL Server app without rewriting it | RDS for SQL Server | choose-database
# network
*Virtual Network [network] | Your own private network inside Azure. Machines and databases live in it. | Machines must talk privately | VPC | virtual-network
*Load Balancer [load-balancer] | Shares TCP and UDP traffic between machines in a region. | The traffic is not web traffic | Network Load Balancer | scaling
Application Gateway [fork] | Shares web traffic between servers and can choose by address, such as /api. | A web app in one region | Application Load Balancer | scaling
*Front Door [globe] | A worldwide entrance that keeps copies of your pages near visitors. | Visitors or servers are in several countries | CloudFront | front-door
Azure DNS [signpost] | Turns your domain name into an address. | You have a domain name | Route 53 | front-door
API Management [api] | A front desk for your APIs, with keys, limits and a page for developers. | Other people use your API | API Gateway | api-management
NAT Gateway [exit] | Lets private machines reach the internet without letting the internet reach them. | Private machines need updates | NAT gateway | virtual-network
Azure Bastion [console] | Opens a machine in your browser, so it needs no public address. | You sign in to private machines | Session Manager | network-security
VPN Gateway and ExpressRoute [bridge] | Join your office to Azure, through an encrypted tunnel or a private line. | The office and the cloud must talk privately | VPN and Direct Connect
# security
*Entra ID [badge] | Signs people and apps in, and knows who they are. | Always | IAM Identity Center | entra-id
*Azure RBAC [user-check] | Says who may do what, and in which part of Azure. | Always | IAM policies | entra-id
Managed identities [robot] | Give an app its own account, so it needs no password. | An app must open storage or a database | IAM roles | entra-id
Key Vault [vault] | A safe for passwords, keys and certificates. | An app needs a secret | Secrets Manager, KMS | key-vault
Azure Firewall [firewall] | A guard that inspects traffic between your networks and the internet. | All traffic must pass one checkpoint | Network Firewall | network-security
Web Application Firewall [waf] | Filters bad web requests before they reach your app. | You run a public website | WAF | front-door
Defender for Cloud [shield-check] | Shows weak settings and warns about attacks. | You run anything real | Security Hub, GuardDuty | defender-sentinel
Microsoft Sentinel [radar] | Collects security events from everywhere and joins them into one story. | You have a security team | Security Lake, Detective | defender-sentinel
# messages
*Service Bus [queue] | A safe waiting line for work, for one receiver or for many. | Orders, payments and jobs that must not get lost | SQS, SNS | messaging
*Event Grid [broadcast] | Tells your code that something has happened. | Code should react to a change | EventBridge | messaging
Event Hubs [stream] | Takes in a stream of data that never stops. | Clicks, sensors, live logs | Kinesis | messaging
Logic Apps [flow] | Draw a workflow on the screen and connect hundreds of services with little code. | You join systems without writing a program | Step Functions
# operate
*Azure Monitor [monitor] | Collects numbers and logs, and rings an alarm when something is wrong. | Always | CloudWatch | monitor
Application Insights [scan] | Follows one request through your app and shows the slow part. | Users say that it is slow | X-Ray | monitor
*Cost Management [piggy] | Shows where the money goes and warns you before it is too much. | Before you build anything | AWS Budgets, Cost Explorer | costs
Resource Manager [door] | The one door that every change in Azure goes through. | Always, even if you do not notice | CloudFormation | resource-groups
Bicep [file-code] | A small language that describes your setup in a file, to build it again. | You want the same setup twice | CloudFormation | bicep
Azure DevOps [merge] | Boards, Git and pipelines for a team. GitHub Actions does the same job in GitHub. | You release often | CodePipeline | cicd
Azure Policy [gavel] | Rules that check every resource and can refuse the bad ones. | Many people build in the same Azure | AWS Config, SCPs | governance
Azure Advisor [checkup] | Points at waste, weak spots and slow parts. | You want a quick health check | Trusted Advisor | well-architected
# data
Microsoft Fabric [warehouse] | One place to collect, clean and report on company data. | Many teams ask questions of the same data | Redshift, Glue, Athena
Data Factory [truck] | Moves data from many places on a schedule. | Data must arrive every night | Glue
Microsoft Foundry [sparkles] | Ready AI models and agents that your app can call, with tests and safety limits. | You add AI to an app | Bedrock | ai-foundry
Azure AI Search [file-search] | Finds the right passage in your documents, by word and by meaning. | AI must answer from your own files | OpenSearch | ai-foundry
Azure Machine Learning [brain] | A workshop for training and running your own models. | Ready models do not fit your problem | SageMaker AI
`);
