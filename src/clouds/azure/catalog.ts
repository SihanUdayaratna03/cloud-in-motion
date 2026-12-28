import { readCatalog } from '../catalog';

/** Everything beyond the main services in reference.ts. Checked against the Azure product list, October 2026. */
export const catalog = readCatalog(`
# Compute | compute
Static Web Apps | Hosts websites built from Git, with an API | Amplify
Azure Batch | Runs thousands of jobs, then stops | AWS Batch
Spot Virtual Machines | Spare capacity, very cheap, may be taken back | EC2 Spot | virtual-machines
Azure Compute Fleet | Starts many VMs of mixed types at once | EC2 Fleet
Dedicated Host | A physical server for you alone | EC2 Dedicated Hosts
Azure VMware Solution | Runs VMware inside Azure | Amazon EVS | migration
VM Image Builder | Builds server images by recipe | EC2 Image Builder
SQL Server on Virtual Machines | Full SQL Server on your own VM | SQL Server on EC2 | sql-advanced
Azure Linux | Microsoft’s own small Linux | Amazon Linux
Nutanix Cloud Clusters | Runs Nutanix on Azure | Nutanix on AWS
Azure Quantum | Experiments with quantum computers | Braket
# Containers | integration
Container Instances | Starts one container in seconds | Fargate tasks | containers
Azure Red Hat OpenShift | Managed OpenShift | ROSA
Kubernetes Fleet Manager | Looks after many AKS clusters | EKS with partner tools
Azure Container Storage | Disks for containers | EBS for EKS
# Storage | storage
Queue Storage | A simple, cheap message queue | SQS | messaging
Table Storage | Simple rows by key for little money | DynamoDB, SimpleDB | choose-database
Data Lake Storage | Blob Storage with real folders, for analysis | S3 with Lake Formation | data-lake
Azure NetApp Files | Very fast shared files | FSx for NetApp ONTAP | storage-types
Managed Lustre | File system for scientific computing | FSx for Lustre | storage-types
Elastic SAN | One big disk pool for many servers | EBS | storage-types
File Sync | Keeps office servers and Azure Files equal | Storage Gateway | storage-types
Storage Actions | Changes millions of blobs by rule | S3 Batch Operations
Storage Discovery | Shows what is in all your storage accounts | S3 Storage Lens
Azure Backup | Backups of VMs, files and databases | AWS Backup | disaster-recovery
# Databases | database
SQL Managed Instance | Nearly a full SQL Server, managed | RDS for SQL Server | sql-advanced
Database for MySQL | Managed MySQL | RDS for MySQL
Azure DocumentDB | Works with MongoDB applications | Amazon DocumentDB | choose-database
Managed Instance for Apache Cassandra | Works with Cassandra applications | Keyspaces
Confidential Ledger | Records that nobody can change | No direct match
Azure HorizonDB | A new PostgreSQL service for very large systems | Aurora PostgreSQL
Oracle Database@Azure | Oracle’s own database hardware inside Azure | Oracle Database@AWS
# Networking | network
NAT Gateway | Lets private machines reach out | NAT gateway | virtual-network
Private Link | Private addresses for services | PrivateLink | virtual-network
Azure Firewall | Inspects and filters traffic, also by name | Network Firewall | network-security
Firewall Manager | One set of firewall rules for many networks | Firewall Manager
Bastion | Opens VMs in the browser, no public address | Session Manager | network-security
VPN Gateway | Encrypted tunnels for offices and people | AWS VPN | hybrid-network
ExpressRoute | A private line into Azure | Direct Connect | hybrid-network
Virtual WAN | A worldwide network hub run by Microsoft | Cloud WAN, Transit Gateway | hybrid-network
Virtual Network Manager | Rules for many networks at once | Network Manager
Route Server | Exchanges routes with your own routers | Transit Gateway Connect
Traffic Manager | Chooses a region by DNS | Route 53 policies | global-apps
Network Watcher | Finds out what blocks a connection | Reachability Analyzer, flow logs | network-security
Multicloud Interconnect | A private link to other clouds | Interconnect partners
Web Application Firewall | Filters bad web requests | AWS WAF | front-door
DDoS Protection | Protects against floods of traffic | Shield Advanced | defender-sentinel
# Identity and security | security
Entra External ID | Sign-in for customers and guests | Cognito | external-id
Entra Domain Services | Classic domain functions without a server | Directory Service
Entra Verified ID | Digital proof, such as a diploma | No direct match
Conditional Access | Decides by place, device and risk | IAM conditions | conditional-access
Privileged Identity Management | Powerful roles for a few hours | IAM Identity Center with approval tools | conditional-access
Microsoft Sentinel | Joins security events into incidents | Security Lake, Detective | defender-sentinel
Security Copilot | AI help for security teams | Amazon Q features
Cloud HSM | Hardware for keys that only you control | CloudHSM | key-vault
Attestation | Proves that a machine is what it claims | Nitro attestation
Artifact Signing | Signs programs so people can trust them | AWS Signer
Defender External Attack Surface Management | Finds what you left open to the internet | No direct match
Microsoft Purview | Catalog, origin and protection of data | Glue Data Catalog, Macie | data-lake
# Integration | integration
App Configuration | Settings and feature flags in one place | AppConfig
Web PubSub | Live messages to browsers | API Gateway WebSocket
SignalR Service | Live updates for .NET apps | AppSync
Notification Hubs | Push messages to phones | SNS mobile push
Communication Services | Calls, chat, SMS and email in your app | Chime SDK, SES
Fluid Relay | Several people edit one thing together | No direct match
Health Data Services | Health records in the FHIR format | HealthLake
# Analytics | database
Microsoft Fabric | One place for data engineering, reports and streams | SageMaker Unified Studio, Redshift | warehouse
Power BI | Reports and dashboards | Quick Sight | warehouse
Synapse Analytics | Warehouse and Spark. New work goes to Fabric | Redshift, EMR | warehouse
Data Factory | Moves data on a schedule | Glue, AppFlow | data-lake
Azure Databricks | Spark for data and AI teams | EMR, Databricks on AWS | data-lake
Data Explorer | Searches huge logs and sensor data by time | OpenSearch, Timestream | warehouse
Stream Analytics | SQL on moving data | Managed Service for Apache Flink | streaming
HDInsight | Managed open source clusters | EMR
Analysis Services | Business models for reports | No direct match
Data Share | Shares data with other companies | Data Exchange
# AI | compute
Microsoft Foundry | Models, agents and evaluation | Bedrock | ai-foundry
Foundry Agent Service | Runs AI agents with tools | Bedrock AgentCore | ai-foundry
Azure Machine Learning | Builds, trains and hosts your own models | SageMaker AI | machine-learning
Azure AI Search | Finds passages by word and by meaning | OpenSearch, Bedrock Knowledge Bases | ai-foundry
Document Intelligence | Reads forms, invoices and tables | Textract
Content Understanding | Turns documents, audio and video into data | Bedrock Data Automation
Azure Speech | Speech to text and back | Transcribe, Polly
Azure Language | Finds meaning and names in text | Comprehend
Azure Translator | Translates text and documents | Translate
Azure Vision | Understands pictures | Rekognition
Video Indexer | Makes video searchable | Rekognition Video
AI Bot Service | Connects bots to Teams, web and more | Lex
Azure Copilot | Answers questions about your Azure | Amazon Q Developer
Azure SRE Agent | An AI helper that looks after live systems | Amazon Q Developer operations
# Developer tools | ops
Azure DevOps | Boards, Repos, Pipelines, Test Plans, Artifacts | CodePipeline and friends | cicd
GitHub Actions | Pipelines inside GitHub | CodeBuild, CodePipeline | cicd
DevTest Labs | Cheap test machines with limits | No direct match
Microsoft Dev Box | A ready computer for each developer | WorkSpaces
Deployment Environments | Ready test environments on request | Service Catalog
Azure App Testing | Load tests and browser tests | Distributed Load Testing solution
Cloud Shell | A terminal in the browser | CloudShell | tools
Azure Maps | Maps, places and routes | Location Service
# Operations | ops
Resource Manager | The door for every change | CloudFormation, Cloud Control API | resource-groups
Azure Policy | Rules that check every resource | AWS Config, SCPs | governance
Management groups | Levels above subscriptions | Organizations | governance
Azure Advisor | Finds savings and risks | Trusted Advisor | operations
Service Health | News about outages and retirements | AWS Health | operations
Azure Arc | Manages servers anywhere from Azure | Systems Manager | operations
Update Manager | Installs updates in planned windows | Patch Manager | operations
Automation | Runs scripts on a schedule | Systems Manager Automation | operations
Application Insights | Follows requests through your app | X-Ray | tracing
Managed Grafana | Dashboards with Grafana | Managed Grafana | tracing
Chaos Studio | Breaks things on purpose, safely | Fault Injection Service | tracing
Resource Mover | Moves resources to another region | No direct match
Lighthouse | Looks after the Azure of several customers | Organizations delegation
Managed Applications | Offers a ready setup to customers | Service Catalog
Resource Graph | Searches all your resources quickly | Resource Explorer
# Migration | integration
Azure Migrate | Finds, plans and moves servers | AWS Transform | migration
Database Migration Service | Moves databases while they run | DMS | migration
Data Box | A sealed device for moving many files | None since the Snow Family ended | migration
Storage Mover | Moves file shares into Azure | DataSync | migration
Site Recovery | Keeps VMs ready in another region | Elastic Disaster Recovery | disaster-recovery
# Internet of things and edge | integration
IoT Hub | Talks with devices in both directions | IoT Core | iot
IoT Edge | Runs containers on site | Greengrass | iot
IoT Operations | Joins factory machines to the cloud | IoT SiteWise
Device Provisioning Service | Enrols devices by themselves | IoT Core fleet provisioning | iot
Digital Twins | Models of real buildings and machines | IoT TwinMaker
Azure Sphere | Safe chips and system for small devices | FreeRTOS, Device Defender
Azure Local | Azure on hardware in your building | Outposts | iot
Stack Edge | A device for computing on site | Outposts servers
Operator Nexus | Runs mobile phone networks | Telco Network Builder
# People and offices | neutral
Azure Virtual Desktop | Windows desktops in the cloud | WorkSpaces
Planetary Computer Pro | Works with satellite and map data | SageMaker geospatial
Energy Data Services | Data for oil and gas companies | Energy Data Insights
# Closed, ending or already gone | neutral
Azure Cache for Redis | Use Azure Managed Redis. Ends 2028 | ElastiCache
Azure AD B2C | Closed to new customers. Use Entra External ID | Cognito
IoT Central | A ready portal for devices. Ends 2029. Use IoT Hub | IoT Core
Azure CDN (classic) | Use Front Door | CloudFront
Azure Spring Apps | Hosted Java apps. Ending. Use Container Apps | Elastic Beanstalk
Basic Load Balancer | Ended 2025. Use the Standard version | Classic Load Balancer
Personalizer | Recommendations. Ended 2026 | Personalize
Metrics Advisor | Watched numbers for odd values. Ended 2026 | Lookout for Metrics, also ended
Blueprints | Bundles of rules and templates. Use deployment stacks | Control Tower
`);
