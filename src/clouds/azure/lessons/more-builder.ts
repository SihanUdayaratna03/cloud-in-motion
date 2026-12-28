import { ask, hands, how, idea, lesson, recap, watch } from '../../../engine/compact';

export const builder = [
  lesson({
    slug: 'tools',
    title: 'Portal, CLI and PowerShell',
    group: 'Start here',
    blurb: 'Four ways to talk to Azure, and the one service that hears them all.',
    learn: ['Finding your way in the portal', 'az or PowerShell', 'Copying a portal setup into a file'],
    plates: 'az 6,-3 15x13 land Azure',
    nodes: `you person -14,3 neutral You
por browser:grid -7,-3 neutral Portal
cs browser:code -7,1.2 neutral Azure CLI
ps browser:list -7,5.4 neutral PowerShell
sdk tile:code -7,9.6 compute Your program
arm gate 1,3 ops Resource Manager
vm server 11,0 compute VM
st bucket 11,6 storage Storage
tpl card:doc 17,3 ops Bicep file`,
    links: `you por via -11,3 -11,-3
you cs via -11,3 -11,1.2
you ps via -11,3 -11,5.4
por arm via -2.6,-3 -2.6,3
cs arm via -2.6,1.2 -2.6,3
ps arm via -2.6,5.4 -2.6,3
sdk arm via -2.6,9.6 -2.6,3
arm vm via 7.4,3 7.4,0
arm st via 7.4,3 7.4,6
vm tpl via 17,0`,
    steps: [
      idea(
        'Begin in the portal',
        [
          'The **Azure portal** shows everything as pages. The search bar at the top is quicker than any menu: type a service, or the name of your own resource.',
          'If something seems missing, look at the **subscription filter**. It is the most common reason.',
        ],
        { add: 'you por arm az vm st', flow: 'you>por>arm>vm' },
      ),
      hands(
        'Type it instead',
        [
          'The **Azure CLI** starts every command with `az`. The pattern is always thing, then action: `az vm list`, `az group create`.',
          '**Cloud Shell**, the small icon at the top of the portal, gives you a terminal that is already signed in.',
        ],
        {
          add: 'cs',
          focus: 'you cs arm',
          flow: 'you>cs>arm>st',
          cmd: ['Look around', 'az account show\naz group list --output table\naz vm --help'],
        },
      ),
      idea(
        'Or PowerShell',
        [
          '**Azure PowerShell** does the same with names like `Get-AzVM`. It hands you objects rather than text, which Windows administrators like.',
          'Choose the one that feels natural. Both do nearly everything.',
        ],
        {
          add: 'ps',
          focus: 'cs ps',
          compare: { 'Azure CLI': ['`az vm list`', 'Feels like Linux'], PowerShell: ['`Get-AzVM`', 'Feels like Windows'] },
          flow: 'you>ps>arm>vm',
        },
      ),
      how(
        'From clicks to a file',
        [
          'Before you press Create, the portal offers **Download a template for automation**. For something that exists, use **Export template**.',
          'It is a good way to learn what a setup looks like as text. Tidy it up before you reuse it.',
        ],
        { add: 'tpl', focus: 'por vm tpl', flow: '~vm>tpl', notes: 'tpl: Your VM, as text' },
      ),
      how(
        'From your own program',
        [
          'An **SDK** for Python, .NET, Java, JavaScript or Go sends the same requests. `DefaultAzureCredential` signs in with whatever is there: your own login on a laptop, a managed identity in Azure.',
          'Same code, and no password in either place.',
        ],
        { add: 'sdk', focus: 'sdk arm st', flow: '~sdk>arm>st' },
      ),
      recap(
        'All roads lead to Resource Manager',
        'Because there is one door, permissions, locks and logs work the same for every tool.',
        ['Portal to explore', 'CLI or PowerShell to repeat', 'Bicep to keep', 'Cloud Shell needs no installation'],
        { flow: 'you>por>arm>vm, you>cs>arm>st, ~sdk>arm' },
      ),
    ],
    quiz: [
      ask(
        'A resource you created is not in the portal’s list. What do you check first?',
        'The subscription filter',
        ['The power supply', 'Your screen size', 'The storage tier'],
        'The portal only lists what is in the subscriptions you have selected.',
      ),
      ask(
        'Which command follows the Azure CLI pattern?',
        '`az vm list`',
        ['`Get-AzVM`', '`vm az list`', '`list azure vms`'],
        'First the thing, then the action.',
      ),
      ask(
        'What is DefaultAzureCredential good for?',
        'The same code signs in on a laptop and in Azure',
        ['It stores a password in the code', 'It turns security off', 'It creates subscriptions'],
        'It tries the sign-in methods available where it runs.',
      ),
    ],
  }),
  lesson({
    slug: 'storage-types',
    title: 'Disks, Files and NetApp',
    group: 'Storing your data',
    blurb: 'A drive for one, a share for many, and how to tell them apart.',
    learn: ['Which managed disk to choose', 'Shared folders with Azure Files', 'When you need more than that'],
    plates: 'of 14,-3 9x14 plain Your office',
    nodes: `v1 server -6,0 compute VM 1
v2 server -6,7 compute VM 2
d1 disk 0,0 storage Premium SSD
d2 disk 0,-6 storage Standard SSD
d3 disk 6,-6 storage Ultra Disk
fs bucket:folder 6,7 storage Azure Files
pc browser:folder 18,1 neutral Laptop, drive Z
syn server 18,7 neutral File Sync
nas block:cube 0,12.6 storage NetApp Files
bk card:clock 6,0 ops Snapshot`,
    links: `v1 d1
v1 d2 via -6,-6
d2 d3
v1 fs via -3,0 -3,7
v2 fs
fs pc via 12,7 12,1
fs syn
v2 nas via -6,12.6
d1 bk`,
    steps: [
      idea(
        'Who opens the data?',
        [
          'One VM: a **managed disk**. Several machines at once: a **file share**. Apps over the web: **Blob Storage**.',
          'Most confusion ends when you answer that one question.',
        ],
        { add: 'v1 d1', flow: '~v1>d1>v1' },
      ),
      how(
        'Choosing a disk',
        [
          '**Standard SSD** for test and small web servers. **Premium SSD v2** for databases and real work, where you set size and speed separately. **Ultra Disk** for the most demanding databases.',
          'A VM’s size also limits disk speed. A fast disk on a small VM is a sports car in a queue.',
        ],
        { add: 'd2 d3', focus: 'v1 d1 d2 d3', notes: 'd2: Tests | d1: Real work | d3: Extreme' },
      ),
      how(
        'A shared drive: Azure Files',
        [
          '**Azure Files** is a network share. Windows, Linux and macOS open it as a drive letter or a folder, from Azure or from the office.',
          'It suits old applications that insist on a shared folder.',
        ],
        { add: 'v2 fs pc of', focus: 'v1 v2 fs pc', flow: '~v1>fs>v2, ~pc>fs>pc' },
      ),
      how(
        'Keep a fast copy at the office',
        [
          '**Azure File Sync** keeps the files people use on a server in the office and the rest in the cloud. Everyone sees the full folder, and only old files take a moment to open.',
        ],
        { add: 'syn', focus: 'fs syn pc', flow: '~fs>syn>fs', notes: 'syn: Hot files here' },
      ),
      watch(
        'Three things to know early',
        [
          'Home internet providers often block port 445, which file shares need, so use a VPN. A disk from a deleted VM keeps costing money. And take **snapshots** before risky changes: they save only the differences.',
          'For very high speed or enterprise storage features, look at **NetApp Files**, **Managed Lustre** or **Elastic SAN**.',
        ],
        { add: 'bk nas', focus: 'd1 bk v2 nas', flow: '~d1>bk, ~v2>nas' },
      ),
      recap(
        'One, many, or the web',
        'Start small: a disk can grow later, but it cannot shrink.',
        ['One VM: a managed disk', 'Many machines: Azure Files', 'Apps and web: Blob Storage', 'Match the disk to the size of the VM'],
        { flow: '~v1>d1, ~v1>fs>v2' },
      ),
    ],
    quiz: [
      ask(
        'An old application on three servers needs one common folder. What fits?',
        'Azure Files',
        ['Three separate disks', 'Archive storage', 'A temporary disk'],
        'All three can open the same share at the same time.',
      ),
      ask(
        'A fast disk feels slow on a tiny VM. Why?',
        'The VM size limits disk speed',
        ['The disk is empty', 'The region is wrong', 'SSD needs a warm-up'],
        'Each VM size has its own ceiling for storage traffic.',
      ),
      ask(
        'Which disk suits a test server?',
        'Standard SSD',
        ['Ultra Disk', 'NetApp Files', 'Archive tier'],
        'It is cheap and good enough when speed is not the point.',
      ),
    ],
  }),
  lesson({
    slug: 'caching',
    title: 'Azure Managed Redis',
    group: 'Storing your data',
    blurb: 'A short memory in front of a slow one.',
    learn: ['Reading through a cache', 'Choosing an expiry', 'Sharing sessions between servers'],
    nodes: `v person -12,2 neutral Visitors
w1 browser:code -5,-1.6 compute Web app 1
w2 browser:code -5,6 compute Web app 2
r block:bolt 3,2 database Managed Redis
sql db 11,2 database Azure SQL
cl card:clock 3,-4.6 ops Time limit
cart tile:list 3,8.6 integration Sessions
bus queue 11,8.6 integration Price changes`,
    links: `v w1 via -8.4,2 -8.4,-1.6
v w2 via -8.4,2 -8.4,6
w1 r via -1.6,-1.6 -1.6,2
w2 r via -1.6,6 -1.6,2
r sql
cl r
r cart
sql bus
bus cart`,
    steps: [
      idea(
        'A thousand times the same sum',
        [
          'Every visitor wants today’s offers. The database works them out again for each one, and the answer is always the same.',
          'A **cache** writes the answer on a sticky note. Memory is hundreds of times faster than a query.',
        ],
        { add: 'v w1 w2 r sql', flow: 'v>w1>r>w1>v*3, ~r>sql', plain: 'You look at the note on the fridge before you phone the shop.' },
      ),
      how(
        'Look, else fetch, then note it',
        ['Your code does three steps: ask **Managed Redis**; if it has nothing, ask SQL; write the answer down with a **time limit**.'],
        {
          add: 'cl',
          focus: 'w1 r sql cl',
          flow: 'w1>r>w1, ~r>sql>r',
          cmd: [
            'Cache-aside in Python',
            'offers = cache.get("offers")\nif offers is None:\n    offers = load_from_sql()\n    cache.set("offers", offers, ex=60)',
          ],
        },
      ),
      watch(
        'How long is still true?',
        [
          '60 seconds for offers, a day for a country list, never for a bank balance. Short limits mean fresher data and more work.',
          'When a price changes, remove its entry at once instead of waiting.',
        ],
        { add: 'bus', focus: 'r cl sql bus', flow: '~sql>bus', notes: 'cl: 60 seconds' },
      ),
      how(
        'Memory that servers share',
        [
          'A visitor’s cart lives in the memory of app 1. The next click lands on app 2, and the cart is empty. Keep **sessions** in Redis and every server knows them.',
        ],
        { add: 'cart', focus: 'w1 w2 r cart', flow: 'w1>r>cart, w2>r>cart' },
      ),
      watch(
        'When it empties',
        [
          'A cache can restart. Your app must still work, only slower. Test it: switch the cache off in a quiet hour and watch the database.',
          'You may meet **Azure Cache for Redis** in older guides. It is being retired, and new customers can no longer create it. Use Azure Managed Redis.',
        ],
        { focus: 'w1 w2 r sql', down: 'r', flow: '!w1>r@.8', notes: 'sql: Can it take this?' },
      ),
      recap(
        'A helper, not a home',
        'If losing the cache would lose data, it was not a cache.',
        [
          'Look, fetch, note with a time limit',
          'Remove entries when data changes',
          'Share sessions through Redis',
          'Rehearse life without it',
        ],
        { flow: 'v>w1>r>w1>v*2, v>w2>r>w2>v*2' },
      ),
    ],
    quiz: [
      ask(
        'Users lose their cart when they reach another server. What fixes it?',
        'Keep sessions in Redis',
        ['A bigger disk', 'Longer passwords', 'A second database'],
        'Then every server reads the same session.',
      ),
      ask(
        'Which value should not be cached for an hour?',
        'An account balance',
        ['A list of countries', 'The company logo', 'Opening hours'],
        'A wrong balance does harm. A stale logo does not.',
      ),
      ask(
        'You start a new project that needs Redis on Azure. What do you create?',
        'Azure Managed Redis',
        ['Azure Cache for Redis', 'A spreadsheet', 'Queue Storage'],
        'The older service is being retired.',
      ),
    ],
  }),
  lesson({
    slug: 'api-management',
    title: 'API Management',
    group: 'Connecting the parts',
    blurb: 'A shop window and a doorman for your APIs.',
    learn: ['Products, subscriptions and keys', 'Changing requests with policies', 'Publishing docs that work'],
    plates: 'in 7,-4 13x14.5 private Not reachable from outside',
    nodes: `mob browser -11,-1 neutral Mobile app
ptn browser:code -11,7 neutral Partner
apim gate -2,3 network API Management
key card:key -2,-4.6 security Key and token
pol card:gear -2,10 ops Policies
o browser:code 11,-0.6 compute Orders API
p tile:bolt 11,3.4 compute Prices function
old server 11,7.8 neutral Old SOAP service
dev browser:book -11,-8 neutral Developer portal
gpt block:chip 17.4,3.4 compute AI model`,
    links: `mob apim via -6,-1 -6,3
ptn apim via -6,7 -6,3
key apim
pol apim
apim o via 4,3 4,-0.6
apim p via 4,3 4,3.4
apim old via 4,3 4,7.8
dev apim via -5.4,-8 -5.4,3
p gpt`,
    steps: [
      idea(
        'Three APIs, one front',
        [
          'One team writes .NET, one writes functions, and there is a SOAP service from 2009. **API Management** gives all of them one address and one style.',
          'The services themselves can hide in a private network.',
        ],
        { add: 'mob apim o p old in', flow: 'mob>apim>o, mob>apim>p, ~mob>apim>old' },
      ),
      how(
        'Who may come in',
        [
          'You bundle APIs into **products**, such as “Free” and “Partner”. A customer gets a **subscription** with a key. For users, check a token from Entra as well.',
          'A key says which customer. A token says which person. Use both.',
        ],
        { add: 'ptn key', focus: 'mob ptn apim key', flow: '!ptn>apim@.7, mob>apim', notes: 'key: Partner: 1,000 calls a day' },
      ),
      how(
        'Policies: small rules, no code',
        [
          'A **policy** is a line of rules that runs on each request: limit the rate, cache the answer, hide a header, turn SOAP into JSON.',
        ],
        {
          add: 'pol',
          focus: 'pol apim old',
          flow: '~pol>apim>old',
          cmd: [
            'Ten calls a minute for each customer',
            '<rate-limit-by-key calls="10"\n  renewal-period="60"\n  counter-key="@(context.Subscription.Id)" />',
          ],
        },
      ),
      how(
        'Docs people can try',
        [
          'The **developer portal** is built from your API description. Partners read, get a key and send a test call without writing you an email.',
        ],
        { add: 'dev', focus: 'dev apim', flow: 'dev>apim' },
      ),
      how(
        'A guard for AI models',
        [
          'Many teams put API Management in front of language models: count **tokens** for each team, share load between deployments, and keep a log.',
          'Mind the tiers. **Consumption** bills per call, others by the month. The classic tiers can take over half an hour to create.',
        ],
        { add: 'gpt', focus: 'apim p gpt', flow: '~apim>p>gpt', notes: 'gpt: 50,000 tokens a minute' },
      ),
      recap(
        'Behind it you can change anything',
        'Move a service, rewrite it, split it: callers see the same address.',
        ['Products and keys for customers', 'Tokens for people', 'Policies for limits and changes', 'A portal that documents itself'],
        { flow: 'mob>apim>o*2, ptn>apim>p, ~apim>old' },
      ),
    ],
    quiz: [
      ask(
        'You replace an old service. Why do your customers not notice?',
        'They call API Management, and its address stays the same',
        ['They are asleep', 'The old one keeps running for ever', 'They get new keys daily'],
        'The gateway hides what is behind it.',
      ),
      ask(
        'Where do you limit a partner to ten calls a minute?',
        'In a policy',
        ['In the partner’s code', 'In DNS', 'In the database'],
        'Policies run on every request, before it reaches your service.',
      ),
      ask(
        'What does a subscription key tell you?',
        'Which customer is calling',
        ['Which person is signed in', 'The user’s password', 'The time zone'],
        'For the person you also need a token.',
      ),
    ],
  }),
  lesson({
    slug: 'external-id',
    title: 'Entra External ID',
    group: 'Connecting the parts',
    blurb: 'Sign-in for your customers, kept apart from your staff.',
    learn: ['Why customers get their own tenant', 'How the sign-in flow travels', 'What to check in your code'],
    plates: `wf -14,-7 8.6x8 plain Staff tenant
ex -2,-7 12x8 private Customer tenant`,
    nodes: `emp person -10,-3 neutral Staff
c person -14,7 neutral Customer
app browser -7,7 neutral Your shop
flow gate:user 1.6,-3 security Sign-in page
usr db:user 6.8,-3 security Customer list
g browser 16,-3 neutral Google, Apple
api browser:code 2,7 compute Shop API
tok card:key -2.6,2.4 security Token
ord db 9,7 database Orders`,
    links: `c app
app flow via -7,-3
flow usr
usr g
flow tok via -2.6,-3
tok app via -2.6,7
app api
api ord`,
    steps: [
      idea(
        'Customers are not colleagues',
        [
          'Your staff sign in with **Entra ID**. A million shoppers must not land in the same directory, next to payroll.',
          '**Entra External ID** gives you a second, separate tenant, made for customers.',
        ],
        { add: 'wf emp ex flow usr c app' },
      ),
      how(
        'The page you do not build',
        [
          'Your app sends the visitor to a **sign-in page** with your logo and colours. Entra handles sign-up, forgotten passwords, codes and attacks.',
          'Then it sends them back.',
        ],
        { drop: 'emp wf', focus: 'c app flow usr', flow: 'c>app>flow>usr' },
      ),
      how(
        'What comes back',
        ['The app receives a signed **token** with the customer’s ID and an end time. It shows this to your API with every call.'],
        { add: 'tok api ord', focus: 'flow tok app api', flow: '~flow>tok>app>api', notes: 'tok: Customer 8812, 1 hour' },
      ),
      how(
        'Let them use what they have',
        [
          'Customers may sign in with **Google**, **Apple** or a code by email. Fewer passwords, fewer forgotten ones. Your app gets the same kind of token whichever they choose.',
        ],
        { add: 'g', focus: 'flow usr g', flow: 'flow>usr>g>usr>flow' },
      ),
      watch(
        'Two mistakes to avoid',
        [
          'Check the token’s **issuer** and **audience**, not just that there is one. And look at whose order it is: customer 8812 asks for order 5 of customer 8813? Refuse.',
          'Older guides describe **Azure AD B2C**. New customers can no longer buy it. Start with External ID.',
        ],
        { focus: 'api ord', flow: '!api>ord@.6', notes: 'ord: Belongs to 8813' },
      ),
      recap(
        'Separate house, same builder',
        'You already know the pieces from Entra ID. Only the people are different.',
        [
          'A tenant of its own for customers',
          'Entra owns the sign-in page and its risks',
          'The app gets a token',
          'Your code decides what belongs to whom',
        ],
        { flow: 'c>app>flow, ~flow>tok>app>api>ord' },
      ),
    ],
    quiz: [
      ask(
        'Where should a shop’s customers be stored?',
        'In a separate external tenant',
        ['With the staff', 'In a text file', 'In Key Vault'],
        'Keep shoppers and employees apart.',
      ),
      ask(
        'Your API receives a token. What must it check besides the signature?',
        'Who issued it and for whom',
        ['The user’s favourite colour', 'The time zone', 'The screen size'],
        'A valid token for another app must not open yours.',
      ),
      ask(
        'You start a new customer login in 2026. What do you use?',
        'Entra External ID',
        ['Azure AD B2C', 'The staff tenant', 'Your own password table'],
        'B2C is closed to new customers.',
      ),
    ],
  }),
  lesson({
    slug: 'bicep',
    title: 'Bicep: Azure as a file',
    group: 'Building and shipping',
    blurb: 'A short, readable language that builds the same thing every time.',
    learn: ['How a Bicep file looks', 'What-if before you deploy', 'Modules, and Terraform'],
    plates: 'rg 9,-3 13x13.5 private Resource group',
    nodes: `f card:doc -8,3 ops main.bicep
mod card:folder -8,-3.4 ops Modules
par card:list -8,9 integration Parameters
arm gate 2,3 ops Resource Manager
st bucket 13,0 storage Storage
app browser:code 13,6 compute Web app
sql db 18.4,3 database Azure SQL
git browser:code -15,3 neutral Git
wi card:search 2,-5 ops What-if`,
    links: `git f
mod f
par f
f arm
arm st via 7,3 7,0
arm app via 7,3 7,6
app sql via 18.4,6
f wi via -3,3 -3,-5`,
    steps: [
      idea(
        'Describe the end, not the way',
        [
          'A script says “create this, then that”, and fails when it already exists. **Bicep** describes the result. Run it again and only the differences are changed.',
        ],
        {
          add: 'f arm rg st',
          flow: '~f>arm>st',
          cmd: [
            'A storage account',
            "param location string = resourceGroup().location\n\nresource files 'Microsoft.Storage/storageAccounts@2025-01-01' = {\n  name: 'shopfiles'\n  location: location\n  sku: { name: 'Standard_ZRS' }\n  kind: 'StorageV2'\n}",
          ],
        },
      ),
      hands('Ask “what if?”', ['`what-if` shows what would be created, changed or deleted, and changes nothing. Read it every time.'], {
        add: 'wi',
        focus: 'f wi arm',
        flow: '~f>wi',
        cmd: [
          'Look, then deploy',
          'az deployment group what-if \\\n  -g shop-test -f main.bicep\n\naz deployment group create \\\n  -g shop-test -f main.bicep',
        ],
        notes: 'wi: +1 storage account',
      }),
      how(
        'Same file, other sizes',
        ['Test needs one small server, live needs three. Put the differences in a **parameter file** and keep one `main.bicep`.'],
        { add: 'par app sql', focus: 'par f arm app sql', flow: '~par>f>arm>app', notes: 'par: test: 1 server, live: 3' },
      ),
      how(
        'Modules: write once',
        [
          'Your company’s “good storage account” is encrypted, private and tagged. Make it a **module** that every project uses. Microsoft offers ready ones, called Azure Verified Modules.',
        ],
        { add: 'mod', focus: 'mod f', flow: '~mod>f' },
      ),
      watch(
        'Two easy ways to hurt yourself',
        [
          'A deployment in **complete** mode deletes everything in the group that is not in the file. The default, incremental, does not. **Deployment stacks** are the safer way to clean up.',
          'And never write a password in a file: refer to Key Vault. Many teams use **Terraform** for the same job across several clouds.',
        ],
        { focus: 'f arm st app sql', flow: '!f>arm@.8', notes: 'sql: Not in the file!' },
      ),
      recap(
        'If you built it twice by hand, write it',
        'The file is documentation that cannot go out of date.',
        [
          'Bicep describes the result',
          'what-if first, deploy second',
          'Parameters for differences, modules for repetition',
          'Keep it all in Git',
        ],
        { add: 'git', flow: '~git>f>arm>st, ~f>arm>app' },
      ),
    ],
    quiz: [
      ask(
        'You deploy the same Bicep file twice. What happens the second time?',
        'Nothing, if nothing differs',
        ['Everything is created again', 'It fails', 'The group is deleted'],
        'It compares the wish with reality and changes only differences.',
      ),
      ask('What does what-if change in Azure?', 'Nothing', ['Everything in the file', 'Only names', 'Only tags'], 'It is a preview.'),
      ask(
        'How do you deploy small to test and large to live?',
        'One file with two parameter files',
        ['Two copies of everything', 'By hand each time', 'With two accounts'],
        'Copies drift apart. Parameters do not.',
      ),
    ],
  }),
  lesson({
    slug: 'cicd',
    title: 'Azure DevOps and GitHub Actions',
    group: 'Building and shipping',
    blurb: 'A robot that builds, tests and releases while you drink tea.',
    learn: ['What a YAML pipeline looks like', 'Environments and approvals', 'Signing in without a secret'],
    plates: 'yml 0,0 13x6.6 plain Pipeline',
    nodes: `d person -12,3 neutral Developer
repo browser:code -6,3 neutral Repository
b block:gear 3,3 ops Build and test
art card:cube 9.6,3 storage Package
t browser:eye 17,3 integration Test
ap person 23,-2.6 neutral Approver
p browser:globe 28.4,3 compute Live
id card:key -6,-4 security Federated identity
brd card:list -6,10 ops Boards`,
    links: `d repo
repo b
b art
art t
t p
ap t via 23,3
id repo
brd repo`,
    steps: [
      idea(
        'Two brand names, one idea',
        [
          '**Azure DevOps** is a set of tools: Boards for tasks, Repos for code, Pipelines for releases. **GitHub Actions** does the pipeline part inside GitHub.',
          'Both belong to Microsoft and both deploy to Azure well. New projects often start with GitHub.',
        ],
        { add: 'd repo brd', flow: 'd>repo' },
      ),
      how('A pipeline is a file too', ['It sits next to your code and says: when somebody pushes, do these steps on a fresh machine.'], {
        add: 'yml b art',
        focus: 'repo b art',
        flow: '~repo>b>art',
        cmd: [
          'GitHub Actions',
          'on: push\njobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v5\n      - run: npm ci\n      - run: npm test',
        ],
      }),
      how(
        'Build once, promote it',
        [
          'Build **one package** and send the same one to test and then to live. If you build again for live, you release something nobody tested.',
        ],
        { add: 't p', flow: '~b>art>t>p', notes: 'art: Version 214' },
      ),
      how(
        'A person says yes',
        [
          'An **environment** called “live” can demand an approval, or allow releases only from `main`. With App Service, release to a slot and swap.',
        ],
        { add: 'ap', focus: 'ap t p', flow: 'ap>t>p', notes: 'ap: Approved' },
      ),
      watch(
        'No secret in the settings',
        [
          'A client secret in GitHub is a password that somebody will leak or forget to renew. With **workload identity federation**, Azure trusts this repository and branch, and hands out a short token for each run.',
        ],
        { add: 'id', focus: 'id repo b', flow: '~id>repo>b', notes: 'id: Only main, only this repo' },
      ),
      recap(
        'Make the right way the easy way',
        'If releasing is one merge, people release often, and small changes are easy to fix.',
        [
          'The pipeline lives with the code',
          'One package goes through all stages',
          'Approvals where they matter',
          'Federated identity, not secrets',
        ],
        { flow: 'd>repo>b>art>t>p' },
      ),
    ],
    quiz: [
      ask(
        'Why build only once for test and live?',
        'You release exactly what was tested',
        ['It uses less paper', 'Azure allows one build a day', 'Live has no compiler'],
        'A second build may pick up something different.',
      ),
      ask(
        'What replaces a stored secret when GitHub deploys to Azure?',
        'Workload identity federation',
        ['A longer secret', 'The owner’s password', 'A public storage account'],
        'Azure trusts the repository and gives a short-lived token.',
      ),
      ask(
        'A test fails in the build stage. What reaches live?',
        'Nothing',
        ['The new version', 'Half of it', 'The old test'],
        'Later stages do not start.',
      ),
    ],
  }),
];
