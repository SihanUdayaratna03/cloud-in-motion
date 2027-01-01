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
      'The bakery wants a website with its menu, prices and photos. Most visitors are in Sri Lanka, but many customers order cakes from the Middle East for family at home. The pages change once a week, and the owner’s nephew keeps them on GitHub. The owner wants the padlock on their own domain, sweetlanka.lk, and to pay as little as possible.',
      'Bakery එකට ඕනේ menu එක, මිල ගණන් සහ photos තියෙන website එකක්. බලන අයගෙන් වැඩි දෙනා ලංකාවේ, ඒත් මැද පෙරදිග ඉඳන් ගෙදර අයට cakes order කරන customers ලාත් ගොඩක් ඉන්නවා. Pages වෙනස් වෙන්නේ සතියකට සැරයක්, අයිතිකාරයාගේ බෑණා ඒවා GitHub එකේ තියාගන්නවා. අයිතිකාරයාට ඕනේ තමන්ගේම domain එක වන sweetlanka.lk එකේ padlock එක තියෙන්න, සහ පුළුවන් තරම් අඩුවෙන් ගෙවන්න.',
    ),
    needs: [
      {
        text: b('Host the pages and photos for very little money', 'Pages සහ photos ඉතා අඩු මුදලකට host කරන්න'),
        all: [['Static Web Apps', 'Blob Storage'], ['decision:server']],
      },
      { text: b('Fast for customers in the Middle East', 'මැද පෙරදිග customers ලට වේගවත් වෙන්න'), all: [['Static Web Apps', 'Front Door']] },
      { text: b('Their own domain name, sweetlanka.lk', 'තමන්ගේම domain නම, sweetlanka.lk'), all: [['Azure DNS']] },
      {
        text: b('A new version goes live when the nephew pushes to GitHub', 'බෑණා GitHub එකට push කළාම අලුත් version එක live වෙනවා'),
        all: [['decision:changes']],
      },
      { text: b('A warning before the bill grows', 'Bill එක වැඩි වෙන්න කලින් අනතුරු ඇඟවීමක්'), all: [['Cost Management']] },
    ],
    decisions: [
      {
        id: 'server',
        ask: b('Where do the pages run?', 'Pages run වෙන්නේ කොහෙද?'),
        options: [
          {
            text: b('On a virtual machine that is always on', 'හැමවෙලේම on වෙලා තියෙන virtual machine එකක'),
            why: b(
              'You would pay for every hour and patch it, only to hand out files that never change.',
              'කවදාවත් වෙනස් නොවෙන files දෙන්න විතරක්, හැම පැයකටම ගෙවලා ඒක patch කරන්න වෙනවා.',
            ),
          },
          {
            text: b('On Static Web Apps, as plain files', 'Static Web Apps එකේ, සාමාන්‍ය files විදිහට'),
            right: true,
            why: b(
              'A menu is just files. Static Web Apps serves them from many cities, with a free padlock.',
              'Menu එකක් කියන්නේ files විතරයි. Static Web Apps ඒවා නගර ගොඩකින් දෙනවා, නොමිලේ padlock එකත් එක්ක.',
            ),
          },
        ],
      },
      {
        id: 'changes',
        ask: b('How does a new menu go live?', 'අලුත් menu එකක් live වෙන්නේ කොහොමද?'),
        options: [
          {
            text: b('Someone copies the files to the server by hand', 'කවුරුහරි files අතින් server එකට copy කරනවා'),
            why: b(
              'It is easy to forget a file or break the site, and there is no record of what changed.',
              'File එකක් අමතක වෙන්න හරි site එක කැඩෙන්න හරි ලේසියි, මොකද වෙනස් වුණේ කියලා record එකකුත් නැහැ.',
            ),
          },
          {
            text: b(
              'A push to GitHub builds and releases the site by itself',
              'GitHub එකට push කළාම site එක තනියම build වෙලා release වෙනවා',
            ),
            right: true,
            why: b(
              'Static Web Apps connects to GitHub. Every push is a release, and a mistake can be undone.',
              'Static Web Apps GitHub එකට connect වෙනවා. හැම push එකක්ම release එකක්, වැරැද්දක් වුණොත් ආපහු හරවන්න පුළුවන්.',
            ),
          },
        ],
      },
    ],
    answer: {
      'Static Web Apps': b(
        'Hosts the pages from cities near the visitors, with a free certificate, and releases every push from GitHub.',
        'බලන අය ළඟ නගර වලින් pages host කරනවා, නොමිලේ certificate එකක් එක්ක, GitHub එකේ හැම push එකක්ම release කරනවා.',
      ),
      'Azure DNS': b('Points sweetlanka.lk to the site.', 'sweetlanka.lk කියන නම site එකට යොමු කරනවා.'),
      'Cost Management': b(
        'A budget that emails the owner if the month costs more than expected.',
        'මාසෙට බලාපොරොත්තු වුණාට වඩා වියදම් වුණොත් අයිතිකාරයාට email කරන budget එකක්.',
      ),
    },
    avoid: {
      'Virtual Machines': b(
        'A server for a few pages costs money every hour and needs patching.',
        'Pages කීපයකට server එකක් දැම්මොත් හැම පැයකටම ගෙවන්න, patch කරන්න වෙනවා.',
      ),
      'Azure SQL Database': b(
        'A menu is a few pages. There is no data to ask questions about.',
        'Menu එක pages කීපයක් විතරයි. ප්‍රශ්න අහන්න data එකක් නැහැ.',
      ),
      'Application Gateway': b('There is no server, so there is nothing to balance.', 'Server එකක් නැති නිසා බෙදන්න දෙයක් නැහැ.'),
    },
  },
  {
    id: 'accounting-files',
    level: 0,
    title: b('Client files for an accounting firm', 'Accounting firm එකක client files'),
    who: b('Perera & Co. Chartered Accountants, 12 staff', 'Perera & Co. Chartered Accountants, සේවකයන් 12'),
    brief: b(
      'The firm keeps tax files and bank statements for 400 clients on an old office computer, and already uses Microsoft 365. They want the files in Azure. Each accountant should see only the files they need, and sign in safely. The law says files must be kept for seven years, but anything older than a year is rarely opened. The partners want to know who opened or deleted a file, and the files must be locked with the firm’s own key.',
      'Firm එක clients ලා 400කගේ tax files සහ bank statements තියාගෙන ඉන්නේ office එකේ පරණ computer එකක, දැනටමත් Microsoft 365 පාවිච්චි කරනවා. ඒ files Azure එකට ගන්න ඕනේ. හැම accountant කෙනෙක්ටම පේන්න ඕනේ එයාට ඕනේ files විතරයි, එයාලා ආරක්ෂිතව sign in වෙන්නත් ඕනේ. නීතියට අනුව files අවුරුදු හතක් තියාගන්න ඕනේ, ඒත් අවුරුද්දකට වඩා පරණ ඒවා open කරන්නේ කලාතුරකින්. File එකක් open කළේ හරි delete කළේ හරි කවුද කියලා partners ලට දැනගන්න ඕනේ. Files lock කරන්න ඕනේ firm එකේම key එකකින්.',
    ),
    needs: [
      {
        text: b('Keep thousands of files safely, with nothing to fill up', 'පිරෙන්නේ නැතුව files දහස් ගාණක් ආරක්ෂිතව තියාගන්න'),
        all: [['Blob Storage', 'Azure Files']],
      },
      {
        text: b(
          'Each accountant signs in with their Microsoft 365 account and MFA',
          'හැම accountant කෙනෙක්ම තමන්ගේ Microsoft 365 account එකෙන් MFA එක්ක sign in වෙනවා',
        ),
        all: [['Entra ID'], ['decision:signin']],
      },
      { text: b('Each team sees only its own clients', 'හැම team එකකටම පේන්නේ තමන්ගේ clients ලා විතරයි'), all: [['Azure RBAC']] },
      { text: b('Keep files for seven years, cheaply', 'Files අවුරුදු හතක් අඩු මුදලකට තියාගන්න'), all: [['decision:old']] },
      { text: b('Know who opened or deleted a file', 'File එකක් open කළේ හරි delete කළේ හරි කවුද කියලා දැනගන්න'), all: [['Azure Monitor']] },
      { text: b('Files locked with the firm’s own key', 'Files firm එකේම key එකකින් lock කරන්න'), all: [['Key Vault']] },
      { text: b('A warning before the bill grows', 'Bill එක වැඩි වෙන්න කලින් අනතුරු ඇඟවීමක්'), all: [['Cost Management']] },
    ],
    decisions: [
      {
        id: 'signin',
        ask: b('How do the accountants sign in?', 'Accountants ලා sign in වෙන්නේ කොහොමද?'),
        options: [
          {
            text: b('One shared storage key for the whole office', 'මුළු office එකටම එක shared storage key එකක්'),
            why: b(
              'A storage key opens everything, and nobody knows who used it.',
              'Storage key එකකින් ඔක්කොම open වෙනවා, ඒක පාවිච්චි කළේ කවුද කියලා කාටවත් දැනගන්න බැහැ.',
            ),
          },
          {
            text: b('Their own Entra ID account, with MFA', 'තමන්ගේම Entra ID account එක, MFA එක්ක'),
            right: true,
            why: b(
              'They already have these accounts. Each person gets only their access, and a stolen password is not enough.',
              'මේ accounts දැනටමත් තියෙනවා. හැම කෙනෙක්ටම ලැබෙන්නේ තමන්ගේ access එක විතරයි, හොරකම් කරපු password එකක් විතරක් මදි.',
            ),
          },
        ],
      },
      {
        id: 'old',
        ask: b('Files older than a year are rarely opened. What do you do?', 'අවුරුද්දකට වඩා පරණ files open කරන්නේ කලාතුරකින්. මොකද කරන්නේ?'),
        options: [
          {
            text: b('Keep everything in the Hot tier', 'ඔක්කොම Hot tier එකේ තියන්න'),
            why: b(
              'It works, but you pay the top price for files nobody reads.',
              'වැඩ කරනවා, ඒත් කවුරුත් කියවන්නේ නැති files වලට ඉහළම මිල ගෙවනවා.',
            ),
          },
          {
            text: b(
              'A lifecycle rule moves them to the Archive tier after a year',
              'අවුරුද්දකට පස්සේ lifecycle rule එකකින් ඒවා Archive tier එකට යවන්න',
            ),
            right: true,
            why: b(
              'Archive costs a fraction, and the files can still be brought back when an auditor asks.',
              'Archive එකට යන්නේ පොඩි කොටසක් විතරයි. Auditor කෙනෙක් ඉල්ලුවොත් files තවමත් ආපහු ගන්න පුළුවන්.',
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
      'Blob Storage': b(
        'Keeps the files, with soft delete and versions in case someone deletes one by mistake.',
        'Files තියාගන්නවා. කවුරුහරි වැරදිලා delete කළොත් soft delete සහ versions තියෙනවා.',
      ),
      'Entra ID': b('The accounts they already use for Microsoft 365, with MFA.', 'Microsoft 365 වලට දැනටමත් පාවිච්චි කරන accounts, MFA එක්ක.'),
      'Azure RBAC': b('Gives each team read access to its own folders only.', 'හැම team එකකටම තමන්ගේ folders වලට විතරක් කියවන්න access දෙනවා.'),
      'Azure Monitor': b(
        'Storage logs: every read and delete, with the person and the time.',
        'Storage logs: හැම කියවීමක්ම සහ delete කිරීමක්ම, කවුද කීයටද කියලා.',
      ),
      'Key Vault': b(
        'Holds the firm’s own key, which the storage uses to lock the files.',
        'Firm එකේම key එක තියාගන්නවා. Storage එක files lock කරන්නේ ඒකෙන්.',
      ),
      'Cost Management': b(
        'A budget that emails the partners if the month costs more than expected.',
        'මාසෙට බලාපොරොත්තු වුණාට වඩා වියදම් වුණොත් partners ලට email කරන budget එකක්.',
      ),
    },
    avoid: {
      'Virtual Machines': b(
        'A file server would need patching and backups. Blob Storage does both jobs without one.',
        'File server එකක් patch කරන්නත් backup කරන්නත් ඕනේ. Blob Storage ඒ දෙකම server එකක් නැතුව කරනවා.',
      ),
      'Cosmos DB': b(
        'A database for apps. The firm keeps files, not records.',
        'Apps වලට database එකක්. Firm එක තියාගන්නේ files, records නෙවෙයි.',
      ),
    },
  },
  {
    id: 'sale-day',
    level: 1,
    title: b('An online shop on sale day', 'Sale දවසේ online shop එකක්'),
    who: b('Kandyan Threads, fashion shop in Colombo', 'Kandyan Threads, කොළඹ fashion shop එකක්'),
    brief: b(
      'On a normal day the shop serves about 200 people an hour. During the three-day New Year sale it is twenty times more, and then it falls back. Last year one data centre had trouble and the site was down for four hours. Product pages are read again and again, the pictures are large, and no order may ever be lost. The team knows .NET and wants few servers to look after.',
      'සාමාන්‍ය දවසක shop එකට පැයකට 200 දෙනෙක් විතර එනවා. අලුත් අවුරුදු sale එකේ දවස් තුනේ ඒක විසි ගුණයක් වෙනවා, ඊට පස්සේ ආපහු අඩු වෙනවා. පහුගිය අවුරුද්දේ එක data centre එකක ප්‍රශ්නයක් ආවම site එක පැය හතරක් down වුණා. Product pages ආයෙ ආයෙ කියවනවා, පින්තූර ලොකුයි, කිසිම order එකක් නැති වෙන්න බැහැ. Team එක .NET දන්නවා, බලාගන්න servers අඩු වෙන්න ඕනේ.',
    ),
    needs: [
      {
        text: b('Run the shop with few servers to look after', 'බලාගන්න servers අඩුවෙන් shop එක run කරන්න'),
        all: [['App Service', 'Container Apps']],
      },
      { text: b('More copies for the sale, fewer after it', 'Sale එකට copies වැඩිපුර, ඊට පස්සේ අඩුවෙන්'), all: [['decision:scale']] },
      { text: b('Keeps working when one data centre fails', 'එක data centre එකක් වැටුණත් දිගටම වැඩ කරනවා'), all: [['decision:zones']] },
      {
        text: b('Orders kept in a database that survives a zone failure', 'Zone එකක් වැටුණත් නැති නොවෙන database එකක orders තියාගන්නවා'),
        all: [['Azure SQL Database', 'Database for PostgreSQL', 'Cosmos DB']],
      },
      { text: b('Product pages answered from memory', 'Product pages memory එකෙන් උත්තර දෙනවා'), all: [['Azure Managed Redis']] },
      { text: b('Large pictures load fast', 'ලොකු පින්තූර ඉක්මනට load වෙනවා'), all: [['Front Door'], ['Blob Storage']] },
      { text: b('An alarm when something breaks', 'මොනවා හරි කැඩුණම alarm එකක්'), all: [['Azure Monitor', 'Application Insights']] },
    ],
    decisions: [
      {
        id: 'scale',
        ask: b('How does the shop grow for the sale?', 'Sale එකට shop එක ලොකු වෙන්නේ කොහොමද?'),
        options: [
          {
            text: b('Someone adds servers by hand the night before', 'කලින් දවසේ රෑ කවුරුහරි අතින් servers එකතු කරනවා'),
            why: b(
              'Too few and the shop falls over, too many and you pay for them. And someone must remember to remove them.',
              'අඩු වුණොත් shop එක වැටෙනවා, වැඩි වුණොත් ඒවාට ගෙවන්න වෙනවා. ඒවා අයින් කරන්න කාට හරි මතක තියෙන්නත් ඕනේ.',
            ),
          },
          {
            text: b(
              'Autoscale rules add copies when it is busy and remove them after',
              'වැඩ වැඩි වෙද්දී autoscale rules copies එකතු කරලා, පස්සේ අයින් කරනවා',
            ),
            right: true,
            why: b(
              'The shop follows the traffic, day and night, and you pay only for what runs.',
              'දවල් රෑ දෙකේම shop එක traffic එකට අනුව යනවා, ගෙවන්නේ run වෙන දේට විතරයි.',
            ),
          },
        ],
      },
      {
        id: 'zones',
        ask: b('How are the app and the database placed?', 'App එකයි database එකයි තියන්නේ කොහොමද?'),
        options: [
          {
            text: b('In one zone, to keep it simple', 'එක zone එකක, සරලව තියාගන්න'),
            why: b('That is exactly what failed last year.', 'පහුගිය අවුරුද්දේ වැටුණේ හරියටම ඒක.'),
          },
          {
            text: b('Zone redundant: copies spread across the zones of the region', 'Zone redundant: region එකේ zones පුරා copies බෙදලා'),
            right: true,
            why: b(
              'If one zone has trouble, the copies in the others carry on, and the database keeps every order.',
              'එක zone එකක ප්‍රශ්නයක් ආවොත් අනිත් zones වල copies දිගටම වැඩ කරනවා, database එක හැම order එකක්ම තියාගන්නවා.',
            ),
          },
        ],
      },
    ],
    answer: {
      'Front Door': b(
        'The front door for customers. It serves the pictures from nearby cities and sends the rest to the app.',
        'Customers ලාට ඉස්සරහා දොර. ළඟ නගර වලින් පින්තූර දෙනවා, අනිත් ඒවා app එකට යවනවා.',
      ),
      'Blob Storage': b('Keeps the product pictures.', 'Product පින්තූර තියාගන්නවා.'),
      'App Service': b(
        'Runs the .NET shop, zone redundant, with autoscale rules for the sale.',
        '.NET shop එක run කරනවා, zone redundant විදිහට, sale එකට autoscale rules එක්ක.',
      ),
      'Azure SQL Database': b(
        'The orders database, zone redundant, so a zone failure loses nothing.',
        'Orders database එක, zone redundant. ඒ නිසා zone එකක් වැටුණත් කිසි දෙයක් නැති වෙන්නේ නැහැ.',
      ),
      'Azure Managed Redis': b(
        'Remembers product pages, so the database answers a few times instead of millions.',
        'Product pages මතක තියාගන්නවා. ඒ නිසා database එකට මිලියන ගාණක් වෙනුවට උත්තර දෙන්න වෙන්නේ කීප සැරයයි.',
      ),
      'Application Insights': b('Watches errors and response times in the app.', 'App එකේ errors සහ response times බලාගන්නවා.'),
      'Azure Monitor': b(
        'Alerts that wake someone up when errors or response times climb.',
        'Errors හරි response times හරි වැඩි වුණාම කාව හරි ඇහැරවන alerts.',
      ),
    },
    avoid: {
      'Virtual Machines': b(
        'The team wants few servers to look after. App Service runs the code for them.',
        'Team එකට ඕනේ බලාගන්න servers අඩු වෙන්න. App Service එයාලා වෙනුවෙන් code එක run කරනවා.',
      ),
      'Kubernetes Service (AKS)': b('Kubernetes is a lot to run for one shop.', 'එක shop එකකට Kubernetes run කරන එක ලොකු වැඩක්.'),
      'Microsoft Fabric': b('A place for reports over years. It does not take orders.', 'අවුරුදු ගාණක reports වලට තැනක්. ඒක orders ගන්නේ නැහැ.'),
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
      { text: b('Couples and guests sign in to the app', 'Couples ලා සහ අමුත්තන් app එකට sign in වෙනවා'), all: [['Entra ID']] },
      { text: b('Keep the originals and the three sizes', 'Original photos සහ sizes තුනම තියාගන්න'), all: [['Blob Storage']] },
      {
        text: b('Resize photos with no server waiting all week', 'සතිය පුරාම බලාගෙන ඉන්න server එකක් නැතුව photos resize කරන්න'),
        all: [['Azure Functions']],
      },
      {
        text: b('10,000 uploads at once are all kept until done', 'එකවර එන uploads 10,000ම වැඩේ ඉවර වෙනකම් තියාගන්න'),
        all: [['Event Grid'], ['Service Bus'], ['decision:start']],
      },
      { text: b('A broken photo does not stop the others', 'කැඩුණ photo එකක් නිසා අනිත් ඒවා නවතින්නේ නැහැ'), all: [['decision:broken']] },
      { text: b('Find all photos of one album in milliseconds', 'එක album එකක photos ඔක්කොම milliseconds වලින් හොයන්න'), all: [['Cosmos DB']] },
      { text: b('See errors and slow steps', 'Errors සහ හෙමින් යන පියවර බලන්න'), all: [['Application Insights', 'Azure Monitor']] },
    ],
    decisions: [
      {
        id: 'start',
        ask: b('How does resizing start?', 'Resize කිරීම පටන් ගන්නේ කොහොමද?'),
        options: [
          {
            text: b(
              'A server checks the storage for new photos every minute',
              'Server එකක් විනාඩියකට සැරයක් අලුත් photos තියෙනවද කියලා storage එක බලනවා',
            ),
            why: b(
              'It runs all week for a few busy evenings, and still lags by up to a minute.',
              'කාර්යබහුල රෑ කීපයක් වෙනුවෙන් ඒක සතිය පුරාම run වෙනවා, ඒත් විනාඩියක් විතර පරක්කු වෙනවා.',
            ),
          },
          {
            text: b(
              'Event Grid puts each new photo on a Service Bus queue, and Functions take from it',
              'Event Grid හැම අලුත් photo එකක්ම Service Bus queue එකකට දානවා, Functions ඒකෙන් ගන්නවා',
            ),
            right: true,
            why: b(
              'Nothing runs when nobody uploads, and the queue holds a burst until Functions catch up.',
              'කවුරුත් upload නොකරද්දී කිසි දෙයක් run වෙන්නේ නැහැ. Functions අල්ලගන්නකම් queue එක එකපාර එන ඒවා තියාගන්නවා.',
            ),
          },
        ],
      },
      {
        id: 'broken',
        ask: b('A function fails on a broken photo. What happens to it?', 'කැඩුණ photo එකක් නිසා function එකක් fail වෙනවා. ඒකට මොකද වෙන්නේ?'),
        options: [
          {
            text: b('It is tried again and again until it works', 'වැඩ කරනකම් ආයෙ ආයෙ try කරනවා'),
            why: b(
              'A broken file never works. It is paid for on every try and gets in the way of the rest.',
              'කැඩුණ file එකක් කවදාවත් වැඩ කරන්නේ නැහැ. හැම try එකකටම ගෙවන්න වෙනවා, අනිත් ඒවාටත් බාධා වෙනවා.',
            ),
          },
          {
            text: b(
              'After a few tries Service Bus moves it to the dead-letter queue',
              'Try කීපයකට පස්සේ Service Bus ඒක dead-letter queue එකට යවනවා',
            ),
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
      'Entra ID': b(
        'Entra External ID: sign-up and sign-in for couples and guests.',
        'Entra External ID: couples ලාට සහ අමුත්තන්ට sign-up සහ sign-in.',
      ),
      'Blob Storage': b('Keeps the originals and the resized copies.', 'Original photos සහ resize කරපු copies තියාගන්නවා.'),
      'Event Grid': b('Sends an event for each new photo.', 'හැම අලුත් photo එකකටම event එකක් යවනවා.'),
      'Service Bus': b(
        'A queue that holds the events, so a burst waits its turn instead of being lost.',
        'Events තියාගන්න queue එකක්. ඒ නිසා එකපාර එන ඒවා නැති වෙන්නේ නැතුව පෝලිමේ ඉන්නවා.',
      ),
      'Azure Functions': b(
        'Makes the three sizes. It runs only while there is work.',
        'Sizes තුන හදනවා. ඒක run වෙන්නේ වැඩ තියෙන වෙලාවට විතරයි.',
      ),
      'Cosmos DB': b(
        'Stores each photo under its album, so a whole album comes back at once.',
        'හැම photo එකක්ම ඒකේ album එක යටතේ තියනවා. ඒ නිසා මුළු album එකම එකපාර ලැබෙනවා.',
      ),
      'Application Insights': b(
        'Traces each photo through the steps, and an alert when the dead-letter queue is not empty.',
        'හැම photo එකක්ම පියවර හරහා යන හැටි පෙන්නනවා, dead-letter queue එක හිස් නැත්නම් alert එකක් දෙනවා.',
      ),
    },
    avoid: {
      'Virtual Machines': b('Servers that wait all week for a few busy evenings.', 'කාර්යබහුල රෑ කීපයක් වෙනුවෙන් සතිය පුරාම බලාගෙන ඉන්න servers.'),
      'Azure SQL Database': b(
        'Costs money all week. Cosmos DB serverless costs nothing when idle.',
        'සතිය පුරාම ගෙවන්න වෙනවා. Cosmos DB serverless වැඩ නැති වෙලාවට කිසිම වියදමක් නැහැ.',
      ),
    },
  },
  {
    id: 'bank-loans',
    level: 2,
    title: b('A loan system for a bank', 'Bank එකක loan system එකක්'),
    who: b('Ceylon Commerce Bank, loans team', 'Ceylon Commerce Bank, loans team එක'),
    brief: b(
      'The bank is moving its loan application system to Azure. Customers apply on a public website. The central bank’s rules say the database must never be reachable from the internet, data must be encrypted with keys the bank controls, and every action must be recorded and watched. Passwords may not sit in code or files. The security team wants attacks noticed early, no server may have a port open for remote login, and no team may create a public database by mistake.',
      'Bank එක loan application system එක Azure එකට ගෙනියනවා. Customers ලා apply කරන්නේ public website එකකින්. මහ බැංකුවේ නීති අනුව database එක කවදාවත් internet එකෙන් reach කරන්න බැරි වෙන්න ඕනේ, data encrypt කරන්න ඕනේ bank එක පාලනය කරන keys වලින්, හැම ක්‍රියාවක්ම record කරලා බලාගන්නත් ඕනේ. Passwords code එකේ හරි files වල හරි තියන්න බැහැ. Security team එකට ඕනේ ප්‍රහාර කලින්ම දැනගන්න. Remote login එකට කිසිම server එකක port එකක් open කරලා තියන්න බැහැ, කිසිම team එකකට වැරදිලාවත් public database එකක් හදන්නත් බැහැ.',
    ),
    needs: [
      {
        text: b('The database is never reachable from the internet', 'Database එක කවදාවත් internet එකෙන් reach කරන්න බැහැ'),
        all: [['Virtual Network'], ['decision:private']],
      },
      {
        text: b('Private servers get updates without being reachable', 'Private servers වලට reach කරන්න බැරිව updates ලැබෙනවා'),
        all: [['NAT Gateway']],
      },
      {
        text: b('Bad web requests filtered before the app', 'නරක web requests app එකට එන්න කලින් පෙරනවා'),
        all: [['Web Application Firewall'], ['Application Gateway', 'Front Door']],
      },
      { text: b('Data locked with keys the bank controls', 'Bank එක පාලනය කරන keys වලින් data lock කරනවා'), all: [['Key Vault']] },
      { text: b('No passwords in code or files', 'Code එකේ හරි files වල හරි passwords නැහැ'), all: [['Managed identities']] },
      {
        text: b('Every action recorded and watched', 'හැම ක්‍රියාවක්ම record කරලා බලාගන්නවා'),
        all: [['Azure Monitor'], ['Microsoft Sentinel']],
      },
      { text: b('Attacks and weak settings noticed early', 'ප්‍රහාර සහ දුර්වල settings කලින්ම දැනගන්නවා'), all: [['Defender for Cloud']] },
      {
        text: b('Staff and apps get only the access they need', 'Staff සහ apps වලට ලැබෙන්නේ ඕනේ access එක විතරයි'),
        all: [['Azure RBAC'], ['Entra ID']],
      },
      { text: b('No open port for remote login', 'Remote login එකට open port එකක් නැහැ'), all: [['decision:admin']] },
      {
        text: b('No team can create a public database by mistake', 'කිසිම team එකකට වැරදිලාවත් public database එකක් හදන්න බැහැ'),
        all: [['Azure Policy']],
      },
    ],
    decisions: [
      {
        id: 'private',
        ask: b('How does the app reach Azure SQL Database?', 'App එක Azure SQL Database එකට යන්නේ කොහොමද?'),
        options: [
          {
            text: b(
              'Over its public address, with a firewall rule for the app',
              'App එකට firewall rule එකක් දාලා, ඒකේ public address එක හරහා',
            ),
            why: b(
              'The database still has a public address that anyone can try. The rules forbid it.',
              'Database එකට තවමත් ඕනෙම කෙනෙක්ට try කරන්න පුළුවන් public address එකක් තියෙනවා. නීති වලින් ඒක තහනම්.',
            ),
          },
          {
            text: b(
              'Through a private endpoint in the virtual network, with public access off',
              'Virtual network එකේ private endpoint එකක් හරහා, public access off කරලා',
            ),
            right: true,
            why: b(
              'The database gets a private address only. There is no way in from the internet.',
              'Database එකට තියෙන්නේ private address එකක් විතරයි. Internet එකේ ඉඳන් ඇතුළට එන්න විදිහක් නැහැ.',
            ),
          },
        ],
      },
      {
        id: 'admin',
        ask: b('How do engineers reach a server to fix it?', 'Server එකක් හදන්න engineers ලා ඒකට යන්නේ කොහොමද?'),
        options: [
          {
            text: b('RDP or SSH, with the port open to the office address', 'Office address එකට port එක open කරලා RDP හරි SSH හරි'),
            why: b(
              'It is still an open port on every server, and office addresses change.',
              'ඒත් හැම server එකකම ඒක open port එකක්. Office addresses වෙනස් වෙනවා.',
            ),
          },
          {
            text: b(
              'Azure Bastion, through the portal, with no port open on the servers',
              'Azure Bastion, portal එක හරහා, servers වල කිසිම port එකක් open නොකර',
            ),
            right: true,
            why: b(
              'Engineers sign in with Entra ID and MFA, and the servers keep no open port.',
              'Engineers ලා Entra ID සහ MFA එක්ක sign in වෙනවා, servers වල open port එකක් නැහැ.',
            ),
          },
        ],
      },
    ],
    answer: {
      'Application Gateway': b(
        'The only public part, with the Web Application Firewall switched on.',
        'Public කොටස මේක විතරයි, Web Application Firewall එක on කරලා.',
      ),
      'Web Application Firewall': b(
        'Stops common attacks, such as SQL injection, before they reach the app.',
        'SQL injection වගේ සාමාන්‍ය ප්‍රහාර app එකට එන්න කලින් නවත්තනවා.',
      ),
      'Virtual Network': b(
        'Subnets for the gateway, the app and the private endpoints.',
        'Gateway එකට, app එකට සහ private endpoints වලට subnets.',
      ),
      'NAT Gateway': b('Lets the app download updates, one way only.', 'App එකට updates download කරන්න දෙනවා, එක පැත්තකට විතරයි.'),
      'App Service': b('Runs the app, joined to the virtual network.', 'Virtual network එකට සම්බන්ධ කරලා app එක run කරනවා.'),
      'Azure SQL Database': b(
        'The loans database, reached only through a private endpoint, encrypted with the bank’s key.',
        'Loans database එක, private endpoint එකකින් විතරක් යන්න පුළුවන්, bank එකේ key එකෙන් encrypt කරලා.',
      ),
      'Key Vault': b('The bank’s keys, with every use logged.', 'Bank එකේ keys, හැම පාවිච්චියක්ම log කරලා.'),
      'Managed identities': b(
        'The app proves who it is to the database and Key Vault, with no password at all.',
        'App එක database එකටයි Key Vault එකටයි තමන් කවුද කියලා ඔප්පු කරන්නේ කිසිම password එකක් නැතුව.',
      ),
      'Entra ID': b('Staff accounts with MFA.', 'MFA එක්ක staff accounts.'),
      'Azure RBAC': b(
        'Roles for each team, with no more access than the job needs.',
        'හැම team එකකටම roles, වැඩේට ඕනේ ප්‍රමාණයට වඩා access නැතුව.',
      ),
      'Azure Monitor': b(
        'Collects the activity log and the resource logs in one place.',
        'Activity log එකයි resource logs යි එක තැනකට එකතු කරනවා.',
      ),
      'Microsoft Sentinel': b(
        'Reads those logs around the clock and raises incidents for the security team.',
        'ඒ logs දවස පුරාම කියවලා security team එකට incidents දෙනවා.',
      ),
      'Defender for Cloud': b(
        'Finds weak settings and warns about attacks on servers and databases.',
        'දුර්වල settings හොයලා, servers සහ databases වලට එන ප්‍රහාර ගැන අනතුරු අඟවනවා.',
      ),
      'Azure Bastion': b(
        'Remote login through the portal, with no open port on the servers.',
        'Servers වල open port එකක් නැතුව portal එක හරහා remote login.',
      ),
      'Azure Policy': b(
        'A rule that refuses any database with public access, for every team.',
        'හැම team එකකටම public access තියෙන database එකක් හදන්න දෙන්නේ නැති rule එකක්.',
      ),
    },
    avoid: {
      'Cosmos DB': b(
        'The loans system is built on SQL tables. A second database adds risk for nothing.',
        'Loans system එක හදලා තියෙන්නේ SQL tables වලින්. දෙවෙනි database එකකින් අමතර අවදානමක් විතරයි.',
      ),
      'Static Web Apps': b(
        'The application form talks to the bank’s private systems, so it stays behind the gateway.',
        'Application form එක bank එකේ private systems එක්ක කතා කරන නිසා ඒක gateway එක පිටිපස්සේම තියෙන්න ඕනේ.',
      ),
    },
  },
  {
    id: 'payments-region',
    level: 2,
    title: b('Payments that survive a lost region', 'Region එකක් නැති වුණත් වැඩ කරන payments'),
    who: b('LankaPay Go, mobile payments', 'LankaPay Go, mobile payments'),
    brief: b(
      'A payments app handles 3,000 payments a minute at peak. If a whole Azure region fails, the business must be back within 15 minutes and lose no more than a minute of payments. The app is a set of containers, and the team does not want to manage Kubernetes. They release many times a day, and want both regions built the same way from code. A slow fraud check must never stop payments from being taken.',
      'Payments app එකක් peak වෙලාවේ විනාඩියකට payments 3,000ක් handle කරනවා. මුළු Azure region එකක්ම වැටුණොත්, business එක විනාඩි 15ක් ඇතුළත ආපහු වැඩ කරන්න ඕනේ, නැති වෙන්න පුළුවන් උපරිම විනාඩියක payments විතරයි. App එක containers ගොඩක්, team එකට Kubernetes බලාගන්න ඕනේ නැහැ. එයාලා දවසට කීප සැරයක් release කරනවා, regions දෙකම code එකෙන් එකම විදිහට හදන්න ඕනේ. හෙමින් යන fraud check එකක් නිසා payments ගන්න එක කවදාවත් නවතින්න බැහැ.',
    ),
    needs: [
      {
        text: b('Traffic moves to the other region if one fails', 'එක region එකක් වැටුණොත් traffic අනිත් region එකට යනවා'),
        all: [['Front Door']],
      },
      {
        text: b('Payments copied to the second region within seconds', 'Payments තත්පර කීපයකින් දෙවෙනි region එකට copy වෙනවා'),
        all: [['Azure SQL Database', 'Cosmos DB']],
      },
      { text: b('Back within 15 minutes', 'විනාඩි 15ක් ඇතුළත ආපහු වැඩ කරනවා'), all: [['decision:strategy']] },
      {
        text: b('Containers without Kubernetes to manage', 'බලාගන්න Kubernetes නැති containers'),
        all: [['Container Apps'], ['Container Registry']],
      },
      {
        text: b('A slow fraud check does not stop payments', 'හෙමින් යන fraud check එකක් payments නවත්තන්නේ නැහැ'),
        all: [['Service Bus', 'Event Grid', 'Event Hubs'], ['decision:calls']],
      },
      { text: b('Both regions built the same way from code', 'Regions දෙකම code එකෙන් එකම විදිහට හදනවා'), all: [['Bicep']] },
      {
        text: b('Every change tested and released step by step', 'හැම වෙනසක්ම test කරලා පියවරෙන් පියවර release කරනවා'),
        all: [['Azure DevOps']],
      },
      { text: b('Alerts in both regions', 'Regions දෙකේම alerts'), all: [['Azure Monitor', 'Application Insights']] },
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
            text: b('Nothing extra: Azure regions do not fail', 'අමතර දෙයක් නැහැ: Azure regions වැටෙන්නේ නැහැ'),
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
              'It puts a message on a queue, and the fraud service reads it',
              'Message එකක් queue එකකට දානවා, fraud service එක ඒක කියවනවා',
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
      'Front Door': b(
        'Checks both regions every few seconds. If one fails, it sends everyone to the other.',
        'තත්පර කීපයකට සැරයක් regions දෙකම check කරනවා. එකක් වැටුණොත් හැමෝම අනිත් එකට යවනවා.',
      ),
      'Azure SQL Database': b(
        'A failover group copies each payment to the second region within seconds.',
        'Failover group එකක් හැම payment එකක්ම තත්පර කීපයකින් දෙවෙනි region එකට copy කරනවා.',
      ),
      'Container Apps': b(
        'Runs the payment containers in both regions, with no Kubernetes to manage.',
        'බලාගන්න Kubernetes නැතුව regions දෙකේම payment containers run කරනවා.',
      ),
      'Container Registry': b('Keeps the images, copied to both regions.', 'Images තියාගෙන, regions දෙකටම copy කරනවා.'),
      'Service Bus': b(
        'A queue in front of the fraud check, so nothing is lost when it is slow.',
        'Fraud check එක ඉස්සරහා queue එකක්. ඒක හෙමින් ගියත් කිසි දෙයක් නැති වෙන්නේ නැහැ.',
      ),
      Bicep: b('One file builds both regions the same way.', 'එක file එකකින් regions දෙකම එකම විදිහට හදනවා.'),
      'Azure DevOps': b(
        'Tests each change and releases it to one region, then the other.',
        'හැම වෙනසක්ම test කරලා එක region එකකට release කරනවා, ඊට පස්සේ අනිත් එකට.',
      ),
      'Key Vault': b('Keeps database and partner secrets, in both regions.', 'Database සහ partner secrets regions දෙකේම තියාගන්නවා.'),
      'Managed identities': b(
        'The containers reach the database and Key Vault with no password.',
        'Containers database එකටයි Key Vault එකටයි යන්නේ password එකක් නැතුව.',
      ),
      'Application Insights': b('Traces payments through the services.', 'Services හරහා payments යන හැටි පෙන්නනවා.'),
      'Azure Monitor': b('Alerts and dashboards in both regions.', 'Regions දෙකේම alerts සහ dashboards.'),
    },
    avoid: {
      'Kubernetes Service (AKS)': b(
        'The team asked not to manage Kubernetes. Container Apps does that part.',
        'Team එක ඉල්ලුවේ Kubernetes බලාගන්න ඕනේ නැහැ කියලා. Container Apps ඒ කොටස කරනවා.',
      ),
      'Virtual Machines': b(
        'Servers to patch in two regions, which the team wants to avoid.',
        'Regions දෙකක patch කරන්න servers, team එකට ඕනේ ඒක නොකර ඉන්න.',
      ),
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
      { text: b('The pages cost almost nothing to keep', 'Pages තියාගන්න වියදම නැති තරම්'), all: [['Static Web Apps', 'Blob Storage']] },
      { text: b('Answers come from cities near the students', 'උත්තර එන්නේ සිසුන් ළඟ නගර වලින්'), all: [['Front Door'], ['decision:cache']] },
      {
        text: b('Look up a result in milliseconds, however many ask', 'කී දෙනෙක් ඇහුවත් result එකක් milliseconds වලින් හොයනවා'),
        all: [['Cosmos DB']],
      },
      { text: b('No servers sized for one morning', 'එක උදෑසනකට ප්‍රමාණය හදපු servers නැහැ'), all: [['Azure Functions']] },
      { text: b('Bots that hammer the site are slowed down', 'Site එකට පහර දෙන bots හෙමින් කරනවා'), all: [['Web Application Firewall']] },
      { text: b('Results ready before 10:00, with no rush', '10:00 ට කලින්, හදිසියක් නැතුව results ලෑස්තියි'), all: [['decision:load']] },
      { text: b('An alert if errors climb', 'Errors වැඩි වුණොත් alert එකක්'), all: [['Application Insights', 'Azure Monitor']] },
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
            text: b('Once: Front Door keeps each answer for a few minutes', 'එක සැරයයි: Front Door හැම උත්තරයක්ම විනාඩි කීපයක් තියාගන්නවා'),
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
      'Azure DNS': b('Points the results domain to Front Door.', 'Results domain එක Front Door එකට යොමු කරනවා.'),
      'Front Door': b(
        'Serves the pages and keeps each answer for a few minutes, in cities near the students.',
        'සිසුන් ළඟ නගර වල pages දෙනවා, හැම උත්තරයක්ම විනාඩි කීපයක් තියාගන්නවා.',
      ),
      'Web Application Firewall': b(
        'A rate rule on Front Door slows any address that asks hundreds of times a minute.',
        'විනාඩියකට සිය ගාණක් අහන ඕනෙම address එකක් Front Door එකේ rate rule එකකින් හෙමින් කරනවා.',
      ),
      'Static Web Apps': b('Hosts the pages at almost no cost.', 'වියදමක් නැති තරම් මුදලකට pages host කරනවා.'),
      'Azure Functions': b(
        'Looks up one index number. It runs only while people ask.',
        'එක index number එකක් හොයනවා. ඒක run වෙන්නේ අය අහන වෙලාවට විතරයි.',
      ),
      'Cosmos DB': b(
        'One item per index number, found in milliseconds at any scale.',
        'Index number එකකට එක item එකක්, ඕනෙම ප්‍රමාණයකදී milliseconds වලින් හොයාගන්නවා.',
      ),
      'Blob Storage': b(
        'Receives the board’s file the night before, to load into Cosmos DB.',
        'Cosmos DB එකට load කරන්න, කලින් දවසේ රෑ මණ්ඩලයේ file එක ගන්නවා.',
      ),
      'Application Insights': b(
        'Errors and response times, and an alert for the team on the morning.',
        'Errors සහ response times, ඒ උදේට team එකට alert එකක්.',
      ),
    },
    avoid: {
      'Virtual Machines': b(
        'Servers sized for one morning sit idle for the other 364 days.',
        'එක උදෑසනකට ප්‍රමාණය හදපු servers අනිත් දවස් 364ම වැඩක් නැතුව තියෙනවා.',
      ),
      'Azure SQL Database': b(
        'There is one question, by index number. A key-value store answers it faster.',
        'තියෙන්නේ index number එකෙන් අහන එක ප්‍රශ්නයයි. Key-value store එකක් ඒකට වේගයෙන් උත්තර දෙනවා.',
      ),
    },
  },
  {
    id: 'sales-reports',
    level: 1,
    title: b('Morning sales reports for a supermarket chain', 'Supermarket chain එකකට උදේ sales reports'),
    who: b('Family Mart, 120 shops across the island', 'Family Mart, දිවයින පුරා shops 120'),
    brief: b(
      'Every night each shop sends the day’s sales as a CSV file. The files are messy: dates in different formats, and some columns missing. Managers want reports by 07:00, and the analysts already know SQL and Power BI. The company wants to keep five years of sales and does not want to run a database server for reports that are read once a morning. Each shop may send only its own files.',
      'හැම රෑකම හැම shop එකක්ම දවසේ sales CSV file එකක් විදිහට එවනවා. Files අවුල්: dates විවිධ format වල, සමහර columns නැහැ. Managers ලට 07:00 වෙද්දී reports ඕනේ, analysts ලා දැනටමත් SQL සහ Power BI දන්නවා. Company එකට අවුරුදු පහක sales තියාගන්න ඕනේ, උදේට එක සැරයක් කියවන reports වෙනුවෙන් database server එකක් run කරන්න ඕනේ නැහැ. හැම shop එකකටම එවන්න පුළුවන් තමන්ගේ files විතරයි.',
    ),
    needs: [
      { text: b('Keep five years of sales files cheaply', 'අවුරුදු පහක sales files අඩු මුදලකට තියාගන්න'), all: [['Blob Storage']] },
      { text: b('Clean the messy files every night, by itself', 'හැම රෑකම අවුල් files තනියම පිරිසිදු කරන්න'), all: [['Data Factory']] },
      {
        text: b('Ask SQL questions and build reports with no database server', 'Database server එකක් නැතුව SQL ප්‍රශ්න අහලා reports හදන්න'),
        all: [['Microsoft Fabric'], ['decision:warehouse']],
      },
      { text: b('Questions read only what they need', 'ප්‍රශ්න කියවන්නේ ඕනේ දේ විතරයි'), all: [['decision:format']] },
      { text: b('Each shop may send only its own files', 'හැම shop එකකටම එවන්න පුළුවන් තමන්ගේ files විතරයි'), all: [['Azure RBAC']] },
      { text: b('A warning before the bill grows', 'Bill එක වැඩි වෙන්න කලින් අනතුරු ඇඟවීමක්'), all: [['Cost Management']] },
    ],
    decisions: [
      {
        id: 'format',
        ask: b('How are the clean files stored?', 'පිරිසිදු කරපු files තියන්නේ කොහොමද?'),
        options: [
          {
            text: b('As CSV again, one big folder', 'ආයෙත් CSV විදිහට, එක ලොකු folder එකක'),
            why: b(
              'Every question reads every file, and gets slower and dearer each year.',
              'හැම ප්‍රශ්නයක්ම හැම file එකක්ම කියවනවා, හැම අවුරුද්දකම හෙමින් සහ මිල වැඩි වෙනවා.',
            ),
          },
          {
            text: b('As Delta tables in Parquet, by date and shop', 'Date සහ shop අනුව Parquet වල Delta tables විදිහට'),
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
          'Finance asks for a SQL server that runs all day for reports. Is it needed?',
          'Reports වලට දවස පුරා run වෙන SQL server එකක් finance ඉල්ලනවා. ඒක ඕනෙද?',
        ),
        options: [
          {
            text: b('Yes, a SQL Managed Instance day and night', 'ඔව්, දවල් රෑ දෙකේම SQL Managed Instance එකක්'),
            why: b('It costs every hour, for reports read once a morning.', 'උදේට එක සැරයක් කියවන reports වලට, හැම පැයකටම ගෙවන්න වෙනවා.'),
          },
          {
            text: b(
              'No: Fabric answers SQL straight from the lake, and Power BI reads it',
              'නැහැ: Fabric lake එකෙන්ම SQL වලට උත්තර දෙනවා, Power BI ඒක කියවනවා',
            ),
            right: true,
            why: b('One copy of the data, and you pay for what runs.', 'Data එකේ එක copy එකයි, ගෙවන්නේ run වෙන දේට.'),
          },
        ],
      },
    ],
    answer: {
      'Blob Storage': b(
        'A data lake: raw files in one place, clean tables in another, kept for five years.',
        'Data lake එකක්: raw files එක තැනක, පිරිසිදු tables තව තැනක, අවුරුදු පහක් තියාගන්නවා.',
      ),
      'Data Factory': b(
        'Every night at 02:00, cleans the files into Delta tables.',
        'හැම රෑකම 02:00 ට files පිරිසිදු කරලා Delta tables කරනවා.',
      ),
      'Microsoft Fabric': b(
        'SQL over the lake, and the Power BI reports the managers open at 07:00.',
        'Lake එක උඩ SQL, managers 07:00 ට open කරන Power BI reports.',
      ),
      'Azure RBAC': b('Each shop may write only to its own folder.', 'හැම shop එකකටම ලියන්න පුළුවන් තමන්ගේ folder එකට විතරයි.'),
      'Azure Monitor': b('An alert if a night’s clean-up fails.', 'රෑක පිරිසිදු කිරීම fail වුණොත් alert එකක්.'),
      'Cost Management': b('Warns if the month costs more than planned.', 'මාසෙට සැලසුම් කළාට වඩා වියදම් වුණොත් අනතුරු අඟවනවා.'),
    },
    avoid: {
      'SQL Managed Instance': b(
        'A database server that runs all day for reports read once a morning.',
        'උදේට එක සැරයක් කියවන reports වෙනුවෙන් දවස පුරා run වෙන database server එකක්.',
      ),
      'Virtual Machines': b(
        'Data Factory and Fabric do the work with no server to run.',
        'Run කරන්න server එකක් නැතුව Data Factory සහ Fabric වැඩේ කරනවා.',
      ),
    },
  },
  {
    id: 'hospital-records',
    level: 2,
    title: b('Patient records for a hospital group', 'Hospital group එකක patient records'),
    who: b('Lanka General Hospitals, five hospitals', 'Lanka General Hospitals, hospitals පහක්'),
    brief: b(
      'Doctors and nurses in five hospitals use one patient records system, day and night. It must keep working if a data centre fails. Records and X-ray scans must never be lost, even to ransomware or a careless admin. Everything is encrypted with the group’s own keys, every opening of a record is logged, the database can never be reached from the internet, and staff sign in with their work accounts and MFA.',
      'Hospitals පහක doctors ලා සහ nurses ලා දවල් රෑ දෙකේම පාවිච්චි කරන්නේ එකම patient records system එකක්. Data centre එකක් වැටුණත් ඒක දිගටම වැඩ කරන්න ඕනේ. Records සහ X-ray scans කවදාවත් නැති වෙන්න බැහැ, ransomware එකකින් හරි නොසැලකිලිමත් admin කෙනෙක් නිසා හරි. හැම දෙයක්ම encrypt කරන්නේ group එකේම keys වලින්, record එකක් open කරන හැම සැරයක්ම log වෙනවා, database එක කවදාවත් internet එකෙන් reach කරන්න බැහැ, staff sign in වෙන්නේ තමන්ගේ work accounts සහ MFA එක්ක.',
    ),
    needs: [
      { text: b('Staff sign in with work accounts and MFA', 'Staff work accounts සහ MFA එක්ක sign in වෙනවා'), all: [['Entra ID']] },
      {
        text: b('Bad web requests filtered before the app', 'නරක web requests app එකට එන්න කලින් පෙරනවා'),
        all: [['Web Application Firewall'], ['Application Gateway', 'Front Door']],
      },
      {
        text: b('Keeps working when a data centre fails', 'Data centre එකක් වැටුණත් දිගටම වැඩ කරනවා'),
        all: [['App Service', 'Container Apps'], ['decision:zones']],
      },
      {
        text: b('Records in a database that survives a zone failure', 'Zone එකක් වැටුණත් නැති නොවෙන database එකක records'),
        all: [['Azure SQL Database', 'Database for PostgreSQL']],
      },
      {
        text: b('The database is never reachable from the internet', 'Database එක කවදාවත් internet එකෙන් reach කරන්න බැහැ'),
        all: [['Virtual Network'], ['decision:private']],
      },
      { text: b('X-ray scans kept safely', 'X-ray scans ආරක්ෂිතව තියාගන්නවා'), all: [['Blob Storage']] },
      {
        text: b('Backups that nobody can delete, not even an admin', 'Admin කෙනෙක්ටවත් delete කරන්න බැරි backups'),
        all: [['Azure Backup'], ['decision:backup']],
      },
      { text: b('Everything encrypted with the group’s own keys', 'හැම දෙයක්ම group එකේම keys වලින් encrypt කරලා'), all: [['Key Vault']] },
      {
        text: b('Every opening of a record is logged', 'Record එකක් open කරන හැම සැරයක්ම log වෙනවා'),
        all: [['Azure Monitor', 'Application Insights']],
      },
    ],
    decisions: [
      {
        id: 'zones',
        ask: b('How are the app and the database placed?', 'App එකයි database එකයි තියන්නේ කොහොමද?'),
        options: [
          {
            text: b('In one zone', 'එක zone එකක'),
            why: b('One zone failing would stop every ward in five hospitals.', 'එක zone එකක් වැටුණොත් hospitals පහේම හැම ward එකක්ම නවතිනවා.'),
          },
          {
            text: b('Zone redundant: copies spread across the zones', 'Zone redundant: zones පුරා copies බෙදලා'),
            right: true,
            why: b(
              'If one zone has trouble, the copies in the others carry on with every record.',
              'එක zone එකක ප්‍රශ්නයක් ආවොත් අනිත් zones වල copies හැම record එකක්ම එක්ක දිගටම වැඩ කරනවා.',
            ),
          },
        ],
      },
      {
        id: 'private',
        ask: b('How does the app reach the database?', 'App එක database එකට යන්නේ කොහොමද?'),
        options: [
          {
            text: b('Over its public address, with a firewall rule', 'Firewall rule එකක් එක්ක, ඒකේ public address එක හරහා'),
            why: b(
              'The database still has an address anyone can try. The rules forbid it.',
              'Database එකට තවමත් ඕනෙම කෙනෙක්ට try කරන්න පුළුවන් address එකක් තියෙනවා. නීති වලින් ඒක තහනම්.',
            ),
          },
          {
            text: b('Through a private endpoint, with public access off', 'Public access off කරලා, private endpoint එකක් හරහා'),
            right: true,
            why: b(
              'The database has a private address only. There is no way in from the internet.',
              'Database එකට තියෙන්නේ private address එකක් විතරයි. Internet එකේ ඉඳන් ඇතුළට එන්න විදිහක් නැහැ.',
            ),
          },
        ],
      },
      {
        id: 'backup',
        ask: b('How are the backups protected?', 'Backups ආරක්ෂා කරන්නේ කොහොමද?'),
        options: [
          {
            text: b('A normal vault, where admins can delete backups', 'Admins ලට backups delete කරන්න පුළුවන් සාමාන්‍ය vault එකක්'),
            why: b(
              'Ransomware with an admin’s password deletes the backups first.',
              'Admin කෙනෙක්ගේ password එක තියෙන ransomware එකක් මුලින්ම delete කරන්නේ backups.',
            ),
          },
          {
            text: b(
              'An immutable vault with soft delete, locked so nobody can turn it off',
              'කාටවත් off කරන්න බැරි විදිහට lock කරපු, soft delete තියෙන immutable vault එකක්',
            ),
            right: true,
            why: b(
              'Nobody can delete a backup before its time, not even an owner of the subscription.',
              'Backup එකක් ඒකේ කාලේ ඉවර වෙන්න කලින් කාටවත් delete කරන්න බැහැ, subscription එකේ owner කෙනෙක්ටවත්.',
            ),
          },
        ],
      },
    ],
    answer: {
      'Entra ID': b('Staff work accounts, with MFA and access by role.', 'MFA සහ role අනුව access එක්ක staff work accounts.'),
      'Application Gateway': b('The one public door, zone redundant.', 'Zone redundant, එකම public දොර.'),
      'Web Application Firewall': b('Stops common attacks before they reach the app.', 'සාමාන්‍ය ප්‍රහාර app එකට එන්න කලින් නවත්තනවා.'),
      'Virtual Network': b(
        'Holds the gateway, the app’s connection and the private endpoints.',
        'Gateway එක, app එකේ connection එක සහ private endpoints තියාගන්නවා.',
      ),
      'App Service': b('Runs the records app, zone redundant.', 'Records app එක zone redundant විදිහට run කරනවා.'),
      'Azure SQL Database': b(
        'Patient records, zone redundant, reached only through a private endpoint.',
        'Patient records, zone redundant, private endpoint එකකින් විතරක් යන්න පුළුවන්.',
      ),
      'Blob Storage': b(
        'X-ray scans, with an immutability policy so nobody can overwrite them.',
        'X-ray scans, කාටවත් overwrite කරන්න බැරි වෙන්න immutability policy එකක් එක්ක.',
      ),
      'Azure Backup': b('Daily backups in an immutable, locked vault.', 'Immutable, lock කරපු vault එකක දිනපතා backups.'),
      'Key Vault': b(
        'The group’s own keys for the database, the scans and the backups.',
        'Database එකට, scans වලට සහ backups වලට group එකේම keys.',
      ),
      'Azure Monitor': b(
        'Keeps the audit log of who opened which record, and the alerts.',
        'කවුද මොන record එකද open කළේ කියන audit log එක සහ alerts තියාගන්නවා.',
      ),
    },
    avoid: {
      'Cosmos DB': b(
        'The records are already in a relational database. A second one adds risk for nothing.',
        'Records දැනටමත් relational database එකක තියෙනවා. දෙවෙනි එකකින් අමතර අවදානමක් විතරයි.',
      ),
      'Virtual Machines': b(
        'Servers to patch in a hospital, when App Service runs the app for you.',
        'App Service ඔයා වෙනුවෙන් app එක run කරද්දී, hospital එකක patch කරන්න servers.',
      ),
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
      { text: b('Drivers and riders sign in', 'Drivers ලා සහ riders ලා sign in වෙනවා'), all: [['Entra ID']] },
      { text: b('One door for the apps', 'Apps වලට එක දොරක්'), all: [['API Management']] },
      {
        text: b('Take in 5,000 updates a second without losing any', 'තත්පරයකට updates 5,000ක් කිසිවක් නැති නොකර ගන්නවා'),
        all: [['Event Hubs'], ['decision:where']],
      },
      { text: b('Handle each update with no servers', 'Servers නැතුව හැම update එකක්ම handle කරනවා'), all: [['Azure Functions']] },
      {
        text: b('Each driver’s latest position, read in milliseconds', 'හැම driver කෙනෙක්ගෙම අලුත්ම තැන, milliseconds වලින් කියවනවා'),
        all: [['Cosmos DB', 'Azure Managed Redis']],
      },
      { text: b('Grows by itself when it rains', 'වැස්සකදී තනියම ලොකු වෙනවා'), all: [['decision:rain']] },
      {
        text: b('Keep every trip cheaply, and ask questions of it later', 'හැම trip එකක්ම අඩු මුදලකට තියාගෙන, පස්සේ ප්‍රශ්න අහනවා'),
        all: [['Blob Storage'], ['Microsoft Fabric']],
      },
      { text: b('See delays and errors', 'Delays සහ errors බලනවා'), all: [['Application Insights', 'Azure Monitor']] },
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
              'Into Event Hubs; readers keep the latest position and archive the rest',
              'Event Hubs එකට; කියවන අය අලුත්ම තැන තියාගෙන ඉතුරු ඒවා archive කරනවා',
            ),
            right: true,
            why: b(
              'Event Hubs holds every update for a day, so a slow reader catches up instead of losing data.',
              'Event Hubs හැම update එකක්ම දවසක් තියාගන්නවා. ඒ නිසා හෙමින් කියවන කෙනා data නැති නොකර අල්ලගන්නවා.',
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
              'Auto-inflate and autoscale: Event Hubs, Functions and Cosmos DB grow by themselves',
              'Auto-inflate සහ autoscale: Event Hubs, Functions සහ Cosmos DB තනියම ලොකු වෙනවා',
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
      'Entra ID': b('Entra External ID: sign-in for drivers and riders.', 'Entra External ID: drivers ලට සහ riders ලට sign-in.'),
      'API Management': b('The apps’ one door, with limits per app.', 'App එකකට limits එක්ක, apps වල එකම දොර.'),
      'Event Hubs': b('Takes in every location update and holds it for a day.', 'හැම location update එකක්ම අරන් දවසක් තියාගන්නවා.'),
      'Azure Functions': b(
        'Reads the stream, saves each driver’s latest position and pushes it to nearby riders.',
        'Stream එක කියවලා, හැම driver කෙනෙක්ගෙම අලුත්ම තැන save කරලා, ළඟ riders ලට push කරනවා.',
      ),
      'Cosmos DB': b(
        'The latest position of each driver, and the trips, with autoscale.',
        'හැම driver කෙනෙක්ගෙම අලුත්ම තැන සහ trips, autoscale එක්ක.',
      ),
      'Blob Storage': b(
        'Every trip and location, captured from Event Hubs and kept for years.',
        'Event Hubs එකෙන් අල්ලගත්ත හැම trip එකක්ම සහ location එකක්ම, අවුරුදු ගාණක් තියාගන්නවා.',
      ),
      'Microsoft Fabric': b(
        'The team asks SQL questions of past trips to set fair prices.',
        'සාධාරණ මිල දාන්න team එක පරණ trips ගැන SQL ප්‍රශ්න අහනවා.',
      ),
      'Application Insights': b(
        'Traces each update and shows how far the readers are behind.',
        'හැම update එකක්ම යන හැටි පෙන්නලා, කියවන අය කොච්චර පිටිපස්සෙන්ද කියලා පෙන්නනවා.',
      ),
    },
    avoid: {
      'Azure SQL Database': b(
        'A relational server would struggle with 5,000 writes a second.',
        'තත්පරයකට writes 5,000ක් relational server එකකට අමාරුයි.',
      ),
      'Virtual Machines': b(
        'Servers to size for the rain and to patch. The serverless parts grow by themselves.',
        'වැස්සට ප්‍රමාණය හදන්නයි patch කරන්නයි servers. Serverless කොටස් තනියම ලොකු වෙනවා.',
      ),
    },
  },
];
