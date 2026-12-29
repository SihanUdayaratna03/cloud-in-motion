import { ask, hands, how, idea, lesson, recap, watch } from '../../../engine/compact';

export const industry = [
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
    slug: 'defender-sentinel',
    title: 'Defender for Cloud and Sentinel',
    group: 'Security at scale',
    blurb: 'Closing the doors you forgot, and noticing who came through one.',
    learn: ['What Secure Score measures', 'How Sentinel joins the dots', 'Answering without waking anyone'],
    plates: 'env -2,-3 10x14 land Your resources',
    nodes: `bad person -13,4 security Attacker
ddos card:shield -7,-1.4 security DDoS Protection
waf gate -7,4 security WAF
vm server 1,0 compute VM
st bucket 5,0 storage Storage
sql db 1,7 database Azure SQL
id card:users 5,7 security Accounts
def card:check 13,-1 security Defender for Cloud
sen tile:eye 13,6 security Sentinel
inc card:bell 20,6 security Incident
you person 26,6 neutral Analyst
pb block:bolt 20,13 integration Playbook`,
    links: `bad waf
ddos waf
waf vm via -2.8,4 -2.8,0
vm st
sql id
st def via 9,0 9,-1
id sen via 9,7 9,6
def sen
sen inc
inc you
inc pb
pb id via 5,13`,
    steps: [
      how(
        'Stop the crude attacks',
        [
          'Azure filters floods against its own network for everyone. **DDoS Protection** adds tuning and help for your public addresses. The **WAF** on Front Door or Application Gateway drops malicious web requests.',
        ],
        { add: 'bad ddos waf env vm', flow: '!bad>waf@.9*4' },
      ),
      how(
        'Find your open windows',
        [
          '**Defender for Cloud** compares your setup with good practice and gives a **Secure Score**. Public storage, disks without encryption, admins without MFA: a list, with the biggest risks first.',
          'The basic part is free. Paid plans also watch servers, databases and containers for attacks.',
        ],
        { add: 'st sql id def', focus: 'st def vm sql', flow: '~vm>st>def', notes: 'def: Score 62%. Fix 3 first' },
      ),
      how(
        'Join the dots',
        [
          'One failed login is nothing. One failed login, then a success from another country, then 40 GB leaving storage: that is a break-in.',
          '**Microsoft Sentinel** collects events from Azure, Microsoft 365, firewalls and other clouds, and its rules connect them into one **incident**.',
        ],
        { add: 'sen inc', focus: 'def id sen inc', flow: '~def>sen>inc, ~sql>id>sen', notes: 'inc: 3 signs, 1 story' },
      ),
      how(
        'Answer in seconds',
        [
          'A **playbook**, built with Logic Apps, reacts by itself: block the account, isolate the VM, write to the team, open a ticket. The analyst then looks at a calm situation.',
        ],
        { add: 'you pb', focus: 'inc pb id you', flow: 'inc>pb>id, ~inc>you', notes: 'id: Account blocked' },
      ),
      watch(
        'Costs and noise',
        [
          'Sentinel bills by the amount of data. Send what helps to find attacks, not every debug line; keep the rest in a cheap tier.',
          'And tune. If analysts close 200 false alarms a day, they will close the real one too.',
        ],
        { focus: 'sen inc you', notes: 'sen: 200 alarms, 1 real' },
      ),
      recap(
        'Prevent, detect, respond',
        'Tools help. A practised team with a phone list helps more.',
        [
          'WAF and DDoS Protection at the edge',
          'Defender for Cloud finds weak settings',
          'Sentinel turns events into incidents',
          'Playbooks answer within seconds',
        ],
        { flow: '!bad>waf@.9*3, ~def>sen>inc>you, inc>pb>id' },
      ),
    ],
    quiz: [
      ask(
        'Which tool gives you a list of weak settings to fix?',
        'Defender for Cloud',
        ['Sentinel', 'Front Door', 'Azure DNS'],
        'It checks configuration and ranks the risks.',
      ),
      ask(
        'Why connect several small signals?',
        'Together they can show an attack that each alone does not',
        ['To fill the disk', 'It is required by DNS', 'To slow attackers down'],
        'That is the work of a system like Sentinel.',
      ),
      ask(
        'What is a playbook?',
        'An automatic answer to an incident',
        ['A list of passwords', 'A type of VM', 'A training course'],
        'It runs steps such as blocking an account at once.',
      ),
    ],
  }),
  lesson({
    slug: 'choose-database',
    title: 'Choosing a database on Azure',
    group: 'Data at scale',
    blurb: 'Six questions that lead to a sensible answer.',
    learn: ['Letting the questions decide', 'PostgreSQL or SQL Server', 'When one database is enough'],
    nodes: `app browser:code -11,3 compute Your app
q1 card:search -5,3 ops Joins, reports?
q2 card:globe 1,3 ops Users worldwide?
q3 card:clock 7,3 ops Only by time?
q4 card:cube 13,3 ops Old MongoDB?
sql db -5,-4 database Azure SQL
pg db -5,10 database PostgreSQL
cos db:globe 1,-4 database Cosmos DB
adx db:search 7,10 database Data Explorer
doc db 13,-4 database DocumentDB
tab card:table 13,10 storage Table Storage
srch tile:search 19,3 database AI Search`,
    links: `app q1
q1 q2
q2 q3
q3 q4
q1 sql
q1 pg
q2 cos
q3 adx
q4 doc
q4 tab
q4 srch`,
    steps: [
      idea(
        'Do not start with the product',
        [
          'Write down the five most frequent questions your app will ask. “Show an order.” “All orders of a customer.” “Sales by month.” The answers choose the database.',
        ],
        { add: 'app q1', flow: 'app>q1' },
      ),
      how(
        'Joins and reports? SQL',
        [
          '**Azure SQL** or **Azure Database for PostgreSQL**. Both are excellent. Take SQL Server if your team and tools live in Microsoft’s world, PostgreSQL if you like open source and its many extensions.',
          'If you are unsure, this is your answer.',
        ],
        { add: 'sql pg', focus: 'q1 sql pg', flow: 'app>q1>sql, app>q1>pg', notes: 'pg: Text search and vectors too' },
      ),
      how(
        'Everywhere, by key? Cosmos DB',
        [
          'Users on three continents, simple lookups, and an answer in milliseconds. That is what **Cosmos DB** is for. It is a poor choice for reports with many joins.',
        ],
        { add: 'q2 cos', focus: 'q2 cos', flow: 'app>q1>q2>cos' },
      ),
      how(
        'Special shapes',
        [
          'Billions of readings by time: **Data Explorer**. A MongoDB application to move: **Azure DocumentDB**. Simple rows for very little money: **Table Storage**. Searching text and documents: **Azure AI Search**, always as a second copy.',
        ],
        { add: 'q3 q4 adx doc tab srch', focus: 'q3 q4 adx doc tab srch', flow: 'q3>adx, q4>doc, q4>tab, q4>srch' },
      ),
      watch(
        'One more database is one more duty',
        [
          'Backups, updates, rights, alarms, and someone who understands it at three in the morning. Begin with one. Measure. Add a second when you can say what it will fix.',
        ],
        { focus: 'sql pg app q1', notes: 'sql: Enough for years' },
      ),
      recap(
        'Questions first',
        'The best database is the one your team can run on a bad day.',
        [
          'List your most frequent questions',
          'SQL when unsure',
          'Cosmos DB for worldwide lookups',
          'Special stores only for special shapes',
        ],
        { flow: 'app>q1>sql*2, app>q1>q2>cos' },
      ),
    ],
    quiz: [
      ask(
        'You are unsure and the app has customers, orders and reports. What do you take?',
        'Azure SQL or PostgreSQL',
        ['Data Explorer', 'Table Storage', 'Event Hubs'],
        'Related data and changing questions suit SQL.',
      ),
      ask(
        'What decides the choice of a database?',
        'The questions your app asks',
        ['The newest announcement', 'The logo', 'The file size of the installer'],
        'How you read matters more than what you store.',
      ),
      ask(
        'What is AI Search in this picture?',
        'A second copy made for searching',
        ['The main database', 'A backup', 'A firewall'],
        'The truth stays in your main database.',
      ),
    ],
  }),
  lesson({
    slug: 'disaster-recovery',
    title: 'Backup and Site Recovery',
    group: 'Architecture',
    blurb: 'What you can lose, how fast you return, and proof that it works.',
    learn: ['RPO and RTO with an example', 'Backups that ransomware cannot delete', 'Moving a whole site'],
    plates: `m -7,-4 13x14 land Central India
s 13,-4 13x14 land South India`,
    nodes: `vm server -4,-1 compute VM
db db 2,-1 database Azure SQL
vlt card:lock 2,6 security Backup vault
fil bucket -4,6 storage Files
asr block:copy 9,-1 integration Site Recovery
vm2 server 17,-1 compute Replica
gv card:lock 17,6 security Copy of the vault
net gate 22.4,-1 network Prepared network
rans person -13,2 security Ransomware
clk card:clock 9,-9 ops Recovery plan`,
    links: `vm db
fil vlt
db vlt
vm asr via -4,-4.8 9,-4.8
asr vm2
vlt gv
vm2 net
rans vm via -8.4,2 -8.4,-1
clk asr`,
    steps: [
      idea(
        'Tuesday, 11:20',
        [
          'The last backup ran at midnight, and now everything is gone. You lose 11 hours of work: that is the **RPO** talking. You are open again on Wednesday at 15:00: that is the **RTO**.',
          'Ask each department what they can bear. Payroll and the lunch menu will not say the same.',
        ],
        { add: 'm vm db fil', notes: 'db: Last backup: 00:00' },
      ),
      how(
        'Azure Backup',
        [
          'One **vault** collects backups of VMs, databases in VMs, disks, file shares and blobs. A policy says how often and for how long. PaaS databases such as Azure SQL also back themselves up.',
        ],
        { add: 'vlt', focus: 'vm db fil vlt', flow: '~db>vlt, ~fil>vlt', notes: 'vlt: Daily, kept 90 days' },
      ),
      watch(
        'They come for the backups',
        [
          'Attackers delete backups first, then lock your data. Make the vault **immutable**, keep **soft delete** on, and ask for a second person’s approval (**multi-user authorization**) for dangerous actions.',
        ],
        { add: 'rans', focus: 'rans vm vlt', down: 'vm db', flow: '!rans>vm', notes: 'vlt: Delete? Needs two people' },
      ),
      how(
        'A whole site moves',
        [
          '**Site Recovery** copies running VMs to another region all the time. A **recovery plan** says what starts first: database, then app, then web.',
          'Restoring from backup takes hours. This takes minutes.',
        ],
        { add: 's asr vm2 net clk', focus: 'vm asr vm2 net clk', flow: '~vm>asr>vm2*3, ~clk>asr', notes: 'clk: 1 data, 2 app, 3 web' },
      ),
      hands(
        'Prove it',
        [
          'A **test failover** starts the copies in a separate network. Nothing live is touched. Log in, place a test order, write down the time. Then delete the test.',
        ],
        { add: 'gv', focus: 'vm2 net asr', flow: 'asr>vm2>net', notes: 'net: Running after 14 minutes' },
      ),
      recap(
        'Hope is not a plan',
        'The result of a good test is a number and a list of three things to improve.',
        [
          'RPO: lost data. RTO: lost time',
          'Backups for mistakes, replicas for disasters',
          'Immutable vaults survive attackers',
          'Test, time, improve',
        ],
        { flow: '~db>vlt>gv, ~vm>asr>vm2' },
      ),
    ],
    quiz: [
      ask(
        'Backups run every 4 hours. What is your RPO?',
        'About 4 hours',
        ['4 minutes', '4 days', 'Zero'],
        'At worst you lose everything since the last one.',
      ),
      ask(
        'A file was deleted by mistake last week. Which helps?',
        'A backup',
        ['Site Recovery', 'A second zone', 'Front Door'],
        'Replicas copy the deletion at once. A backup remembers.',
      ),
      ask(
        'What does a test failover do to the live system?',
        'Nothing',
        ['It stops it', 'It deletes the disks', 'It changes DNS'],
        'It runs in a separate network, so you can do it on a workday.',
      ),
    ],
  }),
  lesson({
    slug: 'ai-foundry',
    title: 'Microsoft Foundry: AI apps and agents',
    group: 'AI',
    blurb: 'From one prompt to an assistant you would let near customers.',
    learn: ['Models, deployments, tokens', 'Grounding with your own documents', 'Agents, and how to keep them safe'],
    plates: 'fd -2,-4 15x15 plain Foundry project',
    nodes: `u person -14,3 neutral Customer
app browser -8,3 neutral Shop assistant
ag tile:gear 1,3 integration Agent
m block:chip 8,-1 compute Model
saf card:shield 1,-8 security Content safety
sr db:search 8,7 database AI Search
docs bucket 15,7 storage Handbook, FAQ
t1 tile:bolt 18,-1 compute Order status
t2 tile:coin 18,-6 compute Refund
hum person 25,-6 neutral Employee
ev card:check 1,13 ops Evaluation`,
    links: `u app
app ag
ag m via 4.6,3 4.6,-1
ag sr via 4.6,3 4.6,7
docs sr
saf ag
m t1
m t2 via 13,-1 13,-6
hum t2
ev ag`,
    steps: [
      idea(
        'Rent a model',
        [
          '**Microsoft Foundry** is the place for AI on Azure (you may know it as Azure AI Foundry or Azure AI Studio). Pick a **model** from the catalog, from OpenAI and many others, and make a **deployment**: your own named access to it.',
          'You pay by **token**, roughly three quarters of an English word.',
        ],
        { add: 'u app ag fd m', flow: 'u>app>ag>m>ag>app>u' },
      ),
      how(
        'Tell it who it is',
        [
          'The **system message** sets role, tone and borders: “You help customers of our shop. If you do not know, say so.”',
          'Good instructions are cheaper than a bigger model. Try the small model first.',
        ],
        {
          focus: 'ag m',
          flow: 'ag>m',
          cmd: [
            'A system message',
            'You help customers of Shop.lk.\nAnswer only from the documents given.\nIf the answer is not there, say you\ndo not know and offer a person.',
          ],
        },
      ),
      how(
        'Give it your documents',
        [
          'The model does not know your return policy, and will happily **make one up**. **Azure AI Search** finds matching passages in your documents, and the model answers from those, with a link. This is **RAG**.',
          'Bad documents give bad answers. Tidy them first.',
        ],
        { add: 'sr docs', focus: 'ag sr docs m', flow: '~docs>sr>ag>m', notes: 'sr: Page 14: 30 days' },
      ),
      how(
        'Let it do things',
        [
          'An **agent** can use tools: check an order, start a refund. **Foundry Agent Service** runs it and records each step.',
          'Reading may be automatic. Anything with money needs limits, the customer’s own identity, and a person above a certain sum.',
        ],
        { add: 't1 t2 hum', focus: 'ag m t1 t2 hum', flow: 'ag>m>t1, !m>t2@.7, ~hum>t2', notes: 't2: Over 50 dollars: ask' },
      ),
      watch(
        'Test it like software',
        [
          'Collect 100 real questions with good answers. Run them after every change: correct? grounded in the documents? polite? That is **evaluation**.',
          '**Guardrails** block harmful content and many tricks, such as hidden commands in a document. They reduce the risk, they do not remove it.',
        ],
        { add: 'ev saf', focus: 'ev ag saf', flow: '~ev>ag, ~saf>ag', notes: 'ev: 88 of 100. Was 91!' },
      ),
      recap(
        'Small model, good documents, hard limits',
        'The demo takes a day. Making it dependable takes the rest of the project.',
        [
          'A deployment is your access to a model',
          'RAG answers from your documents',
          'Agents act, so set borders',
          'Measure after every change',
        ],
        { flow: 'u>app>ag>m>t1, ~docs>sr>ag' },
      ),
    ],
    quiz: [
      ask(
        'The assistant invents a return policy. What is the best cure?',
        'Ground it in your documents with AI Search',
        ['A larger font', 'Fewer users', 'A longer password'],
        'It answers from passages it was given and can link to them.',
      ),
      ask(
        'You changed the instructions. How do you know it got better?',
        'Run the same set of test questions again',
        ['Ask it', 'Try one question', 'Wait for complaints'],
        'Only the same questions show a real difference.',
      ),
      ask(
        'What is a deployment in Foundry?',
        'Your named access to a model',
        ['A server you must patch', 'A document', 'A user account'],
        'Your app calls the deployment by its name.',
      ),
    ],
  }),
  lesson({
    slug: 'well-architected',
    title: 'Thinking like an architect',
    group: 'Architecture',
    blurb: 'Five pillars, honest trade-offs, and drawings that people understand.',
    learn: ['The five pillars on Azure', 'Adding up availability', 'Writing decisions down'],
    plates: 'sys -4,-1 17x8.6 land Your system',
    nodes: `rel card:retry -12,-4 storage Reliability
sec card:shield -12,1.4 security Security
cos card:coin -12,6.8 ops Cost
opx card:gear -12,12.2 ops Operations
per card:bolt -5,12.2 compute Performance
gw block:fork -1,3 network Gateway
app browser:code 4,3 compute App
db db 9.4,3 database Database
adr card:doc 18,-1 integration Decision log
team person 18,6 neutral Team`,
    links: `rel gw via -7,-4 -7,3
sec gw via -7,1.4 -7,3
cos gw via -7,6.8 -7,3
opx per
per gw via -5,9.4 -1,9.4
gw app
app db
db team via 14,3 14,6
team adr`,
    steps: [
      idea(
        'Five questions, every time',
        [
          'Microsoft’s **Well-Architected Framework** has five pillars. An architect walks around the system and looks at it from each side.',
        ],
        {
          add: '*',
          drop: 'adr team',
          list: [
            '**Reliability**: does it survive a bad day?',
            '**Security**: who can do harm?',
            '**Cost**: does the money bring something?',
            '**Operations**: can a tired person run it?',
            '**Performance**: does it keep up when it grows?',
          ],
        },
      ),
      how(
        'Do the sums',
        [
          'Three parts in a row, each promised at 99.9%. If one fails, everything stands still. Together: 0.999 × 0.999 × 0.999 = **99.7%**, about two hours a month.',
          'Every extra part **in the row** makes it worse. Two copies **side by side** make it better.',
        ],
        { focus: 'gw app db', flow: 'gw>app>db', notes: 'gw: 99.9% | app: 99.9% | db: 99.9%' },
      ),
      watch(
        'You are always giving something up',
        [
          'A second region: more reliability, double cost. A cache: more speed, sometimes old data. Strict security: slower work.',
          'Whoever says “this has only advantages” has not finished thinking.',
        ],
        { focus: 'rel cos gw', notes: 'rel: Second region | cos: +90%' },
      ),
      how(
        'Write down why',
        [
          'An **architecture decision record** is half a page: the situation, what we chose, what we rejected, what it costs us. Keep it with the code.',
          'In two years somebody asks “why on earth did they…?” and finds the answer.',
        ],
        {
          add: 'adr team',
          focus: 'adr team',
          flow: '~team>adr',
          cmd: [
            'ADR 014',
            '# Use one region, three zones\nStatus: accepted, 2026-12-28\nWhy: 40 minutes down a year is fine.\nRejected: two regions, +90% cost.\nLook again: when we sell in Europe.',
          ],
        },
      ),
      hands(
        'Your next hour',
        [
          'Take one system. Draw it in ten boxes. Go through the five questions and write down three risks. The **Azure Well-Architected Review** on the web guides you.',
          'This is the end of the Azure lessons. Now build something small, break it, and explain it to a friend.',
        ],
        { focus: 'team app', notes: 'team: Three risks, one fixed' },
      ),
      recap(
        'Good enough, for good reasons',
        'Services will change names again. This way of thinking will not.',
        ['Five pillars, one system', 'Parts in a row multiply the risk', 'Name what you give up', 'Write decisions down'],
        { flow: 'rel>gw>app>db, ~team>adr' },
      ),
    ],
    quiz: [
      ask(
        'Two services in a row, each at 99%. What is the total?',
        'About 98%',
        ['99%', '100%', 'About 50%'],
        '0.99 × 0.99 is 0.9801. Both must work at the same time.',
      ),
      ask(
        'What belongs in a decision record?',
        'What you chose, why, and what you rejected',
        ['Only the final drawing', 'The passwords', 'The names of all users'],
        'The reasons are what people need later.',
      ),
      ask(
        'How do you raise availability?',
        'Run copies side by side',
        ['Add more parts in a row', 'Hide the errors', 'Use longer names'],
        'One copy can fail while the other works.',
      ),
    ],
  }),
];
