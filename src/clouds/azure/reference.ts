import type { Cloud } from '../types';

export const glossary: Cloud['glossary'] = [
  { term: 'Access tier', means: 'How a blob is priced: hot, cool, cold or archive.' },
  { term: 'ARM', means: 'Azure Resource Manager. The one service that every change to Azure goes through.' },
  { term: 'Availability zone', means: 'Separate data centres inside a region, with their own power and network.' },
  { term: 'Bicep', means: 'A small language for describing Azure resources in a file.' },
  { term: 'Binding', means: 'A connection that lets a function read or write another service without extra code.' },
  { term: 'Blob', means: 'A file in Azure Storage. The word stands for binary large object.' },
  { term: 'Consistency level', means: 'How fresh a Cosmos DB read has to be.' },
  { term: 'Container', means: 'Two meanings. In Blob Storage it is a folder for blobs. In Container Apps it is a packed, running app.' },
  { term: 'Deallocate', means: 'To stop a VM and give its hardware back, which ends the compute charge.' },
  { term: 'Deployment slot', means: 'A second copy of a web app, used for testing a release before the swap.' },
  { term: 'Failover', means: 'Switching to a copy when the original fails.' },
  { term: 'Health probe', means: 'A regular question to a server that shows whether it is working.' },
  { term: 'IaaS', means: 'Infrastructure as a service. You rent machines and look after what is on them.' },
  { term: 'KQL', means: 'Kusto Query Language, used to search logs in Azure Monitor.' },
  { term: 'Managed identity', means: 'An account that Azure gives to an app, so it needs no password.' },
  { term: 'Management group', means: 'A level above subscriptions, for rules that cover many of them.' },
  { term: 'NSG', means: 'Network security group. A numbered list of allow and deny rules for traffic.' },
  { term: 'PaaS', means: 'Platform as a service. You bring code or data, Azure runs the rest.' },
  { term: 'Paired region', means: 'A partner region that some services use for copies.' },
  { term: 'Peering', means: 'Joining two virtual networks so they can talk privately.' },
  { term: 'Private endpoint', means: 'An address inside your own network for an Azure service.' },
  { term: 'RBAC', means: 'Role-based access control. A role, given to someone, in one place.' },
  { term: 'Resource group', means: 'A folder for resources that belong together. Delete it and they all go.' },
  { term: 'RU', means: 'Request unit. The price of an operation in Cosmos DB.' },
  { term: 'SaaS', means: 'Software as a service. A finished product you sign in to.' },
  { term: 'SAS', means: 'Shared access signature. A link with limited rights and an end time.' },
  { term: 'Scale out, scale up', means: 'Out adds more servers. Up makes each one bigger.' },
  { term: 'Subscription', means: 'The level where Azure sends the bill and sets limits.' },
  { term: 'Tenant', means: 'Your organisation’s own directory of people and apps in Entra ID.' },
  { term: 'Trigger', means: 'The one thing that starts a function.' },
];

export const commandsNote =
  'Install the Azure CLI and run `az login` first, or open **Cloud Shell** in the Azure portal, where it is ready to use. Replace the example names with your own.';

export const commands: Cloud['commands'] = [
  { note: 'Sign in', code: 'az login' },
  { note: 'Which subscription am I using?', code: 'az account show --output table' },
  { note: 'Switch to another subscription', code: 'az account set --subscription "Azure for Students"' },
  { note: 'List regions', code: 'az account list-locations --query "[].name" --output tsv' },
  { note: 'Create a resource group', code: 'az group create --name lab1 --location centralindia' },
  { note: 'Everything inside a group', code: 'az resource list --resource-group lab1 --output table' },
  { note: 'Delete a group and all that is in it (permanent)', code: 'az group delete --name lab1' },
  {
    note: 'All my VMs and whether they are really off',
    code: 'az vm list --show-details \\\n  --query "[].{name:name, state:powerState}" --output table',
  },
  { note: 'Stop a VM and stop paying for its compute', code: 'az vm deallocate --resource-group lab1 --name web1' },
  { note: 'Publish the web app in this folder', code: 'az webapp up --name my-shop-colombo --runtime "PYTHON:3.12" --sku F1' },
  { note: 'Follow a web app’s logs live', code: 'az webapp log tail --resource-group lab1 --name my-shop-colombo' },
  {
    note: 'Upload a folder of files',
    code: 'az storage blob upload-batch \\\n  --account-name shopfiles --auth-mode login \\\n  --destination photos --source ./photos',
  },
  { note: 'Find disks that no VM uses', code: 'az disk list --query "[?diskState==\'Unattached\'].name" --output tsv' },
];
