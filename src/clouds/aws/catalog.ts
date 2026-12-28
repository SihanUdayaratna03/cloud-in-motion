import { readCatalog } from '../catalog';

/** Everything beyond the main services in reference.ts. Checked against the AWS service list, November 2026. */
export const catalog = readCatalog(`
# Compute | compute
Lightsail | Small servers and sites at a fixed monthly price | App Service, small VMs | run-code
AWS Batch | Runs many jobs from a queue, then stops | Azure Batch | run-code
AWS Outposts | AWS hardware in your own building | Azure Local | iot
EC2 Image Builder | Builds and tests server images by itself | Azure VM Image Builder
Compute Optimizer | Tells you which servers have the wrong size | Azure Advisor | systems-manager
Amazon EVS | Runs VMware Cloud Foundation on EC2 | Azure VMware Solution | migration
AWS Parallel Computing Service | Clusters for scientific computing | Azure CycleCloud
Serverless Application Repository | Ready-made Lambda applications | Azure Quickstart Templates
# Containers | integration
Red Hat OpenShift Service (ROSA) | Managed OpenShift | Azure Red Hat OpenShift
ECR Public | A public gallery for container images | Microsoft Artifact Registry
AWS Cloud Map | Lets services find each other by name | Azure DNS private zones
# Storage | storage
FSx | Managed Windows, NetApp, Lustre and OpenZFS file systems | Azure NetApp Files, Managed Lustre | storage-types
S3 Glacier | Archive classes for data you almost never open | Archive tier | s3
AWS Backup | One backup plan for many services | Azure Backup | disaster-recovery
Storage Gateway | Connects storage in your building to AWS | Azure File Sync
Data Lifecycle Manager | Takes and deletes EBS snapshots on a schedule | Azure Backup
Recycle Bin | Keeps deleted snapshots for a while | Soft delete
Elastic Disaster Recovery | Copies whole servers, ready to start elsewhere | Azure Site Recovery | disaster-recovery
# Databases | database
Aurora DSQL | Serverless SQL that several Regions can write to | Cosmos DB for PostgreSQL ideas, no exact match | aurora
MemoryDB | A durable database in memory | Azure Managed Redis with persistence | choose-database
DocumentDB | Works with MongoDB applications | Azure DocumentDB | choose-database
Keyspaces | Works with Cassandra applications | Managed Instance for Apache Cassandra | choose-database
Neptune | Graph database for connected data | Cosmos DB for Gremlin | choose-database
Timestream | Data by time, now with InfluxDB | Azure Data Explorer | choose-database
Oracle Database@AWS | Oracle’s own database hardware inside AWS | Oracle Database@Azure
Amazon SimpleDB | A very early key-value store, kept for old users | Table Storage
# Networking | network
Transit Gateway | A hub that joins many networks | Virtual WAN | hybrid-network
AWS Cloud WAN | A company network across the world, by policy | Virtual WAN
Direct Connect | A private line into AWS | ExpressRoute | hybrid-network
AWS VPN | Encrypted tunnels for offices and people | VPN Gateway | hybrid-network
PrivateLink | Reaches services by a private address | Private Link | vpc-advanced
VPC Lattice | Connects services across networks with access rules | No direct match
Global Accelerator | Fixed addresses that lead to the nearest healthy Region | Cross-region Load Balancer, Front Door | global-apps
AWS Verified Access | Opens company apps without a VPN | Entra Private Access
Amazon Application Recovery Controller | Switches traffic away from a bad zone or Region | Traffic Manager | global-apps
AWS IoT Core for LoRaWAN | Connects long-range, low-power devices | IoT Hub with partners
# Security | security
IAM Identity Center | One sign-in for all accounts | Entra ID | organizations
IAM Access Analyzer | Finds access that is too wide | Entra Permissions features | iam-advanced
AWS STS | Hands out temporary credentials | Managed identities | iam-advanced
Cognito | Sign-in for the users of your app | Entra External ID | cognito
Verified Permissions | Decides what app users may do, by policy | No direct match
Certificate Manager | Free HTTPS certificates that renew themselves | App Service and Front Door certificates | route53-cloudfront
Private CA | Your own certificate authority | Cloud PKI
CloudHSM | Hardware for keys that only you control | Cloud HSM, Managed HSM | encryption
Payment Cryptography | Keys and functions for card payments | Payment HSM
GuardDuty | Notices strange behaviour | Defender for Cloud, Sentinel | threat-detection
Inspector | Finds known weak spots in servers and images | Defender for Cloud | threat-detection
Macie | Finds personal data in S3 | Purview | threat-detection
Security Hub | Collects findings and checks good practice | Defender for Cloud | threat-detection
Detective | Shows how security events belong together | Sentinel | threat-detection
Security Lake | Stores security logs in one open format | Sentinel data lake
Shield | Protects against floods of traffic | DDoS Protection | threat-detection
Network Firewall | Inspects traffic in and out of a VPC | Azure Firewall | threat-detection
Firewall Manager | Sets firewall rules for many accounts | Firewall Manager
Security Incident Response | Help from AWS when something happens | Microsoft Incident Response
AWS Artifact | Compliance reports for auditors | Service Trust Portal
AWS Signer | Signs code so you can trust its origin | Artifact Signing
Directory Service | Managed Microsoft Active Directory | Entra Domain Services
Resource Access Manager | Shares a resource with other accounts | Azure Lighthouse
# Integration | integration
AppSync | Managed GraphQL and real-time APIs | API Management, Web PubSub | api-gateway
Amazon MQ | Managed ActiveMQ and RabbitMQ | Service Bus
AppFlow | Copies data from tools such as Salesforce | Data Factory, Logic Apps
Managed Workflows for Apache Airflow | Runs Airflow for data jobs | Airflow in Microsoft Fabric
EventBridge Scheduler | Starts things at a set time | Logic Apps, Functions timers | event-driven
Simple Workflow Service | The ancestor of Step Functions | Durable Functions
B2B Data Interchange | Exchanges business documents (EDI) | Logic Apps EDI
Simple Email Service | Sends email from your app | Communication Services Email
End User Messaging | Text messages and push notifications | Communication Services, Notification Hubs
# Analytics | database
Athena | SQL on files in S3 | Synapse serverless SQL, Fabric | data-lake
Glue | Catalog and cleaning of data | Data Factory, Purview | data-lake
Glue DataBrew | Cleans data without code | Dataflows in Fabric
Lake Formation | Access by table, column and row | OneLake security | data-lake
Redshift | Data warehouse | Fabric Warehouse, Synapse | warehouse
EMR | Spark and other open source engines | Azure Databricks, HDInsight | warehouse
OpenSearch Service | Search and log analysis | Azure AI Search, Data Explorer | warehouse
Quick Sight | Dashboards | Power BI | data-lake
Kinesis Data Streams | Keeps a stream of records for many readers | Event Hubs | streaming
Data Firehose | Delivers streams to storage without code | Event Hubs Capture | streaming
Managed Service for Apache Flink | Calculates on moving data | Stream Analytics | streaming
Amazon MSK | Managed Apache Kafka | Event Hubs for Kafka | streaming
DataZone | A catalog where teams find and share data | Purview
Clean Rooms | Compare data with partners without showing it | Azure Confidential Clean Rooms
Entity Resolution | Finds records that mean the same person | No direct match
# AI | compute
Bedrock | Foundation models, RAG and guardrails | Microsoft Foundry | bedrock
Bedrock AgentCore | Runs AI agents with memory and identity | Foundry Agent Service | bedrock
SageMaker AI | Builds, trains and hosts your own models | Azure Machine Learning | machine-learning
Amazon Q Developer | AI help for coding and AWS questions | GitHub Copilot, Azure Copilot
Rekognition | Understands pictures and video | Azure Vision | machine-learning
Textract | Reads text and tables from scans | Document Intelligence | machine-learning
Transcribe | Speech to text | Azure Speech | machine-learning
Polly | Text to speech | Azure Speech | machine-learning
Translate | Translates text | Azure Translator | machine-learning
Comprehend | Finds meaning and names in text | Azure Language | machine-learning
Lex | Chat and voice bots | Azure AI Bot Service
Personalize | Recommendations | No direct match
HealthLake | Health records in the FHIR format | Azure Health Data Services
HealthOmics | Works with genome data | Microsoft Genomics tools
HealthImaging | Stores medical pictures | Azure Health Data Services
# Developer tools | ops
CodeBuild | Builds and tests code | Azure Pipelines, GitHub Actions | cicd
CodeDeploy | Releases to servers, containers and functions | Azure Pipelines | cicd
CodePipeline | Joins the steps of a release | Azure Pipelines | cicd
CodeCommit | Private Git repositories | Azure Repos, GitHub
CodeArtifact | Stores software packages | Azure Artifacts
AWS CDK | Infrastructure in a programming language | Bicep, Terraform | infrastructure-as-code
CloudShell | A terminal in the browser | Azure Cloud Shell | tools
X-Ray | Follows requests through services | Application Insights | tracing
Fault Injection Service | Breaks things on purpose, safely | Chaos Studio | disaster-recovery
AppConfig | Changes settings and feature flags live | App Configuration
Amplify | Builds and hosts web and mobile apps | Static Web Apps
Device Farm | Tests apps on real phones | Azure App Testing
Location Service | Maps, places and routes | Azure Maps
# Operations | ops
Organizations | Keeps many accounts together | Management groups | organizations
Control Tower | Sets up a safe multi-account home | Landing zones | organizations
Systems Manager | Looks after many servers at once | Arc, Automation, Update Manager | systems-manager
AWS Config | Records changes and checks rules | Azure Policy | systems-manager
Trusted Advisor | Finds savings and risks | Azure Advisor | systems-manager
AWS Health | News about problems that touch you | Service Health | systems-manager
Well-Architected Tool | Guides a review of your system | Well-Architected Review | well-architected
Resilience Hub | Checks whether you can meet your recovery goals | No direct match
Service Catalog | A menu of approved setups for teams | Managed Applications
License Manager | Keeps track of software licences | Azure Hybrid Benefit
Resource Explorer | Finds your resources in all Regions | Resource Graph
Service Quotas | Shows and raises limits | Quotas
Managed Grafana | Dashboards with Grafana | Managed Grafana
Managed Service for Prometheus | Stores Prometheus metrics | Monitor managed Prometheus
Cost Explorer | Shows where money goes | Cost Management | costs
Billing Conductor | Prepares your own bills for customers | Partner billing
AWS Marketplace | Buy software that runs on AWS | Microsoft Marketplace
# Migration | integration
AWS Transform | Plans and speeds up moves with AI | Azure Migrate | migration
Application Migration Service | Copies running servers to AWS | Azure Migrate | migration
Database Migration Service | Moves databases while they run | Database Migration Service | migration
DataSync | Moves files and checks them | Storage Mover, AzCopy | migration
Transfer Family | Receives files by SFTP and FTPS | SFTP for Blob Storage
Mainframe Modernization | Moves old mainframe programs | Azure mainframe partners
# Internet of things and edge | integration
IoT Core | Talks to devices over MQTT | IoT Hub | iot
IoT Greengrass | Runs functions and models on site | IoT Edge | iot
IoT Device Management | Organises and updates devices | IoT Hub, Device Update
IoT Device Defender | Checks devices for weak settings | Defender for IoT
IoT SiteWise | Collects data from factory machines | IoT Operations
IoT TwinMaker | Digital models of real places | Digital Twins
FreeRTOS | A system for tiny chips | Eclipse ThreadX
Kinesis Video Streams | Takes in video from cameras | No direct match
# Media, games and contact | compute
MediaConvert | Turns video files into other formats | Partner tools
MediaLive | Prepares live video | Partner tools
MediaPackage | Packs video for every device | Partner tools
MediaConnect | Carries live video reliably | Partner tools
MediaTailor | Puts adverts into video | Partner tools
Interactive Video Service | Adds live streams to your app | Communication Services
GameLift | Runs game servers and streams games | PlayFab
Deadline Cloud | Renders film and effects | Azure Batch
Amazon Connect | A contact centre in the cloud | Dynamics 365 Contact Center
Chime SDK | Adds voice and video calls to an app | Communication Services
# People and offices | neutral
WorkSpaces | Desktops in the cloud | Azure Virtual Desktop
WorkSpaces Applications | Streams single programs to a browser | Azure Virtual Desktop
Wickr | Encrypted messages for teams | Teams with encryption
# Special fields | neutral
Braket | Experiments with quantum computers | Azure Quantum
Ground Station | Talks to satellites | Partner services
Telco Network Builder | Builds mobile phone networks | Azure Operator Nexus
# Closed to new customers | neutral
App Runner | Ran containers from code. Use ECS on Fargate instead | Container Apps
Cloud9 | An editor in the browser. Use CloudShell or your own editor | GitHub Codespaces
Kendra | Company search. Use Bedrock Knowledge Bases or OpenSearch | Azure AI Search
Q Business | An assistant for company documents | Microsoft 365 Copilot
Forecast | Predicted numbers over time. Use SageMaker AI | Azure Machine Learning
CloudSearch | An early search service. Use OpenSearch | Azure AI Search
CodeCatalyst | Projects and pipelines in one place | Azure DevOps
Audit Manager | Collected proof for audits | Purview Compliance Manager
Migration Hub | Showed the progress of a move. Use AWS Transform | Azure Migrate
IoT FleetWise | Collected data from cars | No direct match
Monitron | Watched factory machines | No direct match
# Ending or already gone | neutral
WorkMail | Email for companies. Ends March 2027 | Microsoft 365
DevOps Guru | Found odd behaviour in apps. Ends September 2027 | Azure Monitor
Managed Blockchain | Ran blockchain networks. Ends September 2027 | Confidential Ledger
Data Exchange | A market for data. Ends February 2028 | Azure Data Share
Fraud Detector | Spotted suspicious payments | No direct match
Snow Family | Suitcases for moving data. Ended | Data Box
App Mesh | Managed traffic between services. Ended September 2026 | Istio in AKS
Proton | Templates for platform teams. Ended | Deployment Environments
QLDB | A ledger database. Ended | Confidential Ledger
Pinpoint | Marketing messages. Ended | Communication Services
OpsWorks | Managed Chef and Puppet. Ended | Automation
Elastic Transcoder | Converted video. Use MediaConvert | Partner tools
`);
