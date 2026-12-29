import type { Pack } from '../index';

/** "Service | what it does | when to use it", with the English service name. */
const read = (text: string): Record<string, [string, string]> =>
  Object.fromEntries(
    text
      .trim()
      .split('\n')
      .map((l) => l.split('|').map((x) => x.trim()))
      .map(([name, what, when]) => [name, [what, when]]),
  );

export const notes: Pack['notes'] = {
  aws: read(`
EC2 | කුලියට ගන්න server එකක්. Size එකයි system එකයි තෝරන්නේ ඔයා, ඒකේ run වෙන දේවල් බලාගන්නෙත් ඔයා. | Machine එක සම්පූර්ණයෙන්ම පාලනය කරන්න ඕනෙ නම්
Lambda | මොනවා හරි වුණාම පොඩි code එකක් run කරලා නවතිනවා. බලාගන්න server එකක් නැහැ. | වැඩේ කෙටි නම්, නැත්නම් traffic එක එනවා යනවා නම්
EC2 Auto Scaling | වැඩ වැඩි වෙලාවට servers එකතු කරනවා, අඩු වෙලාවට අයින් කරනවා, කැඩුණ ඒවා මාරු කරනවා. | Traffic වෙනස් වෙනවා නම්, servers තනියම හැදෙන්න ඕනෙ නම්
Elastic Beanstalk | ඔයා code එක දෙනවා. Servers, load balancer, scaling ඔක්කොම ඒකෙන්ම හදලා දෙනවා. | Code එක තියෙනවා, තීරණ ගොඩක් ගන්න කැමති නැත්නම්
AWS Batch | ලොකු වැඩ දහස් ගාණක් පිළිවෙළට කරලා, ඊට පස්සේ servers off කරනවා. | Videos, reports, විද්‍යා data process කරනවා නම්
ECS | Containers start කරලා, run වෙන්න තියාගෙන, traffic එක ඒවා අතරේ බෙදනවා. | වැඩි දෙයක් ඉගෙන නොගෙන containers පාවිච්චි කරන්න ඕනෙ නම්
Fargate | ECS හෝ EKS වල containers, ඔයා servers බලාගන්නේ නැතුවම run කරනවා. | Servers patch කරන්න කැමති නැත්නම්
EKS | Kubernetes. අමාරු control කොටස AWS එකෙන් run කරනවා. | Team එක දැනටමත් Kubernetes පාවිච්චි කරනවා නම්
ECR | Container images තියාගන්න පෞද්ගලික රාක්කයක්. | තමන්ගෙම images හදනවා නම්
S3 | ඕනෙම වර්ගයක, ඕනෙම size එකක files තියාගෙන web එක හරහා ආපහු දෙනවා. කවදාවත් පිරෙන්නේ නැහැ. | Photos, backups, logs, websites
EBS | එක EC2 server එකකට සම්බන්ධ වෙන disk එකක්. Server එක නැවැත්තුවත් data තියෙනවා. | Server එකකට drive එකක් ඕනෙ නම්
EFS | Linux servers ගොඩකට එකම වෙලාවේ open කරන්න පුළුවන් shared folder එකක්. | Servers කීපයකට එකම files ඕනෙ නම්
FSx | ලෑස්ති කරපු file systems, උදාහරණයකට Windows හෝ NetApp වලට. | මේ වගේ එකක් බලාපොරොත්තු වෙන app එකක් ගේනවා නම්
AWS Backup | Services ගොඩක backups plan කරන්න, තියාගන්න, restore කරන්න එක තැනක්. | Backup කරන්න දේවල් කීපයක්ම තියෙනවා නම්
RDS | PostgreSQL, MySQL වගේ සාමාන්‍ය SQL database එකක් run කරලා, backups සහ updates ත් කරනවා. | Data tables වලට හරියනවා නම්
DynamoDB | Data කොච්චර තිබුණත්, key එකෙන් එක item එකක් milliseconds ගාණකින් හොයලා දෙනවා. | හොයන්නේ මොනවද කියලා කලින්ම දන්නවා නම්
Aurora | AWS හදපු වේගවත්, ශක්තිමත් database එකක්. MySQL සහ PostgreSQL එක්ක වැඩ කරනවා. | සාමාන්‍ය RDS එකක් මදි වෙනකොට
ElastiCache | උත්තර memory එකේ මතක තියාගන්නවා. ඒ නිසා database එකෙන් අහන ගාණ අඩු වෙනවා. | එකම data එක ආයෙ ආයෙ කියවනවා නම්
Redshift | අවුරුදු ගාණක data ගැන ලොකු ප්‍රශ්න වලට උත්තර හොයන warehouse එකක්. | Reports වලට rows මිලියන ගාණක් කියවනවා නම්
VPC | AWS ඇතුළේ ඔයාගෙම පෞද්ගලික network එක. Servers සහ databases ඉන්නේ මේක ඇතුළේ. | හැමවෙලේම
Elastic Load Balancing | Servers ගොඩක් ඉස්සරහා එක address එකක්. හැම request එකක්ම හොඳින් වැඩ කරන server එකකට යවනවා. | Servers එකකට වඩා තියෙනවා නම්
Route 53 | Domain නම address එකක් බවට හරවනවා. වැඩ කරන copy එකකට මිනිස්සු යවන්නත් පුළුවන්. | Domain නමක් තියෙනවා නම්
CloudFront | ඔයාගේ pages සහ පින්තූර වල copies, බලන අය ළඟ නගර වල තියාගන්නවා. | බලන අය දුර නම්, files ජනප්‍රිය නම්
API Gateway | ඔයාගේ API එකට front desk එකක්. Keys බලනවා, එන ගාණ සීමා කරනවා, requests ඇතුළට යවනවා. | Web requests වලට Lambda එකෙන් උත්තර දෙන්න ඕනෙ නම්
NAT gateway | පෞද්ගලික servers වලට internet එකට යන්න දෙනවා, හැබැයි internet එකට ඒවා ළඟට එන්න දෙන්නේ නැහැ. | පෞද්ගලික servers වලට updates ඕනෙ නම්
Transit Gateway | Networks ගොඩක් යා කරන ප්‍රධාන station එක. | VPCs කීපයකට වඩා තියෙනවා නම්
VPN and Direct Connect | Office එකයි AWS එකයි යා කරනවා. Encrypt කරපු tunnel එකකින් හෝ පෞද්ගලික line එකකින්. | Office එකයි cloud එකයි පෞද්ගලිකව කතා කරන්න ඕනෙ නම්
IAM | කාට මොනවා කරන්න පුළුවන්ද කියලා තීරණය කරනවා. AWS වල හැම request එකක්ම යන්නේ මේක හරහා. | හැමවෙලේම
IAM Identity Center | AWS accounts ගොඩක වැඩ කරන අයට එක sign-in එකක්. | සමාගමට accounts කීපයක් තියෙනවා නම්
Cognito | ඔයාගේ app එකේ users ලට sign up සහ sign in වෙන්න. | App එකට user accounts ඕනෙ නම්
KMS | Data lock කරන keys හදලා ආරක්ෂා කරනවා. | Data open කරන්න පුළුවන් කාටද කියලා පාලනය කරන්න ඕනෙ නම්
Secrets Manager | Apps වල passwords තියාගන්නවා, ඒවා තනියම මාරු කරන්නත් පුළුවන්. | App එකකට password එකක් ඕනෙ නම්
Certificate Manager | තනියම renew වෙන HTTPS certificates නොමිලේ දෙනවා. | Website එකට padlock එක ඕනෙ නම්
WAF | නරක web requests app එකට එන්න කලින් පෙරලා අයින් කරනවා. | Public website එකක් තියෙනවා නම්
GuardDuty | Logs කියවලා, පහර දීමක් වගේ දෙයක් පේනවා නම් කියනවා. | ඇත්ත වැඩකට AWS පාවිච්චි කරනවා නම්
SQS | වැඩ වලට පෝලිමක්. Worker කෙනෙක් ඉවර කරනකම් message එක පෝලිමේ ඉන්නවා. | වැඩේ ටිකක් පස්සේ කරත් කමක් නැත්නම්
SNS | එක message එකක් එකපාර ගොඩදෙනෙක්ට යවනවා. | එකම ආරංචිය systems කීපයකට ඕනෙ නම්
EventBridge | වෙන දේවල් (events) බලලා, නීති වලට අනුව හැම එකක්ම හරි තැනට යවනවා. | AWS හෝ වෙන apps වල events වලට ප්‍රතිචාර දෙනවා නම්
Step Functions | පියවර කීපයක් පිළිවෙළට run කරනවා, බලන් ඉන්නවා, එකක් වැරදුණොත් ආයෙ කරනවා. | එක වැඩක පියවර ගොඩක් තියෙනවා නම්
CloudWatch | ඉලක්කම් සහ logs එකතු කරලා, මොනවා හරි වැරදි නම් alarm එකක් දෙනවා. | හැමවෙලේම
CloudTrail | Account එකේ කවුද මොනවද කළේ කියන දිනපොත. | මොනවා හරි වෙනස් වෙලා, කළේ කවුද කියලා හොයනවා නම්
AWS Budgets | වියදම වැඩි වෙන්න කලින් email එකක් එවනවා. | මොනවත් හදන්න කලින්
CloudFormation | Text file එකක ලියලා තියෙන ඔක්කොම, හැමවෙලේම එකම විදිහට හදනවා. | එකම setup එක දෙපාරක් ඕනෙ නම්
CodePipeline | හැම push එකකටම පස්සේ code එක test කරලා, පියවරෙන් පියවර release කරනවා. | නිතර release කරනවා නම්
Systems Manager | Servers ගොඩක් එකපාර open කරන්න, update කරන්න, commands run කරන්න. | Servers කීපයකට වඩා බලාගන්නවා නම්
AWS Organizations | Accounts ගොඩක් එකට තියාගන්නවා. Bill එකක්, පොදු limits. | Test සහ production වෙන් කරනවා නම්
Trusted Advisor | නාස්තිය, දුර්වල තැන්, ළඟ වෙන limits පෙන්නනවා. | ඉක්මන් පරීක්ෂාවක් ඕනෙ නම්
Athena | S3 වල තියෙන files වලින්, database එකක් නැතුවම SQL ප්‍රශ්න අහනවා. | Logs හෝ CSV files වලින් උත්තරයක් ඕනෙ නම්
Glue | Data පිරිසිදු කරලා, ඔයා ළඟ තියෙන දේවල් list කරනවා. | Files අවුල් වෙලා, formats ගොඩකින් එනවා නම්
Kinesis | නවතින්නේ නැති data ගලක් ඇතුළට ගන්නවා. | Clicks, sensors, live logs
Bedrock | App එකකට call කරන්න පුළුවන් ලෑස්ති AI models. ඔයාගේ documents සහ ආරක්ෂක සීමා එක්ක. | App එකකට AI එකතු කරනවා නම්
SageMaker AI | තමන්ගෙම models train කරලා run කරන වැඩපොළක්. | ලෑස්ති models ඔයාගේ ප්‍රශ්නයට හරියන්නේ නැත්නම්
`),
  azure: read(`
Virtual Machines | කුලියට ගන්න සම්පූර්ණ computer එකක්, Windows හෝ Linux. ඒකේ run වෙන දේවල් බලාගන්නේ ඔයා. | System එක සම්පූර්ණයෙන්ම පාලනය කරන්න ඕනෙ නම්
App Service | ඔයා code එක දෙනවා, HTTPS සහ ආරක්ෂිත releases එක්ක run වෙන website එකක් හම්බවෙනවා. | ඕනෙ website එකක් නම්, server එකක් නෙවෙයි නම්
Azure Functions | මොනවා හරි වුණාම පොඩි code එකක් run කරලා නවතිනවා. | වැඩේ කෙටි නම්, නැත්නම් traffic එක එනවා යනවා නම්
Virtual Machine Scale Sets | වැඩ වැඩි වෙලාවට ලොකු වෙන, අඩු වෙලාවට පොඩි වෙන, එක වගේ machines ගොඩක්. | එක machine එකක් මදි නම්
Static Web Apps | Git repository එකෙන් කෙලින්ම website එකක් publish කරනවා. | Site එක HTML, CSS, JavaScript නම්
Container Apps | Container එක run කරලා address එකක් දෙනවා. කවුරුත් එන්නේ නැත්නම් බිංදුවට අඩු වෙනවා. | Image එකක් තියෙනවා, ඒක live කරන්න ඕනෙ නම්
Kubernetes Service (AKS) | Kubernetes. අමාරු control කොටස Azure එකෙන් run කරනවා. | Team එකට Kubernetes ම ඕනෙ නම්
Container Registry | Container images තියාගන්න පෞද්ගලික රාක්කයක්. | තමන්ගෙම images හදනවා නම්
Container Instances | වටේ වෙන මොනවත් නැතුව, එක container එකක් තත්පර ගාණකින් start කරනවා. | කෙටි වැඩක් හෝ ඉක්මන් test එකක්
Blob Storage | ඕනෙම වර්ගයක, ඕනෙම size එකක files තියාගෙන web එක හරහා ආපහු දෙනවා. | Photos, backups, video, logs
Managed Disks | Virtual machines වල drives. Hardware එක Azure බලාගන්නවා. | Machine එකක data තියාගන්න ඕනෙ නම්
Azure Files | Windows, Linux, Mac ඔක්කොටම open කරන්න පුළුවන් shared network drive එකක්. | Machines කීපයකට එකම files ඕනෙ නම්
Azure NetApp Files | ලොකු company systems වලට හදපු, හරිම වේගවත් shared drive එකක්. | SAP, නැත්නම් එකපාර users දහස් ගාණක්
Azure Backup | Machines, disks සහ databases වල backups plan කරනවා, තියාගන්නවා, restore කරනවා. | නැති කරගන්න බැරි දෙයක් තියෙනවා නම්
Azure SQL Database | Server එකක් නැති SQL Server database එකක්. Backups සහ updates ඒකෙන්ම වෙනවා. | Data tables වලට හරියනවා නම්
Cosmos DB | JSON documents තියාගෙන, milliseconds වලින් හොයලා දෙනවා, regions ගොඩකට copy කරනවා. | Users හැමතැනම ඉන්නවා, හොයන දේවල් සරල නම්
Database for PostgreSQL | Azure එකෙන් run කරලා backup කරන PostgreSQL. | Open source SQL වලට කැමති නම්
Azure Managed Redis | උත්තර memory එකේ මතක තියාගන්නවා. ඒ නිසා database එකෙන් අහන ගාණ අඩු වෙනවා. | එකම data එක ආයෙ ආයෙ කියවනවා නම්
SQL Managed Instance | Azure එකෙන් run කරන, සම්පූර්ණ SQL Server එකක් තරම්ම දෙයක්. | පරණ SQL Server app එකක් ආයෙ ලියන්නේ නැතුව ගේනවා නම්
Virtual Network | Azure ඇතුළේ ඔයාගෙම පෞද්ගලික network එක. Machines සහ databases ඉන්නේ මේක ඇතුළේ. | Machines පෞද්ගලිකව කතා කරන්න ඕනෙ නම්
Load Balancer | Region එකක machines අතරේ TCP සහ UDP traffic බෙදනවා. | Traffic එක web traffic නෙවෙයි නම්
Application Gateway | Web traffic servers අතරේ බෙදනවා. /api වගේ address එක බලලා තෝරන්නත් පුළුවන්. | එක region එකක තියෙන web app එකක්
Front Door | ලෝකෙටම එක දොරක්. ඔයාගේ pages වල copies බලන අය ළඟ තියාගන්නවා. | බලන අය හෝ servers රටවල් කීපයක ඉන්නවා නම්
Azure DNS | Domain නම address එකක් බවට හරවනවා. | Domain නමක් තියෙනවා නම්
API Management | ඔයාගේ APIs වලට front desk එකක්. Keys, limits, සහ developers ට page එකක් එක්ක. | වෙන අයත් ඔයාගේ API එක පාවිච්චි කරනවා නම්
NAT Gateway | පෞද්ගලික machines වලට internet එකට යන්න දෙනවා, හැබැයි internet එකට ඒවා ළඟට එන්න දෙන්නේ නැහැ. | පෞද්ගලික machines වලට updates ඕනෙ නම්
Azure Bastion | Machine එකක් browser එකෙන්ම open කරනවා. ඒ නිසා public address එකක් ඕනෙ නැහැ. | පෞද්ගලික machines වලට sign in වෙනවා නම්
VPN Gateway and ExpressRoute | Office එකයි Azure එකයි යා කරනවා. Encrypt කරපු tunnel එකකින් හෝ පෞද්ගලික line එකකින්. | Office එකයි cloud එකයි පෞද්ගලිකව කතා කරන්න ඕනෙ නම්
Entra ID | මිනිස්සු සහ apps sign in කරනවා, ඒ කවුද කියලා දන්නවා. | හැමවෙලේම
Azure RBAC | කාට මොනවා කරන්න පුළුවන්ද, Azure වල කොයි කොටසේද කියලා කියනවා. | හැමවෙලේම
Managed identities | App එකකට තමන්ගෙම account එකක් දෙනවා. ඒ නිසා password එකක් ඕනෙ නැහැ. | App එකකට storage හෝ database එකක් open කරන්න ඕනෙ නම්
Key Vault | Passwords, keys සහ certificates වලට safe එකක්. | App එකකට රහසක් ඕනෙ නම්
Azure Firewall | ඔයාගේ networks සහ internet එක අතර traffic පරීක්ෂා කරන මුරකාරයෙක්. | හැම traffic එකක්ම එක තැනකින් යන්න ඕනෙ නම්
Web Application Firewall | නරක web requests app එකට එන්න කලින් පෙරලා අයින් කරනවා. | Public website එකක් තියෙනවා නම්
Defender for Cloud | දුර්වල settings පෙන්නනවා, පහර දීම් ගැන කියනවා. | ඇත්ත වැඩකට Azure පාවිච්චි කරනවා නම්
Microsoft Sentinel | හැමතැනින්ම security events එකතු කරලා, ඒවා එක කතාවක් විදිහට පෙන්නනවා. | Security team එකක් ඉන්නවා නම්
Service Bus | වැඩ වලට ආරක්ෂිත පෝලිමක්. එක්කෙනෙක්ට හෝ ගොඩදෙනෙක්ට. | නැති වෙන්න බැරි orders, payments, වැඩ
Event Grid | මොනවා හරි වුණා කියලා ඔයාගේ code එකට කියනවා. | වෙනසකට code එක ප්‍රතිචාර දෙන්න ඕනෙ නම්
Event Hubs | නවතින්නේ නැති data ගලක් ඇතුළට ගන්නවා. | Clicks, sensors, live logs
Logic Apps | Workflow එකක් screen එකේ ඇඳලා, code ටිකකින් services සිය ගාණක් සම්බන්ධ කරනවා. | Program එකක් නොලියා systems යා කරනවා නම්
Azure Monitor | ඉලක්කම් සහ logs එකතු කරලා, මොනවා හරි වැරදි නම් alarm එකක් දෙනවා. | හැමවෙලේම
Application Insights | එක request එකක් app එක හරහා යන හැටි බලලා, හිමින් වෙන කොටස පෙන්නනවා. | "Slow" කියලා users කියනවා නම්
Cost Management | සල්ලි යන තැන් පෙන්නනවා, වැඩි වෙන්න කලින් කියනවා. | මොනවත් හදන්න කලින්
Resource Manager | Azure වල හැම වෙනසක්ම යන එකම දොර. | හැමවෙලේම, ඔයාට දැනෙන්නේ නැති වුණත්
Bicep | Setup එක file එකක ලියලා, ආයෙත් හදන්න පුළුවන් පොඩි language එකක්. | එකම setup එක දෙපාරක් ඕනෙ නම්
Azure DevOps | Team එකකට Boards, Git සහ pipelines. GitHub Actions එකෙන් GitHub ඇතුළේ ඒ වැඩේම කරනවා. | නිතර release කරනවා නම්
Azure Policy | හැම resource එකක්ම බලලා, නරක ඒවා ප්‍රතික්ෂේප කරන්න පුළුවන් නීති. | ගොඩදෙනෙක් එකම Azure එකේ හදනවා නම්
Azure Advisor | නාස්තිය, දුර්වල තැන් සහ හිමින් වෙන කොටස් පෙන්නනවා. | ඉක්මන් පරීක්ෂාවක් ඕනෙ නම්
Microsoft Fabric | Company data එකතු කරන්න, පිරිසිදු කරන්න, reports හදන්න එක තැනක්. | Teams ගොඩක් එකම data එකෙන් ප්‍රශ්න අහනවා නම්
Data Factory | තැන් ගොඩකින් data, වෙලාවක් දාලා ගේනවා. | හැම රෑකම data එන්න ඕනෙ නම්
Microsoft Foundry | App එකකට call කරන්න පුළුවන් ලෑස්ති AI models සහ agents. Tests සහ ආරක්ෂක සීමා එක්ක. | App එකකට AI එකතු කරනවා නම්
Azure AI Search | ඔයාගේ documents වල හරි කොටස, වචනෙනුත් තේරුමෙනුත් හොයනවා. | AI එක ඔයාගේ files වලින් උත්තර දෙන්න ඕනෙ නම්
Azure Machine Learning | තමන්ගෙම models train කරලා run කරන වැඩපොළක්. | ලෑස්ති models ඔයාගේ ප්‍රශ්නයට හරියන්නේ නැත්නම්
`),
};
