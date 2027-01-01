import type { Both } from '../../../shared/exam';
import type { Scenario } from '../scenarios';

const b = (en: string, si: string): Both => ({ en, si });

/** Jobs from work, from a first website to a system that must survive the loss of a region. */
export const scenarios: Scenario[] = [
  {
    id: 'bakery-website',
    level: 0,
    title: b('A website for a bakery', 'Bakery එකකට website එකක්'),
    who: b('Sweet Lanka Bakery, Kandy', 'Sweet Lanka Bakery, මහනුවර'),
    brief: b(
      'The bakery wants a website with its menu, prices and photos. Most visitors are in Sri Lanka, but many customers order cakes from the Middle East for family at home. The pages change once a week. The owner wants the padlock on their own domain, sweetlanka.lk, and to pay as little as possible.',
      'Bakery එකට ඕනේ menu එක, මිල ගණන් සහ photos තියෙන website එකක්. බලන අයගෙන් වැඩි දෙනා ලංකාවේ, ඒත් මැද පෙරදිග ඉඳන් ගෙදර අයට cakes order කරන customers ලාත් ගොඩක් ඉන්නවා. Pages වෙනස් වෙන්නේ සතියකට සැරයක්. අයිතිකාරයාට ඕනේ තමන්ගේම domain එක වන sweetlanka.lk එකේ padlock එක තියෙන්න, සහ පුළුවන් තරම් අඩුවෙන් ගෙවන්න.',
    ),
    needs: [
      { text: b('Keep the pages and photos for very little money', 'Pages සහ photos ඉතා අඩු මුදලකට තියාගන්න'), all: [['S3']] },
      { text: b('Fast for customers in the Middle East', 'මැද පෙරදිග customers ලට වේගවත් වෙන්න'), all: [['CloudFront']] },
      { text: b('Their own domain name, sweetlanka.lk', 'තමන්ගේම domain නම, sweetlanka.lk'), all: [['Route 53']] },
      { text: b('The HTTPS padlock, renewed by itself', 'HTTPS padlock එක, තනියම renew වෙන විදිහට'), all: [['Certificate Manager']] },
      { text: b('A warning before the bill grows', 'Bill එක වැඩි වෙන්න කලින් අනතුරු ඇඟවීමක්'), all: [['AWS Budgets']] },
    ],
    decisions: [
      {
        id: 'server',
        ask: b('Where do the pages run?', 'Pages run වෙන්නේ කොහෙද?'),
        options: [
          {
            text: b('On an EC2 server that is always on', 'හැමවෙලේම on වෙලා තියෙන EC2 server එකක'),
            why: b(
              'You would pay for every hour and patch the server, only to hand out files that never change.',
              'කවදාවත් වෙනස් නොවෙන files දෙන්න විතරක්, හැම පැයකටම ගෙවලා server එක patch කරන්න වෙනවා.',
            ),
          },
          {
            text: b('As files in S3, handed out by CloudFront', 'S3 එකේ files විදිහට, CloudFront එකෙන් දෙන විදිහට'),
            right: true,
            why: b(
              'A menu is just files. S3 keeps them and CloudFront serves them, with no server at all.',
              'Menu එකක් කියන්නේ files විතරයි. S3 ඒවා තියාගන්නවා, CloudFront ඒවා දෙනවා. Server එකක්ම නැහැ.',
            ),
          },
        ],
      },
      {
        id: 'bucket',
        ask: b('Who may read the S3 bucket directly?', 'S3 bucket එක කෙලින්ම කියවන්න පුළුවන් කාටද?'),
        options: [
          {
            text: b('Everybody: make the bucket public', 'ඕනෙම කෙනෙක්ට: bucket එක public කරන්න'),
            why: b(
              'Then people skip CloudFront, and a public bucket is the most common cloud leak.',
              'එතකොට අය CloudFront පැනලා යනවා. ඒ වගේම public bucket එකක් තමයි cloud එකේ වැඩිපුරම data leak වෙන විදිහ.',
            ),
          },
          {
            text: b('Only CloudFront, through origin access control', 'CloudFront එකට විතරක්, origin access control හරහා'),
            right: true,
            why: b(
              'The bucket stays private, and every visitor goes through CloudFront and its padlock.',
              'Bucket එක private විදිහටම තියෙනවා. හැම කෙනෙක්ම එන්නේ CloudFront එකයි ඒකේ padlock එකයි හරහා.',
            ),
          },
        ],
      },
    ],
    answer: {
      S3: b(
        'Keeps the pages and photos. A few hundred megabytes cost a few cents a month.',
        'Pages සහ photos තියාගන්නවා. Megabytes සිය ගාණකට මාසෙකට ගෙවන්නේ cents කීපයයි.',
      ),
      CloudFront: b(
        'Keeps copies near Dubai and Colombo, so the menu opens fast everywhere.',
        'Dubai සහ කොළඹ ළඟ copies තියාගන්නවා. ඒ නිසා හැම තැනම menu එක ඉක්මනට open වෙනවා.',
      ),
      'Route 53': b('Points sweetlanka.lk to CloudFront.', 'sweetlanka.lk කියන නම CloudFront එකට යොමු කරනවා.'),
      'Certificate Manager': b(
        'Gives the free certificate for the padlock, and renews it.',
        'Padlock එකට නොමිලේ certificate එක දෙනවා, ඒක renew කරනවා.',
      ),
      'AWS Budgets': b(
        'Emails the owner if the month costs more than expected.',
        'මාසෙට බලාපොරොත්තු වුණාට වඩා වියදම් වුණොත් අයිතිකාරයාට email කරනවා.',
      ),
    },
    avoid: {
      EC2: b(
        'A server for a few pages costs money every hour and needs patching.',
        'Pages කීපයකට server එකක් දැම්මොත් හැම පැයකටම ගෙවන්න, patch කරන්න වෙනවා.',
      ),
      RDS: b('A menu is a few pages. There is no data to ask questions about.', 'Menu එක pages කීපයක් විතරයි. ප්‍රශ්න අහන්න data එකක් නැහැ.'),
      'Elastic Load Balancing': b('There is no server, so there is nothing to balance.', 'Server එකක් නැති නිසා බෙදන්න දෙයක් නැහැ.'),
    },
  },
  {
    id: 'accounting-files',
    level: 0,
    title: b('Client files for an accounting firm', 'Accounting firm එකක client files'),
    who: b('Perera & Co. Chartered Accountants, 12 staff', 'Perera & Co. Chartered Accountants, සේවකයන් 12'),
    brief: b(
      'The firm keeps tax files and bank statements for 400 clients on an old office computer. They want them in the cloud. Each accountant should see only the files they need, and sign in safely. The law says files must be kept for seven years, but anything older than a year is rarely opened. The partners want to know who opened or deleted a file, and the files must be locked with the firm’s own key.',
      'Firm එක clients ලා 400කගේ tax files සහ bank statements තියාගෙන ඉන්නේ office එකේ පරණ computer එකක. ඒවා cloud එකට ගන්න ඕනේ. හැම accountant කෙනෙක්ටම පේන්න ඕනේ එයාට ඕනේ files විතරයි, එයාලා ආරක්ෂිතව sign in වෙන්නත් ඕනේ. නීතියට අනුව files අවුරුදු හතක් තියාගන්න ඕනේ, ඒත් අවුරුද්දකට වඩා පරණ ඒවා open කරන්නේ කලාතුරකින්. File එකක් open කළේ හරි delete කළේ හරි කවුද කියලා partners ලට දැනගන්න ඕනේ. Files lock කරන්න ඕනේ firm එකේම key එකකින්.',
    ),
    needs: [
      { text: b('Keep thousands of files safely, with nothing to fill up', 'පිරෙන්නේ නැතුව files දහස් ගාණක් ආරක්ෂිතව තියාගන්න'), all: [['S3']] },
      {
        text: b(
          'Each accountant signs in as themselves and sees only their files',
          'හැම accountant කෙනෙක්ම තමන් විදිහටම sign in වෙලා තමන්ගේ files විතරක් බලනවා',
        ),
        all: [['IAM', 'IAM Identity Center'], ['decision:signin']],
      },
      { text: b('Keep files for seven years, cheaply', 'Files අවුරුදු හතක් අඩු මුදලකට තියාගන්න'), all: [['decision:old']] },
      { text: b('Know who opened or deleted a file', 'File එකක් open කළේ හරි delete කළේ හරි කවුද කියලා දැනගන්න'), all: [['CloudTrail']] },
      { text: b('Files locked with the firm’s own key', 'Files firm එකේම key එකකින් lock කරන්න'), all: [['KMS']] },
      { text: b('A warning before the bill grows', 'Bill එක වැඩි වෙන්න කලින් අනතුරු ඇඟවීමක්'), all: [['AWS Budgets']] },
    ],
    decisions: [
      {
        id: 'signin',
        ask: b('How do the accountants sign in?', 'Accountants ලා sign in වෙන්නේ කොහොමද?'),
        options: [
          {
            text: b('One shared login for the whole office', 'මුළු office එකටම එක shared login එකක්'),
            why: b(
              'Then nobody knows who did what, and one leaked password opens everything.',
              'එතකොට කවුද මොකද කළේ කියලා කාටවත් දැනගන්න බැහැ. එක password එකක් leak වුණොත් ඔක්කොම open වෙනවා.',
            ),
          },
          {
            text: b('A sign-in for each person, with MFA', 'හැම කෙනෙක්ටම වෙනම sign-in එකක්, MFA එක්ක'),
            right: true,
            why: b(
              'Each person gets only the access their work needs, and a stolen password alone is not enough.',
              'හැම කෙනෙක්ටම ලැබෙන්නේ එයාගේ වැඩට ඕනේ access එක විතරයි. හොරකම් කරපු password එකක් විතරක් මදි.',
            ),
          },
          {
            text: b('The root user of the account', 'Account එකේ root user'),
            why: b(
              'The root user can close the account. It is for a few rare jobs, never for daily work.',
              'Root user ට account එක close කරන්නත් පුළුවන්. ඒක කලාතුරකින් කරන වැඩ කීපයකට විතරයි, දවසේ වැඩ වලට කවදාවත් නැහැ.',
            ),
          },
        ],
      },
      {
        id: 'old',
        ask: b('Files older than a year are rarely opened. What do you do?', 'අවුරුද්දකට වඩා පරණ files open කරන්නේ කලාතුරකින්. මොකද කරන්නේ?'),
        options: [
          {
            text: b('Keep everything in S3 Standard', 'ඔක්කොම S3 Standard එකේ තියන්න'),
            why: b(
              'It works, but you pay the top price for files nobody reads.',
              'වැඩ කරනවා, ඒත් කවුරුත් කියවන්නේ නැති files වලට ඉහළම මිල ගෙවනවා.',
            ),
          },
          {
            text: b('A lifecycle rule moves them to S3 Glacier after a year', 'අවුරුද්දකට පස්සේ lifecycle rule එකකින් ඒවා S3 Glacier එකට යවන්න'),
            right: true,
            why: b(
              'Glacier costs a fraction, and the files are still there when an auditor asks.',
              'Glacier එකට යන්නේ පොඩි කොටසක් විතරයි. Auditor කෙනෙක් ඉල්ලුවොත් files තවමත් තියෙනවා.',
            ),
          },
          {
            text: b('Delete them after a year', 'අවුරුද්දකට පස්සේ delete කරන්න'),
            why: b(
              'The law asks for seven years. Deleting them could cost far more than keeping them.',
              'නීතිය ඉල්ලන්නේ අවුරුදු හතක්. ඒවා delete කළොත් තියාගන්නවාට වඩා ගොඩක් වැඩියෙන් වියදම් වෙන්න පුළුවන්.',
            ),
          },
        ],
      },
    ],
    answer: {
      S3: b(
        'Keeps the files. Versioning keeps an old copy when someone overwrites or deletes one.',
        'Files තියාගන්නවා. කවුරුහරි file එකක් overwrite හරි delete හරි කළොත් versioning එකෙන් පරණ copy එකක් තියාගන්නවා.',
      ),
      'IAM Identity Center': b(
        'One sign-in with MFA for each accountant, with access by team.',
        'හැම accountant කෙනෙක්ටම MFA එක්ක එක sign-in එකක්, team එක අනුව access.',
      ),
      IAM: b('The policies that say which folders each team may open.', 'හැම team එකකටම open කරන්න පුළුවන් folders මොනවද කියන policies.'),
      CloudTrail: b(
        'Records every open, change and delete, with the person and the time.',
        'හැම open කිරීමක්ම, වෙනස් කිරීමක්ම, delete කිරීමක්ම කවුද, කීයටද කියලා record කරනවා.',
      ),
      KMS: b(
        'The firm’s own key. Without permission to use it, a file cannot be read.',
        'Firm එකේම key එක. ඒක පාවිච්චි කරන්න අවසර නැත්නම් file එකක් කියවන්න බැහැ.',
      ),
      'AWS Budgets': b(
        'Emails the partners if the month costs more than expected.',
        'මාසෙට බලාපොරොත්තු වුණාට වඩා වියදම් වුණොත් partners ලට email කරනවා.',
      ),
    },
    avoid: {
      EC2: b(
        'A file server would need patching and backups. S3 does both jobs without one.',
        'File server එකක් patch කරන්නත් backup කරන්නත් ඕනේ. S3 ඒ දෙකම server එකක් නැතුව කරනවා.',
      ),
      EFS: b(
        'A shared folder for servers. The accountants use files, not servers.',
        'Servers වලට shared folder එකක්. Accountants ලා පාවිච්චි කරන්නේ files, servers නෙවෙයි.',
      ),
    },
  },
  {
    id: 'sale-day',
    level: 1,
    title: b('An online shop on sale day', 'Sale දවසේ online shop එකක්'),
    who: b('Kandyan Threads, fashion shop in Colombo', 'Kandyan Threads, කොළඹ fashion shop එකක්'),
    brief: b(
      'On a normal day the shop serves about 200 people an hour. During the three-day New Year sale it is twenty times more, and then it falls back. Last year one data centre had trouble and the site was down for four hours. Product pages are read again and again, the pictures are large, and no order may ever be lost.',
      'සාමාන්‍ය දවසක shop එකට පැයකට 200 දෙනෙක් විතර එනවා. අලුත් අවුරුදු sale එකේ දවස් තුනේ ඒක විසි ගුණයක් වෙනවා, ඊට පස්සේ ආපහු අඩු වෙනවා. පහුගිය අවුරුද්දේ එක data centre එකක ප්‍රශ්නයක් ආවම site එක පැය හතරක් down වුණා. Product pages ආයෙ ආයෙ කියවනවා, පින්තූර ලොකුයි, කිසිම order එකක් නැති වෙන්න බැහැ.',
    ),
    needs: [
      { text: b('One address in front of many servers', 'Servers ගොඩක් ඉස්සරහා එක address එකක්'), all: [['Elastic Load Balancing']] },
      {
        text: b('More servers for the sale, fewer after it', 'Sale එකට servers වැඩිපුර, ඊට පස්සේ අඩුවෙන්'),
        all: [
          ['EC2', 'ECS', 'Fargate', 'Elastic Beanstalk'],
          ['EC2 Auto Scaling', 'ECS', 'Fargate', 'Elastic Beanstalk'],
        ],
      },
      { text: b('Keeps working when one data centre fails', 'එක data centre එකක් වැටුණත් දිගටම වැඩ කරනවා'), all: [['decision:zones']] },
      {
        text: b('Orders kept in a database with a standby', 'Orders තියාගන්නේ standby එකක් තියෙන database එකක'),
        all: [['RDS', 'Aurora'], ['decision:database']],
      },
      { text: b('Product pages answered from memory', 'Product pages memory එකෙන් උත්තර දෙනවා'), all: [['ElastiCache']] },
      { text: b('Large pictures load fast', 'ලොකු පින්තූර ඉක්මනට load වෙනවා'), all: [['CloudFront'], ['S3']] },
      { text: b('Servers and database inside a private network', 'Servers සහ database පෞද්ගලික network එකක් ඇතුළේ'), all: [['VPC']] },
      { text: b('An alarm when something breaks', 'මොනවා හරි කැඩුණම alarm එකක්'), all: [['CloudWatch']] },
    ],
    decisions: [
      {
        id: 'zones',
        board: 'app-two-zones',
        ask: b('How many Availability Zones do the servers use?', 'Servers පාවිච්චි කරන්නේ Availability Zones කීයක්ද?'),
        options: [
          {
            text: b('One, to keep it simple', 'එකයි, සරලව තියාගන්න'),
            why: b('That is exactly what failed last year.', 'පහුගිය අවුරුද්දේ වැටුණේ හරියටම ඒක.'),
          },
          {
            text: b('Two or more, with the load balancer in all of them', 'දෙකක් හෝ වැඩියෙන්, load balancer එක ඔක්කොම වල'),
            right: true,
            why: b(
              'If one zone has trouble, the load balancer sends everyone to the servers in the other.',
              'එක zone එකක ප්‍රශ්නයක් ආවොත්, load balancer එක හැමෝම අනිත් zone එකේ servers වලට යවනවා.',
            ),
          },
        ],
      },
      {
        id: 'database',
        board: 'db-two-zones',
        ask: b('How is the orders database set up?', 'Orders database එක හදන්නේ කොහොමද?'),
        options: [
          {
            text: b(
              'One instance, restored from last night’s backup if it fails',
              'එක instance එකක්, වැටුණොත් ඊයේ රෑ backup එකෙන් restore කරනවා',
            ),
            why: b(
              'Every order since last night would be lost, and the restore takes hours.',
              'ඊයේ රෑ ඉඳන් ආපු හැම order එකක්ම නැති වෙනවා, restore කරන්නත් පැය ගාණක් යනවා.',
            ),
          },
          {
            text: b('Multi-AZ, with a standby copy in another zone', 'Multi-AZ, වෙන zone එකක standby copy එකක් එක්ක'),
            right: true,
            why: b(
              'Each order is written to both copies. If the main one fails, the standby takes over in a minute or two.',
              'හැම order එකක්ම copies දෙකටම ලියනවා. ප්‍රධාන එක වැටුණොත් විනාඩියක් දෙකකින් standby එක ඒ වැඩේ බාර ගන්නවා.',
            ),
          },
        ],
      },
    ],
    answer: {
      'Route 53': b(
        'Sends the shop’s domain to CloudFront and the load balancer.',
        'Shop එකේ domain එක CloudFront එකටයි load balancer එකටයි යවනවා.',
      ),
      CloudFront: b(
        'Serves the pictures from cities near the customers, so the servers do less.',
        'Customers ලා ළඟ නගර වලින් පින්තූර දෙනවා. ඒ නිසා servers වලට වැඩ අඩුයි.',
      ),
      S3: b('Keeps the product pictures.', 'Product පින්තූර තියාගන්නවා.'),
      'Elastic Load Balancing': b(
        'One address that shares customers between healthy servers in two zones.',
        'Zones දෙකක හොඳින් වැඩ කරන servers අතරේ customers ලා බෙදන එක address එකක්.',
      ),
      EC2: b('The servers that run the shop.', 'Shop එක run කරන servers.'),
      'EC2 Auto Scaling': b(
        'Adds servers as the sale begins, removes them after, and replaces broken ones.',
        'Sale එක පටන් ගනිද්දී servers එකතු කරනවා, ඊට පස්සේ අයින් කරනවා, කැඩුණ ඒවා මාරු කරනවා.',
      ),
      RDS: b(
        'The orders database, Multi-AZ, so a standby is always ready.',
        'Orders database එක, Multi-AZ. ඒ නිසා standby එකක් හැමවෙලේම ලෑස්තියි.',
      ),
      ElastiCache: b(
        'Remembers product pages, so the database answers a few times instead of millions.',
        'Product pages මතක තියාගන්නවා. ඒ නිසා database එකට මිලියන ගාණක් වෙනුවට උත්තර දෙන්න වෙන්නේ කීප සැරයයි.',
      ),
      VPC: b('Servers in private subnets, the database deeper still.', 'Servers තියෙන්නේ private subnets වල, database එක ඊටත් ඇතුළෙන්.'),
      CloudWatch: b(
        'Watches errors and response times, and wakes someone up when they climb.',
        'Errors සහ response times බලාගෙන ඉඳලා, ඒවා වැඩි වුණාම කාව හරි ඇහැරවනවා.',
      ),
    },
    avoid: {
      Redshift: b(
        'A warehouse for reports over years. It does not take orders.',
        'අවුරුදු ගාණක reports වලට warehouse එකක්. ඒක orders ගන්නේ නැහැ.',
      ),
      EKS: b(
        'Kubernetes is a lot to run for one shop. Auto Scaling or Fargate does the job.',
        'එක shop එකකට Kubernetes run කරන එක ලොකු වැඩක්. Auto Scaling හරි Fargate හරි ඇති.',
      ),
    },
  },
  {
    id: 'wedding-photos',
    level: 1,
    title: b('Photo uploads after a wedding', 'Wedding එකකට පස්සේ photo uploads'),
    who: b('Mangala Moments, wedding photo app', 'Mangala Moments, wedding photo app එකක්'),
    brief: b(
      'Couples and guests sign in and upload photos after a wedding, often 10,000 in one evening. Each photo must be made into three sizes and tagged with its album. Most weddings are at weekends, and on weekdays almost nothing happens. The owners want to pay only when work is done, and a broken photo must not stop the others.',
      'Wedding එකකට පස්සේ couples ලා සහ අමුත්තන් sign in වෙලා photos upload කරනවා, ගොඩක් වෙලාවට එක රෑකට 10,000ක්. හැම photo එකක්ම sizes තුනකට හදලා, ඒකේ album එකෙන් tag කරන්න ඕනේ. ගොඩක් weddings තියෙන්නේ සති අන්තයේ, සතියේ දවස් වල කිසි දෙයක් වෙන්නේ නැති තරම්. අයිතිකාරයින්ට ගෙවන්න ඕනේ වැඩ වෙන වෙලාවට විතරයි. කැඩුණ photo එකක් නිසා අනිත් ඒවා නවතින්නත් බැහැ.',
    ),
    needs: [
      { text: b('Couples and guests sign in to the app', 'Couples ලා සහ අමුත්තන් app එකට sign in වෙනවා'), all: [['Cognito']] },
      { text: b('Keep the originals and the three sizes', 'Original photos සහ sizes තුනම තියාගන්න'), all: [['S3']] },
      {
        text: b('Resize photos with no server waiting all week', 'සතිය පුරාම බලාගෙන ඉන්න server එකක් නැතුව photos resize කරන්න'),
        all: [['Lambda']],
      },
      {
        text: b('10,000 uploads at once are all kept until done', 'එකවර එන uploads 10,000ම වැඩේ ඉවර වෙනකම් තියාගන්න'),
        all: [['SQS'], ['decision:start']],
      },
      { text: b('A broken photo does not stop the others', 'කැඩුණ photo එකක් නිසා අනිත් ඒවා නවතින්නේ නැහැ'), all: [['decision:broken']] },
      { text: b('Find all photos of one album in milliseconds', 'එක album එකක photos ඔක්කොම milliseconds වලින් හොයන්න'), all: [['DynamoDB']] },
      { text: b('See errors and slow steps', 'Errors සහ හෙමින් යන පියවර බලන්න'), all: [['CloudWatch']] },
    ],
    decisions: [
      {
        id: 'start',
        ask: b('How does resizing start?', 'Resize කිරීම පටන් ගන්නේ කොහොමද?'),
        options: [
          {
            text: b(
              'A server checks the bucket for new photos every minute',
              'Server එකක් විනාඩියකට සැරයක් අලුත් photos තියෙනවද කියලා bucket එක බලනවා',
            ),
            why: b(
              'It runs all week for a few busy evenings, and still lags by up to a minute.',
              'කාර්යබහුල රෑ කීපයක් වෙනුවෙන් ඒක සතිය පුරාම run වෙනවා, ඒත් විනාඩියක් විතර පරක්කු වෙනවා.',
            ),
          },
          {
            text: b(
              'Each upload sends an S3 event to a queue, and Lambda takes from the queue',
              'හැම upload එකකින්ම S3 event එකක් queue එකකට යනවා, Lambda ඒ queue එකෙන් ගන්නවා',
            ),
            right: true,
            why: b(
              'Nothing runs when nobody uploads, and the queue holds a burst until Lambda catches up.',
              'කවුරුත් upload නොකරද්දී කිසි දෙයක් run වෙන්නේ නැහැ. Lambda අල්ලගන්නකම් queue එක එකපාර එන ඒවා තියාගන්නවා.',
            ),
          },
        ],
      },
      {
        id: 'broken',
        ask: b('Lambda fails on a broken photo. What happens to it?', 'කැඩුණ photo එකක් නිසා Lambda fail වෙනවා. ඒකට මොකද වෙන්නේ?'),
        options: [
          {
            text: b('It is tried again and again until it works', 'වැඩ කරනකම් ආයෙ ආයෙ try කරනවා'),
            why: b(
              'A broken file never works. It is paid for on every try and gets in the way of the rest.',
              'කැඩුණ file එකක් කවදාවත් වැඩ කරන්නේ නැහැ. හැම try එකකටම ගෙවන්න වෙනවා, අනිත් ඒවාටත් බාධා වෙනවා.',
            ),
          },
          {
            text: b('After three tries it moves to a dead-letter queue', 'Try තුනකට පස්සේ dead-letter queue එකකට යනවා'),
            right: true,
            why: b(
              'The rest carry on, and someone can look at the broken ones later.',
              'අනිත් ඒවා දිගටම යනවා. කැඩුණ ඒවා පස්සේ කාට හරි බලන්න පුළුවන්.',
            ),
          },
        ],
      },
    ],
    answer: {
      Cognito: b(
        'Sign-up and sign-in for couples and guests, and a short-lived key to upload with.',
        'Couples ලාට සහ අමුත්තන්ට sign-up සහ sign-in, ඒ වගේම upload කරන්න කෙටි කාලයකට වලංගු key එකක්.',
      ),
      S3: b(
        'Keeps the originals and the resized copies, and sends an event for each upload.',
        'Original photos සහ resize කරපු copies තියාගන්නවා, හැම upload එකකටම event එකක් යවනවා.',
      ),
      SQS: b(
        'Holds the upload events, so a burst waits its turn instead of being lost.',
        'Upload events තියාගන්නවා. ඒ නිසා එකපාර එන ඒවා නැති වෙන්නේ නැතුව පෝලිමේ ඉන්නවා.',
      ),
      Lambda: b('Makes the three sizes. It runs only while there is work.', 'Sizes තුන හදනවා. ඒක run වෙන්නේ වැඩ තියෙන වෙලාවට විතරයි.'),
      DynamoDB: b(
        'Stores each photo under its album, so a whole album comes back at once.',
        'හැම photo එකක්ම ඒකේ album එක යටතේ තියනවා. ඒ නිසා මුළු album එකම එකපාර ලැබෙනවා.',
      ),
      CloudWatch: b(
        'Logs from Lambda, and an alarm when the dead-letter queue is not empty.',
        'Lambda එකේ logs, ඒ වගේම dead-letter queue එක හිස් නැත්නම් alarm එකක්.',
      ),
    },
    avoid: {
      EC2: b('Servers that wait all week for a few busy evenings.', 'කාර්යබහුල රෑ කීපයක් වෙනුවෙන් සතිය පුරාම බලාගෙන ඉන්න servers.'),
      RDS: b(
        'A server-based database that costs money all week. DynamoDB costs nothing when idle.',
        'සතිය පුරාම ගෙවන්න වෙන server එකක් තියෙන database එකක්. DynamoDB වැඩ නැති වෙලාවට කිසිම වියදමක් නැහැ.',
      ),
    },
  },
  {
    id: 'bank-loans',
    level: 2,
    title: b('A loan system for a bank', 'Bank එකක loan system එකක්'),
    who: b('Ceylon Commerce Bank, loans team', 'Ceylon Commerce Bank, loans team එක'),
    brief: b(
      'The bank is moving its loan application system to AWS. Customers apply on a public website. The central bank’s rules say the database must never be reachable from the internet, data must be encrypted with keys the bank controls, and every action must be recorded. Passwords may not sit in code or files. The security team wants attacks noticed early, and no server may have a port open for remote login.',
      'Bank එක loan application system එක AWS එකට ගෙනියනවා. Customers ලා apply කරන්නේ public website එකකින්. මහ බැංකුවේ නීති අනුව database එක කවදාවත් internet එකෙන් reach කරන්න බැරි වෙන්න ඕනේ, data encrypt කරන්න ඕනේ bank එක පාලනය කරන keys වලින්, හැම ක්‍රියාවක්ම record වෙන්නත් ඕනේ. Passwords code එකේ හරි files වල හරි තියන්න බැහැ. Security team එකට ඕනේ ප්‍රහාර කලින්ම දැනගන්න. Remote login එකට කිසිම server එකක port එකක් open කරලා තියන්නත් බැහැ.',
    ),
    needs: [
      {
        text: b('The database is never reachable from the internet', 'Database එක කවදාවත් internet එකෙන් reach කරන්න බැහැ'),
        all: [['VPC'], ['decision:subnet']],
      },
      {
        text: b('Private servers get updates without being reachable', 'Private servers වලට reach කරන්න බැරිව updates ලැබෙනවා'),
        all: [['NAT gateway']],
      },
      {
        text: b('Bad web requests filtered before the app', 'නරක web requests app එකට එන්න කලින් පෙරනවා'),
        all: [['WAF'], ['Elastic Load Balancing']],
      },
      { text: b('Data locked with keys the bank controls', 'Bank එක පාලනය කරන keys වලින් data lock කරනවා'), all: [['KMS']] },
      { text: b('No passwords in code or files', 'Code එකේ හරි files වල හරි passwords නැහැ'), all: [['Secrets Manager']] },
      { text: b('Every action in the account recorded', 'Account එකේ හැම ක්‍රියාවක්ම record කරනවා'), all: [['CloudTrail']] },
      { text: b('Attacks noticed early', 'ප්‍රහාර කලින්ම දැනගන්නවා'), all: [['GuardDuty']] },
      { text: b('Staff and apps get only the access they need', 'Staff සහ apps වලට ලැබෙන්නේ ඕනේ access එක විතරයි'), all: [['IAM']] },
      { text: b('No open port for remote login', 'Remote login එකට open port එකක් නැහැ'), all: [['decision:admin']] },
    ],
    decisions: [
      {
        id: 'subnet',
        board: 'db-private',
        ask: b('Where does the database go?', 'Database එක තියන්නේ කොහෙද?'),
        options: [
          {
            text: b('A public subnet, protected by a strong password', 'Public subnet එකක, ශක්තිමත් password එකකින් ආරක්ෂා කරලා'),
            why: b(
              'Anyone on the internet can try that password, forever. The rules forbid it.',
              'Internet එකේ ඕනෙම කෙනෙක්ට ඒ password එක සදහටම try කරන්න පුළුවන්. නීති වලින් ඒක තහනම්.',
            ),
          },
          {
            text: b(
              'A private subnet that only the app servers’ security group may reach',
              'App servers වල security group එකට විතරක් reach කරන්න පුළුවන් private subnet එකක',
            ),
            right: true,
            why: b(
              'There is no route from the internet, and only the app may connect.',
              'Internet එකේ ඉඳන් පාරක් නැහැ, connect වෙන්න පුළුවන් app එකට විතරයි.',
            ),
          },
        ],
      },
      {
        id: 'admin',
        ask: b('How do engineers reach a server to fix it?', 'Server එකක් හදන්න engineers ලා ඒකට යන්නේ කොහොමද?'),
        options: [
          {
            text: b('SSH, with port 22 open to the office address', 'Office address එකට port 22 open කරලා SSH'),
            why: b(
              'It is still an open port and a key to lose, and office addresses change.',
              'ඒත් ඒක open port එකක්, නැති වෙන්න පුළුවන් key එකක්. Office addresses වෙනස් වෙනවා.',
            ),
          },
          {
            text: b('Systems Manager Session Manager, with no port open', 'Systems Manager Session Manager, කිසිම port එකක් open නොකර'),
            right: true,
            why: b(
              'Access goes through IAM, with no open port, and every session is recorded.',
              'Access යන්නේ IAM හරහා, open port එකක් නැහැ, හැම session එකක්ම record වෙනවා.',
            ),
          },
        ],
      },
    ],
    answer: {
      WAF: b(
        'Stops common attacks, such as SQL injection, before they reach the load balancer.',
        'SQL injection වගේ සාමාන්‍ය ප්‍රහාර load balancer එකට එන්න කලින් නවත්තනවා.',
      ),
      'Elastic Load Balancing': b(
        'The only public part. It passes requests to the app in private subnets.',
        'Public කොටස මේක විතරයි. Private subnets වල තියෙන app එකට requests යවනවා.',
      ),
      VPC: b(
        'Public subnets for the load balancer, private ones for the app and the database.',
        'Load balancer එකට public subnets, app එකටයි database එකටයි private subnets.',
      ),
      'NAT gateway': b(
        'Lets the private servers download updates, one way only.',
        'Private servers වලට updates download කරන්න දෙනවා, එක පැත්තකට විතරයි.',
      ),
      EC2: b('The app servers, in private subnets across two zones.', 'App servers, zones දෙකක private subnets වල.'),
      RDS: b(
        'The loans database, in a private subnet, encrypted with the bank’s key.',
        'Loans database එක, private subnet එකක, bank එකේ key එකෙන් encrypt කරලා.',
      ),
      KMS: b(
        'The bank’s keys. The bank decides who may use them, and each use is logged.',
        'Bank එකේ keys. ඒවා පාවිච්චි කරන්න පුළුවන් කාටද කියලා තීරණය කරන්නේ bank එක, හැම පාවිච්චියක්ම log වෙනවා.',
      ),
      'Secrets Manager': b('Keeps the database password and changes it by itself.', 'Database password එක තියාගෙන, ඒක තනියම වෙනස් කරනවා.'),
      IAM: b(
        'Roles for the app and for each team, with no more access than the job needs.',
        'App එකටයි හැම team එකකටයි roles, වැඩේට ඕනේ ප්‍රමාණයට වඩා access නැතුව.',
      ),
      CloudTrail: b(
        'Records every action, kept where nobody can change it.',
        'හැම ක්‍රියාවක්ම record කරනවා, කාටවත් වෙනස් කරන්න බැරි තැනක තියාගන්නවා.',
      ),
      GuardDuty: b(
        'Reads the logs and raises an alert when something looks like an attack.',
        'Logs කියවලා, ප්‍රහාරයක් වගේ දෙයක් පේනකොට alert එකක් දෙනවා.',
      ),
      'Systems Manager': b(
        'Session Manager for engineers, and patches for every server.',
        'Engineers ලාට Session Manager, හැම server එකකටම patches.',
      ),
      CloudWatch: b('Dashboards and alarms for the app and the database.', 'App එකටයි database එකටයි dashboards සහ alarms.'),
    },
    avoid: {
      'API Gateway': b(
        'A front desk for serverless APIs. The load balancer already fronts these servers.',
        'Serverless APIs වලට front desk එකක්. මේ servers ඉස්සරහා දැනටමත් load balancer එක තියෙනවා.',
      ),
      CloudFront: b(
        'Not asked for here: the customers are in one country and the pages are not heavy.',
        'මෙතන ඉල්ලලා නැහැ: customers ලා ඉන්නේ එක රටක, pages බර නැහැ.',
      ),
    },
  },
  {
    id: 'payments-region',
    level: 2,
    title: b('Payments that survive a lost region', 'Region එකක් නැති වුණත් වැඩ කරන payments'),
    who: b('LankaPay Go, mobile payments', 'LankaPay Go, mobile payments'),
    brief: b(
      'A payments app handles 3,000 payments a minute at peak. If a whole AWS region fails, the business must be back within 15 minutes and lose no more than a minute of payments. The app is a set of containers, and the team does not want to manage servers. They release many times a day, and want both regions built the same way from code. A slow fraud check must never stop payments from being taken.',
      'Payments app එකක් peak වෙලාවේ විනාඩියකට payments 3,000ක් handle කරනවා. මුළු AWS region එකක්ම වැටුණොත්, business එක විනාඩි 15ක් ඇතුළත ආපහු වැඩ කරන්න ඕනේ, නැති වෙන්න පුළුවන් උපරිම විනාඩියක payments විතරයි. App එක containers ගොඩක්, team එකට servers බලාගන්න ඕනේ නැහැ. එයාලා දවසට කීප සැරයක් release කරනවා, regions දෙකම code එකෙන් එකම විදිහට හදන්න ඕනේ. හෙමින් යන fraud check එකක් නිසා payments ගන්න එක කවදාවත් නවතින්න බැහැ.',
    ),
    needs: [
      {
        text: b('Traffic moves to the other region if one fails', 'එක region එකක් වැටුණොත් traffic අනිත් region එකට යනවා'),
        all: [['Route 53']],
      },
      {
        text: b('Payments copied to the second region within seconds', 'Payments තත්පර කීපයකින් දෙවෙනි region එකට copy වෙනවා'),
        all: [['Aurora', 'DynamoDB']],
      },
      { text: b('Back within 15 minutes', 'විනාඩි 15ක් ඇතුළත ආපහු වැඩ කරනවා'), all: [['decision:strategy']] },
      { text: b('Containers with no servers to manage', 'බලාගන්න servers නැති containers'), all: [['ECS', 'EKS'], ['Fargate'], ['ECR']] },
      {
        text: b('A slow fraud check does not stop payments', 'හෙමින් යන fraud check එකක් payments නවත්තන්නේ නැහැ'),
        all: [['SQS', 'EventBridge', 'SNS'], ['decision:calls']],
      },
      { text: b('Both regions built the same way from code', 'Regions දෙකම code එකෙන් එකම විදිහට හදනවා'), all: [['CloudFormation']] },
      {
        text: b('Every change tested and released step by step', 'හැම වෙනසක්ම test කරලා පියවරෙන් පියවර release කරනවා'),
        all: [['CodePipeline']],
      },
      { text: b('Alarms in both regions', 'Regions දෙකේම alarms'), all: [['CloudWatch']] },
    ],
    decisions: [
      {
        id: 'strategy',
        ask: b('Which disaster recovery plan meets 15 minutes?', 'විනාඩි 15 ඉලක්කයට හරියන disaster recovery plan එක මොකක්ද?'),
        options: [
          {
            text: b(
              'Backups copied to the other region, restored when needed',
              'Backups අනිත් region එකට copy කරලා, ඕනේ වෙලාවට restore කරනවා',
            ),
            why: b(
              'Cheap, but building everything and restoring takes hours, not minutes.',
              'මිල අඩුයි, ඒත් ඔක්කොම හදලා restore කරන්න විනාඩි නෙවෙයි පැය ගාණක් යනවා.',
            ),
          },
          {
            text: b(
              'Warm standby: a smaller copy always running in the second region',
              'Warm standby: දෙවෙනි region එකේ හැමවෙලේම run වෙන පොඩි copy එකක්',
            ),
            right: true,
            why: b(
              'The copy is already running with fresh data. It only has to grow and take the traffic.',
              'Copy එක අලුත් data එක්ක දැනටමත් run වෙනවා. ඒකට කරන්න තියෙන්නේ ලොකු වෙලා traffic එක ගන්න විතරයි.',
            ),
          },
          {
            text: b('Nothing extra: AWS regions do not fail', 'අමතර දෙයක් නැහැ: AWS regions වැටෙන්නේ නැහැ'),
            why: b(
              'They rarely do, but it has happened. The brief asks for 15 minutes.',
              'එහෙම වෙන්නේ කලාතුරකින්, ඒත් වෙලා තියෙනවා. Brief එක ඉල්ලන්නේ විනාඩි 15ක්.',
            ),
          },
        ],
      },
      {
        id: 'calls',
        ask: b('How does the payment service reach the fraud check?', 'Payment service එක fraud check එකට යන්නේ කොහොමද?'),
        options: [
          {
            text: b('It calls the fraud service and waits for the answer', 'Fraud service එකට call කරලා උත්තරය එනකම් ඉන්නවා'),
            why: b(
              'When the fraud service is slow, every payment waits with it.',
              'Fraud service එක හෙමින් ගියොත්, හැම payment එකක්ම ඒ එක්කම ඉන්නවා.',
            ),
          },
          {
            text: b(
              'It puts an event on a queue or bus, and the fraud service reads it',
              'Event එකක් queue එකකට හරි bus එකකට හරි දානවා, fraud service එක ඒක කියවනවා',
            ),
            right: true,
            why: b(
              'Payments go on, and the fraud service catches up at its own speed.',
              'Payments දිගටම යනවා, fraud service එක තමන්ගේ වේගෙන් අල්ලගන්නවා.',
            ),
          },
        ],
      },
    ],
    answer: {
      'Route 53': b(
        'Health checks on both regions. If one fails, it sends everyone to the other.',
        'Regions දෙකේම health checks. එකක් වැටුණොත් හැමෝම අනිත් එකට යවනවා.',
      ),
      VPC: b(
        'Private subnets in both regions for the containers and the database.',
        'Regions දෙකේම containers සහ database එකට private subnets.',
      ),
      Aurora: b(
        'A global database. The second region gets each payment in about a second.',
        'Global database එකක්. දෙවෙනි region එකට හැම payment එකක්ම තත්පරයක් විතරකින් ලැබෙනවා.',
      ),
      ECS: b('Runs the payment containers in both regions.', 'Regions දෙකේම payment containers run කරනවා.'),
      Fargate: b('Runs those containers with no servers to patch.', 'Patch කරන්න servers නැතුව ඒ containers run කරනවා.'),
      ECR: b('Keeps the container images, copied to both regions.', 'Container images තියාගෙන, regions දෙකටම copy කරනවා.'),
      EventBridge: b(
        'Carries payment events to the fraud check and other services.',
        'Payment events fraud check එකටයි අනිත් services වලටයි ගෙනියනවා.',
      ),
      SQS: b(
        'A queue in front of the fraud check, so nothing is lost when it is slow.',
        'Fraud check එක ඉස්සරහා queue එකක්. ඒක හෙමින් ගියත් කිසි දෙයක් නැති වෙන්නේ නැහැ.',
      ),
      CloudFormation: b('One template builds both regions the same way.', 'එක template එකකින් regions දෙකම එකම විදිහට හදනවා.'),
      CodePipeline: b(
        'Tests each change and releases it to one region, then the other.',
        'හැම වෙනසක්ම test කරලා එක region එකකට release කරනවා, ඊට පස්සේ අනිත් එකට.',
      ),
      CloudWatch: b('Alarms and dashboards in both regions.', 'Regions දෙකේම alarms සහ dashboards.'),
      'Secrets Manager': b(
        'Keeps database and partner keys, copied to the second region.',
        'Database සහ partner keys තියාගෙන, දෙවෙනි region එකට copy කරනවා.',
      ),
      KMS: b(
        'Multi-region keys, so data copied across can still be unlocked.',
        'Multi-region keys. ඒ නිසා copy කරපු data අනිත් පැත්තෙත් unlock කරන්න පුළුවන්.',
      ),
    },
    avoid: {
      EC2: b(
        'The team asked not to manage servers. Fargate does that part.',
        'Team එක ඉල්ලුවේ servers බලාගන්න ඕනේ නැහැ කියලා. Fargate ඒ කොටස කරනවා.',
      ),
      'AWS Batch': b('Batch works through jobs later. Payments must happen now.', 'Batch වැඩ කරන්නේ පස්සේ කරන jobs. Payments දැන්ම වෙන්න ඕනේ.'),
    },
  },
  {
    id: 'results-day',
    level: 1,
    title: b('Exam results for the whole country', 'මුළු රටටම exam results'),
    who: b('National Examinations Board', 'ජාතික විභාග මණ්ඩලය'),
    brief: b(
      'At 10:00 on results day, about 300,000 students and parents look up results by index number, most of them in the first hour. For the rest of the year the site is almost empty. Results never change once they are out. Last year bots hammered the old server and it fell over before most people got their results. The board wants it fast, fair and cheap.',
      'Results දවසේ 10:00 ට, සිසුන් සහ දෙමාපියන් 300,000ක් විතර index number එකෙන් results බලනවා, ගොඩක් අය පළවෙනි පැයේදීම. අවුරුද්දේ ඉතුරු කාලේ site එකට එන්නේ නැති තරම්. Results එළියට ආවට පස්සේ කවදාවත් වෙනස් වෙන්නේ නැහැ. පහුගිය අවුරුද්දේ bots පරණ server එකට පහර දුන්නම, ගොඩක් අයට results ලැබෙන්න කලින්ම ඒක වැටුණා. මණ්ඩලයට ඕනේ වේගවත්, සාධාරණ, මිල අඩු දෙයක්.',
    ),
    needs: [
      { text: b('The pages cost almost nothing to keep', 'Pages තියාගන්න වියදම නැති තරම්'), all: [['S3']] },
      { text: b('Answers come from cities near the students', 'උත්තර එන්නේ සිසුන් ළඟ නගර වලින්'), all: [['CloudFront'], ['decision:cache']] },
      {
        text: b('Look up a result in milliseconds, however many ask', 'කී දෙනෙක් ඇහුවත් result එකක් milliseconds වලින් හොයනවා'),
        all: [['DynamoDB']],
      },
      { text: b('No servers sized for one morning', 'එක උදෑසනකට ප්‍රමාණය හදපු servers නැහැ'), all: [['Lambda'], ['API Gateway']] },
      { text: b('Bots that hammer the site are slowed down', 'Site එකට පහර දෙන bots හෙමින් කරනවා'), all: [['WAF']] },
      { text: b('Results ready before 10:00, with no rush', '10:00 ට කලින්, හදිසියක් නැතුව results ලෑස්තියි'), all: [['decision:load']] },
      { text: b('An alarm if errors climb', 'Errors වැඩි වුණොත් alarm එකක්'), all: [['CloudWatch']] },
    ],
    decisions: [
      {
        id: 'cache',
        ask: b(
          'Results never change. How often does the database answer the same question?',
          'Results කවදාවත් වෙනස් වෙන්නේ නැහැ. එකම ප්‍රශ්නයට database එක උත්තර දෙන්නේ කී සැරයක්ද?',
        ),
        options: [
          {
            text: b('Every time: each request goes to the database', 'හැම වෙලේම: හැම request එකක්ම database එකට යනවා'),
            why: b(
              'Parents refresh again and again. The database does the same work thousands of times.',
              'දෙමාපියන් ආයෙ ආයෙ refresh කරනවා. Database එක එකම වැඩේ දහස් ගාණක් සැරයක් කරනවා.',
            ),
          },
          {
            text: b('Once: CloudFront keeps each answer for a few minutes', 'එක සැරයයි: CloudFront හැම උත්තරයක්ම විනාඩි කීපයක් තියාගන්නවා'),
            right: true,
            why: b(
              'The second person asking for an index number gets the copy, and the database rests.',
              'එකම index number එක දෙවෙනියට අහන කෙනාට copy එක ලැබෙනවා, database එකට විවේකයක්.',
            ),
          },
        ],
      },
      {
        id: 'load',
        ask: b('How do the results get into the database?', 'Results database එකට එන්නේ කොහොමද?'),
        options: [
          {
            text: b('Staff upload them at 09:55', 'Staff 09:55 ට upload කරනවා'),
            why: b(
              'Five minutes for 300,000 rows, with the whole country waiting, leaves no room for a mistake.',
              'මුළු රටම බලාගෙන ඉද්දී පේළි 300,000කට විනාඩි පහක්. වැරැද්දකට ඉඩක් නැහැ.',
            ),
          },
          {
            text: b('Loaded and checked the night before, and switched on at 10:00', 'කලින් දවසේ රෑ load කරලා check කරලා, 10:00 ට on කරනවා'),
            right: true,
            why: b(
              'The hard work is done in a quiet hour. At 10:00 only a switch changes.',
              'අමාරු වැඩේ කරන්නේ නිස්කලංක පැයක. 10:00 ට වෙනස් වෙන්නේ switch එකක් විතරයි.',
            ),
          },
        ],
      },
    ],
    answer: {
      'Route 53': b('Points the results domain to CloudFront.', 'Results domain එක CloudFront එකට යොමු කරනවා.'),
      CloudFront: b(
        'Serves the pages and keeps each answer for a few minutes, in cities near the students.',
        'සිසුන් ළඟ නගර වල pages දෙනවා, හැම උත්තරයක්ම විනාඩි කීපයක් තියාගන්නවා.',
      ),
      WAF: b(
        'A rate rule slows any address that asks hundreds of times a minute.',
        'විනාඩියකට සිය ගාණක් අහන ඕනෙම address එකක් rate rule එකකින් හෙමින් කරනවා.',
      ),
      S3: b('Keeps the pages and the file the board sends the night before.', 'Pages සහ කලින් දවසේ රෑ මණ්ඩලය එවන file එක තියාගන්නවා.'),
      'API Gateway': b('The one door for results lookups.', 'Results හොයන්න තියෙන එකම දොර.'),
      Lambda: b(
        'Looks up one index number. It runs only while people ask.',
        'එක index number එකක් හොයනවා. ඒක run වෙන්නේ අය අහන වෙලාවට විතරයි.',
      ),
      DynamoDB: b(
        'One item per index number, found in milliseconds at any scale.',
        'Index number එකකට එක item එකක්, ඕනෙම ප්‍රමාණයකදී milliseconds වලින් හොයාගන්නවා.',
      ),
      CloudWatch: b(
        'Errors and response times, and an alarm for the team on the morning.',
        'Errors සහ response times, ඒ උදේට team එකට alarm එකක්.',
      ),
    },
    avoid: {
      EC2: b(
        'Servers sized for one morning sit idle for the other 364 days.',
        'එක උදෑසනකට ප්‍රමාණය හදපු servers අනිත් දවස් 364ම වැඩක් නැතුව තියෙනවා.',
      ),
      RDS: b(
        'There is one question, by index number. A key-value table answers it faster, with no server.',
        'තියෙන්නේ index number එකෙන් අහන එක ප්‍රශ්නයයි. Key-value table එකක් ඒකට වේගයෙන්, server එකක් නැතුව උත්තර දෙනවා.',
      ),
    },
  },
  {
    id: 'sales-reports',
    level: 1,
    title: b('Morning sales reports for a supermarket chain', 'Supermarket chain එකකට උදේ sales reports'),
    who: b('Family Mart, 120 shops across the island', 'Family Mart, දිවයින පුරා shops 120'),
    brief: b(
      'Every night each shop sends the day’s sales as a CSV file. The files are messy: dates in different formats, and some columns missing. Managers want reports by 07:00, and the analysts already know SQL. The company wants to keep five years of sales and does not want to run a database server for reports that are read once a morning. Each shop may send only its own files.',
      'හැම රෑකම හැම shop එකක්ම දවසේ sales CSV file එකක් විදිහට එවනවා. Files අවුල්: dates විවිධ format වල, සමහර columns නැහැ. Managers ලට 07:00 වෙද්දී reports ඕනේ, analysts ලා දැනටමත් SQL දන්නවා. Company එකට අවුරුදු පහක sales තියාගන්න ඕනේ, උදේට එක සැරයක් කියවන reports වෙනුවෙන් database server එකක් run කරන්න ඕනේ නැහැ. හැම shop එකකටම එවන්න පුළුවන් තමන්ගේ files විතරයි.',
    ),
    needs: [
      { text: b('Keep five years of sales files cheaply', 'අවුරුදු පහක sales files අඩු මුදලකට තියාගන්න'), all: [['S3']] },
      { text: b('Clean the messy files and list what is there', 'අවුල් files පිරිසිදු කරලා තියෙන දේ list කරන්න'), all: [['Glue']] },
      {
        text: b('Ask SQL questions with no database server', 'Database server එකක් නැතුව SQL ප්‍රශ්න අහන්න'),
        all: [['Athena'], ['decision:warehouse']],
      },
      { text: b('Questions read only what they need', 'ප්‍රශ්න කියවන්නේ ඕනේ දේ විතරයි'), all: [['decision:format']] },
      { text: b('The clean-up runs every night by itself', 'පිරිසිදු කිරීම හැම රෑකම තනියම run වෙනවා'), all: [['EventBridge', 'Step Functions']] },
      { text: b('Each shop may send only its own files', 'හැම shop එකකටම එවන්න පුළුවන් තමන්ගේ files විතරයි'), all: [['IAM']] },
      { text: b('A warning before the bill grows', 'Bill එක වැඩි වෙන්න කලින් අනතුරු ඇඟවීමක්'), all: [['AWS Budgets']] },
    ],
    decisions: [
      {
        id: 'format',
        ask: b('How are the clean files stored?', 'පිරිසිදු කරපු files තියන්නේ කොහොමද?'),
        options: [
          {
            text: b('As CSV again, one big folder', 'ආයෙත් CSV විදිහට, එක ලොකු folder එකක'),
            why: b(
              'Athena reads, and charges for, every file for every question.',
              'හැම ප්‍රශ්නයකටම Athena හැම file එකක්ම කියවනවා, ඒකට ගෙවන්නත් වෙනවා.',
            ),
          },
          {
            text: b('As Parquet, in folders by date and shop', 'Parquet විදිහට, date සහ shop අනුව folders වල'),
            right: true,
            why: b(
              'A question about last week reads last week only, and only the columns it asks for.',
              'පහුගිය සතිය ගැන ප්‍රශ්නයක් කියවන්නේ පහුගිය සතිය විතරයි, ඒ අහන columns විතරයි.',
            ),
          },
        ],
      },
      {
        id: 'warehouse',
        ask: b(
          'Finance asks for a data warehouse that runs all day. Is it needed now?',
          'දවස පුරා run වෙන data warehouse එකක් finance ඉල්ලනවා. දැන් ඒක ඕනෙද?',
        ),
        options: [
          {
            text: b('Yes, run Redshift day and night', 'ඔව්, Redshift දවල් රෑ දෙකේම run කරන්න'),
            why: b('It costs every hour, for reports read once a morning.', 'උදේට එක සැරයක් කියවන reports වලට, හැම පැයකටම ගෙවන්න වෙනවා.'),
          },
          {
            text: b(
              'Not yet: Athena answers from S3, and a warehouse comes when questions get heavy',
              'තාම නැහැ: Athena S3 එකෙන් උත්තර දෙනවා, ප්‍රශ්න බර වුණාම warehouse එකක් එනවා',
            ),
            right: true,
            why: b('You pay per question today, and keep the door open for later.', 'අද ගෙවන්නේ ප්‍රශ්නයකට, පස්සේ ඕනේ වුණොත් දොර ඇරලා තියෙනවා.'),
          },
        ],
      },
    ],
    answer: {
      S3: b(
        'Raw files in one place, clean Parquet files in another, kept for five years.',
        'Raw files එක තැනක, පිරිසිදු Parquet files තව තැනක, අවුරුදු පහක් තියාගන්නවා.',
      ),
      Glue: b('Cleans the files into Parquet and keeps the list of tables.', 'Files පිරිසිදු කරලා Parquet කරනවා, tables list එක තියාගන්නවා.'),
      Athena: b('Answers the analysts’ SQL straight from the files.', 'Analysts ලාගේ SQL වලට files වලින්ම උත්තර දෙනවා.'),
      EventBridge: b('Starts the clean-up at 02:00 every night.', 'හැම රෑකම 02:00 ට පිරිසිදු කිරීම පටන් ගන්නවා.'),
      IAM: b('One role per shop, allowed to write only to its own folder.', 'Shop එකකට එක role එකක්, තමන්ගේ folder එකට විතරක් ලියන්න පුළුවන්.'),
      CloudWatch: b('An alarm if a night’s clean-up fails.', 'රෑක පිරිසිදු කිරීම fail වුණොත් alarm එකක්.'),
      'AWS Budgets': b('Warns if questions start costing more than planned.', 'ප්‍රශ්න වලට සැලසුම් කළාට වඩා වියදම් වෙන්න ගත්තොත් අනතුරු අඟවනවා.'),
    },
    avoid: {
      RDS: b(
        'A database server that runs all day for reports read once a morning.',
        'උදේට එක සැරයක් කියවන reports වෙනුවෙන් දවස පුරා run වෙන database server එකක්.',
      ),
      EC2: b('Glue and Athena do the work with no server to run.', 'Run කරන්න server එකක් නැතුව Glue සහ Athena වැඩේ කරනවා.'),
    },
  },
  {
    id: 'hospital-records',
    level: 2,
    title: b('Patient records for a hospital group', 'Hospital group එකක patient records'),
    who: b('Lanka General Hospitals, five hospitals', 'Lanka General Hospitals, hospitals පහක්'),
    brief: b(
      'Doctors and nurses in five hospitals use one patient records system, day and night. It must keep working if a data centre fails. Records and X-ray scans must never be lost, even to ransomware or a careless admin. Everything is encrypted with the group’s own keys, every opening of a record is logged, the database can never be reached from the internet, and staff sign in with MFA.',
      'Hospitals පහක doctors ලා සහ nurses ලා දවල් රෑ දෙකේම පාවිච්චි කරන්නේ එකම patient records system එකක්. Data centre එකක් වැටුණත් ඒක දිගටම වැඩ කරන්න ඕනේ. Records සහ X-ray scans කවදාවත් නැති වෙන්න බැහැ, ransomware එකකින් හරි නොසැලකිලිමත් admin කෙනෙක් නිසා හරි. හැම දෙයක්ම encrypt කරන්නේ group එකේම keys වලින්, record එකක් open කරන හැම සැරයක්ම log වෙනවා, database එක කවදාවත් internet එකෙන් reach කරන්න බැහැ, staff sign in වෙන්නේ MFA එක්ක.',
    ),
    needs: [
      { text: b('Staff sign in with MFA', 'Staff MFA එක්ක sign in වෙනවා'), all: [['Cognito', 'IAM Identity Center']] },
      {
        text: b('Bad web requests filtered before the app', 'නරක web requests app එකට එන්න කලින් පෙරනවා'),
        all: [['WAF'], ['Elastic Load Balancing']],
      },
      { text: b('Keeps working when a data centre fails', 'Data centre එකක් වැටුණත් දිගටම වැඩ කරනවා'), all: [['VPC'], ['decision:zones']] },
      {
        text: b('Records kept in a database with a standby', 'Records තියාගන්නේ standby එකක් තියෙන database එකක'),
        all: [['RDS', 'Aurora'], ['decision:standby']],
      },
      {
        text: b('The database is never reachable from the internet', 'Database එක කවදාවත් internet එකෙන් reach කරන්න බැහැ'),
        all: [['decision:private']],
      },
      { text: b('X-ray scans kept safely', 'X-ray scans ආරක්ෂිතව තියාගන්නවා'), all: [['S3']] },
      {
        text: b('Backups that nobody can delete, not even an admin', 'Admin කෙනෙක්ටවත් delete කරන්න බැරි backups'),
        all: [['AWS Backup'], ['decision:backup']],
      },
      { text: b('Everything encrypted with the group’s own keys', 'හැම දෙයක්ම group එකේම keys වලින් encrypt කරලා'), all: [['KMS']] },
      { text: b('Every opening of a record is logged', 'Record එකක් open කරන හැම සැරයක්ම log වෙනවා'), all: [['CloudTrail', 'CloudWatch']] },
    ],
    decisions: [
      {
        id: 'zones',
        board: 'app-two-zones',
        ask: b('How many Availability Zones do the app servers use?', 'App servers පාවිච්චි කරන්නේ Availability Zones කීයක්ද?'),
        options: [
          {
            text: b('One', 'එකයි'),
            why: b('One zone failing would stop every ward in five hospitals.', 'එක zone එකක් වැටුණොත් hospitals පහේම හැම ward එකක්ම නවතිනවා.'),
          },
          {
            text: b('Two, with servers in both', 'දෙකක්, දෙකේම servers'),
            right: true,
            why: b('If one zone has trouble, the other carries on.', 'එක zone එකක ප්‍රශ්නයක් ආවොත් අනිත් එක දිගටම වැඩ කරනවා.'),
          },
        ],
      },
      {
        id: 'standby',
        board: 'db-two-zones',
        ask: b('Is there a standby copy of the database in the other zone?', 'අනිත් zone එකේ database එකේ standby copy එකක් තියෙනවද?'),
        options: [
          {
            text: b('No, one copy is enough', 'නැහැ, එක copy එකක් ඇති'),
            why: b(
              'When that zone fails, nobody can open a record until it is restored.',
              'ඒ zone එක වැටුණම, restore කරනකම් කාටවත් record එකක් open කරන්න බැහැ.',
            ),
          },
          {
            text: b('Yes: Multi-AZ, a standby in the second zone', 'ඔව්: Multi-AZ, දෙවෙනි zone එකේ standby එකක්'),
            right: true,
            why: b(
              'The standby takes over in a minute or two, with every record.',
              'හැම record එකක්ම එක්ක, විනාඩියක් දෙකකින් standby එක වැඩේ බාර ගන්නවා.',
            ),
          },
        ],
      },
      {
        id: 'private',
        board: 'db-private',
        ask: b('Which subnet does the database go in?', 'Database එක යන්නේ මොන subnet එකටද?'),
        options: [
          {
            text: b('A public subnet, to make support easier', 'Support ලේසි කරන්න public subnet එකක'),
            why: b(
              'Then it can be reached from the internet, which the rules forbid.',
              'එතකොට ඒක internet එකෙන් reach කරන්න පුළුවන්. නීති වලින් ඒක තහනම්.',
            ),
          },
          {
            text: b('Private subnets only', 'Private subnets වල විතරයි'),
            right: true,
            why: b(
              'There is no route from the internet, and only the app may connect.',
              'Internet එකේ ඉඳන් පාරක් නැහැ, connect වෙන්න පුළුවන් app එකට විතරයි.',
            ),
          },
        ],
      },
      {
        id: 'backup',
        ask: b('How are the backups protected?', 'Backups ආරක්ෂා කරන්නේ කොහොමද?'),
        options: [
          {
            text: b('Kept in the same account, where admins can delete them', 'Admins ලට delete කරන්න පුළුවන් එකම account එකේ තියාගන්නවා'),
            why: b(
              'Ransomware with an admin’s password deletes the backups first.',
              'Admin කෙනෙක්ගේ password එක තියෙන ransomware එකක් මුලින්ම delete කරන්නේ backups.',
            ),
          },
          {
            text: b(
              'A backup vault with a lock, copied to a separate account',
              'Lock එකක් තියෙන backup vault එකක්, වෙනම account එකකට copy කරලා',
            ),
            right: true,
            why: b(
              'Nobody can delete a locked backup before its time, not even the root user.',
              'Lock කරපු backup එකක් ඒකේ කාලේ ඉවර වෙන්න කලින් කාටවත් delete කරන්න බැහැ, root user ටවත්.',
            ),
          },
        ],
      },
    ],
    answer: {
      Cognito: b('Sign-in for staff, with MFA.', 'Staff ලට MFA එක්ක sign-in.'),
      WAF: b('Stops common attacks before they reach the load balancer.', 'සාමාන්‍ය ප්‍රහාර load balancer එකට එන්න කලින් නවත්තනවා.'),
      'Elastic Load Balancing': b('The one public door, sharing work between both zones.', 'Zones දෙක අතරේ වැඩ බෙදන එකම public දොර.'),
      VPC: b(
        'Public subnets for the load balancer, private ones for the app and database.',
        'Load balancer එකට public subnets, app එකටයි database එකටයි private subnets.',
      ),
      EC2: b('The app servers, in both zones.', 'App servers, zones දෙකේම.'),
      'EC2 Auto Scaling': b('Keeps enough healthy servers in each zone.', 'හැම zone එකකම හොඳින් වැඩ කරන servers ඇති තරම් තියාගන්නවා.'),
      RDS: b(
        'Patient records, Multi-AZ, in private subnets, encrypted with the group’s key.',
        'Patient records, Multi-AZ, private subnets වල, group එකේ key එකෙන් encrypt කරලා.',
      ),
      S3: b(
        'X-ray scans, with versions and Object Lock so nobody can overwrite them.',
        'X-ray scans, කාටවත් overwrite කරන්න බැරි වෙන්න versions සහ Object Lock එක්ක.',
      ),
      'AWS Backup': b(
        'Daily backups in a locked vault, copied to a second account.',
        'Lock කරපු vault එකක දිනපතා backups, දෙවෙනි account එකකට copy කරලා.',
      ),
      KMS: b(
        'The group’s own keys for the database, the scans and the backups.',
        'Database එකට, scans වලට සහ backups වලට group එකේම keys.',
      ),
      CloudTrail: b('Logs every action, and every opening of a scan.', 'හැම ක්‍රියාවක්ම, scan එකක් open කරන හැම සැරයක්ම log කරනවා.'),
      CloudWatch: b(
        'The app’s own log of who opened which record, and alarms.',
        'කවුද මොන record එකද open කළේ කියන app එකේම log එක, සහ alarms.',
      ),
    },
    avoid: {
      DynamoDB: b(
        'The records are already in a relational database. A second one adds risk for nothing.',
        'Records දැනටමත් relational database එකක තියෙනවා. දෙවෙනි එකකින් අමතර අවදානමක් විතරයි.',
      ),
      Lambda: b('Nothing here needs it: the app servers do the work.', 'මෙතන ඒක ඕනේ දෙයක් නැහැ: වැඩේ කරන්නේ app servers.'),
    },
  },
  {
    id: 'live-rides',
    level: 2,
    title: b('Live locations for a ride app', 'Ride app එකක live locations'),
    who: b('TukGo, three-wheeler rides in Colombo', 'TukGo, කොළඹ three-wheeler rides'),
    brief: b(
      'Twenty thousand drivers send their location every four seconds, which is about 5,000 updates a second. Riders must see the nearest drivers move on the map. When it starts to rain, demand doubles in minutes. Every trip must be kept so the team can study routes and set fair prices later. Drivers and riders sign in, and the team wants to pay for what it uses.',
      'Drivers ලා 20,000ක් තත්පර හතරකට සැරයක් තමන්ගේ location එක එවනවා. ඒ කියන්නේ තත්පරයකට updates 5,000ක් විතර. Riders ලට map එකේ ළඟම drivers ලා යන හැටි පේන්න ඕනේ. වැස්ස පටන් ගත්තම විනාඩි කීපයකින් ඉල්ලුම දෙගුණ වෙනවා. පස්සේ routes අධ්‍යයනය කරලා සාධාරණ මිල දාන්න, හැම trip එකක්ම තියාගන්න ඕනේ. Drivers ලා සහ riders ලා sign in වෙනවා, team එකට ගෙවන්න ඕනේ පාවිච්චි කරන දේට විතරයි.',
    ),
    needs: [
      { text: b('Drivers and riders sign in', 'Drivers ලා සහ riders ලා sign in වෙනවා'), all: [['Cognito']] },
      {
        text: b('One door for the apps, with live updates pushed to riders', 'Apps වලට එක දොරක්, riders ලට live updates push කරනවා'),
        all: [['API Gateway']],
      },
      {
        text: b('Take in 5,000 updates a second without losing any', 'තත්පරයකට updates 5,000ක් කිසිවක් නැති නොකර ගන්නවා'),
        all: [['Kinesis'], ['decision:where']],
      },
      { text: b('Handle each update with no servers', 'Servers නැතුව හැම update එකක්ම handle කරනවා'), all: [['Lambda']] },
      {
        text: b('Each driver’s latest position, read in milliseconds', 'හැම driver කෙනෙක්ගෙම අලුත්ම තැන, milliseconds වලින් කියවනවා'),
        all: [['DynamoDB', 'ElastiCache']],
      },
      { text: b('Grows by itself when it rains', 'වැස්සකදී තනියම ලොකු වෙනවා'), all: [['decision:rain']] },
      {
        text: b('Keep every trip cheaply, and ask questions of it later', 'හැම trip එකක්ම අඩු මුදලකට තියාගෙන, පස්සේ ප්‍රශ්න අහනවා'),
        all: [['S3'], ['Athena']],
      },
      { text: b('See delays and errors', 'Delays සහ errors බලනවා'), all: [['CloudWatch']] },
    ],
    decisions: [
      {
        id: 'where',
        ask: b('Where do the drivers’ apps send their location?', 'Drivers ලාගේ apps location එක යවන්නේ කොහෙටද?'),
        options: [
          {
            text: b('Straight into the trips database', 'කෙලින්ම trips database එකට'),
            why: b(
              '5,000 writes a second would swamp it, and one slow moment drops updates.',
              'තත්පරයකට writes 5,000ක් ඒක යට කරනවා, එක හෙමින් මොහොතකින් updates නැති වෙනවා.',
            ),
          },
          {
            text: b(
              'Into a stream; readers keep the latest position and archive the rest',
              'Stream එකකට; කියවන අය අලුත්ම තැන තියාගෙන ඉතුරු ඒවා archive කරනවා',
            ),
            right: true,
            why: b(
              'The stream holds every update for a day, so a slow reader catches up instead of losing data.',
              'Stream එක හැම update එකක්ම දවසක් තියාගන්නවා. ඒ නිසා හෙමින් කියවන කෙනා data නැති නොකර අල්ලගන්නවා.',
            ),
          },
        ],
      },
      {
        id: 'rain',
        ask: b('It starts to rain and demand doubles in minutes. What happens?', 'වැස්ස පටන් අරන් විනාඩි කීපයකින් ඉල්ලුම දෙගුණ වෙනවා. මොකද වෙන්නේ?'),
        options: [
          {
            text: b('Someone adds capacity by hand', 'කවුරුහරි අතින් capacity එකතු කරනවා'),
            why: b('By the time someone notices, riders have waited and gone.', 'කවුරුහරි දකිනකොට riders ලා බලාගෙන ඉඳලා ගිහින්.'),
          },
          {
            text: b(
              'On-demand capacity: the stream, the table and Lambda grow by themselves',
              'On-demand capacity: stream එක, table එක සහ Lambda තනියම ලොකු වෙනවා',
            ),
            right: true,
            why: b(
              'Each part follows the traffic, and the bill follows it back down after the rain.',
              'හැම කොටසක්ම traffic එකට අනුව යනවා, වැස්සෙන් පස්සේ bill එකත් ආපහු අඩු වෙනවා.',
            ),
          },
        ],
      },
    ],
    answer: {
      Cognito: b('Sign-in for drivers and riders.', 'Drivers ලට සහ riders ලට sign-in.'),
      'API Gateway': b(
        'The apps’ door: an HTTP API, and a WebSocket API that pushes drivers to riders.',
        'Apps වල දොර: HTTP API එකක්, drivers ලා riders ලට push කරන WebSocket API එකක්.',
      ),
      Kinesis: b('Takes in every location update and holds it for a day.', 'හැම location update එකක්ම අරන් දවසක් තියාගන්නවා.'),
      Lambda: b(
        'Reads the stream, saves each driver’s latest position and pushes it to nearby riders.',
        'Stream එක කියවලා, හැම driver කෙනෙක්ගෙම අලුත්ම තැන save කරලා, ළඟ riders ලට push කරනවා.',
      ),
      DynamoDB: b(
        'The latest position of each driver, and the trips, in on-demand mode.',
        'හැම driver කෙනෙක්ගෙම අලුත්ම තැන සහ trips, on-demand mode එකේ.',
      ),
      S3: b('Every trip and location, kept for years at a low price.', 'හැම trip එකක්ම සහ location එකක්ම, අඩු මිලකට අවුරුදු ගාණක් තියාගන්නවා.'),
      Athena: b('The team asks SQL questions of past trips to set fair prices.', 'සාධාරණ මිල දාන්න team එක පරණ trips ගැන SQL ප්‍රශ්න අහනවා.'),
      CloudWatch: b(
        'Watches how far the readers are behind the stream, and alarms.',
        'Stream එකට වඩා කියවන අය කොච්චර පිටිපස්සෙන්ද කියලා බලාගෙන alarms දෙනවා.',
      ),
    },
    avoid: {
      RDS: b(
        'A relational server would struggle with 5,000 writes a second and costs all day.',
        'තත්පරයකට writes 5,000ක් relational server එකකට අමාරුයි, දවස පුරා ගෙවන්නත් වෙනවා.',
      ),
      EC2: b(
        'Servers to size for the rain and to patch. The serverless parts grow by themselves.',
        'වැස්සට ප්‍රමාණය හදන්නයි patch කරන්නයි servers. Serverless කොටස් තනියම ලොකු වෙනවා.',
      ),
    },
  },
];
