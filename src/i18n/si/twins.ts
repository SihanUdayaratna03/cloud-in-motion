import type { Pack } from '../index';

export const twins: Pack['twins'] = {
  'what-is-the-cloud': ['Computers කුලියට ගැනීම', 'අදහස එකමයි. වෙනස් වෙන්නේ නම් සහ menus විතරයි.'],
  'regions-and-zones': [
    'ලෝකේ තියෙන තැන්',
    'හැම AWS Region එකකම අඩුම zones තුනක් තියෙනවා. සමහර Azure regions වල zones නැහැ, ඒ නිසා තෝරන්න කලින් බලන්න.',
  ],
  iam: [
    'කාට මොනවා කරන්න පුළුවන්ද',
    'AWS වල මිනිස්සුයි permissions යි එකම service එකක. Azure වල sign in වෙන්නේ Entra ID එකෙන්, permissions දෙන්නේ RBAC වලින්.',
  ],
  vpc: ['පෞද්ගලික network එක', 'AWS subnet එකක් තියෙන්නේ එක zone එකක. Azure subnet එකක් මුළු region එකටම අයිතියි.'],
  ec2: ['Virtual server එක', 'Azure වල machine එක ඇතුළෙන් shut down කරාට bill එක නවතින්නේ නැහැ. Deallocate කරන්නම ඕනෙ.'],
  s3: ['Files', 'S3 වල තියෙන්නේ buckets. Azure වල මුලින්ම storage account එකක්, ඒක ඇතුළේ containers.'],
  scaling: ['වැඩ බෙදාගැනීම', 'AWS වල load balancer පවුලක් තියෙනවා. Azure වල TCP, HTTP සහ ලෝක මට්ටමේ traffic වලට වෙන වෙනම products.'],
  rds: ['SQL database එක', 'RDS එකෙන් database server එකක් දෙනවා. Azure SQL Database එකෙන් දෙන්නේ database එක විතරයි.'],
  dynamodb: ['Key එකෙන් හොයන ලොකු database', 'Cosmos DB වල හැම read එකක්ම කොච්චර අලුත් වෙන්න ඕනෙද කියලා මට්ටම් පහකින් තෝරන්න පුළුවන්.'],
  'route53-cloudfront': ['හැමතැනම වේගවත්', 'Front Door කියන්නේ CDN එකයි ලෝක මට්ටමේ load balancer එකයි දෙකම එක product එකක.'],
  lambda: ['Servers නැතුව code', 'Azure Functions වල bindings තියෙනවා. ඒවා වැඩිපුර code නැතුව වෙන services කියවනවා, ලියනවා.'],
  'sqs-sns': ['Messages', 'Service Bus එකේ queues සහ topics දෙකම තියෙනවා. AWS ඒ දෙක SQS සහ SNS කියලා වෙන් කරනවා.'],
  containers: ['Containers', 'Container Apps වලට තනියම බිංදුවට අඩු වෙන්න පුළුවන්. ECS service එකක සාමාන්‍යයෙන් එක task එකක්වත් run වෙනවා.'],
  monitoring: ['Run වෙන හැටි බලාගැනීම', 'Azure Monitor එකේ metrics, logs සහ app tracing ඔක්කොම එක නමක් යටතේ.'],
  costs: ['වියදම්', 'Azure වල resource group එකක් delete කරාම ඒකේ තියෙන ඔක්කොම එකපාර යනවා.'],
  'web-app': ['සම්පූර්ණ පින්තූරය', 'එකම කොටස්, එකම පිළිවෙළට.'],
  tools: [
    'කරන්න ඕනෙ දේ කියන හැටි',
    'Azure CLI එකේ "දේ, වැඩේ" පිළිවෙළ. AWS CLI එකේ "service, වැඩේ" පිළිවෙළ. Azure වලට සම්පූර්ණ PowerShell version එකකුත් තියෙනවා.',
  ],
  'storage-types': ['Disks සහ shared folders', 'EFS Linux වලට විතරයි. Azure Files Windows වලටත් හරියනවා.'],
  caching: ['උත්තර මතක තියාගැනීම', 'දෙකේම Redis තියෙනවා. AWS වල Valkey සහ Memcached ත් තියෙනවා.'],
  'api-gateway': [
    'APIs වලට front desk එකක්',
    'API Management එකේ developer portal එකකුත් තියෙනවා, ගොඩක් tiers වල මාසෙකට ගෙවන්නේ. API Gateway එකට ගෙවන්නේ request ගාණට.',
  ],
  'infrastructure-as-code': [
    'Infrastructure එක file එකකින්',
    'CloudFormation හදපු දේවල් stack එකක මතක තියාගන්නවා. Bicep ඇත්තටම තියෙන දේත් එක්ක සසඳනවා.',
  ],
  cicd: ['Automatic releases', 'App Service එකේ slots මාරු කරන්න පුළුවන්. AWS වල ඒ වැඩේ CodeDeploy එකේ blue/green එකෙන් කරනවා.'],
  'vpc-advanced': ['Traffic පාලනය', 'AWS වල subnet එකට, reply මතක නොතියාගන්න දෙවෙනි firewall එකක් තියෙනවා. Azure NSG එක හැමතැනම මතක තියාගන්නවා.'],
  'iam-advanced': [
    'Permissions ගැඹුරින්',
    'AWS වල conditions ලියන්නේ හැම policy එකකම. Azure තීරණය කරන්නේ sign in වෙද්දි, බලවත් roles දෙන්නේ පැය ගාණකට.',
  ],
  organizations: ['මුළු සමාගමටම නීති', 'SCP එකකින් කරන්න පුළුවන් වැඩ සීමා කරනවා. Azure Policy බලන්නේ හැදුණු resource එක හරිද කියලා.'],
  encryption: ['Keys සහ secrets', 'AWS keys සහ secrets services දෙකකට බෙදනවා. Key Vault එකේ දෙකම තියෙනවා.'],
  eks: ['Kubernetes', 'EKS හැම cluster එකකටම මුදල් ගන්නවා. AKS වල uptime පොරොන්දුවක් නැති free tier එකක් තියෙනවා.'],
  'threat-detection': ['පහර දෙන අයව අඳුරගැනීම', 'Sentinel කියන්නේ security team එකකට හදපු සම්පූර්ණ system එකක්. AWS වල services කීපයක් එකතු කරනවා.'],
  'choose-database': ['කොයි database එකද?', 'හිතන විදිහ එකමයි. වෙනස් වෙන්නේ නම් විතරයි.'],
  bedrock: ['Generative AI', 'Models lists වෙනස්. ඒ නිසා ඔයාගේ model එක ඔයාගේ region එකේ තියෙනවද බලන්න.'],
  'disaster-recovery': ['නරක දවස්', 'දෙකේම lock කරපු backups තියෙනවා. Azure වලට දෙවෙනි කෙනෙක්ගේ අනුමැතියත් ඉල්ලන්න පුළුවන්.'],
  'well-architected': ['Design එකක් මැනීම', 'AWS වල sustainability කියන එකත් වෙනම pillar එකක්.'],
};
