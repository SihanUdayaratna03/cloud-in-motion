import { ask, hands, how, idea, lesson, recap, watch } from '../../../engine/compact';

export const pro = [
  lesson({
    slug: 'network-security',
    title: 'Firewall, Bastion and routes',
    group: 'Networks',
    blurb: 'Steering traffic past a guard, and getting in without a public door.',
    learn: ['How to force traffic through a firewall', 'Logging in through Bastion', 'Finding what blocks you'],
    plates: `vn 0,-4 22x16 net Virtual network
sf 1.2,-3 7x6 plain AzureFirewallSubnet
sb 1.2,4.6 7x6.4 plain AzureBastionSubnet
sw 11,-3 10x14 private Subnet: apps`,
    nodes: `net globe -8,0 neutral Internet
adm person -8,7.6 neutral Admin
fw block:shield 4.6,0 security Azure Firewall
bas gate:lock 4.6,7.6 security Bastion
v1 server 14,0 compute App VM
v2 server 18,5 compute Data VM
udr card:route 14,-8 network Route table
nw card:search 24,-3 ops Network Watcher
asg card:tag 14,8 security App security group`,
    links: `net fw
fw v1
udr v1
adm bas
bas v2 via 11,7.6 11,5
v1 v2 via 18,0
nw v2 via 24,5
asg v1`,
    steps: [
      idea(
        'Traffic takes the short way',
        [
          'By default each VM sends traffic straight out. If you want to **inspect** it, you must bend the road.',
          'A **route table** with your own routes (UDR) does that: “everything for the internet goes to the firewall first”.',
        ],
        { add: 'net vn sw v1 v2 udr', focus: 'udr v1', notes: 'udr: 0.0.0.0/0 → 10.0.0.4' },
      ),
      how(
        'A guard that knows names',
        [
          '**Azure Firewall** allows by address, by port, and by **name**: “servers may reach ubuntu.com and nothing else”. A hacked server then cannot phone home.',
          'It costs a noticeable amount per hour. An NSG is free and enough for small setups.',
        ],
        { add: 'sf fw', focus: 'net fw v1 udr', flow: 'v1>fw>net, !v1>fw@.8', notes: 'fw: Only ubuntu.com' },
      ),
      how(
        'Log in without a public address',
        [
          'A VM with an open port 3389 or 22 is attacked within minutes. **Bastion** sits in your network, and you open the VM’s screen in the browser through it.',
          'The VM needs no public IP at all.',
        ],
        { add: 'sb bas adm', focus: 'adm bas v2', flow: 'adm>bas>v2>bas>adm' },
      ),
      how(
        'Rules by role, not by address',
        [
          'Addresses change. Put VMs in an **application security group** such as “web” or “data”, and write the NSG rule with those names: “web may reach data on 1433”.',
        ],
        { add: 'asg', focus: 'asg v1 v2', flow: '~v1>v2', notes: 'asg: web → data: 1433' },
      ),
      hands(
        'Who is blocking me?',
        [
          '**Network Watcher** answers. *IP flow verify* names the rule that allows or denies a packet. *Next hop* shows where a packet goes. *Connection troubleshoot* tests the whole way.',
        ],
        {
          add: 'nw',
          focus: 'nw v2 v1',
          flow: '~nw>v2',
          cmd: [
            'Would this be allowed?',
            'az network watcher test-ip-flow \\\n  -g shop --vm app1 --direction Outbound \\\n  --protocol TCP \\\n  --local 10.0.2.4:60000 \\\n  --remote 10.0.2.9:1433',
          ],
          notes: 'nw: Denied by rule 4000',
        },
      ),
      recap(
        'Bend, inspect, hide',
        'Good networks are boring: few ways in, few ways out, all of them known.',
        [
          'Your own routes send traffic to the firewall',
          'The firewall can allow by name',
          'Bastion replaces open ports',
          'Network Watcher names the guilty rule',
        ],
        { flow: 'v1>fw>net, adm>bas>v2' },
      ),
    ],
    quiz: [
      ask(
        'You added Azure Firewall but traffic ignores it. What is missing?',
        'A route that sends traffic to it',
        ['A public IP on every VM', 'A faster disk', 'A second subscription'],
        'Without your own route, packets take the default way out.',
      ),
      ask(
        'How do you reach a VM that has no public address?',
        'Through Bastion',
        ['You cannot', 'By adding a disk', 'Through Azure DNS'],
        'Bastion is inside the network and opens the session in your browser.',
      ),
      ask(
        'Which tool names the rule that blocked a packet?',
        'IP flow verify in Network Watcher',
        ['The pricing calculator', 'Key Vault', 'Azure Files'],
        'It tests one packet against all rules and shows the winner.',
      ),
    ],
  }),
  lesson({
    slug: 'hybrid-network',
    title: 'Hub and spoke, VPN, ExpressRoute',
    group: 'Networks',
    blurb: 'The standard shape of a company network on Azure.',
    learn: ['Why there is a hub', 'Two ways to the office', 'When Virtual WAN takes over'],
    plates: 'hub -3,-3 10x12 net Hub',
    nodes: `gw block:lock 0,0 network VPN gateway
fw block:shield 4,5 security Firewall
s1 gate 14,-3 network Spoke: Shop
s2 gate 14,4 network Spoke: Test
s3 gate 14,11 network Spoke: Data
off building -13,0 neutral Office
er block:bolt -6,8 network ExpressRoute
dns card:book 4,-7 network Private DNS
wan globe 26,4 network Virtual WAN`,
    links: `off gw
gw fw via 4,0
fw s1 via 9,5 9,-3
fw s2 via 9,5 9,4
fw s3 via 9,5 9,11
off er via -13,8
er fw via 4,8
dns gw via 0,-7
wan s2`,
    steps: [
      idea(
        'Shared things in the middle',
        [
          'Each app gets its own network, a **spoke**. The things all of them need, such as a firewall and the way to the office, sit once in the **hub**.',
          'You pay for one firewall instead of twelve.',
        ],
        {
          add: 'hub fw gw s1 s2 s3',
          flow: 'gw>fw>s1, ~gw>fw>s3',
          plain: 'An airport hub. You change planes there instead of flying from every town to every town.',
        },
      ),
      how(
        'Joined by peering',
        [
          '**VNet peering** connects a spoke to the hub with private, fast traffic. Peering is not passed on: Shop cannot see Test unless you route through the firewall, and that is where you decide.',
        ],
        { focus: 's1 s2 fw', flow: '!s1>fw>s2@.6', notes: 'fw: Shop → Test? No' },
      ),
      how(
        'The office by VPN',
        [
          'A **VPN gateway** builds an encrypted tunnel over the internet. Quick and cheap. Choose a zone-redundant size, and expect half an hour or more to create it.',
          'People at home use the same gateway with a **point-to-site** connection.',
        ],
        { add: 'off', focus: 'off gw fw', flow: 'off>gw>fw>s1' },
      ),
      how(
        'The office by private line',
        [
          '**ExpressRoute** goes through a provider, not the internet: steady and fast, with lead time and a monthly price. It is not encrypted by itself.',
          'A common pair: ExpressRoute for every day, VPN as a spare.',
        ],
        { add: 'er', focus: 'off er fw gw', flow: '~off>er>fw*3', notes: 'er: The main road | gw: The spare' },
      ),
      watch(
        'Names, and too many offices',
        [
          'Private endpoints need **private DNS zones**, linked to every network that asks. Forgetting this is the most common hybrid bug: the name still leads to the public address.',
          'With dozens of offices, **Virtual WAN** is a hub that Microsoft runs for you, in many regions.',
        ],
        { add: 'dns wan', focus: 'dns gw wan', flow: '~dns>gw' },
      ),
      recap(
        'One middle, many edges',
        'Draw this picture before you create the first network. Changing it later is hard work.',
        [
          'Hub: firewall, gateway, DNS',
          'Spokes: one per app or team',
          'VPN is quick, ExpressRoute steady',
          'Plan address ranges that never overlap',
        ],
        { flow: 'off>gw>fw>s1, ~off>er>fw>s3' },
      ),
    ],
    quiz: [
      ask(
        'Two spokes are peered with the hub. Can they reach each other directly?',
        'No, only if you route through the hub',
        ['Yes, always', 'Only on weekends', 'Only with public IPs'],
        'Peering does not pass on, which lets the firewall decide.',
      ),
      ask(
        'A private endpoint exists, but the name still points to a public address. What was forgotten?',
        'The private DNS zone link',
        ['A bigger gateway', 'A tag', 'A lock'],
        'The network must ask the private zone to learn the private address.',
      ),
      ask(
        'Which connection avoids the public internet?',
        'ExpressRoute',
        ['Site-to-site VPN', 'Point-to-site VPN', 'Bastion'],
        'It runs over a provider’s private line.',
      ),
    ],
  }),
  lesson({
    slug: 'conditional-access',
    title: 'Conditional Access and PIM',
    group: 'Security and governance',
    blurb: 'Yes, but only from a safe device, and only for two hours.',
    learn: ['How signals become a decision', 'Why admins should not be admins', 'Rolling out without locking yourself out'],
    nodes: `u person -10,3 neutral Nimali
loc card:map -4,-4 ops Where?
devc card:chip -4,0.4 ops Which device?
risk card:pulse -4,4.8 ops Risky sign-in?
rol card:users -4,9.2 ops Which role?
ca gate 4,3 security Conditional Access
mfa card:lock 11,-3 security Ask for MFA
no card:cross 11,3 security Block
app browser:grid 11,9 compute Azure portal
pim block:clock 18,9 security PIM
brk card:key 18,-3 security Emergency account`,
    links: `u loc via -7,3 -7,-4
u devc via -7,3 -7,0.4
u risk via -7,3 -7,4.8
u rol via -7,3 -7,9.2
loc ca via 0,-4 0,3
devc ca via 0,0.4 0,3
risk ca via 0,4.8 0,3
rol ca via 0,9.2 0,3
ca mfa via 7.6,3 7.6,-3
ca no
ca app via 7.6,3 7.6,9
pim app
brk mfa hold`,
    steps: [
      idea(
        'A right password proves little',
        [
          'Passwords are stolen every day. So ask more: **where** is this person, on **which device**, does the sign-in look **odd**, and how **powerful** is the account?',
        ],
        { add: 'u loc devc risk rol', flow: 'u>loc, u>devc, u>risk, u>rol' },
      ),
      how(
        'If this, then that',
        [
          '**Conditional Access** turns those signals into a decision: let in, ask for MFA, demand a company device, or block.',
          'It needs an Entra ID P1 licence. Without one, turn on **security defaults**, which are free.',
        ],
        { add: 'ca mfa no app', flow: 'u>devc>ca>app, !u>loc>ca>no, u>risk>ca>mfa' },
      ),
      watch(
        'Do not lock yourself out',
        [
          'A wrong rule can shut out everybody, you included. Start every policy in **report-only** mode and read what it would have done.',
          'Keep two **emergency accounts** outside the rules, with long passwords in a safe and an alarm on their use.',
        ],
        { add: 'brk', focus: 'ca brk', notes: 'ca: Report-only for two weeks | brk: In the safe' },
      ),
      how(
        'Admin for two hours',
        [
          'Nobody needs to be Owner while reading email. With **Privileged Identity Management**, or PIM, people are only **eligible**. They ask, give a reason, and hold the role for a few hours.',
          'A stolen account is then usually an ordinary one. PIM needs the P2 licence.',
        ],
        { add: 'pim', focus: 'u pim app', flow: '~pim>app', notes: 'pim: Owner until 16:00' },
      ),
      how(
        'Clean up regularly',
        [
          'People change teams and keep old rights. **Access reviews** ask each manager every few months: does she still need this? No answer can mean no.',
        ],
        { focus: 'rol u', notes: 'rol: Still needed?' },
      ),
      recap(
        'Never trust, always check',
        'This is what people mean by **Zero Trust**: every sign-in earns its access again.',
        [
          'Signals: place, device, risk, role',
          'Policies answer: allow, ask, block',
          'Report-only first, emergency accounts always',
          'Powerful roles only for hours',
        ],
        { flow: 'u>devc>ca>app, u>risk>ca>mfa, !u>loc>ca>no' },
      ),
    ],
    quiz: [
      ask(
        'How do you test a new Conditional Access policy safely?',
        'Report-only mode',
        ['Switch it on for all on Friday', 'Test it on the boss', 'Delete the old ones first'],
        'You see what it would do before it does it.',
      ),
      ask(
        'What does PIM change?',
        'Powerful roles are held only for a short time',
        ['Passwords become longer', 'MFA is removed', 'Every user becomes an admin'],
        'An attacker who steals the account finds no standing power.',
      ),
      ask(
        'Why keep emergency accounts?',
        'To get in if a policy or MFA locks everyone out',
        ['To share with guests', 'To save licences', 'For daily work'],
        'They are used almost never, and an alarm tells you if they are.',
      ),
    ],
  }),
  lesson({
    slug: 'governance',
    title: 'Azure Policy and landing zones',
    group: 'Security and governance',
    blurb: 'Rules that enforce themselves in a hundred subscriptions.',
    learn: ['What a policy can do', 'Initiatives and exemptions', 'What a landing zone gives a new team'],
    plates: `mg 0,-6 25x20 plain Management group: Company
plt 1.2,-5 10x17.6 private Platform
wl 12.6,-5 11.2x17.6 land Workloads`,
    nodes: `pol card:shield -6,-2 security Azure Policy
ini card:list -6,5 security Initiative
hub block:route 6,-1 network Network
logs card:search 6,4 ops Logs
idn card:users 6,9 security Identity
s1 browser:code 18,-1 compute Shop
s2 tile:chart 18,4 compute Reports
nw card:folder 18,9 integration New team
req person 30,4 neutral Request`,
    links: `ini pol
pol hub via 0.4,-2 0.4,-1
hub s1
logs s2
idn nw
req nw via 30,9
logs s1 via 12,4 12,-1`,
    steps: [
      idea(
        'Please is not a rule',
        [
          'The wiki says: “no public storage, only regions in Asia, always a cost tag”. Nobody reads the wiki.',
          '**Azure Policy** checks every resource, at creation and afterwards, whoever makes it and with whatever tool.',
        ],
        { add: 'mg pol wl s1 s2', notes: 'pol: Region must be in Asia' },
      ),
      how('Four strengths', ['The same rule can be gentle or strict:'], {
        list: [
          '**Audit**: only report',
          '**Deny**: refuse to create',
          '**Modify**: add what is missing, such as a tag',
          '**DeployIfNotExists**: put the missing piece in place, such as logging',
        ],
        add: 'plt hub',
        focus: 'pol s1 hub',
        flow: '!pol>hub>s1@.7',
      }),
      how(
        'Bundles and exceptions',
        [
          'Dozens of rules for one goal, such as ISO 27001, form an **initiative**. Assign it to a management group and everything below obeys.',
          'A team has a good reason? Give an **exemption** with an end date.',
        ],
        { add: 'ini', focus: 'ini pol', flow: '~ini>pol', notes: 'ini: 120 rules in one' },
      ),
      watch(
        'Deny comes last',
        [
          'Switch on “deny” on a Monday morning and you will stop every release. Begin with audit, fix what it finds, then deny.',
          'RBAC and Policy are different: RBAC says **who may act**. Policy says **what the result may look like**, even for an Owner.',
        ],
        { focus: 'pol s1 s2', notes: 's1: 14 things to fix' },
      ),
      how(
        'A ready plot for each team',
        [
          'A **landing zone** is a new subscription that comes with network, logging, access and policies in place. A platform team builds it as code, and a new team gets one in an hour.',
          'Microsoft publishes a reference design. Start with a small part of it.',
        ],
        { add: 'logs idn nw req', focus: 'req nw hub logs idn', flow: 'req>nw, ~idn>nw', notes: 'nw: Ready in an hour' },
      ),
      recap(
        'Freedom inside a fence',
        'Good governance is felt as speed, not as paperwork.',
        [
          'Policy checks the result, RBAC the person',
          'Audit first, deny later',
          'Assign high, exempt with a date',
          'Landing zones give teams a safe start',
        ],
        { flow: '~ini>pol>hub>s1, ~logs>s2, req>nw' },
      ),
    ],
    quiz: [
      ask(
        'An Owner tries to create public storage and is refused. What refused it?',
        'Azure Policy',
        ['RBAC', 'The billing team', 'DNS'],
        'Policy judges the resource, whoever creates it.',
      ),
      ask(
        'What should a new policy do at first?',
        'Audit only',
        ['Deny everything', 'Delete old resources', 'Send invoices'],
        'You learn what would break before you break it.',
      ),
      ask(
        'What is a landing zone?',
        'A subscription that is prepared with network, logs and rules',
        ['A data centre roof', 'A backup copy', 'A type of VM'],
        'Teams start building straight away, inside the rules.',
      ),
    ],
  }),
  lesson({
    slug: 'key-vault',
    title: 'Key Vault and encryption',
    group: 'Security and governance',
    blurb: 'Secrets, keys and certificates, and who holds the last key.',
    learn: ['Three things a vault holds', 'Your keys or Microsoft’s', 'Protection against yourself'],
    plates: 'kv 0,-3 8x14 private Key Vault',
    nodes: `app browser:code -8,3 compute Web app
sec card:lock 4,-0.4 security Secret
key block:key 4,4 security Key
cer card:check 4,8.6 security Certificate
api globe 13,-4 neutral Partner API
st bucket 13,2 storage Storage
sql db 13,7.4 database Azure SQL
log card:eye -8,-4 ops Audit log
hsm block:lock 20,4 security Managed HSM
cc server:lock 20,10 compute Confidential VM`,
    links: `app sec via -3,3 -3,-0.4
sec api via 8.6,-0.4 8.6,-4
key st via 9,4 9,2
key sql via 9,4 9,7.4
app log
cer app via -3,8.6 -3,3
hsm st via 20,2
cc hsm`,
    steps: [
      idea(
        'Three drawers',
        [
          '**Secrets** are texts, such as passwords and connection strings. **Keys** lock and unlock data and never leave the vault. **Certificates** prove your website is yours, and the vault can renew them.',
        ],
        { add: 'kv sec key cer' },
      ),
      how(
        'Fetching a secret',
        [
          'The app signs in with its **managed identity**, and RBAC says whether it may read. App Service can even fill a setting straight from the vault, with no change to your code.',
        ],
        {
          add: 'app api',
          focus: 'app sec api',
          flow: 'app>sec>app, ~sec>api',
          cmd: [
            'A setting that points to the vault',
            '@Microsoft.KeyVault(SecretUri=\n  https://shop-kv.vault.azure.net/secrets/partner-key)',
          ],
        },
      ),
      idea(
        'Whose key is it?',
        [
          'Azure encrypts storage, disks and databases **anyway**, with Microsoft’s keys. Some companies must hold the key themselves: **customer-managed keys** in your vault.',
          'You gain control and a new way to fail: lose the key and the data is gone.',
        ],
        { add: 'st sql', focus: 'key st sql', flow: '~key>st, ~key>sql' },
      ),
      watch(
        'Accidents and anger',
        [
          '**Soft delete** keeps a deleted secret for up to 90 days. **Purge protection** means nobody can empty that bin early, not even an administrator.',
          'Turn on purge protection for anything that encrypts data. Send the **audit log** to Log Analytics: who read which secret?',
        ],
        { add: 'log', focus: 'app log key', flow: '~app>log', notes: 'key: Deleted? Back within 90 days' },
      ),
      how(
        'For the strictest rules',
        [
          '**Managed HSM** keeps keys in hardware that is yours alone. **Confidential computing** goes further and protects data while it is being **used**: memory stays encrypted, even from the host.',
        ],
        { add: 'hsm cc', focus: 'hsm cc st', flow: '~cc>hsm>st' },
      ),
      recap(
        'No secret in code, no key in one hand',
        'If you find a password in Git, change it first and clean the history second.',
        [
          'Secrets, keys and certificates in one place',
          'Apps read with a managed identity',
          'Your own keys only when you must',
          'Purge protection on, audit log on',
        ],
        { flow: 'app>sec>api, ~key>st, ~key>sql' },
      ),
    ],
    quiz: [
      ask(
        'A password was pushed to GitHub. What is the first step?',
        'Change the password',
        ['Delete the commit and relax', 'Make the repository longer', 'Wait a week'],
        'It must be treated as known to others from that moment.',
      ),
      ask(
        'What does purge protection prevent?',
        'Deleting a key for good before the waiting time ends',
        ['Reading a secret', 'Creating a vault', 'Using HTTPS'],
        'Even an angry administrator cannot destroy the data at once.',
      ),
      ask(
        'Is storage encrypted if you do nothing?',
        'Yes, with keys Microsoft manages',
        ['No', 'Only on weekdays', 'Only pictures'],
        'Your own keys are an option, not a requirement.',
      ),
    ],
  }),
  lesson({
    slug: 'sql-advanced',
    title: 'Azure SQL in depth',
    group: 'Data in depth',
    blurb: 'Elastic pools, Hyperscale, Managed Instance, and finding the slow query.',
    learn: ['Sharing power between databases', 'What Hyperscale changes', 'How the database tunes itself'],
    plates: `ep -6,-5 11x8 plain Elastic pool
hs -6,5.6 20x8.4 private Hyperscale`,
    nodes: `a db -3.6,-1.6 database Shop A
b db 0,-1.6 database Shop B
c db 3.4,-1.6 database Shop C
pr db -3.4,9 database Primary
rr db 1.4,9 database Read replica
ps1 disk 6.4,9 storage Page server
ps2 disk 11,9 storage Page server
mi server 11,-3 database Managed Instance
app browser:code -12,9 compute App
qs card:search -12,1.6 ops Query Store
ix card:bolt -12,-4 ops Tuning advice`,
    links: `a b
b c
pr rr
rr ps1
ps1 ps2
app pr
app qs
qs ix`,
    steps: [
      idea(
        'Forty small databases',
        [
          'Each customer has a database, and each is busy at another hour. Paying a peak size for all forty is waste.',
          'An **elastic pool** lets them share one budget of power.',
        ],
        {
          add: 'ep a b c',
          flow: '~a>b>c',
          plain: 'Neighbours share one big water tank, because they do not all shower at the same minute.',
          notes: 'b: Busy now',
        },
      ),
      how(
        'Hyperscale: storage apart',
        [
          'In **Hyperscale** the data lives on many **page servers**, away from the computing part. It grows to 100 TB and more, backs up almost at once whatever the size, and adds read replicas in minutes.',
        ],
        { add: 'hs pr rr ps1 ps2', focus: 'pr rr ps1 ps2', flow: '~pr>rr>ps1>ps2*2' },
      ),
      how(
        'When you need the whole server',
        [
          'Old applications use jobs, linked servers and several databases at once. **SQL Managed Instance** offers nearly all of SQL Server, inside your network, still patched by Azure.',
          'Need even more control? SQL Server on a VM, and all the work that brings.',
        ],
        {
          add: 'mi',
          focus: 'mi',
          compare: { 'SQL Database': ['One database', 'New apps'], 'Managed Instance': ['Nearly a full server', 'Moving old apps'] },
        },
      ),
      hands(
        'Which query is slow?',
        [
          '**Query Store** remembers every query, its plan and its time. Query Performance Insight shows the five worst. Usually a missing **index** is to blame: the database reads the whole book because there is no table of contents.',
          '**Automatic tuning** can create an index, measure, and take it back if it did not help.',
        ],
        {
          add: 'app qs ix',
          focus: 'app qs ix pr',
          flow: 'app>pr, ~app>qs>ix',
          cmd: [
            'A table of contents for orders',
            'CREATE INDEX ix_orders_customer\n  ON Orders (CustomerId)\n  INCLUDE (Total, CreatedAt);',
          ],
          notes: 'qs: 3.9 s → 0.01 s',
        },
      ),
      watch(
        'Who sees what',
        [
          '**Dynamic data masking** hides card numbers from people who need only the rest. **Row-level security** shows each shop only its own rows. **Always Encrypted** keeps values secret even from the database administrator.',
        ],
        { focus: 'pr app', notes: 'pr: •••• 4821' },
      ),
      recap(
        'Measure, then choose',
        'Most slow databases need an index, not a bigger size.',
        [
          'Pools for many small databases',
          'Hyperscale for very large ones',
          'Managed Instance for old applications',
          'Query Store shows where the time goes',
        ],
        { flow: 'app>pr>rr, ~app>qs>ix' },
      ),
    ],
    quiz: [
      ask(
        'A page got slow as the Orders table grew. What do you check first?',
        'Whether an index is missing',
        ['The font', 'The region’s name', 'The number of admins'],
        'Without one, the database reads every row.',
      ),
      ask(
        'Fifty customer databases, each busy at a different time. What is economical?',
        'An elastic pool',
        ['Fifty large databases', 'One spreadsheet', 'Fifty VMs'],
        'They share the power, since the peaks do not meet.',
      ),
      ask(
        'An old app uses SQL Agent jobs and queries across databases. Where does it fit?',
        'SQL Managed Instance',
        ['Table Storage', 'Azure SQL Database serverless', 'Redis'],
        'It offers nearly everything a full SQL Server does.',
      ),
    ],
  }),
  lesson({
    slug: 'functions-advanced',
    title: 'Functions in depth',
    group: 'Modern apps',
    blurb: 'Scaling, failures and connections, when traffic is real.',
    learn: ['What makes Functions scale', 'Retries and poison messages', 'Using connections well'],
    plates: 'app 3,-5 9x16.5 zone Function app',
    nodes: `q queue -6,3 integration Queue: 9,000
sc block:scale -1,-4.4 ops Scale controller
i1 tile:bolt 7,-2 compute Instance 1
i2 tile:bolt 7,3 compute Instance 2
i3 tile:bolt 7,8 compute Instance 3
sql db 16,3 database Azure SQL
poi queue -6,10 security Poison queue
kv card:key 16,-4 security Key Vault
net gate 16,10 network Virtual network`,
    links: `q sc via -6,-4.4
sc i1 via 3,-4.4 3,-2
q i1 via 1,3 1,-2
q i2
q i3 via 1,3 1,8
i1 sql via 11.6,-2 11.6,3
i2 sql
i3 sql via 11.6,8 11.6,3
q poi
kv i1 via 16,-2
net i3 via 16,8`,
    steps: [
      how(
        'Someone counts the queue',
        [
          'The **scale controller** does not look at CPU. It looks at your trigger: 9,000 messages are waiting, so add instances.',
          'On Flex Consumption, each group of functions scales by itself, up to a maximum that you set.',
        ],
        { add: 'q sc app i1 i2 i3', flow: '~q>sc>i1, q>i1, q>i2, q>i3' },
      ),
      watch(
        'The database cannot scale like that',
        [
          'Three hundred instances, each with ten connections, and Azure SQL says no. Set a **maximum** number of instances. Slower and steady wins.',
          'Create clients and connections **once**, outside the function, so all calls in an instance share them.',
        ],
        { add: 'sql', focus: 'i1 i2 i3 sql', flow: 'q>i1>sql, q>i2>sql, !q>i3>sql@.85', notes: 'sql: Too many connections' },
      ),
      how(
        'When a message is broken',
        [
          'A message fails five times. The runtime moves it to a **poison queue** and goes on with the rest. For Service Bus, that is the dead-letter queue.',
          'Functions run **at least once**. Write them so that a second run does no harm.',
        ],
        { add: 'poi', focus: 'q i2 poi', flow: '!q>i2@.8, ~q>poi', notes: 'poi: Tried 5 times' },
      ),
      how(
        'Warm starts',
        [
          'On Flex Consumption, choose **always ready** instances for the functions people wait for. Keep packages small, and load heavy things only when they are needed.',
        ],
        { drop: 'poi', focus: 'i1 i2 i3', notes: 'i1: Always ready | i3: Starting…' },
      ),
      how(
        'Private, and without secrets',
        [
          'The app can join a **virtual network** to reach private databases. Use identity-based connections: name the storage account, let the managed identity do the rest, and no key is stored.',
        ],
        { add: 'net kv', focus: 'net i3 kv i1', flow: '~kv>i1, ~net>i3' },
      ),
      recap(
        'Decide how fast is too fast',
        'Functions scale easily. The things behind them do not.',
        [
          'Scaling follows the trigger',
          'Set a maximum to protect the database',
          'Broken messages go to a side queue',
          'Share connections, avoid secrets',
        ],
        { add: 'poi', flow: 'q>i1>sql, q>i2>sql, ~q>sc' },
      ),
    ],
    quiz: [
      ask(
        'Functions scale out and your SQL database collapses. What is the first fix?',
        'Limit the maximum number of instances',
        ['Remove the database', 'Add more functions', 'Turn off logs'],
        'The weakest part sets the pace, so match it.',
      ),
      ask(
        'Where should you create a database client?',
        'Once, outside the function body',
        ['In every call', 'In the queue', 'In the portal'],
        'All calls in that instance then reuse it.',
      ),
      ask(
        'What is a poison message?',
        'One that fails every time',
        ['A message with a virus', 'A very long message', 'An empty queue'],
        'It is moved aside so the others can be processed.',
      ),
    ],
  }),
  lesson({
    slug: 'workflows',
    title: 'Durable Functions and Logic Apps',
    group: 'Modern apps',
    blurb: 'Processes with memory: in code, or drawn with the mouse.',
    learn: ['Chains, fans and timers', 'Why orchestrators replay', 'Code or drawing board'],
    plates: 'orc -2,-4 14x15.5 plain Orchestration: new booking',
    nodes: `u person -9,3 neutral Traveller
o block:list 1,3 compute Orchestrator
f1 tile:bolt 8,-1.6 compute Book flight
f2 tile:bolt 8,3 compute Book hotel
f3 tile:bolt 8,7.6 compute Book car
st bucket 1,-7.6 storage Saved history
hum person 16,3 neutral Boss
la browser:grid -9,11 integration Logic App
sap server 1,14.6 neutral SAP
tea tile:mail 9,14.6 neutral Teams`,
    links: `u o
o f1 via 4.4,3 4.4,-1.6
o f2
o f3 via 4.4,3 4.4,7.6
o st
hum f2
u la
la sap via -9,14.6
sap tea`,
    steps: [
      idea(
        'Longer than one function',
        [
          'A booking needs flight, hotel, car, and a yes from the boss. That can take two days. A single function forgets everything when it ends.',
          '**Durable Functions** adds memory. You write normal code, and it remembers where it was.',
        ],
        { add: 'u orc o f1 f2 f3', flow: 'u>o>f1, o>f2, o>f3' },
      ),
      how('Fan out, fan in', ['Start all three at once, wait until all are done, then continue. In code that is one line.'], {
        focus: 'o f1 f2 f3',
        flow: 'o>f1>o, o>f2>o, o>f3>o',
        cmd: [
          'An orchestrator in Python',
          '@app.orchestration_trigger(context_name="ctx")\ndef book(ctx):\n    trip = ctx.get_input()\n    jobs = [ctx.call_activity(n, trip)\n            for n in ("flight", "hotel", "car")]\n    return (yield ctx.task_all(jobs))',
        ],
      }),
      watch(
        'It runs your code again and again',
        [
          'After each wait, the orchestrator starts from the top and skips what the **saved history** says is done. So it must be **predictable**.',
          'No current time, no random numbers, no web calls inside the orchestrator. Put those in activity functions.',
        ],
        { add: 'st', focus: 'o st', flow: '~o>st>o', notes: 'st: Flight: done. Hotel: done' },
      ),
      how(
        'Waiting for a person',
        [
          'The orchestration waits for an **external event**, say a click in an email, with a timer beside it. No answer in 48 hours? Cancel and refund. Waiting costs nothing.',
        ],
        { add: 'hum', focus: 'hum f2 o', flow: '~hum>f2', notes: 'hum: Approve within 48 h' },
      ),
      idea(
        'Or draw it: Logic Apps',
        [
          '**Logic Apps** is a drawing board with more than a thousand ready connectors: SAP, Outlook, Teams, Salesforce. “When a mail with an invoice arrives, save it and tell the team.”',
        ],
        {
          add: 'la sap tea',
          focus: 'u la sap tea',
          flow: 'u>la>sap>tea',
          compare: {
            'Durable Functions': ['Code, tests, Git', 'Complex logic'],
            'Logic Apps': ['Drawing, connectors', 'Joining products'],
          },
        },
      ),
      recap(
        'Give the process a home',
        'If a process has steps, waits and exceptions, it deserves more than a chain of calls.',
        [
          'Orchestrators remember, activities work',
          'Keep the orchestrator predictable',
          'Wait for people without paying',
          'Logic Apps when connectors do most of the job',
        ],
        { flow: 'u>o>f1, o>f2, o>f3, ~u>la>sap>tea' },
      ),
    ],
    quiz: [
      ask(
        'Why must an orchestrator not read the current time directly?',
        'It is replayed, and the answer would differ each time',
        ['Time is expensive', 'Azure has no clock', 'It makes logs longer'],
        'Use the time that the orchestration context gives you.',
      ),
      ask(
        'Invoices arrive by mail and must go to SAP and Teams. What is quickest?',
        'A Logic App',
        ['A Kubernetes cluster', 'A new database', 'Your own mail server'],
        'All three have ready connectors.',
      ),
      ask(
        'What does “fan out, fan in” mean?',
        'Start many jobs together and wait for all',
        ['Cool the servers', 'Send one job to many regions', 'Delete finished jobs'],
        'It shortens work whose parts do not depend on each other.',
      ),
    ],
  }),
  lesson({
    slug: 'event-driven',
    title: 'Event-driven design on Azure',
    group: 'Modern apps',
    blurb: 'Four messaging services, one clear way to combine them.',
    learn: ['Which service for which job', 'Never losing an event', 'Reading and writing apart'],
    plates: 'own -10,-3 9x13 plain Orders team',
    nodes: `api browser:code -6,0 compute Orders API
db db -6,6 database Orders and outbox
rel tile:bolt 1,6 compute Relay
top queue 7,6 integration Service Bus topic
pay tile:coin 14,1 compute Payments
shp tile:play 14,6 compute Shipping
rep tile:chart 14,11 compute Reports
eg block:fork 1,-3 integration Event Grid
blob bucket -6,-7.6 storage New photo
rd db 21,11 database Read copy
u person 28,11 neutral Customer`,
    links: `api db
db rel
rel top
top pay via 10.6,6 10.6,1
top shp
top rep via 10.6,6 10.6,11
blob eg via 1,-7.6
eg pay via 14,-3
rep rd
u rd`,
    steps: [
      idea('Sort them once', ['Azure has four services that sound alike:'], {
        list: [
          '**Event Grid**: “this happened”, light news',
          '**Service Bus**: work that must not get lost',
          '**Event Hubs**: a flood of readings',
          '**Queue Storage**: a simple, cheap to-do list',
        ],
        add: 'blob eg pay',
        flow: '~blob>eg>pay',
      }),
      watch(
        'Saved, but never told',
        [
          'The API saves the order, then sends a message. Between the two it crashes. The order exists, and nobody ships it.',
          'You cannot save to a database and to a queue in one safe step.',
        ],
        { add: 'own api db top shp', drop: 'blob eg pay', focus: 'api db top', flow: '~api>db', notes: 'top: Never heard of it' },
      ),
      how(
        'The outbox',
        [
          'Write the order **and** the message into the same database, in one transaction. A small **relay** reads this outbox and sends the messages, again if it must.',
          'Now the message is sent at least once, always. In Cosmos DB, the **change feed** gives you this for free.',
        ],
        { add: 'rel', focus: 'api db rel top', flow: 'api>db>rel>top>shp', notes: 'db: Order + message, together' },
      ),
      how(
        'Everyone reacts on their own',
        [
          'Payments, shipping and reports each have a **subscription**. One is down? Its messages wait, the others work on. Need order per customer? Use **sessions**.',
        ],
        { add: 'pay rep', focus: 'top pay shp rep', down: 'pay', flow: 'top>shp, top>rep', notes: 'pay: 40 waiting, none lost' },
      ),
      how(
        'A separate copy for reading',
        [
          'Customers look at “my orders” a hundred times more than they order. Reports keep a small **read copy** in just the right shape. Writing and reading then scale apart. This is **CQRS**.',
          'The copy is a moment behind. Say so on the page.',
        ],
        { add: 'rd u', focus: 'rep rd u', flow: '~top>rep>rd, u>rd>u*3', notes: 'rd: 2 seconds behind' },
      ),
      recap(
        'Loose, but not careless',
        'Do not start with all this. Start with one database and one queue, and add a pattern when you feel the pain.',
        [
          'News: Event Grid. Work: Service Bus',
          'An outbox stops messages from getting lost',
          'Subscriptions keep services independent',
          'Read copies make reading cheap',
        ],
        { flow: 'api>db>rel>top>shp, top>pay, ~top>rep>rd' },
      ),
    ],
    quiz: [
      ask(
        'Orders are saved, but some messages never get sent. Which pattern helps?',
        'An outbox',
        ['A bigger queue', 'More regions', 'Longer names'],
        'Order and message are stored together, so neither exists alone.',
      ),
      ask(
        '“A file was uploaded” should start small reactions. Which service?',
        'Event Grid',
        ['Event Hubs', 'Service Bus sessions', 'Azure SQL'],
        'It is light news with many possible listeners.',
      ),
      ask(
        'What do you accept with a separate read copy?',
        'It can be a moment behind',
        ['It loses half the data', 'It cannot be searched', 'It needs no storage'],
        'Updates travel by message, which takes a little time.',
      ),
    ],
  }),
  lesson({
    slug: 'aks',
    title: 'AKS: Kubernetes on Azure',
    group: 'Modern apps',
    blurb: 'What a cluster is made of, and how to keep it calm.',
    learn: ['Node pools and scaling', 'Identity and network for pods', 'Automatic or Standard'],
    plates: `cl 0,-4 21x16 zone AKS cluster
sy 1.2,-3 7x13.4 plain System pool
us 9.6,-3 10.2x13.4 private User pool`,
    nodes: `d person -12,3 neutral You
api gate -5,3 network API server
core block:gear 4.6,3 ops Cluster services
n1 server 12.6,0 compute Node
n2 server 12.6,7 compute Node
p1 container 17,0 integration Pod
p2 container 17,7 integration Pod
gw block:fork 26,3 network Gateway
acr bucket -5,-6 storage Registry
id card:key 17,-8 security Workload identity
spt server 26,10 compute Spot node`,
    links: `d api
api core
core n1 via 9,3 9,0
core n2 via 9,3 9,7
n1 p1
n2 p2
gw p1 via 21.8,3 21.8,0
gw p2 via 21.8,3 21.8,7
acr api
id p1
spt p2 via 26,7`,
    steps: [
      idea(
        'A manager for containers',
        [
          'You tell **Kubernetes** what should be running. It starts, moves and restarts containers until reality matches.',
          'In **AKS**, Azure runs the brain of the cluster. You bring the wishes and, usually, the machines.',
        ],
        {
          add: 'd api cl sy core us n1 n2 p1 p2',
          flow: '~d>api>core>n1>p1',
          cmd: ['Connect and look', 'az aks get-credentials -g shop -n shop-aks\nkubectl get nodes\nkubectl get pods'],
        },
      ),
      how(
        'Pools of machines',
        [
          'A **system pool** carries the cluster’s own services. **User pools** carry your apps, in different sizes: one with GPUs, one with cheap **Spot** machines for work that can wait.',
        ],
        { add: 'spt', focus: 'core n1 n2 spt', flow: '~core>n1, ~core>n2', notes: 'spt: Cheap, may vanish' },
      ),
      how(
        'Growing in two steps',
        [
          'More load: more **pods**. No space: more **nodes**. **KEDA** can scale pods by queue length, and node autoprovisioning picks a fitting VM size.',
          'Set honest **requests** and **limits**. Without them, one greedy pod starves the others.',
        ],
        { focus: 'n1 n2 p1 p2', flow: '~core>n2>p2', notes: 'p2: Asks for 0.5 CPU' },
      ),
      how(
        'Pods with an identity',
        [
          '**Workload identity** gives a pod its own Entra identity, so it reads Key Vault without a secret. **Network policies** say which pods may talk. By default all of them may.',
        ],
        { add: 'id gw acr', focus: 'id p1 gw p2', flow: '~id>p1, gw>p1, !gw>p2@.8' },
      ),
      idea(
        'Automatic or Standard?',
        [
          '**AKS Automatic** chooses nodes, scaling, security settings and upgrades for you. **Standard** leaves all of that open.',
          'Begin with Automatic. And ask once more if **Container Apps** would do. Versions leave support after about a year, so upgrades never end.',
        ],
        {
          focus: 'api core',
          compare: { Automatic: ['Good defaults', 'Less to decide'], Standard: ['Every knob', 'A team that knows why'] },
        },
      ),
      recap(
        'A strong tool with an appetite',
        'A cluster is a living thing. Budget time for feeding it.',
        [
          'Azure runs the control plane',
          'Separate system and user pools',
          'Requests, limits and network policies from day one',
          'Plan upgrades like dentist visits',
        ],
        { flow: 'gw>p1, gw>p2, ~acr>api>core>n1>p1' },
      ),
    ],
    quiz: [
      ask(
        'Two teams share a cluster. Can their pods talk by default?',
        'Yes, until a network policy limits it',
        ['No, never', 'Only at night', 'Only with a VPN'],
        'Kubernetes networks are open unless you close them.',
      ),
      ask(
        'What are Spot node pools good for?',
        'Work that can stop and start again',
        ['The only copy of a database', 'The control plane', 'Storing secrets'],
        'Azure can take the machines back at any time.',
      ),
      ask(
        'Why set resource requests?',
        'So Kubernetes knows where a pod fits',
        ['To pay twice', 'To hide the pod', 'To encrypt it'],
        'Scheduling and scaling both depend on them.',
      ),
    ],
  }),
  lesson({
    slug: 'tracing',
    title: 'Observability in depth',
    group: 'Operating at scale',
    blurb: 'From “it is slow” to the exact line, and to a promise you can keep.',
    learn: ['Distributed traces with OpenTelemetry', 'KQL that finds causes', 'Reliability as a number'],
    plates: 'app -8,-2 18x9 plain Checkout',
    nodes: `u person -14,2.6 neutral User
web browser:code -4.6,2.6 compute Web
ord tile:bolt 1,2.6 compute Orders
pay container 6.6,2.6 compute Payments
bank globe 14,2.6 neutral Bank
otel block:pulse -4.6,-7 ops OpenTelemetry
ai card:pulse 3,-7 ops App Insights
law db:search 10.6,-7 ops Log Analytics
wb browser:chart 18,-7 neutral Workbook
gr card:chart 1,11 ops Grafana
cha block:bolt 14,11 security Chaos Studio`,
    links: `u web
web ord
ord pay
pay bank
web otel
otel ai
ai law
law wb
ord gr
cha bank`,
    steps: [
      how(
        'One ID through every service',
        [
          'The first service creates a **trace ID**. It travels in a header, and each service reports its **span** under the same ID.',
          'The **Azure Monitor OpenTelemetry** package does most of it with one line, and the format is not tied to Microsoft.',
        ],
        {
          add: 'u app web ord pay bank otel ai',
          flow: 'u>web>ord>pay>bank, ~web>otel>ai',
          cmd: ['One line in Python', 'from azure.monitor.opentelemetry import (\n    configure_azure_monitor)\nconfigure_azure_monitor()'],
        },
      ),
      how(
        'See the slow step',
        [
          'In Application Insights the request becomes a bar chart of time. Web 40 ms, orders 60 ms, bank 3,800 ms. The discussion is over.',
          'The **application map** shows the same for the whole system.',
        ],
        { focus: 'pay bank ai', flow: 'u>web>ord>pay>bank*2', notes: 'bank: 3,800 of 3,900 ms' },
      ),
      hands('Ask better questions', ['Averages lie. Ask for the slowest 1%, and split it by something: version, region, customer.'], {
        add: 'law wb',
        focus: 'ai law wb',
        flow: '~ai>law>wb',
        cmd: [
          'Did the new version make it slower?',
          'AppRequests\n| where TimeGenerated > ago(6h)\n| summarize p99 = percentile(DurationMs, 99)\n    by AppVersion, bin(TimeGenerated, 10m)\n| render timechart',
        ],
      }),
      how(
        'A promise with a number',
        [
          '“99.9% of checkouts work, in under 2 seconds” is a **service level objective**. The rest is your **error budget**: 43 minutes a month.',
          'Alert when the budget burns quickly, not when a CPU sweats. Show it in a workbook or in **Managed Grafana**.',
        ],
        { add: 'gr', focus: 'ord gr', flow: '~ord>gr', notes: 'gr: 31 of 43 minutes left' },
      ),
      watch(
        'Practise the bad day',
        [
          '**Chaos Studio** slows the network, stops a VM or fails a zone, on purpose and with a stop button. You learn whether the alarm rings, and whether the timeout you wrote works.',
          'Begin in test, with everyone awake.',
        ],
        { add: 'cha', focus: 'cha bank pay', down: 'bank', flow: '!pay>bank@.8', notes: 'bank: Switched off on purpose' },
      ),
      recap(
        'Trace, ask, promise, rehearse',
        'Tools show data. Understanding comes from asking good questions regularly.',
        [
          'Traces show where time goes',
          'KQL shows what the slow ones share',
          'An SLO says when to worry',
          'Chaos tests show whether it is true',
        ],
        { flow: 'u>web>ord>pay>bank, ~web>otel>ai>law>wb' },
      ),
    ],
    quiz: [
      ask(
        'What does the 99th percentile tell you?',
        'How slow the slowest 1% are',
        ['That 99 servers run', 'The average time', 'The price'],
        'One in a hundred requests is at least that slow.',
      ),
      ask(
        'Why use OpenTelemetry?',
        'It is an open standard that many tools understand',
        ['It only works on Windows', 'It removes the need for logs', 'It is a database'],
        'You can change the tool later without changing your code.',
      ),
      ask(
        'What is the goal of a chaos experiment?',
        'To see whether the system copes as you believe',
        ['To annoy users', 'To test new prices', 'To delete old VMs'],
        'It turns an assumption into knowledge.',
      ),
    ],
  }),
  lesson({
    slug: 'operations',
    title: 'Azure Arc, updates, automation',
    group: 'Operating at scale',
    blurb: 'One control room for servers in Azure, in your cellar and in other clouds.',
    learn: ['What Arc brings under one roof', 'Updates without surprises', 'Let machines do the routine'],
    plates: `az 6,-5 12x9 land Azure
cel 6,6 12x9 plain Your cellar
oth 21,0.4 9x9 plain Another cloud`,
    nodes: `you person -11,3 neutral You
arm gate -4,3 ops Resource Manager
v1 server 10,-1.4 compute VM
v2 server 14.6,-1.4 compute VM
o1 server 10,10 neutral Old server
o2 container 14.6,10 neutral Kubernetes
aws server 25,4 neutral EC2 server
um card:retry -4,-5 ops Update Manager
aut block:gear -4,11 ops Automation
adv card:check -11,-5 ops Advisor`,
    links: `you arm
arm v1 via 2.4,3 2.4,-1.4
v1 v2
arm o1 via 2.4,3 2.4,10
o1 o2
v2 aws via 25,-1.4 hold
o2 aws via 25,10
um arm
aut arm
adv um`,
    steps: [
      idea(
        'Servers in three places',
        [
          'Some machines are in Azure, some in the cellar, and one team uses AWS. Three tools, three lists, and nobody knows which server is not patched.',
        ],
        { add: 'you az v1 v2 cel o1 o2 oth aws', drop: 'o2-aws', notes: 'o1: Last update: 2024?' },
      ),
      how(
        'Arc: a passport for servers',
        [
          'Install a small agent and the server appears in Azure as a resource, wherever it stands. Now tags, RBAC, Policy, Defender and Monitor work on it. This is **Azure Arc**.',
          'It works for Kubernetes clusters and SQL Servers too.',
        ],
        { add: 'arm o2-aws', focus: 'arm v1 o1 o2 aws', flow: 'arm>v1>v2, arm>o1>o2>aws' },
      ),
      how(
        'Updates on a plan',
        [
          '**Azure Update Manager** shows what is missing on every machine and installs it in a maintenance window: test on Tuesday, live on Thursday, never all at once.',
        ],
        { add: 'um', focus: 'um arm v1 o1', flow: '~um>arm>v1, ~um>arm>o1', notes: 'um: Thursday, 02:00' },
      ),
      how(
        'Routine by machine',
        [
          '**Azure Automation** runs PowerShell or Python on a schedule: stop test VMs at 19:00, start them at 7:00. An alert can start a runbook that restarts a service before you wake up.',
          '**Machine configuration** checks settings inside a server and can correct them.',
        ],
        { add: 'aut', focus: 'aut arm v2', flow: '~aut>arm>v1>v2', notes: 'v2: Off from 19:00 to 07:00' },
      ),
      hands(
        'Listen to Advisor',
        [
          '**Azure Advisor** reads your setup and suggests things for cost, security, reliability and speed. **Service Health** tells you about outages and about services that will be retired.',
          'Set an alert for retirements. Azure gives long notice, but only to people who read it.',
        ],
        { add: 'adv', focus: 'adv um', flow: 'adv>um', notes: 'adv: 3 unused disks' },
      ),
      recap(
        'One list, one set of rules',
        'What you can see, you can manage. Arc makes everything visible.',
        [
          'Arc brings outside servers into Azure',
          'Update Manager patches in waves',
          'Automation does what repeats',
          'Advisor and Service Health warn early',
        ],
        { flow: 'you>arm>v1, arm>o1>o2, ~um>arm, ~aut>arm' },
      ),
    ],
    quiz: [
      ask(
        'What does Azure Arc do with a server in your cellar?',
        'It makes it manageable as an Azure resource',
        ['It moves it to Azure', 'It deletes it', 'It doubles its memory'],
        'The server stays where it is, and Azure can see and manage it.',
      ),
      ask(
        'Test VMs run day and night for no reason. What is a simple cure?',
        'A schedule that stops and starts them',
        ['Bigger VMs', 'A second subscription', 'More tags'],
        'Automation or auto-shutdown saves more than half of the compute cost.',
      ),
      ask(
        'Where do you learn that a service will be retired?',
        'Service Health and Advisor',
        ['The NSG', 'Blob Storage', 'The invoice only'],
        'Set an alert so the message reaches a person.',
      ),
    ],
  }),
];
